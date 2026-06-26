"""
CourseForge — Database seed script.

Creates a default company and admin user on first run so the platform
is immediately usable after deployment.

Run automatically on startup via main.py lifespan, or manually:
    python -m app.db.seed
"""

import os
import asyncio
from sqlalchemy import select
from app.db.database import async_session, init_db
from app.db.models import Company, User
from app.auth.auth import hash_password


# ── Default credentials (override via environment) ──────────────────────────
DEFAULT_ADMIN_USERNAME = os.getenv("DEFAULT_ADMIN_USERNAME", "admin")
DEFAULT_ADMIN_PASSWORD = os.getenv("DEFAULT_ADMIN_PASSWORD", "admin123")
DEFAULT_ADMIN_EMAIL = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@courseforge.io")
DEFAULT_COMPANY_NAME = os.getenv("DEFAULT_COMPANY_NAME", "CourseForge")


async def seed_defaults():
    """
    Seed the database with a default company and admin user
    if they don't already exist.
    """
    async with async_session() as session:
        try:
            # ── Check / create default company ──────────────────────────
            result = await session.execute(
                select(Company).where(Company.slug == "default")
            )
            company = result.scalar_one_or_none()

            if company is None:
                company = Company(
                    name=DEFAULT_COMPANY_NAME,
                    slug="default",
                )
                session.add(company)
                await session.flush()
                print(f"[Seed] Created default company: {company.name}")
            else:
                print(f"[Seed] Default company already exists: {company.name}")

            # ── Check / create admin user ───────────────────────────────
            result = await session.execute(
                select(User).where(User.username == DEFAULT_ADMIN_USERNAME)
            )
            admin = result.scalar_one_or_none()

            if admin is None:
                admin = User(
                    username=DEFAULT_ADMIN_USERNAME,
                    email=DEFAULT_ADMIN_EMAIL,
                    hashed_password=hash_password(DEFAULT_ADMIN_PASSWORD),
                    full_name="Admin User",
                    role="super_admin",
                    company_id=company.id,
                )
                session.add(admin)
                await session.flush()
                print(f"[Seed] Created admin user: {admin.username} / {DEFAULT_ADMIN_PASSWORD}")
            else:
                print(f"[Seed] Admin user already exists: {admin.username}")

            await session.commit()

        except Exception as e:
            await session.rollback()
            print(f"[Seed] Error during seeding: {e}")
            raise


# Allow running as a standalone script
if __name__ == "__main__":
    asyncio.run(seed_defaults())
