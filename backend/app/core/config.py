from pydantic_settings import BaseSettings
from typing import List
import os
from pathlib import Path

# Get the backend directory
BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
ENV_FILE = BACKEND_DIR / ".env"


class Settings(BaseSettings):
    # API Settings
    API_V1_STR: str = "/api"
    PROJECT_NAME: str = "StudyAbroad.com"

    # Database
    DATABASE_URL: str

    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    @property
    def allowed_origins_list(self) -> List[str]:
        """Convert comma-separated string to list."""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]

    # OpenAI
    OPENAI_API_KEY: str

    # Environment
    ENVIRONMENT: str = "development"

    # RAG Agent
    RAG_AGENT_PATH: str = "../simple_weather_agent"
    CHROMA_DB_DIR: str = "../simple_weather_agent/chroma_db"

    # Debug Mode
    DEBUG_AGENT: bool = False

    @property
    def is_debug_mode(self) -> bool:
        """Check if debug mode is enabled."""
        return self.DEBUG_AGENT

    class Config:
        env_file = str(ENV_FILE)
        env_file_encoding = 'utf-8'
        case_sensitive = True
        extra = 'ignore'


settings = Settings()
