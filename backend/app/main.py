"""
Main Application Entry Point

FastAPI application with:
- Database connection management
- CORS configuration
- API routers
- Middleware (logging, security, rate limiting)
- Error handling
- Health checks
- API documentation
"""

import logging
from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import text

from app.database import (
    Base,
    check_db_connection,
    close_db_connections,
    engine,
    settings,
)
from app.routers import ai, analytics, auth, ideas, projects, teams, validation

# ==================== Logging Configuration ====================

logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("app.log"),
        logging.StreamHandler(),
    ],
)

logger = logging.getLogger(__name__)


# ==================== Rate Limiting ====================

limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["60/minute"] if settings.RATE_LIMIT_ENABLED else []
)


# ==================== Lifespan Events ====================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.
    Handles startup and shutdown events.
    """
    # Startup
    logger.info("🚀 Starting Idea Platform API...")
    
    # Check database connection
    if not check_db_connection():
        logger.error("❌ Database connection failed!")
        raise Exception("Database connection failed")
    
    logger.info("✅ Database connection established")
    
    # Create tables (ONLY for development)
    # In production, use Alembic migrations
    if settings.ENVIRONMENT == "development":
        logger.warning("⚠️  Creating database tables (development mode)")
        Base.metadata.create_all(bind=engine)
    
    # Initialize services
    try:
        from app.llm_service import llm_service
        logger.info("✅ LLM services initialized")
    except Exception as e:
        logger.warning(f"⚠️  LLM services not available: {e}")
    
    logger.info("✅ Application startup complete")
    
    yield  # Application is running
    
    # Shutdown
    logger.info("🔄 Shutting down Idea Platform API...")
    close_db_connections()
    logger.info("✅ Shutdown complete")


# ==================== FastAPI Application ====================

app = FastAPI(
    title="Idea Management Platform API",
    description="""
    🚀 **Idea Management Platform**
    
    A comprehensive platform for:
    - 💡 Idea generation and management
    - 🤖 AI-powered idea analysis
    - 👥 Team collaboration
    - 📊 Analytics and insights
    - 🎯 Project tracking
    
    ## Features
    - cloud.ru Foundation Models (GigaChat) powered idea generation
    - Direct Sber GigaChat API as an alternative provider
    - Optional OpenAI / Anthropic / Cohere providers
    - Offline mock provider (no API keys required)
    - Real-time collaboration
    - Advanced analytics
    - Role-based access control
    - Email notifications
    
    ## Authentication
    Use Bearer token authentication. Get your token from `/api/auth/login`.
    """,
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,  # Hide docs in production
    redoc_url="/redoc" if settings.DEBUG else None,
    openapi_url="/openapi.json" if settings.DEBUG else None,
    lifespan=lifespan,
)

# Attach rate limiter to app
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# ==================== Middleware ====================

# CORS (Cross-Origin Resource Sharing)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Total-Count", "X-Page", "X-Per-Page"],
)

# GZip compression for responses
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Trusted host protection
if settings.ENVIRONMENT == "production":
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=["yourdomain.com", "*.yourdomain.com"]
    )


# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all incoming requests."""
    start_time = datetime.utcnow()
    
    # Log request
    logger.info(
        f"📥 {request.method} {request.url.path} "
        f"(client: {request.client.host})"
    )
    
    # Process request
    response = await call_next(request)
    
    # Calculate duration
    duration = (datetime.utcnow() - start_time).total_seconds()
    
    # Log response
    logger.info(
        f"📤 {request.method} {request.url.path} "
        f"→ {response.status_code} ({duration:.3f}s)"
    )
    
    # Add custom headers
    response.headers["X-Process-Time"] = str(duration)
    response.headers["X-API-Version"] = "1.0.0"
    
    return response


# Security headers middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Add security headers to all responses."""
    response = await call_next(request)
    
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    
    if settings.ENVIRONMENT == "production":
        response.headers["Content-Security-Policy"] = "default-src 'self'"
    
    return response


# ==================== Exception Handlers ====================

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors with detailed messages."""
    logger.warning(f"Validation error on {request.url.path}: {exc.errors()}")
    
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Validation error",
            "errors": exc.errors(),
        },
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle all uncaught exceptions."""
    logger.error(
        f"Unhandled exception on {request.method} {request.url.path}: {exc}",
        exc_info=True
    )
    
    # Don't expose internal errors in production
    if settings.ENVIRONMENT == "production":
        detail = "Internal server error"
    else:
        detail = str(exc)
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": detail},
    )


# ==================== API Routers ====================

# Authentication
app.include_router(
    auth.router,
    prefix="/api/auth",
    tags=["🔐 Authentication"]
)

# Ideas
app.include_router(
    ideas.router,
    prefix="/api/ideas",
    tags=["💡 Ideas"]
)

# Projects
app.include_router(
    projects.router,
    prefix="/api/projects",
    tags=["🎯 Projects"]
)

# Teams
app.include_router(
    teams.router,
    prefix="/api/teams",
    tags=["👥 Teams"]
)

# AI (cloud.ru Foundation Models / GigaChat)
app.include_router(
    ai.router,
    prefix="/api/ai",
    tags=["🤖 AI"]
)

# Public validation landing pages (no authentication)
app.include_router(
    validation.router,
    prefix="/api/validate",
    tags=["🧪 Validation"]
)

# Analytics
app.include_router(
    analytics.router,
    prefix="/api/analytics",
    tags=["📊 Analytics"]
)


# ==================== Root Endpoints ====================

@app.get("/", tags=["Root"])
@limiter.limit("10/minute")
async def read_root(request: Request):
    """
    API root endpoint with basic information.
    """
    return {
        "message": "🚀 Idea Management Platform API",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
        "documentation": "/docs" if settings.DEBUG else "Contact admin for docs",
        "status": "operational",
        "endpoints": {
            "health": "/health",
            "auth": "/api/auth",
            "ideas": "/api/ideas",
            "projects": "/api/projects",
            "teams": "/api/teams",
            "analytics": "/api/analytics",
        },
    }


@app.get("/health", tags=["Root"])
async def health_check():
    """
    Health check endpoint for monitoring.
    
    Returns application and database health status.
    """
    db_healthy = check_db_connection()
    
    health_status = {
        "status": "healthy" if db_healthy else "unhealthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT,
        "database": {
            "status": "connected" if db_healthy else "disconnected",
            "type": "postgresql",
        },
        "services": {
            "api": "operational",
        },
    }
    
    # Check LLM services
    try:
        from app.llm_service import llm_service
        health_status["services"]["cloudru"] = (
            "configured"
            if llm_service.cloudru_client_ready
            else "not_configured (mock fallback)"
        )
        health_status["services"]["gigachat"] = (
            "configured"
            if llm_service.gigachat_client_ready
            else "not_configured (mock fallback)"
        )
        health_status["services"]["openai"] = "available" if llm_service.openai_client else "unavailable"
        health_status["services"]["anthropic"] = "available" if llm_service.anthropic_client else "unavailable"
        health_status["services"]["cohere"] = "available" if llm_service.cohere_client else "unavailable"
        health_status["services"]["mock"] = "available"
    except Exception:
        health_status["services"]["llm"] = "unavailable"
    
    status_code = status.HTTP_200_OK if db_healthy else status.HTTP_503_SERVICE_UNAVAILABLE
    
    return JSONResponse(content=health_status, status_code=status_code)


@app.get("/info", tags=["Root"])
async def app_info():
    """
    Application information endpoint.
    """
    return {
        "name": "Idea Management Platform",
        "version": "1.0.0",
        "description": "AI-powered idea generation and management platform",
        "environment": settings.ENVIRONMENT,
        "debug": settings.DEBUG,
        "features": [
            "cloud.ru Foundation Models (GigaChat) powered idea generation",
            "Direct Sber GigaChat provider",
            "Multi-provider LLM support",
            "Offline mock provider",
            "Team collaboration",
            "Project management",
            "Advanced analytics",
            "Real-time updates",
        ],
        "providers": {
            "cloudru": bool(settings.CLOUDRU_API_KEY),
            "gigachat": bool(
                settings.GIGACHAT_CLIENT_ID and settings.GIGACHAT_CLIENT_SECRET
            ),
            "openai": bool(settings.OPENAI_API_KEY),
            "anthropic": bool(settings.ANTHROPIC_API_KEY),
            "cohere": bool(settings.COHERE_API_KEY),
            "mock": True,
        },
    }


# ==================== Development Only ====================

if settings.DEBUG:
    @app.get("/debug/routes", tags=["Debug"])
    async def list_routes():
        """List all registered routes (debug only)."""
        routes = []
        for route in app.routes:
            if hasattr(route, "methods"):
                routes.append({
                    "path": route.path,
                    "methods": list(route.methods),
                    "name": route.name,
                })
        return {"routes": routes, "count": len(routes)}
    
    
    @app.get("/debug/settings", tags=["Debug"])
    async def get_settings():
        """Get current settings (debug only, sensitive data hidden)."""
        return {
            "environment": settings.ENVIRONMENT,
            "debug": settings.DEBUG,
            "database": settings.DATABASE_URL.split("@")[1] if "@" in settings.DATABASE_URL else "***",
            "cors_origins": settings.CORS_ORIGINS,
            "rate_limiting": settings.RATE_LIMIT_ENABLED,
        }