from uuid import UUID
from models.item import ItemRead, Item, ItemCreate
from db.session import get_session
from fastapi import APIRouter, Depends
from sqlmodel import Session, col, select

router = APIRouter(prefix="/items", tags=["items"])

@router.get("/", response_model=list[ItemRead])
def list_items(session: Session = Depends(get_session)):
    statement = (
        select(Item)
        .order_by(col(Item.name).asc())
    )

    rows = session.exec(statement).all()

    return [
        ItemRead(
            id=item.id,
            name=item.name,
            category_id=item.category_id,
            unit_price=item.unit_price,
            unit=item.unit,
            image_url=item.image_url,
            created_at=item.created_at,
        )
        for item in rows
    ]

@router.post("/", response_model=ItemRead)
def create_item(
    payload: ItemCreate,
    session: Session = Depends(get_session),
):
    item = Item.model_validate(payload)
    session.add(item)
    session.commit()
    session.refresh(item)

    return ItemRead(
        id=item.id,
        name=item.name,
        category_id=item.category_id,
        unit_price=item.unit_price,
        unit=item.unit,
        image_url=item.image_url,
        created_at=item.created_at,
    )