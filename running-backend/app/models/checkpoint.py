from datetime import datetime, timezone
from uuid import UUID, uuid4
from sqlmodel import Field, SQLModel
from sqlalchemy import Column, Numeric
from decimal import Decimal
from pydantic import BaseModel

class CheckpointBase(SQLModel):
    race_id: UUID = Field(foreign_key="races.id")
    name: str
    type: str
    km: float
    latitude: Decimal = Field(
        sa_column=Column(Numeric(10, 7), nullable=False)
    )
    longitude: Decimal = Field(
        sa_column=Column(Numeric(10, 7), nullable=False)
    )
    notes: str | None = None

class Checkpoint(CheckpointBase, table=True):
    __tablename__ = "checkpoints"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CheckpointCreate(CheckpointBase):
    pass

class CheckpointRead(CheckpointBase):
    id: UUID
    created_at: datetime

class CheckpointItemBase(SQLModel):
    checkpoint_id: UUID = Field(foreign_key="checkpoints.id")
    item_id: UUID = Field(foreign_key="items.id")
    quantity: int = Field(gt=0)
    is_delivered: bool = False

class CheckpointItem(CheckpointItemBase, table=True):
    __tablename__ = "checkpoint_items"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CheckpointItemRead(CheckpointItemBase):
    id: UUID
    created_at: datetime

class CheckpointWithItemRead(BaseModel):
    checkpoint_id: UUID
    checkpoint_name: str
    km: float
    item_id: UUID
    item_name: str
    unit_price: Decimal = Field(
        sa_column=Column(Numeric(10, 0), nullable=False)
    )
    unit: str
    quantity: int
    image_url: str | None = None

class CheckpointItemInput(BaseModel):
    item_id: UUID
    quantity: int = Field(gt=0)

class CheckpointItemsBulkCreate(BaseModel):
    checkpoint_id: UUID
    items: list[CheckpointItemInput] = Field(min_length=1)