from pydantic import BaseModel, Field

from app.schemas.common import TimestampedSchema


class CategoryBase(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=1000)


class CategoryCreate(CategoryBase):
    slug: str | None = None


class CategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    slug: str | None = None
    description: str | None = Field(default=None, max_length=1000)


class CategoryResponse(CategoryBase, TimestampedSchema):
    id: int
    slug: str
