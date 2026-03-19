from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import db_session
from app.models.contact import ContactMessage
from app.schemas.contact import ContactCreate, ContactResponse

router = APIRouter()


@router.post("/", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
def create_contact_message(
    payload: ContactCreate,
    db: Session = Depends(db_session),
) -> ContactResponse:
    message = ContactMessage(**payload.model_dump())
    db.add(message)
    db.commit()
    db.refresh(message)
    return ContactResponse.model_validate(message)
