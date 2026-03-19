from pydantic import BaseModel, Field

from app.schemas.common import TimestampedSchema


class TagBase(BaseModel):
    name: str = Field(min_length=2, max_length=60)


class TagCreate(TagBase):
    slug: str | None = None


class TagUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=60)
    slug: str | None = None


class TagResponse(TagBase, TimestampedSchema):
    id: int
    slug: str
