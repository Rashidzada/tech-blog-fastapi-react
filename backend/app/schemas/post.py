from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.reaction import PostReactionSummary


class PostAuthor(BaseModel):
    id: int
    full_name: str
    username: str

    model_config = {"from_attributes": True}


class PostCategory(BaseModel):
    id: int
    name: str
    slug: str

    model_config = {"from_attributes": True}


class PostTag(BaseModel):
    id: int
    name: str
    slug: str

    model_config = {"from_attributes": True}


class PostCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    slug: str | None = None
    excerpt: str | None = Field(default=None, max_length=500)
    content: str = Field(min_length=20)
    featured_image: str | None = None
    category_id: int | None = None
    tag_ids: list[int] = Field(default_factory=list)
    is_published: bool = False
    is_featured: bool = False
    seo_title: str | None = Field(default=None, max_length=255)
    seo_description: str | None = Field(default=None, max_length=255)


class PostUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    slug: str | None = None
    excerpt: str | None = Field(default=None, max_length=500)
    content: str | None = Field(default=None, min_length=20)
    featured_image: str | None = None
    category_id: int | None = None
    tag_ids: list[int] | None = None
    is_published: bool | None = None
    is_featured: bool | None = None
    seo_title: str | None = Field(default=None, max_length=255)
    seo_description: str | None = Field(default=None, max_length=255)


class PostResponse(BaseModel):
    id: int
    title: str
    slug: str
    excerpt: str | None = None
    content: str
    featured_image: str | None = None
    is_published: bool
    is_featured: bool
    view_count: int
    seo_title: str | None = None
    seo_description: str | None = None
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None = None
    reading_time: int
    average_rating: float
    total_reviews: int
    reactions_summary: PostReactionSummary = Field(default_factory=PostReactionSummary)
    viewer_reaction: str | None = None
    author: PostAuthor | None = None
    category: PostCategory | None = None
    tags: list[PostTag] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class PostListResponse(BaseModel):
    items: list[PostResponse]
    meta: dict
