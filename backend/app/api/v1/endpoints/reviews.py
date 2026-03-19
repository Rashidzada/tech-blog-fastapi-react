from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import db_session, get_current_user
from app.models.post import Post
from app.models.review import Review
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.review import ReviewCreate, ReviewListResponse, ReviewResponse, ReviewUpdate

router = APIRouter()

REVIEW_LOADERS = (selectinload(Review.user).selectinload(User.profile),)


def _get_review(db: Session, review_id: int) -> Review:
    review = db.scalar(select(Review).options(*REVIEW_LOADERS).where(Review.id == review_id))
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return review


@router.get("/posts/{post_id}/reviews", response_model=ReviewListResponse)
def list_reviews(post_id: int, db: Session = Depends(db_session)) -> ReviewListResponse:
    post = db.get(Post, post_id)
    if not post or not post.is_published:
        raise HTTPException(status_code=404, detail="Post not found")

    reviews = db.scalars(
        select(Review)
        .options(*REVIEW_LOADERS)
        .where(Review.post_id == post_id)
        .order_by(Review.created_at.desc())
    ).all()
    average_rating = db.scalar(
        select(func.coalesce(func.avg(Review.rating), 0)).where(Review.post_id == post_id)
    )
    total_reviews = db.scalar(
        select(func.count(Review.id)).where(Review.post_id == post_id)
    )
    return ReviewListResponse(
        items=[ReviewResponse.model_validate(review) for review in reviews],
        average_rating=round(float(average_rating or 0), 1),
        total_reviews=total_reviews or 0,
    )


@router.post("/posts/{post_id}/reviews", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(
    post_id: int,
    payload: ReviewCreate,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> ReviewResponse:
    post = db.get(Post, post_id)
    if not post or not post.is_published:
        raise HTTPException(status_code=404, detail="Post not found")

    existing_review = db.scalar(
        select(Review).where(Review.post_id == post_id, Review.user_id == current_user.id)
    )
    if existing_review:
        raise HTTPException(status_code=400, detail="You have already reviewed this post")

    review = Review(
        post_id=post_id,
        user_id=current_user.id,
        rating=payload.rating,
        review_text=payload.review_text,
    )
    db.add(review)
    db.commit()
    review = _get_review(db, review.id)
    return ReviewResponse.model_validate(review)


@router.put("/reviews/{review_id}", response_model=ReviewResponse)
def update_review(
    review_id: int,
    payload: ReviewUpdate,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> ReviewResponse:
    review = _get_review(db, review_id)
    if review.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not allowed to edit this review")

    data = payload.model_dump(exclude_unset=True)
    if "rating" in data:
        review.rating = data["rating"]
    if "review_text" in data:
        review.review_text = data["review_text"]

    db.add(review)
    db.commit()
    review = _get_review(db, review.id)
    return ReviewResponse.model_validate(review)


@router.delete("/reviews/{review_id}", response_model=MessageResponse)
def delete_review(
    review_id: int,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    review = db.get(Review, review_id)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    if review.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not allowed to delete this review")
    db.delete(review)
    db.commit()
    return MessageResponse(message="Review deleted")
