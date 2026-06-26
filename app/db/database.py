"""
CourseForge — Async SQLAlchemy database engine & session factory.

Supports both SQLite (local file) and MySQL (local/cloud server).
Defaults to SQLite (sqlite+aiosqlite:///./courseforge.db) if no MySQL
configuration is active.
"""

import os
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from dotenv import load_dotenv

load_dotenv()

# ── Connection URL ──────────────────────────────────────────────────────────
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    db_type = os.getenv("DB_TYPE", "sqlite")
    if db_type == "sqlite":
        DATABASE_URL = "sqlite+aiosqlite:///./courseforge.db"
    else:
        DB_HOST = os.getenv("DB_HOST", "localhost")
        DB_PORT = os.getenv("DB_PORT", "3306")
        import urllib.parse
        DB_USER = os.getenv("DB_USER", "root")
        DB_PASSWORD = os.getenv("DB_PASSWORD", "")
        DB_NAME = os.getenv("DB_NAME", "courseforge")
        
        encoded_user = urllib.parse.quote_plus(DB_USER)
        encoded_password = urllib.parse.quote_plus(DB_PASSWORD)
        
        DATABASE_URL = (
            f"mysql+aiomysql://{encoded_user}:{encoded_password}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
        )

# ── Engine ──────────────────────────────────────────────────────────────────
# SQLite and MySQL require different connection pooling options
if DATABASE_URL.startswith("sqlite"):
    engine = create_async_engine(
        DATABASE_URL,
        echo=False,              # Set True for SQL debug logs
    )
else:
    from sqlalchemy.pool import AsyncAdaptedQueuePool
    engine = create_async_engine(
        DATABASE_URL,
        poolclass=AsyncAdaptedQueuePool,
        pool_size=3,             # fewer connections = faster startup over VPN
        max_overflow=10,
        pool_recycle=1800,       # recycle connections every 30 min
        pool_pre_ping=False,     # skip extra ping packet per checkout (VPN latency)
        echo=False,
        connect_args={"connect_timeout": 10},  # fail fast if MySQL unreachable
    )

# ── Session factory ─────────────────────────────────────────────────────────
async_session = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


# ── FastAPI dependency ──────────────────────────────────────────────────────
async def get_db():
    """Yield an async database session for use as a FastAPI dependency."""
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


# ── Table creation helper ───────────────────────────────────────────────────
async def init_db():
    """Create all tables defined by the ORM models (for initial setup)."""
    from .models import Base  # noqa: F811 – local import to avoid circular refs
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
