from datetime import datetime, timezone
from uuid import UUID, uuid4
from sqlmodel import Field, SQLModel

class CategoryBase(SQLModel):
    name: str
    description: str

class Category(CategoryBase, table=True):
    __tablename__ = "categories"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=lambda : datetime.now(timezone.utc))

class CategoryRead(CategoryBase):
    id: UUID
    created_at: datetime