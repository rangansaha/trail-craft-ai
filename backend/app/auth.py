import os
import threading

import jwt
from fastapi import Depends, Header, HTTPException


_jwks_clients: dict[str, jwt.PyJWKClient] = {}
_jwks_lock = threading.Lock()


def _get_jwks_client(supabase_url: str) -> jwt.PyJWKClient:
    jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    with _jwks_lock:
        client = _jwks_clients.get(jwks_url)
        if client is None:
            client = jwt.PyJWKClient(jwks_url)
            _jwks_clients[jwks_url] = client
        return client


def _decode_supabase_token(token: str) -> dict:
    """Verify a Supabase Auth JWT and return its decoded claims."""
    jwt_secret = os.getenv("SUPABASE_JWT_SECRET", "").strip()
    supabase_url = os.getenv("SUPABASE_URL", "").strip()

    if not jwt_secret and not supabase_url:
        raise HTTPException(
            503,
            "Authentication is not configured on the server.",
        )

    try:
        header = jwt.get_unverified_header(token)
        alg = header.get("alg", "HS256")

        if alg.startswith("HS"):
            if not jwt_secret:
                raise HTTPException(
                    503,
                    "SUPABASE_JWT_SECRET is required to verify HS256 tokens.",
                )
            payload = jwt.decode(
                token,
                jwt_secret,
                algorithms=[alg],
                audience="authenticated",
            )
        else:
            if not supabase_url:
                raise HTTPException(
                    503,
                    "SUPABASE_URL is required to verify asymmetric tokens.",
                )
            signing_key = _get_jwks_client(supabase_url).get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg],
                audience="authenticated",
            )
    except HTTPException:
        raise
    except jwt.PyJWTError as exc:
        raise HTTPException(401, "Invalid or expired authentication token.") from exc

    return payload


def verify_supabase_token(token: str) -> str:
    """Verify a Supabase Auth JWT and return the authenticated user's `sub` ID."""
    payload = _decode_supabase_token(token)
    user_id = payload.get("sub")
    if not isinstance(user_id, str) or not user_id.strip():
        raise HTTPException(401, "Authentication token is missing subject.")

    return user_id.strip()


def get_optional_username(
    authorization: str | None = Header(default=None),
) -> str | None:
    """Extract verified username from JWT user_metadata if present."""
    if authorization is None or not authorization.strip():
        return None
    scheme, _, token = authorization.strip().partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        return None
    payload = _decode_supabase_token(token.strip())
    meta = payload.get("user_metadata")
    if isinstance(meta, dict):
        username = meta.get("username")
        if isinstance(username, str) and username.strip():
            return username.strip()
    return None


def get_optional_user(
    authorization: str | None = Header(default=None),
) -> str | None:
    """Return verified user_id if Bearer token is provided, or None for guests."""
    if authorization is None or not authorization.strip():
        return None

    scheme, _, token = authorization.strip().partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(401, "Authorization header must use Bearer scheme.")

    return verify_supabase_token(token.strip())


def require_user(
    user_id: str | None = Depends(get_optional_user),
) -> str:
    """Require a verified signed-in user; reject anonymous callers with 401."""
    if not user_id:
        raise HTTPException(401, "Sign in to access your saved trips.")
    return user_id
