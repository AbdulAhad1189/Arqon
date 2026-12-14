from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.logging import setup_logging, logger
from app.core.database import Base, engine
from app.core.config import settings
from app.api.health import router as health_router
from app.api.projects import router as projects_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup logging configuration
    setup_logging()
    logger.info("Starting up Arqon FastAPI Backend...")
    
    # Run database tables synchronization
    logger.info("Synchronizing database schema...")
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables synchronized successfully.")
    except Exception as e:
        logger.error(f"Failed to synchronize database tables: {str(e)}")
        
    yield
    
    logger.info("Shutting down Arqon FastAPI Backend...")

app = FastAPI(
    title="Arqon API",
    description="Backend API for Arqon AI Software Architect",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend API calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Attach API endpoints
app.include_router(health_router, prefix="/api", tags=["System"])
app.include_router(projects_router, prefix="/api", tags=["Projects"])
