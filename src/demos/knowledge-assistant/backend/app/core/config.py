from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Reads .env (or real environment variables) and stops at start-up if one is missing."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    jwt_secret: str
    llm_model: str = "claude-opus-5-6"
    requests_per_minute: int = 20


settings = Settings()
