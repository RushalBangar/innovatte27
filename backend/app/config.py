import os
from dotenv import load_dotenv

load_dotenv()


def _parse_origins(raw: str) -> list[str]:
    origins = [o.strip() for o in raw.split(",") if o.strip()]
    return origins or ["http://localhost:5173", "http://127.0.0.1:5173"]


class Settings:
    PORT: int = int(os.getenv("PORT", "8000"))
    CORS_ORIGINS: list[str] = _parse_origins(
        os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    )

    # Firebase Admin
    FIREBASE_PROJECT_ID: str = os.getenv("FIREBASE_PROJECT_ID", "").strip()
    FIREBASE_SERVICE_ACCOUNT_PATH: str = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "").strip()
    FIREBASE_SERVICE_ACCOUNT_JSON: str = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    ALLOW_DEMO_AUTH: bool = os.getenv("ALLOW_DEMO_AUTH", "true").lower() in ("1", "true", "yes")

    # Supabase
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip()
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "").strip()

    @property
    def supabase_key(self) -> str:
        return self.SUPABASE_SERVICE_ROLE_KEY or self.SUPABASE_ANON_KEY

    @property
    def has_supabase(self) -> bool:
        return bool(
            self.SUPABASE_URL
            and self.supabase_key
            and "your-project-ref" not in self.SUPABASE_URL
            and "your-supabase" not in self.supabase_key
        )

    @property
    def has_firebase(self) -> bool:
        return bool(
            (self.FIREBASE_SERVICE_ACCOUNT_PATH and os.path.exists(self.FIREBASE_SERVICE_ACCOUNT_PATH))
            or self.FIREBASE_SERVICE_ACCOUNT_JSON
            or (self.FIREBASE_PROJECT_ID and "your-firebase" not in self.FIREBASE_PROJECT_ID)
        )


settings = Settings()
