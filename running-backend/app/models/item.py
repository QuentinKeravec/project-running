from datetime import datetime, timezone
from uuid import UUID, uuid4
from sqlmodel import Field, SQLModel
from sqlalchemy import Column, Numeric
from decimal import Decimal

class ItemBase(SQLModel):
    name: str
    category_id: UUID = Field(foreign_key="categories.id")
    unit_price: Decimal = Field(
        sa_column=Column(Numeric(10, 0), nullable=False)
    )
    unit: str
    image_url: str | None = None

class Item(ItemBase, table=True):
    __tablename__ = "items"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=lambda : datetime.now(timezone.utc))

class ItemRead(ItemBase):
    id: UUID
    created_at: datetime

class ItemCreate(ItemBase):
    pass