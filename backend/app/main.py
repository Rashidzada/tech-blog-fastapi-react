from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.v1.api import api_router
from app.core.config import settings
from app.services.file_storage import ensure_upload_root

app = FastAPI(title=settings.app_name, debug=settings.debug)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_v1_prefix)

upload_root = ensure_upload_root()
app.mount("/uploads", StaticFiles(directory=Path(upload_root)), name="uploads")


@app.get("/")
def root() -> dict:
    return {"message": "TeachBlog API is running"}
