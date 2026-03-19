from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.deps import db_session, get_current_admin, get_optional_user
from app.models.category import Category
from app.models.post import Post
from app.models.reaction import PostReaction
from app.models.tag import Tag
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.post import PostCreate, PostListResponse, PostResponse, PostUpdate
from app.utils.pagination import pagination_meta
from app.utils.slugify import slugify

router = APIRouter()

POST_LOADERS = (
    selectinload(Post.author),
    selectinload(Post.category),
    selectinload(Post.tags),
    selectinload(Post.reviews),
    selectinload(Post.reactions),
)


def _post_query():
    return select(Post).options(*POST_LOADERS)


def _get_post_or_404(db: Session, post_id: int) -> Post:
    post = db.scalar(_post_query().where(Post.id == post_id))
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


def _ensure_post_slug(db: Session, slug: str, post_id: int | None = None) -> None:
    existing = db.scalar(select(Post).where(Post.slug == slug))
    if existing and existing.id != post_id:
        raise HTTPException(status_code=400, detail="Post slug already exists")


def _resolve_tags(db: Session, tag_ids: list[int]) -> list[Tag]:
    if not tag_ids:
        return []
    tags = db.scalars(select(Tag).where(Tag.id.in_(tag_ids))).all()
    if len(tags) != len(set(tag_ids)):
        raise HTTPException(status_code=400, detail="One or more tags were not found")
    return list(tags)


def _resolve_category(db: Session, category_id: int | None) -> Category | None:
    if category_id is None:
        return None
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=400, detail="Category not found")
    return category


def _apply_viewer_reactions(posts: list[Post], current_user: User | None, db: Session) -> None:
    if not posts:
        return

    post_ids = [post.id for post in posts]
    reaction_map = {post_id: None for post_id in post_ids}

    if current_user:
        rows = db.scalars(
            select(PostReaction).where(
                PostReaction.user_id == current_user.id,
                PostReaction.post_id.in_(post_ids),
            )
        ).all()
        reaction_map.update({row.post_id: row.reaction_type for row in rows})

    for post in posts:
        post.viewer_reaction = reaction_map.get(post.id)


@router.get("/", response_model=PostListResponse)
def list_posts(
    db: Session = Depends(db_session),
    current_user: User | None = Depends(get_optional_user),
    search: str | None = None,
    category: str | None = None,
    tag: str | None = None,
    sort: str = Query(default="latest", pattern="^(latest|popular)$"),
    featured: bool | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=9, ge=1, le=50),
) -> PostListResponse:
    base_query = _post_query().where(Post.is_published.is_(True))
    count_query = select(func.count(func.distinct(Post.id))).where(Post.is_published.is_(True))

    if search:
        search_clause = or_(
            Post.title.ilike(f"%{search}%"),
            Post.excerpt.ilike(f"%{search}%"),
            Post.content.ilike(f"%{search}%"),
        )
        base_query = base_query.where(search_clause)
        count_query = count_query.where(search_clause)

    if category:
        category_clause = or_(Category.slug == category, Category.name.ilike(category))
        base_query = base_query.join(Post.category).where(category_clause)
        count_query = count_query.join(Post.category).where(category_clause)

    if tag:
        tag_clause = or_(Tag.slug == tag, Tag.name.ilike(tag))
        base_query = base_query.join(Post.tags).where(tag_clause)
        count_query = count_query.join(Post.tags).where(tag_clause)

    if featured is not None:
        base_query = base_query.where(Post.is_featured.is_(featured))
        count_query = count_query.where(Post.is_featured.is_(featured))

    ordering = [desc(Post.published_at), desc(Post.created_at)]
    if sort == "popular":
        ordering = [desc(Post.view_count), desc(Post.published_at), desc(Post.created_at)]

    total = db.scalar(count_query) or 0
    items = db.scalars(
        base_query.order_by(*ordering).offset((page - 1) * page_size).limit(page_size)
    ).all()
    _apply_viewer_reactions(list(items), current_user, db)

    return PostListResponse(
        items=[PostResponse.model_validate(item) for item in items],
        meta=pagination_meta(page, page_size, total),
    )


@router.get("/{slug}", response_model=PostResponse)
def get_post(
    slug: str,
    db: Session = Depends(db_session),
    current_user: User | None = Depends(get_optional_user),
) -> PostResponse:
    post = db.scalar(_post_query().where(Post.slug == slug, Post.is_published.is_(True)))
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    post.view_count += 1
    db.add(post)
    db.commit()
    post = db.scalar(_post_query().where(Post.id == post.id))
    _apply_viewer_reactions([post], current_user, db)
    return PostResponse.model_validate(post)


@router.post("/", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
def create_post(
    payload: PostCreate,
    db: Session = Depends(db_session),
    current_admin: User = Depends(get_current_admin),
) -> PostResponse:
    slug = payload.slug or slugify(payload.title)
    _ensure_post_slug(db, slug)
    category = _resolve_category(db, payload.category_id)
    tags = _resolve_tags(db, payload.tag_ids)

    post = Post(
        title=payload.title,
        slug=slug,
        excerpt=payload.excerpt,
        content=payload.content,
        featured_image=payload.featured_image,
        category=category,
        author_id=current_admin.id,
        tags=tags,
        is_published=payload.is_published,
        is_featured=payload.is_featured,
        seo_title=payload.seo_title,
        seo_description=payload.seo_description,
        published_at=datetime.now(timezone.utc) if payload.is_published else None,
    )
    db.add(post)
    db.commit()
    post = _get_post_or_404(db, post.id)
    return PostResponse.model_validate(post)


@router.put("/{post_id}", response_model=PostResponse)
def update_post(
    post_id: int,
    payload: PostUpdate,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> PostResponse:
    post = _get_post_or_404(db, post_id)
    data = payload.model_dump(exclude_unset=True)

    if "title" in data:
        post.title = data["title"]
    if "slug" in data or "title" in data:
        new_slug = data.get("slug") or slugify(post.title)
        _ensure_post_slug(db, new_slug, post.id)
        post.slug = new_slug
    if "excerpt" in data:
        post.excerpt = data["excerpt"]
    if "content" in data:
        post.content = data["content"]
    if "featured_image" in data:
        post.featured_image = data["featured_image"]
    if "category_id" in data:
        post.category = _resolve_category(db, data["category_id"])
    if "tag_ids" in data:
        post.tags = _resolve_tags(db, data["tag_ids"] or [])
    if "is_featured" in data:
        post.is_featured = data["is_featured"]
    if "seo_title" in data:
        post.seo_title = data["seo_title"]
    if "seo_description" in data:
        post.seo_description = data["seo_description"]
    if "is_published" in data:
        post.is_published = data["is_published"]
        if post.is_published and not post.published_at:
            post.published_at = datetime.now(timezone.utc)
        if not post.is_published:
            post.published_at = None

    db.add(post)
    db.commit()
    post = _get_post_or_404(db, post.id)
    return PostResponse.model_validate(post)


@router.delete("/{post_id}", response_model=MessageResponse)
def delete_post(
    post_id: int,
    db: Session = Depends(db_session),
    _: object = Depends(get_current_admin),
) -> MessageResponse:
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    db.delete(post)
    db.commit()
    return MessageResponse(message="Post deleted")
