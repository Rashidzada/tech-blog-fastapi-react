from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class UserSummary(BaseModel):
    id: int
    full_name: str
    username: str
    email: EmailStr
    is_admin: bool
    is_active: bool
    created_at: datetime
    bio: str | None = None
    avatar_url: str | None = None

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=150)
    username: str | None = Field(default=None, min_length=3, max_length=50)
    bio: str | None = Field(default=None, max_length=1200)
    avatar_url: str | None = Field(default=None, max_length=500)


class UserPasswordUpdate(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)
    confirm_new_password: str = Field(min_length=8)


class AdminUserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8)
    is_admin: bool = False
    is_active: bool = True
    bio: str | None = None
    avatar_url: str | None = None


class AdminUserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=150)
    username: str | None = Field(default=None, min_length=3, max_length=50)
    email: EmailStr | None = None
    is_admin: bool | None = None
    is_active: bool | None = None
    bio: str | None = None
    avatar_url: str | None = None
