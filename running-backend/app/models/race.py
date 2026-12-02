from datetime import datetime, timezone
from uuid import UUID, uuid4
from sqlalchemy import Column
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel
from pydantic import BaseModel

class RaceBase(SQLModel):
    event_id: UUID = Field(foreign_key="events.id")
    name: str
    distance_km: float
    type: str
    start_time: datetime
    max_participants: int | None = None
    route_geometry: list[list[float]] | None = Field(
        default=None,
        sa_column=Column(JSONB, nullable=True),
    )

class Race(RaceBase, table=True):
  __tablename__ = "races"

  id: UUID = Field(default_factory=uuid4, primary_key=True)
  created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RaceCreate(RaceBase):
   pass

class RaceRead(RaceBase):
   id: UUID
   created_at: datetime

class RaceRouteGeometryUpdate(BaseModel):
   route_geometry: list[list[float]] | None = None