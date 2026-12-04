"""
Database Configuration
"""

from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pydantic_settings import BaseSettings
from typing import Generator, Optional
import logging

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    """Application Settings"""
    
    # Database
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/ideaplatform"
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Application
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]
    
    # AI Provider Keys
    # AI_PROVIDER: cloudru | gigachat | openai | anthropic | cohere | mock
    AI_PROVIDER: str = "cloudru"
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    COHERE_API_KEY: str = ""

    # cloud.ru Foundation Models (OpenAI-compatible API)
    # https://cloud.ru/docs/foundation-models/ug/topics/quickstart
    # Get an API key in console.cloud.ru -> AI Factory -> Foundation Models.
    CLOUDRU_API_KEY: str = ""
    CLOUDRU_BASE_URL: str = "https://foundation-models.api.cloud.ru/v1"
    CLOUDRU_MODEL: str = "GigaChat/GigaChat-4-708B-A41"
    CLOUDRU_TEMPERATURE: float = 0.5
    CLOUDRU_MAX_TOKENS: int = 4096
    # Optional routing preference passed as extra_body={"provider": {"sort": ...}}.
    # Use "price" for the cheapest available provider or leave empty to disable.
    CLOUDRU_PROVIDER_SORT: str = "price"
    CLOUDRU_TIMEOUT: float = 120.0
    CLOUDRU_VERIFY_SSL: bool = True
    # False = ignore HTTP(S)_PROXY and connect to cloud.ru directly.
    # Set True if cloud.ru is only reachable through a VPN/proxy.
    CLOUDRU_TRUST_ENV: bool = False

    # Sber GigaChat (https://developers.sber.ru/portal/products/gigachat)
    # CLIENT_ID + CLIENT_SECRET are the base64 "Authorization key" pair
    # from the GigaChat Studio project settings.
    GIGACHAT_CLIENT_ID: str = ""
    GIGACHAT_CLIENT_SECRET: str = ""
    GIGACHAT_SCOPE: str = "GIGACHAT_API_PERS"
    GIGACHAT_MODEL: str = "GigaChat"
    # GigaChat uses the Russian Ministry of Digital Development CA.
    # Keep False for local dev, set to True in production with a CA bundle.
    GIGACHAT_VERIFY_SSL: bool = False
    # If a provider fails or has no credentials, fall back to the offline mock.
    AI_FALLBACK_TO_MOCK: bool = True
    
    # Database Pool
    DB_POOL_SIZE: int = 5
    DB_MAX_OVERFLOW: int = 10
    DB_POOL_RECYCLE: int = 3600
    
    # Rate Limiting
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_PER_MINUTE: int = 60
    
    # Email/SMTP
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = "noreply@ideaplatform.com"
    
    class Config:
        env_file = ".env"
        extra = "ignore"  # Игнорировать лишние поля из .env


# Загрузка настроек
try:
    settings = Settings()
    logger.info("✅ Settings loaded successfully")
except Exception as e:
    logger.error(f"❌ Failed to load settings: {e}")
    raise


# Backwards-compatible alias used by alembic/env.py and external tooling
SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL


# Создание движка БД
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=settings.DB_POOL_SIZE,
    max_overflow=settings.DB_MAX_OVERFLOW,
    pool_recycle=settings.DB_POOL_RECYCLE,
    echo=False
)

# Создание фабрики сессий
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Базовый класс для моделей
Base = declarative_base()


def get_db() -> Generator:
    """
    Dependency для получения сессии БД
    
    Yields:
        Session: SQLAlchemy сессия
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_db_connection() -> bool:
    """
    Проверка подключения к БД
    
    Returns:
        bool: True если подключение успешно
    """
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("✅ Database connection successful")
        return True
    except Exception as e:
        logger.error(f"❌ Database connection failed: {e}")
        return False


def close_db_connections():
    """Закрытие всех подключений к БД"""
    try:
        engine.dispose()
        logger.info("✅ Database connections closed")
    except Exception as e:
        logger.error(f"❌ Error closing database connections: {e}")


def init_db():
    """Инициализация БД - создание всех таблиц"""
    try:
        from app import models  # Импорт всех моделей
        Base.metadata.create_all(bind=engine)
        logger.info("✅ Database tables created")
    except Exception as e:
        logger.error(f"❌ Error creating tables: {e}")
        raise
