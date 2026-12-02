from datetime import date, datetime, timezone
from uuid import UUID, uuid4
from sqlmodel import Field, SQLModel

class EventBase(SQLModel):
    name: str
    start_date: date
    end_date: date | None = None
    location: str

class Event(EventBase, table=True):
    __tablename__ = "events"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EventCreate(EventBase):
    pass

class EventRead(EventBase):
    id: UUID
    created_at: datetime
    races_count: int = 0

class EventMemberBase(SQLModel):
    event_id: UUID = Field(foreign_key="events.id")
    user_id: UUID = Field(index=True)
    role: str

class EventMember(EventMemberBase, table=True):
    __tablename__= "event_members"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EventMemberCreate(EventMemberBase):
    pass