from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from app.core.config import settings
from app.core.security import generate_filename_seed

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


def ensure_upload_root() -> Path:
    upload_root = Path(settings.upload_dir)
    upload_root.mkdir(parents=True, exist_ok=True)
    return upload_root


def save_image(file: UploadFile, folder: str) -> str:
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image type",
        )

    upload_root = ensure_upload_root()
    target_folder = upload_root / folder
    target_folder.mkdir(parents=True, exist_ok=True)

    suffix = Path(file.filename or "upload").suffix.lower() or ".jpg"
    filename = f"{generate_filename_seed()}{suffix}"
    destination = target_folder / filename
    contents = file.file.read()
    destination.write_bytes(contents)

    return f"/uploads/{folder}/{filename}"
