"""
CourseForge — Migration & Seed Script.

Runs Alembic migrations to head, then seeds default company + admin.
Designed to run as a one-shot Kubernetes Job before new pods roll out.

Usage:
    python scripts/migrate_and_seed.py

Environment variables required (same as the main app):
    DB_TYPE / DATABASE_URL / DB_HOST / DB_USER / DB_PASSWORD / DB_NAME
    DEFAULT_ADMIN_USERNAME / DEFAULT_ADMIN_PASSWORD / DEFAULT_ADMIN_EMAIL
    DEFAULT_COMPANY_NAME
"""

import asyncio
import sys
import os

# Ensure the project root is on sys.path when run directly
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()


def run_migrations() -> None:
    """Apply all pending Alembic migrations."""
    print("[Migrate] Running alembic upgrade head...")
    from alembic.config import Config
    from alembic import command as alembic_command

    alembic_cfg = Config(
        os.path.join(os.path.dirname(os.path.dirname(__file__)), "alembic.ini")
    )
    alembic_command.upgrade(alembic_cfg, "head")
    print("[Migrate] Migrations applied successfully.")


async def run_seed() -> None:
    """Seed default company and admin user if they don't exist."""
    from app.db.seed import seed_defaults
    await seed_defaults()


def main() -> None:
    print("[Migrate+Seed] Starting...")
    try:
        run_migrations()
    except Exception as exc:
        print(f"[Migrate+Seed] Migration failed: {exc}", file=sys.stderr)
        sys.exit(1)

    try:
        asyncio.run(run_seed())
    except Exception as exc:
        print(f"[Migrate+Seed] Seed failed: {exc}", file=sys.stderr)
        sys.exit(1)

    print("[Migrate+Seed] Done. Database is ready.")


if __name__ == "__main__":
    main()
