from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://user:password@localhost:5435/room_redesigner"
    SECRET_KEY: str = "change-this-secret"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    REDIS_URL: str = "redis://localhost:6379/0"
    STORAGE_ROOT: str = "media"
    API_PREFIX: str = "/api/v1"

    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")

settings = Settings()
