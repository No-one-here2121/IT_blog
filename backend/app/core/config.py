import secrets
from typing import Optional, List, Union
from pydantic import AnyHttpUrl, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
import json
import os
from pathlib import Path


def load_env_files_from_project() -> None:
    """Load environment values from the repo-level and backend/database .env files.
    This keeps local development compatible when keys are stored outside backend/.env.
    """
    repo_root = Path(__file__).resolve().parents[3]
    env_paths = [
        repo_root / ".env",
        repo_root / "backend" / ".env",
        repo_root / "database" / ".env",
    ]

    for env_path in env_paths:
        if not env_path.exists():
            continue

        with env_path.open("r", encoding="utf-8") as handle:
            for raw_line in handle:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue

                key, value = line.split("=", 1)
                key = key.strip()
                value = value.strip().strip('"\'')
                if not key:
                    continue

                current = os.environ.get(key)
                if (current is None or not str(current).strip()) and value:
                    os.environ[key] = value


load_env_files_from_project()


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=[
            os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), ".env"),
            os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
            os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), "database", ".env"),
        ],
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

    PROJECT_NAME: str = "IT Blog API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Database (PostgreSQL). Matches the local pgAdmin database "it_blog" with password 123456.
    DATABASE_URL: str = "postgresql://postgres:123456@localhost:5432/it_blog"

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def assemble_database_url(cls, v: Optional[str]) -> str:
        if v and str(v).strip():
            url = str(v).strip()
            if url.startswith("postgres://"):
                url = "postgresql://" + url[len("postgres://"):]
            return url
        return "postgresql://postgres:123456@localhost:5432/it_blog"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Security (ephemeral per-process secret if SECRET_KEY env var is not configured)
    SECRET_KEY: str = Field(default_factory=lambda: secrets.token_urlsafe(48))
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, list):
            return v
        return []

    # First Superuser
    FIRST_SUPERUSER_EMAIL: str = "admin@itblog.dev"
    FIRST_SUPERUSER_USERNAME: str = "admin"
    FIRST_SUPERUSER_PASSWORD: str = "AdminPassword123!"
    DEFAULT_USER_EMAIL: str = "hoang.dev@itblog.vn"
    DEFAULT_USER_USERNAME: str = "hoang_dev"
    DEFAULT_USER_PASSWORD: str = "DevPassword123!"
    DEFAULT_USER_NAME: str = "Nguyễn Văn Hoàng"

    # Gmail SMTP / Email Settings
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    EMAILS_FROM_EMAIL: Optional[str] = None
    EMAILS_FROM_NAME: str = "IT Blog"
    EMAIL_RESET_TOKEN_EXPIRE_MINUTES: int = 10
    EMAIL_VERIFY_TOKEN_EXPIRE_HOURS: int = 24

    # Google Gemini AI Settings (Multi-key pool)
    GEMINI_API_KEYS: Union[List[str], str] = []
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-3.1-flash-lite"
    # OAuth 2.0 Credentials
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    FACEBOOK_APP_ID: Optional[str] = None
    FACEBOOK_APP_SECRET: Optional[str] = None
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/auth/google/callback"
    GIPHY_API_KEY: Optional[str] = None
    FRONTEND_URL: str = "http://localhost:5173"

    @field_validator("GOOGLE_CLIENT_ID", mode="before")
    @classmethod
    def assemble_google_client_id(cls, v: Optional[str]) -> Optional[str]:
        if v:
            return v
        try:
            cred_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "credentials", "google_client_secret.json")
            if os.path.exists(cred_path):
                with open(cred_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    return data.get("web", {}).get("client_id")
        except Exception:
            pass
        return v

    @field_validator("GOOGLE_CLIENT_SECRET", mode="before")
    @classmethod
    def assemble_google_client_secret(cls, v: Optional[str]) -> Optional[str]:
        if v:
            return v
        try:
            cred_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "credentials", "google_client_secret.json")
            if os.path.exists(cred_path):
                with open(cred_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    return data.get("web", {}).get("client_secret")
        except Exception:
            pass
        return v


    @field_validator("GEMINI_API_KEYS", mode="before")
    @classmethod
    def assemble_gemini_keys(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if not v.strip():
                return []
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            # Split by comma, semicolon or newline
            return [k.strip() for k in v.replace("\n", ",").replace(";", ",").split(",") if k.strip()]
        elif isinstance(v, list):
            return [str(k).strip() for k in v if str(k).strip()]
        return []


settings = Settings()
