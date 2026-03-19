from datetime import datetime

from pydantic import BaseModel, Field


class ReviewAuthor(BaseModel):
    id: int
    full_name: str
    username: str
    avatar_url: str | None = None

    model_config = {"from_attributes": True}


class ReviewCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    review_text: str | None = Field(default=None, max_length=1500)


class ReviewUpdate(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)
    review_text: str | None = Field(default=None, max_length=1500)


class ReviewResponse(BaseModel):
    id: int
    post_id: int
    rating: int
    review_text: str | None = None
    created_at: datetime
    updated_at: datetime
    user: ReviewAuthor

    model_config = {"from_attributes": True}


class ReviewListResponse(BaseModel):
    items: list[ReviewResponse]
    average_rating: float
    total_reviews: int
