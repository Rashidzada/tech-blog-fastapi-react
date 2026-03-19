from datetime import datetime

from pydantic import BaseModel, Field


class AboutResponse(BaseModel):
    id: int
    title: str
    content: str
    mission: str | None = None
    vision: str | None = None
    team_info: str | None = None
    updated_at: datetime

    model_config = {"from_attributes": True}


class AboutUpdate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    content: str = Field(min_length=20)
    mission: str | None = None
    vision: str | None = None
    team_info: str | None = None
