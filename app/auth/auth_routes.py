"""
CourseForge — Authentication API routes.

Endpoints:
  POST /api/auth/login           — Authenticate user → JWT token
  POST /api/auth/register        — Create a new user account
  GET  /api/auth/me              — Get current user profile
  POST /api/auth/change-password — Change own password
"""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db.models import User, Company
from app.auth.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

auth_router = APIRouter(prefix="/auth", tags=["Authentication"])


# ── Request / Response schemas ──────────────────────────────────────────────
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=1)


class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    email: str = Field(..., max_length=255)
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = Field(None, max_length=255)
    company_id: Optional[str] = None
    role: Optional[str] = Field("author", pattern=r"^(author)$")


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=6)


class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    full_name: Optional[str]
    role: str
    company_id: str
    company_name: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ── Routes ──────────────────────────────────────────────────────────────────

@auth_router.post("/login", response_model=LoginResponse)
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate with username + password.  Returns a JWT access token."""

    # look up user by username
    result = await db.execute(
        select(User).where(User.username == body.username)
    )
    user = result.scalar_one_or_none()

    if user is None or not verify_password(body.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Contact your administrator.",
        )

    # update last_login
    user.last_login = datetime.now(timezone.utc)
    await db.flush()

    # generate token
    token = create_access_token(
        user_id=user.id,
        role=user.role,
        company_id=user.company_id,
    )

    # fetch company name
    company_name = None
    if user.company_id:
        comp_result = await db.execute(
            select(Company.name).where(Company.id == user.company_id)
        )
        company_name = comp_result.scalar_one_or_none()

    return LoginResponse(
        access_token=token,
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            company_id=user.company_id,
            company_name=company_name,
            is_active=user.is_active,
        ),
    )


@auth_router.post("/register", response_model=UserResponse, status_code=201)
async def register(
    body: RegisterRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new user account.

    Public self-registration always creates an author in the default company.
    Admin-created users should use the admin user creation endpoint instead.
    """

    # check username uniqueness
    existing = await db.execute(
        select(User).where(User.username == body.username)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username already taken",
        )

    # check email uniqueness
    existing_email = await db.execute(
        select(User).where(User.email == body.email)
    )
    if existing_email.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    if body.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company assignment is managed by an administrator",
        )

    if body.role and body.role != "author":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Public registration can only create author accounts",
        )

    # use the default company (first active company)
    result = await db.execute(
        select(Company).where(Company.is_active == True).limit(1)  # noqa: E712
    )
    default_company = result.scalar_one_or_none()
    if default_company is None:
        # auto-create a default company
        default_company = Company(
            name="Default Organization",
            slug="default",
        )
        db.add(default_company)
        await db.flush()
    company_id = default_company.id

    # create the user
    new_user = User(
        username=body.username,
        email=body.email,
        hashed_password=hash_password(body.password),
        full_name=body.full_name,
        role="author",
        company_id=company_id,
    )
    db.add(new_user)
    await db.flush()

    # fetch company name for response
    comp_result = await db.execute(
        select(Company.name).where(Company.id == company_id)
    )
    company_name = comp_result.scalar_one_or_none()

    return UserResponse(
        id=new_user.id,
        username=new_user.username,
        email=new_user.email,
        full_name=new_user.full_name,
        role=new_user.role,
        company_id=new_user.company_id,
        company_name=company_name,
        is_active=new_user.is_active,
    )


@auth_router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return the profile of the currently authenticated user."""
    # fetch company name
    comp_result = await db.execute(
        select(Company.name).where(Company.id == current_user.company_id)
    )
    company_name = comp_result.scalar_one_or_none()

    return UserResponse(
        id=current_user.id,
        username=current_user.username,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        company_id=current_user.company_id,
        company_name=company_name,
        is_active=current_user.is_active,
    )


@auth_router.post("/change-password")
async def change_password(
    body: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Change the password of the currently authenticated user."""

    if not verify_password(body.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    current_user.hashed_password = hash_password(body.new_password)
    await db.flush()

    return {"message": "Password updated successfully"}
