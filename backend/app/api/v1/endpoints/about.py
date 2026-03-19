from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import db_session
from app.models.about import AboutPage
from app.schemas.about import AboutResponse

router = APIRouter()


@router.get("/", response_model=AboutResponse)
def read_about_page(db: Session = Depends(db_session)) -> AboutResponse:
    about_page = db.scalar(select(AboutPage).order_by(AboutPage.id.asc()))
    if not about_page:
        raise HTTPException(status_code=404, detail="About page not configured")
    return AboutResponse.model_validate(about_page)
