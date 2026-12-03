from uuid import UUID
from fastapi import HTTPException, status
from sqlmodel import Session, select
from models.event import Event, EventMember

def get_event_for_member(
    session: Session,
    event_id: UUID,
    user_id: UUID,
) -> tuple[Event, EventMember]:
    event = session.get(Event, event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="イベントが見つかりません",
        )

    membership = session.exec(
        select(EventMember).where(
            EventMember.event_id == event.id,
            EventMember.user_id == user_id,
        )
    ).first()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="このイベントへの参加は拒否されました",
        )

    return event, membership