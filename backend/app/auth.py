import os
import threading
from uuid import UUID

from app.security import origin

import jwt
from fastapi import Depends, Header, HTTPException


_jwks_clients: dict[str, jwt.PyJWKClient] = {}
_jwks_lock = threading.Lock()


def _get_jwks_client(supabase_url: str) -> jwt.PyJWKClient:
    jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    with _jwks_lock:
        client = _jwks_clients.get(jwks_url)
        if client is None:
            client = jwt.PyJWKClient(jwks_url, timeout=5)
            _jwks_clients[jwks_url] = client
        return client


def _decode_supabase_token(token: str) -> dict:
    """Verify a Supabase Auth JWT and return its decoded claims."""
    jwt_secret = os.getenv("SUPABASE_JWT_SECRET", "").strip()
    supabase_url = os.getenv("SUPABASE_URL", "").strip()

    if not supabase_url:
        raise HTTPException(503, "Authentication unavailable.")
    issuer = origin(supabase_url.rstrip("/")) + "/auth/v1"
    try:
        if len(token) > 8192:
            raise jwt.InvalidTokenError()
        header = jwt.get_unverified_header(token)
        alg = header.get("alg")
        if alg == "HS256" and len(jwt_secret.encode()) >= 32 and not jwt_secret.startswith(("{", "[", "-----", "ssh-")):
            key = jwt_secret
        elif alg in ("ES256", "RS256") and isinstance(header.get("kid"), str):
            signing_key = _get_jwks_client(supabase_url).get_signing_key_from_jwt(token)
            if signing_key.algorithm_name != alg:
                raise jwt.InvalidTokenError()
            key = signing_key.key
        else:
            raise jwt.InvalidTokenError()

        payload = jwt.decode(
            token, key, algorithms=[alg], audience="authenticated", issuer=issuer,
            options={"require": ["exp", "iat", "sub", "iss", "aud", "role"]},
        )
        if (payload["iss"] != issuer or payload["role"] != "authenticated"
                or payload.get("is_anonymous", False) is not False
                or not isinstance(payload["sub"], str)
                or str(UUID(payload["sub"])) != payload["sub"]):
            raise jwt.InvalidTokenError()
    except jwt.PyJWKClientConnectionError as exc:
        raise HTTPException(503, "Authentication unavailable.") from exc
    except (jwt.PyJWTError, TypeError, ValueError, OverflowError, RecursionError) as exc:
        raise HTTPException(401, "Invalid or expired authentication token.") from exc

    return payload


def optional_claims(authorization: str | None = Header(default=None)) -> dict | None:
    if authorization is None:
        return None
    scheme, _, token = authorization.strip().partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(401, "Authorization header must use Bearer scheme.")
    return _decode_supabase_token(token.strip())


def get_optional_username(payload: dict | None = Depends(optional_claims)) -> str | None:
    meta = (payload or {}).get("user_metadata")
    username = meta.get("username") if isinstance(meta, dict) else None
    if isinstance(username, str) and username.isprintable() and not set("<>") & set(username):
        return username.strip()[:64] or None
    return None


def get_optional_user(payload: dict | None = Depends(optional_claims)) -> str | None:
    return payload["sub"] if payload else None


def require_user(
    user_id: str | None = Depends(get_optional_user),
) -> str:
    """Require a verified signed-in user; reject anonymous callers with 401."""
    if not user_id:
        raise HTTPException(401, "Sign in to access your saved trips.")
    return user_id
