from fastapi import APIRouter, Depends, File, Form, UploadFile

from app.core.deps import get_current_user
from app.models.user import User
from app.services.file_storage import save_image

router = APIRouter()


@router.post("/image")
def upload_image(
    file: UploadFile = File(...),
    kind: str = Form(default="posts"),
    _: User = Depends(get_current_user),
) -> dict:
    folder = "avatars" if kind == "avatars" else "posts"
    return {"url": save_image(file, folder)}
