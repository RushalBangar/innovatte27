import json
import logging
from typing import Optional

from fastapi import Header, HTTPException, status

from .config import settings

logger = logging.getLogger("queueless.auth")

_firebase_initialized = False
_auth_mode = "demo"


def init_firebase() -> str:
    global _firebase_initialized, _auth_mode
    if _firebase_initialized:
        return _auth_mode

    if not settings.has_firebase:
        logger.info("Firebase credentials not configured; running in demo auth mode.")
        _auth_mode = "demo"
        _firebase_initialized = True
        return _auth_mode

    try:
        import firebase_admin
        from firebase_admin import credentials

        if not firebase_admin._apps:
            if settings.FIREBASE_SERVICE_ACCOUNT_JSON:
                cred_dict = json.loads(settings.FIREBASE_SERVICE_ACCOUNT_JSON)
                cred = credentials.Certificate(cred_dict)
                firebase_admin.initialize_app(cred)
            elif settings.FIREBASE_SERVICE_ACCOUNT_PATH:
                cred = credentials.Certificate(settings.FIREBASE_SERVICE_ACCOUNT_PATH)
                firebase_admin.initialize_app(cred)
            else:
                firebase_admin.initialize_app(
                    options={"projectId": settings.FIREBASE_PROJECT_ID}
                )
        _auth_mode = "firebase"
        logger.info("Firebase Admin SDK initialized successfully.")
    except Exception as exc:
        logger.warning("Firebase Admin init failed (%s); falling back to demo auth mode.", exc)
        _auth_mode = "demo"

    _firebase_initialized = True
    return _auth_mode


def get_auth_mode() -> str:
    return _auth_mode


def verify_optional_user(
    authorization: Optional[str] = Header(default=None),
) -> Optional[dict]:
    """
    Verifies a Firebase ID Bearer token when present.
    Falls back to demo user if ALLOW_DEMO_AUTH=true and Firebase is not configured or token is missing.
    """
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1].strip()
        if _auth_mode == "firebase" and token:
            try:
                from firebase_admin import auth as firebase_auth

                decoded = firebase_auth.verify_id_token(token)
                return {
                    "uid": decoded.get("uid"),
                    "email": decoded.get("email", ""),
                    "name": decoded.get("name") or decoded.get("email", "Citizen").split("@")[0],
                    "provider": "Firebase OAuth",
                    "role": decoded.get("role", "citizen"),
                }
            except Exception as exc:
                logger.warning("Invalid Firebase token: %s", exc)
                if not settings.ALLOW_DEMO_AUTH:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid or expired Firebase ID token",
                    )

    if settings.ALLOW_DEMO_AUTH:
        return {
            "uid": "demo-citizen",
            "email": "aarav.sharma@queueless.in",
            "name": "Aarav Sharma",
            "provider": "Demo Mode (Firebase Ready)",
            "role": "citizen",
        }

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required",
    )
