from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import db_session, get_current_user
from app.core.security import get_password_hash, password_is_strong, verify_password
from app.models.user import Profile, User
from app.schemas.common import MessageResponse
from app.schemas.user import UserPasswordUpdate, UserSummary, UserUpdate

router = APIRouter()


@router.get("/me", response_model=UserSummary)
def read_profile(current_user: User = Depends(get_current_user)) -> UserSummary:
    return UserSummary.model_validate(current_user)


@router.put("/me", response_model=UserSummary)
def update_profile(
    payload: UserUpdate,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> UserSummary:
    if payload.username and payload.username.lower() != current_user.username:
        existing_user = db.scalar(
            select(User).where(
                or_(User.username == payload.username.lower(), User.email == payload.username.lower())
            )
        )
        if existing_user:
            raise HTTPException(status_code=400, detail="Username already exists")
        current_user.username = payload.username.lower()

    if payload.full_name is not None:
        current_user.full_name = payload.full_name

    if not current_user.profile:
        current_user.profile = Profile()

    if payload.bio is not None:
        current_user.profile.bio = payload.bio
    if payload.avatar_url is not None:
        current_user.profile.avatar_url = payload.avatar_url

    db.add(current_user)
    db.commit()
    current_user = db.scalar(
        select(User).options(selectinload(User.profile)).where(User.id == current_user.id)
    )
    return UserSummary.model_validate(current_user)


@router.put("/me/password", response_model=MessageResponse)
def change_password(
    payload: UserPasswordUpdate,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if payload.new_password != payload.confirm_new_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")
    if not password_is_strong(payload.new_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must include upper, lower, and numeric characters",
        )
    current_user.password_hash = get_password_hash(payload.new_password)
    db.add(current_user)
    db.commit()
    return MessageResponse(message="Password updated successfully")
