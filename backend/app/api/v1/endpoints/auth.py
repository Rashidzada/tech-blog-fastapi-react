import re
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import id_token
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.core.deps import db_session, get_current_user
from app.core.security import (
    JWTError,
    build_token_pair,
    decode_token,
    get_password_hash,
    password_is_strong,
    verify_password,
)
from app.models.refresh_token import RefreshToken
from app.models.user import Profile, User
from app.schemas.auth import (
    AuthResponse,
    GoogleAuthConfigResponse,
    GoogleAuthRequest,
    LoginRequest,
    LogoutRequest,
    RefreshRequest,
    RegisterRequest,
)
from app.schemas.common import MessageResponse
from app.schemas.user import UserSummary

router = APIRouter()


def _get_user_with_profile(db: Session, user_id: int) -> User:
    user = db.scalar(
        select(User).options(selectinload(User.profile)).where(User.id == user_id)
    )
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


def _store_refresh_token(db: Session, user_id: int, jti: str, expires_at: datetime) -> None:
    db.add(RefreshToken(user_id=user_id, jti=jti, expires_at=expires_at))
    db.commit()


def _issue_auth_response(db: Session, user: User) -> AuthResponse:
    token_pair = build_token_pair(user.id, user.is_admin)
    _store_refresh_token(
        db,
        user.id,
        token_pair["refresh_jti"],
        token_pair["refresh_expires_at"],
    )
    user = _get_user_with_profile(db, user.id)
    return AuthResponse(
        access_token=token_pair["access_token"],
        refresh_token=token_pair["refresh_token"],
        token_type=token_pair["token_type"],
        user=UserSummary.model_validate(user),
    )


def _base_username(value: str) -> str:
    normalized = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    normalized = normalized[:40] or "teachblog-user"
    if len(normalized) < 3:
        normalized = f"{normalized}user"
    return normalized[:50]


def _unique_username(db: Session, full_name: str, email: str) -> str:
    candidates = [
        _base_username(full_name),
        _base_username(email.split("@", 1)[0]),
    ]

    for candidate in candidates:
        existing = db.scalar(select(User.id).where(User.username == candidate))
        if not existing:
            return candidate

    prefix = _base_username(full_name or email.split("@", 1)[0])[:35]
    while True:
        candidate = f"{prefix}-{secrets.token_hex(3)}"[:50]
        existing = db.scalar(select(User.id).where(User.username == candidate))
        if not existing:
            return candidate


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(db_session)) -> AuthResponse:
    if not password_is_strong(payload.password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must include upper, lower, and numeric characters",
        )

    existing_user = db.scalar(
        select(User).where(
            or_(User.email == payload.email.lower(), User.username == payload.username.lower())
        )
    )
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email or username already exists",
        )

    user = User(
        full_name=payload.full_name,
        username=payload.username.lower(),
        email=payload.email.lower(),
        password_hash=get_password_hash(payload.password),
        is_admin=False,
        is_active=True,
        profile=Profile(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return _issue_auth_response(db, user)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(db_session)) -> AuthResponse:
    identifier = payload.identifier.lower()
    user = db.scalar(
        select(User)
        .options(selectinload(User.profile))
        .where(or_(User.email == identifier, User.username == identifier))
    )
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User is inactive",
        )

    return _issue_auth_response(db, user)


@router.get("/google/config", response_model=GoogleAuthConfigResponse)
def google_config() -> GoogleAuthConfigResponse:
    return GoogleAuthConfigResponse(
        enabled=bool(settings.google_client_id),
        client_id=settings.google_client_id,
    )


@router.post("/google", response_model=AuthResponse)
def google_auth(payload: GoogleAuthRequest, db: Session = Depends(db_session)) -> AuthResponse:
    if not settings.google_client_id:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google sign-in is not configured yet.",
        )

    try:
        google_payload = id_token.verify_oauth2_token(
            payload.credential,
            GoogleRequest(),
            settings.google_client_id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google credential.",
        ) from exc

    email = (google_payload.get("email") or "").lower()
    full_name = (google_payload.get("name") or "").strip()
    picture = google_payload.get("picture")
    email_verified = bool(google_payload.get("email_verified"))

    if not email or not email_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account email is missing or not verified.",
        )

    user = db.scalar(
        select(User).options(selectinload(User.profile)).where(User.email == email)
    )

    if not user:
        user = User(
            full_name=full_name or email.split("@", 1)[0].replace(".", " ").title(),
            username=_unique_username(db, full_name or email, email),
            email=email,
            password_hash=get_password_hash(secrets.token_urlsafe(32)),
            is_admin=False,
            is_active=True,
            profile=Profile(avatar_url=picture),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is inactive",
            )
        if not user.profile:
            user.profile = Profile()
        if full_name and not user.full_name:
            user.full_name = full_name
        if picture and not user.profile.avatar_url:
            user.profile.avatar_url = picture
        db.add(user)
        db.commit()
        db.refresh(user)

    return _issue_auth_response(db, user)


@router.post("/refresh", response_model=AuthResponse)
def refresh(payload: RefreshRequest, db: Session = Depends(db_session)) -> AuthResponse:
    try:
        token_payload = decode_token(payload.refresh_token)
        if token_payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user_id = int(token_payload["sub"])
        jti = token_payload["jti"]
    except (JWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid refresh token") from None

    stored_token = db.scalar(select(RefreshToken).where(RefreshToken.jti == jti))
    if (
        not stored_token
        or stored_token.is_revoked
        or stored_token.expires_at <= datetime.now(timezone.utc)
    ):
        raise HTTPException(status_code=401, detail="Refresh token expired or revoked")

    stored_token.is_revoked = True
    user = _get_user_with_profile(db, user_id)
    token_pair = build_token_pair(user.id, user.is_admin)
    db.add(
        RefreshToken(
            user_id=user.id,
            jti=token_pair["refresh_jti"],
            expires_at=token_pair["refresh_expires_at"],
        )
    )
    db.commit()
    return AuthResponse(
        access_token=token_pair["access_token"],
        refresh_token=token_pair["refresh_token"],
        token_type=token_pair["token_type"],
        user=UserSummary.model_validate(user),
    )


@router.post("/logout", response_model=MessageResponse)
def logout(payload: LogoutRequest, db: Session = Depends(db_session)) -> MessageResponse:
    try:
        token_payload = decode_token(payload.refresh_token)
        if token_payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        jti = token_payload["jti"]
    except (JWTError, KeyError):
        raise HTTPException(status_code=401, detail="Invalid refresh token") from None

    stored_token = db.scalar(select(RefreshToken).where(RefreshToken.jti == jti))
    if stored_token:
        stored_token.is_revoked = True
        db.commit()

    return MessageResponse(message="Logged out successfully")


@router.get("/me", response_model=UserSummary)
def get_me(current_user: User = Depends(get_current_user)) -> UserSummary:
    return UserSummary.model_validate(current_user)
