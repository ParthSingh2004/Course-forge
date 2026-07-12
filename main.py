from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.routes import router  
from app.auth.auth_routes import auth_router
from app.api.course_routes import course_router
from app.api.admin_routes import admin_router
from contextlib import asynccontextmanager
import logging
import os

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ── Application lifespan ────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Startup / shutdown lifecycle hook.

    What runs here:
      - DB tables are created if they don't exist (dev convenience).
        In production, run ``alembic upgrade head`` via the K8s migrate Job
        before deploying a new pod version.
      - Default company + admin are seeded once if missing (idempotent).
      - Media storage backend is initialised (local dir or S3 bucket).

    NOTE: In a multi-pod deployment, both init_db() and seed_defaults()
    are still safe to run on every pod because they are fully idempotent
    (CREATE TABLE IF NOT EXISTS / INSERT IF NOT EXISTS).  The risk of a
    concurrent race on the very first ever deployment is low and benign
    (the unique constraint on username/slug will reject the duplicate).
    For truly safe zero-race migrations, use the K8s migrate Job.
    """
    # ── Database ──────────────────────────────────────────────────────────
    from app.db.database import init_db
    from app.db.seed import seed_defaults
    await init_db()
    await seed_defaults()

    # ── Media storage backend ─────────────────────────────────────────────
    from app.media.storage import get_storage
    storage = get_storage()
    backend_type = os.getenv("MEDIA_BACKEND", "local")
    logger.info("Media backend initialised: %s", backend_type)

    yield

    logger.info("CourseForge API shutting down.")


# ── FastAPI app ─────────────────────────────────────────────────────────────
app = FastAPI(title="CourseForge API", version="1.0.0", lifespan=lifespan)


# ── CORS ────────────────────────────────────────────────────────────────────
default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://course-forge-frontend.onrender.com",
]

extra_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]

allowed_origins = list(dict.fromkeys(default_origins + extra_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.onrender\.com",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# NOTE: The /media static mount has been removed.
# Media files are now served through /api/media/{media_id} which reads from
# the configured backend (local filesystem in dev, S3/MinIO in production).
# This means all media access goes through the FastAPI process, which is safe
# for multi-pod deployments regardless of which pod receives the request.


# ── Routers ─────────────────────────────────────────────────────────────────
app.include_router(router, prefix="/api") 
app.include_router(auth_router, prefix="/api")
app.include_router(course_router, prefix="/api")
app.include_router(admin_router, prefix="/api")


# ── Health & Status Endpoints ───────────────────────────────────────────────

@app.get("/", tags=["Status"])
async def root_status():
    """Root status check — always returns 200 if the process is alive."""
    return {"status": "online", "message": "CourseForge Backend is running!"}


@app.get("/healthz", tags=["Health"])
async def healthz():
    """
    Liveness probe for Kubernetes.

    Returns 200 as long as the process is alive and the event loop is
    running.  Kubernetes will restart the pod if this returns non-200.
    """
    return JSONResponse({"status": "alive"})


@app.get("/readyz", tags=["Health"])
async def readyz():
    """
    Readiness probe for Kubernetes.

    Returns 200 only when the application can serve traffic:
      - Database is reachable
    Kubernetes will stop routing traffic to the pod if this returns non-200.
    """
    from app.db.database import async_session
    from sqlalchemy import text
    try:
        async with async_session() as session:
            await session.execute(text("SELECT 1"))
        return JSONResponse({"status": "ready"})
    except Exception as exc:
        logger.warning("Readiness check failed: %s", exc)
        return JSONResponse(
            {"status": "not ready", "reason": str(exc)},
            status_code=503,
        )


@app.get("/startupz", tags=["Health"])
async def startupz():
    """
    Startup probe for Kubernetes.

    Mirrors /readyz but is only checked during the startup window.
    Once it returns 200, Kubernetes switches to liveness/readiness probes.
    """
    return await readyz()
