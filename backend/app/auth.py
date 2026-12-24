import logging
from typing import Optional

from fastapi import Depends, Header, HTTPException, status

from .config import settings
from .db import repo

logger = logging.getLogger("queueless.auth")

_auth_initialized = False
_auth_mode = "demo"
_jwks_client = None


def init_auth() -> str:
    global _auth_initialized, _auth_mode, _jwks_client
    if _auth_initialized:
        return _auth_mode

    if not settings.has_supabase:
        logger.info("Supabase Auth env vars not configured; running in demo auth mode.")
        _auth_mode = "demo"
        _auth_initialized = True
        return _auth_mode

    try:
        from jwt import PyJWKClient

        if settings.supabase_jwks_url:
            _jwks_client = PyJWKClient(settings.supabase_jwks_url)
    except Exception as exc:
        logger.warning("Could not initialize Supabase JWKS client (%s).", exc)

    _auth_mode = "supabase"
    _auth_initialized = True
    logger.info("Supabase Auth verification enabled (server get_user + JWKS fallback).")
    return _auth_mode


def get_auth_mode() -> str:
    return _auth_mode


def _user_from_supabase_user(sb_user) -> dict:
    # Security: NEVER read authorization roles from user_metadata (user-editable).
    app_meta = getattr(sb_user, "app_metadata", None) or {}
    user_meta = getattr(sb_user, "user_metadata", None) or {}
    email = getattr(sb_user, "email", "") or ""
    role = app_meta.get("role") or "citizen"
    return {
        "uid": str(getattr(sb_user, "id", "")),
        "email": email,
        "name": user_meta.get("full_name") or user_meta.get("name") or email.split("@")[0] or "Citizen",
        "provider": "Supabase Auth",
        "role": role,
        "assignedCentreId": app_meta.get("assigned_centre_id") or "hosp-1",
    }


def _verify_supabase_token(token: str) -> Optional[dict]:
    # 1. Preferred: server-side verification via Supabase Auth (catches revoked sessions)
    if repo.client is not None:
        try:
            resp = repo.client.auth.get_user(token)
            if resp and getattr(resp, "user", None):
                return _user_from_supabase_user(resp.user)
        except Exception as exc:
            logger.warning("Supabase auth.get_user failed: %s", exc)

    # 2. Fallback: asymmetric JWT verification against Supabase JWKS endpoint
    if _jwks_client is not None:
        try:
            import jwt

            signing_key = _jwks_client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["ES256", "RS256"],
                options={"verify_aud": False},
            )
            app_meta = payload.get("app_metadata") or {}
            user_meta = payload.get("user_metadata") or {}
            email = payload.get("email") or ""
            return {
                "uid": payload.get("sub", ""),
                "email": email,
                "name": user_meta.get("full_name") or user_meta.get("name") or email.split("@")[0] or "Citizen",
                "provider": "Supabase Auth",
                "role": app_meta.get("role") or "citizen",
                "assignedCentreId": app_meta.get("assigned_centre_id") or "hosp-1",
            }
        except Exception as exc:
            logger.warning("Supabase JWKS verification failed: %s", exc)

    return None


def verify_optional_user(
    authorization: Optional[str] = Header(default=None),
) -> dict:
    """
    Verifies a Supabase Bearer JWT when present.
    Falls back to demo user ONLY when ALLOW_DEMO_AUTH=true and Supabase Auth isn't configured.
    """
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        if _auth_mode == "supabase" and token:
            verified = _verify_supabase_token(token)
            if verified:
                return verified
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired Supabase access token",
            )

    if settings.ALLOW_DEMO_AUTH and _auth_mode == "demo":
        return {
            "uid": "demo-citizen",
            "email": "aarav.sharma@queueless.in",
            "name": "Aarav Sharma",
            "provider": "Demo Mode (Supabase Ready)",
            "role": "super_admin",
            "assignedCentreId": "hosp-1",
        }

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required — please sign in via Supabase Auth",
    )


def require_roles(*allowed_roles: str):
    """FastAPI dependency enforcing app_metadata.role checks on protected routes."""

    def _checker(user: dict = Depends(verify_optional_user)) -> dict:
        if _auth_mode == "demo" and settings.ALLOW_DEMO_AUTH:
            return user
        if user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Forbidden: requires role {', '.join(allowed_roles)}",
            )
        return user

    return _checker
