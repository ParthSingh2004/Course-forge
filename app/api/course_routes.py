"""
CourseForge — Course CRUD API routes.

All endpoints require authentication.  Courses are scoped to the
authenticated user (authors see only their own courses).

Endpoints:
  GET    /api/courses        — List courses for the current user
  POST   /api/courses        — Create a new course
  GET    /api/courses/{id}   — Get a single course by ID
  PUT    /api/courses/{id}   — Update a course (title / authoring state)
  DELETE /api/courses/{id}   — Soft-delete a course
"""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db.models import Course, User
from app.auth.auth import get_current_user

course_router = APIRouter(prefix="/courses", tags=["Courses"])


# ── Request / Response schemas ──────────────────────────────────────────────
class CourseCreateRequest(BaseModel):
    title: str = Field("Untitled Course", max_length=500)
    authoring_state: Optional[Dict[str, Any]] = None


class CourseUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, max_length=500)
    authoring_state: Optional[Dict[str, Any]] = None


class CourseResponse(BaseModel):
    id: str
    title: str
    authoring_state: Optional[Dict[str, Any]]
    user_id: str
    company_id: str
    is_deleted: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CourseListResponse(BaseModel):
    courses: List[CourseResponse]
    total: int


# ── Routes ──────────────────────────────────────────────────────────────────

@course_router.get("", response_model=CourseListResponse)
async def list_courses(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all non-deleted courses belonging to the current user's company."""
    result = await db.execute(
        select(Course)
        .where(
            and_(
                Course.company_id == current_user.company_id,
                Course.is_deleted == False,  # noqa: E712
            )
        )
        .order_by(Course.updated_at.desc())
    )
    courses = result.scalars().all()

    return CourseListResponse(
        courses=[
            CourseResponse(
                id=c.id,
                title=c.title,
                authoring_state=c.authoring_state,
                user_id=c.user_id,
                company_id=c.company_id,
                is_deleted=c.is_deleted,
                created_at=c.created_at,
                updated_at=c.updated_at,
            )
            for c in courses
        ],
        total=len(courses),
    )


@course_router.post("", response_model=CourseResponse, status_code=201)
async def create_course(
    body: CourseCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new course for the current user."""
    course = Course(
        title=body.title.strip() or "Untitled Course",
        authoring_state=body.authoring_state,
        user_id=current_user.id,
        company_id=current_user.company_id,
    )
    db.add(course)
    await db.flush()

    return CourseResponse(
        id=course.id,
        title=course.title,
        authoring_state=course.authoring_state,
        user_id=course.user_id,
        company_id=course.company_id,
        is_deleted=course.is_deleted,
        created_at=course.created_at,
        updated_at=course.updated_at,
    )


@course_router.get("/{course_id}", response_model=CourseResponse)
async def get_course(
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single course by ID (must belong to current user)."""
    result = await db.execute(
        select(Course).where(
            and_(
                Course.id == course_id,
                Course.company_id == current_user.company_id,
                Course.is_deleted == False,  # noqa: E712
            )
        )
    )
    course = result.scalar_one_or_none()

    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )

    return CourseResponse(
        id=course.id,
        title=course.title,
        authoring_state=course.authoring_state,
        user_id=course.user_id,
        company_id=course.company_id,
        is_deleted=course.is_deleted,
        created_at=course.created_at,
        updated_at=course.updated_at,
    )


@course_router.put("/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: str,
    body: CourseUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update a course's title and/or authoring state."""
    result = await db.execute(
        select(Course).where(
            and_(
                Course.id == course_id,
                Course.company_id == current_user.company_id,
                Course.is_deleted == False,  # noqa: E712
            )
        )
    )
    course = result.scalar_one_or_none()

    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )

    if body.title is not None:
        course.title = body.title.strip() or "Untitled Course"
    if body.authoring_state is not None:
        course.authoring_state = body.authoring_state

    course.updated_at = datetime.now(timezone.utc)
    await db.flush()

    return CourseResponse(
        id=course.id,
        title=course.title,
        authoring_state=course.authoring_state,
        user_id=course.user_id,
        company_id=course.company_id,
        is_deleted=course.is_deleted,
        created_at=course.created_at,
        updated_at=course.updated_at,
    )


@course_router.delete("/{course_id}")
async def delete_course(
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Soft-delete a course (sets is_deleted = True)."""
    result = await db.execute(
        select(Course).where(
            and_(
                Course.id == course_id,
                Course.company_id == current_user.company_id,
                Course.is_deleted == False,  # noqa: E712
            )
        )
    )
    course = result.scalar_one_or_none()

    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )

    course.is_deleted = True
    course.updated_at = datetime.now(timezone.utc)
    await db.flush()

    return {"message": "Course deleted successfully", "id": course_id}
