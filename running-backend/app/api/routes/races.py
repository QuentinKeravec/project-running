from uuid import UUID
from models.race import Race, RaceRead, RaceRouteGeometryUpdate, RaceCreate
from models.event import Event, EventMember
from api.deps import get_current_user_id
from db.session import get_session
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, col, select
from services.event_access import get_event_for_member

router = APIRouter(prefix="/races", tags=["races"])

@router.post("/", response_model=RaceRead, status_code=status.HTTP_201_CREATED)
def create_race(
    payload: RaceCreate,
    session: Session = Depends(get_session),
    user_id: UUID = Depends(get_current_user_id),
):
    race = Race.model_validate(payload)
    session.add(race)
    session.commit()
    session.refresh(race)

    return RaceRead(
        id=race.id,
        event_id=race.event_id,
        name=race.name,
        distance_km=race.distance_km,
        type=race.type,
        start_time=race.start_time,
        max_participants=race.max_participants,
        created_at=race.created_at,
    )


@router.patch("/{race_id}/route-geometry", response_model=RaceRead)
def update_race_route_geometry(
    race_id: UUID,
    payload: RaceRouteGeometryUpdate,
    session: Session = Depends(get_session),
    user_id: UUID = Depends(get_current_user_id),
):
    race = session.get(Race, race_id)
    if not race:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="コースが見つかりません"
        )

    get_event_for_member(session, race.event_id, user_id)

    race.route_geometry = payload.route_geometry
    session.add(race)
    session.commit()
    session.refresh(race)

    return RaceRead(
        id=race.id,
        event_id=race.event_id,
        name=race.name,
        distance_km=race.distance_km,
        type=race.type,
        start_time=race.start_time,
        max_participants=race.max_participants,
        route_geometry=race.route_geometry,
        created_at=race.created_at,
    )