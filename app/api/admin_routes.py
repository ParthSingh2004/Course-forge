"""
CourseForge — Admin CRUD API routes.

Provides endpoints for Super Admins (global scope) and Company Admins (organization scope).
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.db.models import Company, User
from app.auth.auth import require_super_admin, require_company_admin, hash_password
from app.auth.auth_routes import UserResponse

admin_router = APIRouter(prefix="/admin", tags=["Admin"])


# ── Schemas ─────────────────────────────────────────────────────────────────

class CompanyCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    slug: str = Field(..., min_length=1, max_length=100)

class AdminCreateUserRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=100)
    email: str = Field(..., max_length=255)
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = Field(None, max_length=255)
    company_id: str
    role: str = Field(..., pattern=r"^(super_admin|company_admin|author)$")

class CompanyResponse(BaseModel):
    id: str
    name: str
    slug: str
    is_active: bool

    class Config:
        from_attributes = True

class ReassignUserRequest(BaseModel):
    company_id: str

class UpdateRoleRequest(BaseModel):
    role: str = Field(..., pattern=r"^(company_admin|author)$")


# ── Super Admin Routes ──────────────────────────────────────────────────────

@admin_router.get("/companies", response_model=List[CompanyResponse])
async def list_all_companies(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    """(Super Admin) List all companies on the platform."""
    result = await db.execute(select(Company))
    return result.scalars().all()


@admin_router.post("/companies", response_model=CompanyResponse, status_code=201)
async def create_company(
    body: CompanyCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    """(Super Admin) Create a new company workspace."""
    # Check if slug exists
    existing = await db.execute(select(Company).where(Company.slug == body.slug))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Company slug already exists"
        )

    company = Company(name=body.name, slug=body.slug)
    db.add(company)
    await db.flush()
    return company


@admin_router.get("/users", response_model=List[UserResponse])
async def list_all_users(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_company_admin),
):
    """List users visible to the current admin.

    Super admins see every user. Company admins see only users in their own company.
    """
    query = select(User)
    if current_user.role != "super_admin":
        query = query.where(User.company_id == current_user.company_id)
    result = await db.execute(query)
    return result.scalars().all()


@admin_router.post("/users", response_model=UserResponse, status_code=201)
async def admin_create_user(
    body: AdminCreateUserRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_company_admin),
):
    """Create a user as an admin.

    Super admins may create users in any company. Company admins may create
    authors or company admins only within their own company.
    """
    if current_user.role != "super_admin":
        if body.company_id != current_user.company_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company admins can only create users in their own company",
            )
        if body.role == "super_admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Company admins cannot create super admin users",
            )

    # Check if username or email exists
    existing = await db.execute(select(User).where(User.username == body.username))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Username already taken")

    existing_email = await db.execute(select(User).where(User.email == body.email))
    if existing_email.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already registered")

    # Verify company exists
    comp_result = await db.execute(select(Company).where(Company.id == body.company_id))
    if not comp_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Target company not found")

    new_user = User(
        username=body.username,
        email=body.email,
        hashed_password=hash_password(body.password),
        full_name=body.full_name,
        role=body.role,
        company_id=body.company_id,
    )
    db.add(new_user)
    await db.flush()
    return new_user


@admin_router.put("/users/{user_id}/company", response_model=UserResponse)
async def reassign_user_company(
    user_id: str,
    body: ReassignUserRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_super_admin),
):
    """(Super Admin) Reassign a user to a different company."""
    # Verify company exists
    comp_result = await db.execute(select(Company).where(Company.id == body.company_id))
    if not comp_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Target company not found")

    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.company_id = body.company_id
    await db.flush()
    return user


# ── Company Admin Routes ────────────────────────────────────────────────────

@admin_router.get("/company/users", response_model=List[UserResponse])
async def list_company_users(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_company_admin),
):
    """(Company Admin) List all users within the admin's organization."""
    result = await db.execute(
        select(User).where(User.company_id == current_user.company_id)
    )
    return result.scalars().all()


@admin_router.put("/company/users/{user_id}/role", response_model=UserResponse)
async def update_user_role(
    user_id: str,
    body: UpdateRoleRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_company_admin),
):
    """(Company Admin) Upgrade or downgrade a user's role within the organization."""
    user_result = await db.execute(
        select(User).where(
            User.id == user_id,
            User.company_id == current_user.company_id
        )
    )
    user = user_result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=404, 
            detail="User not found in your organization"
        )
        
    if user.id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="Cannot change your own role"
        )
        
    user.role = body.role
    await db.flush()
    return user
