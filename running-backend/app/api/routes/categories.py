from uuid import UUID
from models.category import CategoryRead, Category
from db.session import get_session
from fastapi import APIRouter, Depends
from sqlmodel import Session, col, select
from services.event_access import get_event_for_member
from api.deps import RaceDep

router = APIRouter(prefix="/categories", tags=["categories"])

@router.get("/", response_model=list[CategoryRead])
def list_categories(session: Session = Depends(get_session)):
    statement = (
        select(Category)
        .order_by(col(Category.name).asc())
    )

    rows = session.exec(statement).all()

    return [
        CategoryRead(
            id=category.id,
            name=category.name,
            description=category.description,
            races_count=category,
        )
        for category in rows
    ]