from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import db_session, get_current_admin
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate
from app.schemas.common import MessageResponse
from app.utils.slugify import slugify

router = APIRouter()


def _ensure_category_slug(db: Session, slug: str, category_id: int | None = None) -> None:
    existing = db.scalar(select(Category).where(Category.slug == slug))
    if existing and existing.id != category_id:
        raise HTTPException(status_code=400, detail="Category slug already exists")


@router.get("/", response_model=list[CategoryResponse])
def list_categories(db: Session = Depends(db_session)) -> list[CategoryResponse]:
    items = db.scalars(select(Category).order_by(Category.name.asc())).all()
    return [CategoryResponse.model_validate(item) for item in items]


@router.post("/", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> CategoryResponse:
    slug = payload.slug or slugify(payload.name)
    _ensure_category_slug(db, slug)
    category = Category(name=payload.name, slug=slug, description=payload.description)
    db.add(category)
    db.commit()
    db.refresh(category)
    return CategoryResponse.model_validate(category)


@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    payload: CategoryUpdate,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> CategoryResponse:
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if payload.name is not None:
        category.name = payload.name
    if payload.description is not None:
        category.description = payload.description
    if payload.slug is not None or payload.name is not None:
        slug = payload.slug or slugify(category.name)
        _ensure_category_slug(db, slug, category.id)
        category.slug = slug
    db.add(category)
    db.commit()
    db.refresh(category)
    return CategoryResponse.model_validate(category)


@router.delete("/{category_id}", response_model=MessageResponse)
def delete_category(
    category_id: int,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> MessageResponse:
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(category)
    db.commit()
    return MessageResponse(message="Category deleted")
