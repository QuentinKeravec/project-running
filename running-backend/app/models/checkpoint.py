from datetime import date, datetime, timezone
from uuid import UUID, uuid4
from sqlmodel import Field, SQLModel
from sqlalchemy import Column, Numeric
from decimal import Decimal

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