from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router  
from app.auth.auth_routes import auth_router
from app.api.course_routes import course_router
from app.api.admin_routes import admin_router
from fastapi.responses import HTMLResponse
from contextlib import asynccontextmanager
import os

# ── Application lifespan: initialise DB on startup ─────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Run once on startup: create tables & seed default data if needed."""
    from app.db.database import init_db
    from app.db.seed import seed_defaults
    await init_db()
    await seed_defaults()
    yield

app = FastAPI(title="CourseForge API", version="1.0.0", lifespan=lifespan)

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

from fastapi.staticfiles import StaticFiles

os.makedirs("media", exist_ok=True)
app.mount("/media", StaticFiles(directory="media"), name="media")

# <-- Tell the app to use our routes
app.include_router(router, prefix="/api") 
app.include_router(auth_router, prefix="/api")
app.include_router(course_router, prefix="/api")
app.include_router(admin_router, prefix="/api")

@app.get("/")
async def root_status():
    return {"status": "online", "message": "CourseForge Backend is running!"}
