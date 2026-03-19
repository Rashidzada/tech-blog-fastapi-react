from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import db_session, get_current_user
from app.models.post import Post
from app.models.reaction import PostReaction
from app.models.user import User
from app.schemas.reaction import PostReactionResponse, PostReactionSummary, PostReactionUpdate

router = APIRouter()


def _post_with_reactions(db: Session, post_id: int) -> Post:
    post = db.scalar(
        select(Post)
        .options(selectinload(Post.reactions))
        .where(Post.id == post_id, Post.is_published.is_(True))
    )
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


def _reaction_payload(post: Post, viewer_reaction: str | None) -> PostReactionResponse:
    return PostReactionResponse(
        summary=PostReactionSummary(**post.reactions_summary),
        viewer_reaction=viewer_reaction,
    )


@router.post("/posts/{post_id}/reactions", response_model=PostReactionResponse)
def upsert_reaction(
    post_id: int,
    payload: PostReactionUpdate,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> PostReactionResponse:
    if current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Admins manage blog content and cannot like, heart, or dislike posts.",
        )

    post = _post_with_reactions(db, post_id)
    reaction = db.scalar(
        select(PostReaction).where(
            PostReaction.post_id == post_id,
            PostReaction.user_id == current_user.id,
        )
    )

    viewer_reaction = payload.reaction_type
    if reaction and reaction.reaction_type == payload.reaction_type:
        db.delete(reaction)
        viewer_reaction = None
    elif reaction:
        reaction.reaction_type = payload.reaction_type
        db.add(reaction)
    else:
        db.add(
            PostReaction(
                post_id=post_id,
                user_id=current_user.id,
                reaction_type=payload.reaction_type,
            )
        )

    db.commit()
    post = _post_with_reactions(db, post_id)
    return _reaction_payload(post, viewer_reaction)


@router.delete("/posts/{post_id}/reactions", response_model=PostReactionResponse)
def clear_reaction(
    post_id: int,
    db: Session = Depends(db_session),
    current_user: User = Depends(get_current_user),
) -> PostReactionResponse:
    if current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Admins manage blog content and cannot clear or change reactions.",
        )

    reaction = db.scalar(
        select(PostReaction).where(
            PostReaction.post_id == post_id,
            PostReaction.user_id == current_user.id,
        )
    )
    if reaction:
        db.delete(reaction)
        db.commit()

    post = _post_with_reactions(db, post_id)
    return _reaction_payload(post, None)
