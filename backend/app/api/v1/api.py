from fastapi import APIRouter

from app.api.v1.endpoints import (
    assistant,
    about,
    admin,
    auth,
    categories,
    comments,
    contact,
    posts,
    reactions,
    reviews,
    tags,
    uploads,
    users,
)

api_router = APIRouter()
api_router.include_router(assistant.router, prefix="/assistant", tags=["assistant"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(posts.router, prefix="/posts", tags=["posts"])
api_router.include_router(reactions.router, tags=["reactions"])
api_router.include_router(categories.router, prefix="/categories", tags=["categories"])
api_router.include_router(tags.router, prefix="/tags", tags=["tags"])
api_router.include_router(comments.router, tags=["comments"])
api_router.include_router(reviews.router, tags=["reviews"])
api_router.include_router(contact.router, prefix="/contact", tags=["contact"])
api_router.include_router(about.router, prefix="/about", tags=["about"])
api_router.include_router(uploads.router, prefix="/uploads", tags=["uploads"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
