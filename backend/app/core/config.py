from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "TeachBlog API"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"
    secret_key: str = "change-me-in-production"
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/teachblog"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    cors_origins: list[str] = [
        "http://localhost:5151",
        "http://127.0.0.1:5151",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    upload_dir: str = "uploads"
    default_admin_email: str = "admin@teachblog.com"
    default_admin_password: str = "Admin@12345"
    deepseek_base_url: str = "https://api.deepseek.com"
    deepseek_api_key: str | None = None
    deepseek_model: str = "deepseek-chat"
    assistant_name: str = "Snail Bot"
    whatsapp_number: str = "923470983567"
    google_client_id: str | None = None

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, list):
            return value
        return [item.strip() for item in value.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
