"""
PulseWire AI — FastAPI Backend Entry Point
Member 2: Backend Core
"""

import logging
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.connection import connect_db, close_db
from routes.webhook import router as webhook_router
from routes.workflows import router as workflow_router
from routes.articles import router as articles_router
from routes.posts import router as posts_router

# ---------------------------------------------------------------------------
# Logging configuration
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s — %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("pulsewire")

# ---------------------------------------------------------------------------
# App factory
# ---------------------------------------------------------------------------
app = FastAPI(
    title="PulseWire AI",
    description=(
        "Autonomous AI Journalism & Multi-Platform Publishing Pipeline. "
        "Backend API for orchestrating multi-agent news workflows."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ---------------------------------------------------------------------------
# CORS — allow all origins during development / hackathon
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Database lifecycle events
# ---------------------------------------------------------------------------
@app.on_event("startup")
async def startup_event():
    logger.info("🚀 PulseWire AI backend starting up …")
    await connect_db()
    logger.info("✅ MongoDB Atlas connected")


@app.on_event("shutdown")
async def shutdown_event():
    logger.info("🛑 PulseWire AI backend shutting down …")
    await close_db()


# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(webhook_router, prefix="/webhook", tags=["Webhook"])
app.include_router(workflow_router, prefix="",        tags=["Workflows"])
app.include_router(articles_router, prefix="",        tags=["Articles"])
app.include_router(posts_router,    prefix="",        tags=["Posts"])


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------
@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "PulseWire AI",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok"}


# ---------------------------------------------------------------------------
# Dev runner
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
