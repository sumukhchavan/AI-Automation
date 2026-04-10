"""
AgriForge AI — FastAPI entry point.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import create_tables
from app.routers import plan, adapt, dashboard, simulate


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    create_tables()
    yield


app = FastAPI(
    title="AgriForge AI",
    description="Autonomous Small-Farm Orchestrator for Karnataka smallholder farmers",
    version="1.0.0",
    lifespan=lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(plan.router,      prefix="/api", tags=["Plan"])
app.include_router(adapt.router,     prefix="/api", tags=["Adapt"])
app.include_router(dashboard.router, prefix="/api", tags=["Dashboard"])
app.include_router(simulate.router,  prefix="/api", tags=["Simulate"])


@app.get("/api/health", tags=["Health"])
async def health():
    return {"status": "ok", "service": "AgriForge AI", "version": "1.0.0"}
