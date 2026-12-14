"""Per-worker limits. Only the ASGI server may resolve trusted proxy IPs."""
from collections import OrderedDict, deque
from threading import Lock
from time import monotonic
from urllib.parse import urlsplit

from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse


def origin(value):
    url = urlsplit(value)
    local = url.hostname in {"localhost", "127.0.0.1", "::1"}
    if (not url.hostname or url.username is not None or
            value != f"{url.scheme}://{url.netloc}" or
            any(c in value for c in "* ,\\") or
            not (url.scheme == "https" or (local and url.scheme == "http"))):
        raise ValueError("Expected an exact HTTPS origin or loopback HTTP origin")
    return value


class Window:
    def __init__(self):
        self.entries = OrderedDict()
        self.lock = Lock()

    def allow(self, key, limit):
        with self.lock:
            now = monotonic()
            if key not in self.entries and len(self.entries) >= 10000:
                if next(iter(self.entries.values()))[-1] > now - 60:
                    return False
                self.entries.popitem(last=False)
            times = self.entries.setdefault(key, deque())
            while times and times[0] <= now - 60:
                times.popleft()
            if len(times) >= limit:
                return False
            times.append(now)
            self.entries.move_to_end(key)
            return True


class Guard:
    def __init__(self, app, origins):
        self.app = app
        self.origins = origins
        self.window = Window()

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def secure_send(message):
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                headers["Cache-Control"] = "no-store"
                headers["X-Content-Type-Options"] = "nosniff"
                headers["X-Frame-Options"] = "DENY"
                headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
                headers["Referrer-Policy"] = "no-referrer"
                headers["Strict-Transport-Security"] = "max-age=31536000"
            await send(message)

        async def reject(code, reason):
            extra = {"Retry-After": "60"} if code == 429 else {}
            await JSONResponse({"detail": reason}, code, headers=extra)(scope, receive, secure_send)

        headers = Headers(scope=scope)
        ip = (scope.get("client") or ("unknown",))[0]
        if not self.window.allow(("all", ip), 120):
            return await reject(429, "Too many requests. Try again in a minute.")
        if "origin" in headers and headers["origin"] not in self.origins:
            return await reject(403, "Origin denied.")
        if len(headers.getlist("authorization")) > 1:
            return await reject(400, "Ambiguous credentials.")
        if scope["method"] != "POST":
            if scope["path"].startswith("/weather/") and not self.window.allow(("weather", ip), 30):
                return await reject(429, "Too many weather requests.")
            return await self.app(scope, receive, secure_send)

        if not self.window.allow(("post", ip), 6):
            return await reject(429, "Too many requests. Try again in a minute.")
        if headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
            return await reject(415, "Expected application/json.")
        body = bytearray()
        while True:
            part = await receive()
            if part["type"] == "http.disconnect":
                return
            if len(body) + len(part["body"]) > 16384:
                return await reject(413, "Request too large.")
            body.extend(part["body"])
            if not part.get("more_body"):
                break

        async def replay():
            nonlocal body
            if body is None:
                return await receive()
            data, body = bytes(body), None
            return {"type": "http.request", "body": data, "more_body": False}

        await self.app(scope, replay, secure_send)
