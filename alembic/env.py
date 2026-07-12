"""
Alembic migration environment — async-aware for SQLAlchemy 2.x.

This env.py is called by Alembic at migration time.  It reads the
DATABASE_URL from the environment (same logic as app/db/database.py)
and runs migrations asynchronously using the asyncio event loop.

Usage:
    # Generate a new migration after changing app/db/models.py:
    alembic revision --autogenerate -m "describe_change"

    # Apply all pending migrations:
    alembic upgrade head

    # Roll back one step:
    alembic downgrade -1
"""

import asyncio
import os
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.ext.asyncio import create_async_engine

from alembic import context
from dotenv import load_dotenv

# ── Load .env so DATABASE_URL and DB_* vars are available ──────────────────
load_dotenv()

# ── Alembic config object ───────────────────────────────────────────────────
config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# ── Import models so autogenerate can detect schema changes ─────────────────
from app.db.models import Base  # noqa: E402

target_metadata = Base.metadata


# ── Resolve DATABASE_URL (mirrors app/db/database.py logic) ────────────────
def _get_database_url() -> str:
    url = os.getenv("DATABASE_URL")
    if url:
        return url
    db_type = os.getenv("DB_TYPE", "sqlite")
    if db_type == "sqlite":
        return "sqlite+aiosqlite:///./courseforge.db"
    import urllib.parse
    user = urllib.parse.quote_plus(os.getenv("DB_USER", "root"))
    password = urllib.parse.quote_plus(os.getenv("DB_PASSWORD", ""))
    host = os.getenv("DB_HOST", "localhost")
    port = os.getenv("DB_PORT", "3306")
    name = os.getenv("DB_NAME", "courseforge")
    return f"mysql+aiomysql://{user}:{password}@{host}:{port}/{name}"


DATABASE_URL = _get_database_url()


# ── Offline mode (generate SQL without connecting) ──────────────────────────
def run_migrations_offline() -> None:
    """Emit migration SQL to stdout without a live DB connection."""
    context.configure(
        url=DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


# ── Online mode (connect and apply migrations) ──────────────────────────────
def do_run_migrations(connection):
    context.configure(connection=connection, target_metadata=target_metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Create an async engine and run migrations inside it."""
    connargs = {}
    if DATABASE_URL.startswith("sqlite"):
        connargs["connect_args"] = {"check_same_thread": False}

    engine = create_async_engine(DATABASE_URL, poolclass=pool.NullPool, **connargs)
    async with engine.begin() as conn:
        await conn.run_sync(do_run_migrations)
    await engine.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


# ── Entry point ─────────────────────────────────────────────────────────────
if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
