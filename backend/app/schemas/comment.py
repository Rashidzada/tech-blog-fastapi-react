from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class CommentAuthor(BaseModel):
    id: int
    full_name: str
    username: str
    avatar_url: str | None = None

    model_config = {"from_attributes": True}


class CommentCreate(BaseModel):
    content: str = Field(min_length=1, max_length=2000)
    parent_id: int | None = None


class CommentUpdate(BaseModel):
    content: str = Field(min_length=1, max_length=2000)


class CommentResponse(BaseModel):
    id: int
    post_id: int
    parent_id: int | None
    content: str
    is_approved: bool
    created_at: datetime
    updated_at: datetime
    user: CommentAuthor
    replies: list["CommentResponse"] = Field(default_factory=list)

    model_config = {"from_attributes": True}


CommentResponse.model_rebuild()
