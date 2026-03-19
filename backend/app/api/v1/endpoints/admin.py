from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import db_session, get_current_admin
from app.core.security import get_password_hash, password_is_strong
from app.models.about import AboutPage
from app.models.comment import Comment
from app.models.contact import ContactMessage
from app.models.post import Post
from app.models.review import Review
from app.models.user import Profile, User
from app.schemas.about import AboutResponse, AboutUpdate
from app.schemas.admin import AdminDashboardResponse
from app.schemas.comment import CommentResponse
from app.schemas.common import MessageResponse
from app.schemas.contact import ContactResponse
from app.schemas.post import PostListResponse, PostResponse
from app.schemas.review import ReviewResponse
from app.schemas.user import AdminUserCreate, AdminUserUpdate, UserSummary
from app.utils.pagination import pagination_meta

router = APIRouter()


@router.get("/dashboard", response_model=AdminDashboardResponse)
def dashboard(
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> AdminDashboardResponse:
    latest_posts = db.scalars(select(Post).order_by(Post.created_at.desc()).limit(5)).all()
    latest_reviews = db.scalars(
        select(Review).order_by(Review.created_at.desc()).limit(5)
    ).all()

    latest_activity = [
        {"type": "post", "title": post.title, "timestamp": post.created_at.isoformat()}
        for post in latest_posts
    ] + [
        {
            "type": "review",
            "title": f"Review #{review.id}",
            "timestamp": review.created_at.isoformat(),
        }
        for review in latest_reviews
    ]
    latest_activity.sort(key=lambda item: item["timestamp"], reverse=True)

    return AdminDashboardResponse(
        total_users=db.scalar(select(func.count(User.id))) or 0,
        total_posts=db.scalar(select(func.count(Post.id))) or 0,
        total_comments=db.scalar(select(func.count(Comment.id))) or 0,
        total_reviews=db.scalar(select(func.count(Review.id))) or 0,
        total_contact_messages=db.scalar(select(func.count(ContactMessage.id))) or 0,
        latest_activity=latest_activity[:8],
    )


@router.get("/users", response_model=list[UserSummary])
def list_users(
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
    search: str | None = None,
) -> list[UserSummary]:
    query = select(User).options(selectinload(User.profile)).order_by(User.created_at.desc())
    if search:
        query = query.where(
            or_(
                User.full_name.ilike(f"%{search}%"),
                User.username.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%"),
            )
        )
    users = db.scalars(query).all()
    return [UserSummary.model_validate(user) for user in users]


@router.post("/users", response_model=UserSummary, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: AdminUserCreate,
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> UserSummary:
    if not password_is_strong(payload.password):
        raise HTTPException(status_code=400, detail="Password is not strong enough")
    existing = db.scalar(
        select(User).where(
            or_(User.email == payload.email.lower(), User.username == payload.username.lower())
        )
    )
    if existing:
        raise HTTPException(status_code=400, detail="Email or username already exists")

    user = User(
        full_name=payload.full_name,
        username=payload.username.lower(),
        email=payload.email.lower(),
        password_hash=get_password_hash(payload.password),
        is_admin=payload.is_admin,
        is_active=payload.is_active,
        profile=Profile(bio=payload.bio or "", avatar_url=payload.avatar_url),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    user = db.scalar(select(User).options(selectinload(User.profile)).where(User.id == user.id))
    return UserSummary.model_validate(user)


@router.put("/users/{user_id}", response_model=UserSummary)
def update_user(
    user_id: int,
    payload: AdminUserUpdate,
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> UserSummary:
    user = db.scalar(select(User).options(selectinload(User.profile)).where(User.id == user_id))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    data = payload.model_dump(exclude_unset=True)
    if "username" in data:
        username = data["username"].lower()
        existing = db.scalar(select(User).where(User.username == username))
        if existing and existing.id != user_id:
            raise HTTPException(status_code=400, detail="Username already exists")
        user.username = username
    if "email" in data:
        email = data["email"].lower()
        existing = db.scalar(select(User).where(User.email == email))
        if existing and existing.id != user_id:
            raise HTTPException(status_code=400, detail="Email already exists")
        user.email = email
    if "full_name" in data:
        user.full_name = data["full_name"]
    if "is_admin" in data:
        user.is_admin = data["is_admin"]
    if "is_active" in data:
        user.is_active = data["is_active"]
    if not user.profile:
        user.profile = Profile()
    if "bio" in data:
        user.profile.bio = data["bio"]
    if "avatar_url" in data:
        user.profile.avatar_url = data["avatar_url"]

    db.add(user)
    db.commit()
    user = db.scalar(select(User).options(selectinload(User.profile)).where(User.id == user_id))
    return UserSummary.model_validate(user)


@router.delete("/users/{user_id}", response_model=MessageResponse)
def delete_user(
    user_id: int,
    db: Session = Depends(db_session),
    current_admin: User = Depends(get_current_admin),
) -> MessageResponse:
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="You cannot delete yourself")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return MessageResponse(message="User deleted")


@router.get("/posts", response_model=PostListResponse)
def admin_posts(
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> PostListResponse:
    total = db.scalar(select(func.count(Post.id))) or 0
    items = db.scalars(
        select(Post)
        .options(
            selectinload(Post.author),
            selectinload(Post.category),
            selectinload(Post.tags),
            selectinload(Post.reviews),
        )
        .order_by(Post.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return PostListResponse(
        items=[PostResponse.model_validate(item) for item in items],
        meta=pagination_meta(page, page_size, total),
    )


@router.get("/comments", response_model=list[CommentResponse])
def admin_comments(
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> list[CommentResponse]:
    comments = db.scalars(
        select(Comment)
        .options(
            selectinload(Comment.user).selectinload(User.profile),
            selectinload(Comment.replies)
            .selectinload(Comment.user)
            .selectinload(User.profile),
        )
        .where(Comment.parent_id.is_(None))
        .order_by(Comment.created_at.desc())
    ).all()
    return [CommentResponse.model_validate(comment) for comment in comments]


@router.delete("/comments/{comment_id}", response_model=MessageResponse)
def admin_delete_comment(
    comment_id: int,
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> MessageResponse:
    comment = db.get(Comment, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    db.delete(comment)
    db.commit()
    return MessageResponse(message="Comment deleted")


@router.get("/reviews", response_model=list[ReviewResponse])
def admin_reviews(
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> list[ReviewResponse]:
    reviews = db.scalars(
        select(Review)
        .options(selectinload(Review.user).selectinload(User.profile))
        .order_by(Review.created_at.desc())
    ).all()
    return [ReviewResponse.model_validate(review) for review in reviews]


@router.delete("/reviews/{review_id}", response_model=MessageResponse)
def admin_delete_review(
    review_id: int,
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> MessageResponse:
    review = db.get(Review, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    db.delete(review)
    db.commit()
    return MessageResponse(message="Review deleted")


@router.get("/contact-messages", response_model=list[ContactResponse])
def admin_contact_messages(
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> list[ContactResponse]:
    messages = db.scalars(
        select(ContactMessage).order_by(ContactMessage.created_at.desc())
    ).all()
    return [ContactResponse.model_validate(message) for message in messages]


@router.patch("/contact-messages/{message_id}/read", response_model=ContactResponse)
def mark_contact_message_read(
    message_id: int,
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> ContactResponse:
    message = db.get(ContactMessage, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    message.is_read = True
    db.add(message)
    db.commit()
    db.refresh(message)
    return ContactResponse.model_validate(message)


@router.delete("/contact-messages/{message_id}", response_model=MessageResponse)
def delete_contact_message(
    message_id: int,
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> MessageResponse:
    message = db.get(ContactMessage, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(message)
    db.commit()
    return MessageResponse(message="Message deleted")


@router.put("/about", response_model=AboutResponse)
def update_about_page(
    payload: AboutUpdate,
    db: Session = Depends(db_session),
    _: User = Depends(get_current_admin),
) -> AboutResponse:
    about_page = db.scalar(select(AboutPage).order_by(AboutPage.id.asc()))
    if not about_page:
        about_page = AboutPage(**payload.model_dump())
        db.add(about_page)
    else:
        about_page.title = payload.title
        about_page.content = payload.content
        about_page.mission = payload.mission
        about_page.vision = payload.vision
        about_page.team_info = payload.team_info

    db.commit()
    db.refresh(about_page)
    return AboutResponse.model_validate(about_page)
