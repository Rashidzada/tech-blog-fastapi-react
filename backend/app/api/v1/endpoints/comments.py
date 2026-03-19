from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import db_session, get_current_user
from app.models.comment import Comment
from app.models.post import Post
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentResponse, CommentUpdate
from app.schemas.common import MessageResponse

router = APIRouter()

COMMENT_LOADERS = (
    selectinload(Comment.user).selectinload(User.profile),
    selectinload(Comment.replies)
    .selectinload(Comment.user)
    .selectinload(User.profile),
)


def _get_comment(db: Session, comment_id: int) -> Comment:
    comment = db.scalar(
        select(Comment).options(*COMMENT_LOADERS).where(Comment.id == comment_id)
    )
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    return comment


@router.get("/posts/{post_id}/comments", response_model=list[CommentResponse])
def list_comments(post_id: int, db: Session = Depends(db_session)) -> list[CommentResponse]:
    post = db.get(Post, post_id)
    if not post or not post.is_published:
        raise HTTPException(status_code=404, detail="Post not found")

    comments = db.scalars(
        select(Comment)
        .options(*COMMENT_LOADERS)
        .where(
            Comment.post_id == post_id,
            Comment.is_approved.is_(True),
            Comment.parent_id.is_(None),
        )
        .order_by(Comment.created_at.asc())
    ).all()
    return [CommentResponse.model_validate(comment) for comment in comments]


@router.post("/posts/{post_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(
    post_id: int,
    payload: CommentCreate,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> CommentResponse:
    post = db.get(Post, post_id)
    if not post or not post.is_published:
        raise HTTPException(status_code=404, detail="Post not found")
    if payload.parent_id is not None:
        parent = db.get(Comment, payload.parent_id)
        if not parent or parent.post_id != post_id:
            raise HTTPException(status_code=400, detail="Parent comment not found")

    comment = Comment(
        post_id=post_id,
        user_id=current_user.id,
        parent_id=payload.parent_id,
        content=payload.content,
        is_approved=True,
    )
    db.add(comment)
    db.commit()
    comment = _get_comment(db, comment.id)
    return CommentResponse.model_validate(comment)


@router.put("/comments/{comment_id}", response_model=CommentResponse)
def update_comment(
    comment_id: int,
    payload: CommentUpdate,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> CommentResponse:
    comment = _get_comment(db, comment_id)
    if comment.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not allowed to edit this comment")
    comment.content = payload.content
    db.add(comment)
    db.commit()
    comment = _get_comment(db, comment.id)
    return CommentResponse.model_validate(comment)


@router.delete("/comments/{comment_id}", response_model=MessageResponse)
def delete_comment(
    comment_id: int,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    comment = db.get(Comment, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    if comment.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not allowed to delete this comment")
    db.delete(comment)
    db.commit()
    return MessageResponse(message="Comment deleted")
