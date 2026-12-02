from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# repo root = backend/app/core/config.py -> parents[3]
ROOT_DIR = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    # One .env at the repo root is shared by backend + frontend.
    # env_ignore_empty: a blank line like `GROQ_API_KEY=` in .env is treated as "not set"
    model_config = SettingsConfigDict(env_file=ROOT_DIR / ".env", env_ignore_empty=True, extra="ignore")

    APP_NAME: str = "MindWell API"
    VERSION: str = "0.1.0"
    DEBUG: bool = False

    # Database (default = local SQLite file, fine for development)
    DATABASE_URL: str = "sqlite+aiosqlite:///./mindwell.db"

    # Auth
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # LLM provider: Groq (only)
    GROQ_API_KEY: str = ""
    LLM_MODEL: str = "openai/gpt-oss-120b"            # normal chat
    LLM_VOICE_MODEL: str = "openai/gpt-oss-20b"       # voice mode (faster)
    # Comma-separated. If the main model fails (retired, no access, rate-limited...) these are tried in order.
    LLM_FALLBACK_MODELS: str = "openai/gpt-oss-20b,llama-3.3-70b-versatile,llama-3.1-8b-instant"
    LLM_MAX_TOKENS: int = 400
    LLM_TIMEOUT_S: float = 30.0


settings = Settings()