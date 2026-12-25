import os
from dotenv import load_dotenv

load_dotenv()


def _parse_origins(raw: str) -> list[str]:
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]
    return origins or ["http://localhost:5173", "http://127.0.0.1:5173"]


class Settings:
    PORT: int = int(os.getenv("PORT", "8000"))
    CORS_ORIGINS: list[str] = _parse_origins(
        os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    )

    # Auth mode: Supabase Auth (primary). Demo fallback only when ALLOW_DEMO_AUTH=true.
    ALLOW_DEMO_AUTH: bool = os.getenv("ALLOW_DEMO_AUTH", "true").lower() in ("1", "true", "yes")

    # Supabase (supports new sb_secret_/sb_publishable_ keys and legacy service_role/anon keys)
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip()
    SUPABASE_SECRET_KEY: str = os.getenv("SUPABASE_SECRET_KEY", "").strip()
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    SUPABASE_PUBLISHABLE_KEY: str = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip()
    SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "").strip()

    @property
    def supabase_key(self) -> str:
        return (
            self.SUPABASE_SECRET_KEY
            or self.SUPABASE_SERVICE_ROLE_KEY
            or self.SUPABASE_PUBLISHABLE_KEY
            or self.SUPABASE_ANON_KEY
        )

    @property
    def supabase_jwks_url(self) -> str:
        if not self.SUPABASE_URL:
            return ""
        return f"{self.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"

    @property
    def has_supabase(self) -> bool:
        return bool(
            self.SUPABASE_URL
            and self.supabase_key
            and "your-project-ref" not in self.SUPABASE_URL
            and "your-supabase" not in self.supabase_key
            and "your-secret" not in self.supabase_key
        )


settings = Settings()
