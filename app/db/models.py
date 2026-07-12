"""
CourseForge — SQLAlchemy ORM models.

Defines the three core tables:
  • companies  — organizational tenants
  • users      — authenticated users (belong to a company)
  • courses    — authored SCORM courses (belong to a user + company)
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    JSON,
)
from sqlalchemy.orm import DeclarativeBase, relationship


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _new_uuid() -> str:
    return str(uuid.uuid4())


# ── Base class ──────────────────────────────────────────────────────────────
class Base(DeclarativeBase):
    pass


# ── Companies ───────────────────────────────────────────────────────────────
class Company(Base):
    __tablename__ = "companies"

    id         = Column(String(36), primary_key=True, default=_new_uuid)
    name       = Column(String(255), nullable=False)
    slug       = Column(String(100), unique=True, nullable=False, index=True)
    logo_url   = Column(Text, nullable=True)
    is_active  = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    # relationships
    users   = relationship("User", back_populates="company", lazy="selectin")
    courses = relationship("Course", back_populates="company", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Company id={self.id!r} name={self.name!r}>"


# ── Users ───────────────────────────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id              = Column(String(36), primary_key=True, default=_new_uuid)
    company_id      = Column(
        String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False
    )
    username        = Column(String(100), unique=True, nullable=False, index=True)
    email           = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name       = Column(String(255), nullable=True)
    role            = Column(
        String(20), nullable=False, default="author"
    )  # admin | author
    is_active       = Column(Boolean, default=True, nullable=False)
    created_at      = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    last_login      = Column(DateTime(timezone=True), nullable=True)

    # relationships
    company = relationship("Company", back_populates="users")
    courses = relationship("Course", back_populates="owner", lazy="selectin")

    __table_args__ = (
        Index("ix_users_company_role", "company_id", "role"),
    )

    def __repr__(self) -> str:
        return f"<User id={self.id!r} username={self.username!r}>"


# ── Courses ─────────────────────────────────────────────────────────────────
class Course(Base):
    __tablename__ = "courses"

    id              = Column(String(36), primary_key=True, default=_new_uuid)
    user_id         = Column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    company_id      = Column(
        String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False
    )
    title           = Column(String(500), nullable=False, default="Untitled Course")
    authoring_state = Column(JSON, nullable=True)
    is_deleted      = Column(Boolean, default=False, nullable=False)
    created_at      = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at      = Column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False
    )

    # relationships
    owner   = relationship("User", back_populates="courses")
    company = relationship("Company", back_populates="courses")

    __table_args__ = (
        Index("ix_courses_user_active", "user_id", "is_deleted"),
        Index("ix_courses_company_active", "company_id", "is_deleted"),
    )

    def __repr__(self) -> str:
        return f"<Course id={self.id!r} title={self.title!r}>"


# ── Jobs ────────────────────────────────────────────────────────────────────
class Job(Base):
    """
    Represents an async background task (file parsing, export, AI generation).
    Lifecycle: pending → running → completed | failed
    """
    __tablename__ = "jobs"

    id          = Column(String(36), primary_key=True, default=_new_uuid)
    job_type    = Column(
        String(50), nullable=False
    )  # upload_pdf | upload_pptx | upload_scorm | export_scorm | export_scorm_2004 | ai_generate_course
    status      = Column(
        String(20), nullable=False, default="pending"
    )  # pending | running | completed | failed
    user_id     = Column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    result_ref  = Column(Text, nullable=True)   # media_id or storage key of result blob
    error       = Column(Text, nullable=True)   # error message on failure
    progress    = Column(String(10), nullable=False, default="0")  # 0-100 as string
    created_at  = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at  = Column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False
    )

    __table_args__ = (
        Index("ix_jobs_status", "status"),
        Index("ix_jobs_user_id", "user_id"),
    )

    def __repr__(self) -> str:
        return f"<Job id={self.id!r} type={self.job_type!r} status={self.status!r}>"

