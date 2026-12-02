import uuid
from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.schemas.user import UserCreate, LoginResponse
from app.core.security import hash_password, verify_password, create_access_token
from app.core.database import get_db
from app.models.user_profile import UserProfile

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=LoginResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserCreate, db: AsyncSession = Depends(get_db)):
    # Check for duplicate email
    result = await db.execute(
        select(UserProfile).where(UserProfile.email == payload.email)
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already registered")

    user_id = str(uuid.uuid4())
    profile = UserProfile(
        user_id=user_id,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        is_active=True,
        active_mode="friend",
    )
    db.add(profile)
    await db.commit()

    token = create_access_token({
        "sub": user_id,
        "email": payload.email,
        "full_name": payload.full_name or "",
    })
    return LoginResponse(
        access_token=token,
        user_id=user_id,
        email=payload.email,
        full_name=payload.full_name,
    )


@router.post("/login", response_model=LoginResponse)
async def login(payload: UserCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(UserProfile).where(UserProfile.email == payload.email)
    )
    user = result.scalar_one_or_none()
    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({
        "sub": user.user_id,
        "email": user.email,
        "full_name": user.full_name or "",
    })
    return LoginResponse(
        access_token=token,
        user_id=user.user_id,
        email=user.email,
        full_name=user.full_name,
    )
