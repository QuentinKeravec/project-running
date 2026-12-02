from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlmodel import Session, col, func, select
from db.session import get_session
from models.event import Event, EventRead, EventCreate, EventMember
from models.race import Race, RaceRead
from api.deps import get_current_user_id
from services.event_access import get_event_for_member

router = APIRouter(prefix="/events", tags=["events"])

@router.get("/", response_model=list[EventRead])
def list_events(session: Session = Depends(get_session), user_id: UUID = Depends(get_current_user_id)):
    statement = (
        select(
            Event,
            func.count(col(Race.id)).label("races_count"),
        )
        .join(EventMember, col(EventMember.event_id) == col(Event.id))
        .outerjoin(Race, col(Race.event_id) == col(Event.id))
        .where(col(EventMember.user_id) == user_id)
        .group_by(col(Event.id))
        .order_by(col(Event.created_at).desc())
    )

    rows = session.exec(statement).all()

    return [
        EventRead(
            id=event.id,
            name=event.name,
            start_date=event.start_date,
            end_date=event.end_date,
            location=event.location,
            created_at=event.created_at,
            races_count=races_count,
        )
        for event, races_count in rows
    ]

@router.get("/{event_id}", response_model=EventRead)
def get_event(event_id: UUID, session: Session = Depends(get_session), user_id: UUID = Depends(get_current_user_id)):
    event, _ = get_event_for_member(session, event_id, user_id)

    races_count = session.exec(
        select(func.count(Race.id)).where(Race.event_id == event.id)
    ).one()
    
    return EventRead(
        id=event.id,
        name=event.name,
        location=event.location,
        start_date=event.start_date,
        end_date=event.end_date,
        created_at=event.created_at,
        races_count=races_count,
    )

@router.post("/", response_model=EventRead, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    session: Session = Depends(get_session),
    user_id: UUID = Depends(get_current_user_id),
):
    event = Event.model_validate(payload)
    session.add(event)
    session.flush()

    member = EventMember.model_validate({
            "event_id": event.id,
            "user_id": user_id,
            "role": "owner",
        }
    )
    
    session.add(member)
    session.commit()
    session.refresh(event)

    return EventRead(
        id=event.id,
        name=event.name,
        location=event.location,
        start_date=event.start_date,
        end_date=event.end_date,
        created_at=event.created_at,
        races_count=0,
    )

@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: UUID,
    session: Session = Depends(get_session),
    user_id: UUID = Depends(get_current_user_id),
):
    event, membership = get_event_for_member(session, event_id, user_id)
    if membership.role != "owner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="イベントの所有者のみが削除できます"
        )

    session.delete(event)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/{event_id}/races/", response_model=list[RaceRead])
def list_races(event_id: UUID, session: Session = Depends(get_session), user_id: UUID = Depends(get_current_user_id)):
    get_event_for_member(session, event_id, user_id)

    statement = (
        select(Race)
        .where(Race.event_id == event_id)
        .order_by(col(Race.created_at).asc())
    )
    rows = session.exec(statement).all()

    return [
        RaceRead(
            id=race.id,
            event_id=race.event_id,
            name=race.name,
            distance_km=race.distance_km,
            type=race.type,
            route_geometry=race.route_geometry,
            start_time=race.start_time,
            created_at=race.created_at,
        )
        for race in rows
    ]
