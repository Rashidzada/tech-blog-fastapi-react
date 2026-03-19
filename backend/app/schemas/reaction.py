from pydantic import BaseModel, Field


class PostReactionUpdate(BaseModel):
    reaction_type: str = Field(pattern="^(like|heart|dislike)$")


class PostReactionSummary(BaseModel):
    like: int = 0
    heart: int = 0
    dislike: int = 0


class PostReactionResponse(BaseModel):
    summary: PostReactionSummary
    viewer_reaction: str | None = None
