from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import db_session, get_current_admin
from app.models.tag import Tag
from app.schemas.common import MessageResponse
from app.schemas.tag import TagCreate, TagResponse, TagUpdate
from app.utils.slugify import slugify

router = APIRouter()


def _ensure_tag_slug(db: Session, slug: str, tag_id: int | None = None) -> None:
    existing = db.scalar(select(Tag).where(Tag.slug == slug))
    if existing and existing.id != tag_id:
        raise HTTPException(status_code=400, detail="Tag slug already exists")


@router.get("/", response_model=list[TagResponse])
def list_tags(db: Session = Depends(db_session)) -> list[TagResponse]:
    items = db.scalars(select(Tag).order_by(Tag.name.asc())).all()
    return [TagResponse.model_validate(item) for item in items]


@router.post("/", response_model=TagResponse, status_code=status.HTTP_201_CREATED)
def create_tag(
    payload: TagCreate,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> TagResponse:
    slug = payload.slug or slugify(payload.name)
    _ensure_tag_slug(db, slug)
    tag = Tag(name=payload.name, slug=slug)
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return TagResponse.model_validate(tag)


@router.put("/{tag_id}", response_model=TagResponse)
def update_tag(
    tag_id: int,
    payload: TagUpdate,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> TagResponse:
    tag = db.get(Tag, tag_id)
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    if payload.name is not None:
        tag.name = payload.name
    if payload.slug is not None or payload.name is not None:
        slug = payload.slug or slugify(tag.name)
        _ensure_tag_slug(db, slug, tag.id)
        tag.slug = slug
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return TagResponse.model_validate(tag)


@router.delete("/{tag_id}", response_model=MessageResponse)
def delete_tag(
    tag_id: int,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> MessageResponse:
    tag = db.get(Tag, tag_id)
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    db.delete(tag)
    db.commit()
    return MessageResponse(message="Tag deleted")
