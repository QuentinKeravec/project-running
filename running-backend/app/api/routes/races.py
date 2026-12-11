from uuid import UUID
from models.race import Race, RaceRead, RaceRouteGeometry, RaceCreate
from api.deps import get_current_user_id
from db.session import get_session
from fastapi import APIRouter, Depends, Response, status
from sqlmodel import Session, col, select
from services.event_access import get_event_for_member
from api.deps import RaceDep
from models.checkpoint import Checkpoint, CheckpointRead, CheckpointCreate, CheckpointItem, CheckpointWithItemRead
from models.item import Item

router = APIRouter(prefix="/races", tags=["races"])

@router.post("/", response_model=RaceRead, status_code=status.HTTP_201_CREATED)
def create_race(
    payload: RaceCreate,
    session: Session = Depends(get_session),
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
    race: RaceDep,
    payload: RaceRouteGeometry,
    session: Session = Depends(get_session),
    user_id: UUID = Depends(get_current_user_id),
):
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

@router.delete("/{race_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_race(race: RaceDep, session: Session = Depends(get_session), user_id: UUID = Depends(get_current_user_id)):
    get_event_for_member(session, race.event_id, user_id)

    session.delete(race)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/{race_id}/checkpoints", response_model=list[CheckpointRead])
def list_checkpoints(race: RaceDep, session: Session = Depends(get_session)):
    statement = (
        select(Checkpoint).
        where(col(Checkpoint.race_id) == race.id)
        .order_by(col(Checkpoint.km).asc())
    )

    rows = session.exec(statement).all()

    return [
        CheckpointRead(
            id=checkpoint.id,
            race_id=checkpoint.race_id,
            name=checkpoint.name,
            type=checkpoint.type,
            km=checkpoint.km,
            latitude=checkpoint.latitude,
            longitude=checkpoint.longitude,
            notes=checkpoint.notes,
            created_at=checkpoint.created_at,
        )
        for checkpoint in rows
    ]

@router.post("/{race_id}/checkpoints", response_model=CheckpointRead)
def create_checkpoint(
    payload: CheckpointCreate,
    race: RaceDep,
    session: Session = Depends(get_session),
    user_id: UUID = Depends(get_current_user_id)
):
    get_event_for_member(session, race.event_id, user_id)
    
    checkpoint = Checkpoint.model_validate(payload)
    session.add(checkpoint)
    session.commit()
    session.refresh(checkpoint)

    return CheckpointRead(
        id=checkpoint.id,
        race_id=checkpoint.race_id,
        name=checkpoint.name,
        type=checkpoint.type,
        km=checkpoint.km,
        latitude=checkpoint.latitude,
        longitude=checkpoint.longitude,
        notes=checkpoint.notes,
        created_at=checkpoint.created_at,
    )

@router.get("/{race_id}/route-geometry", response_model=RaceRouteGeometry)
def get_race_route_geometry(race: RaceDep, session: Session = Depends(get_session), user_id: UUID = Depends(get_current_user_id)):
    get_event_for_member(session, race.event_id, user_id)

    return RaceRouteGeometry(
        route_geometry=race.route_geometry
    )

@router.get("/{race_id}/checkpoints", response_model=list[CheckpointWithItemRead])
def get_checkpoints(race: RaceDep, session: Session = Depends(get_session), user_id: UUID = Depends(get_current_user_id)):
    get_event_for_member(session, race.event_id, user_id)

    statement = (
        select(
            col(Checkpoint.id).label("checkpoint_id"),
            col(Checkpoint.name).label("checkpoint_name"),
            col(Checkpoint.km),
            col(Item.id).label("item_id"),
            col(Item.name).label("item_name"),
            col(Item.unit_price).label("unit_price"),
            col(Item.unit).label("unit"),
            col(CheckpointItem.quantity).label("quantity"),
            col(Item.image_url).label("image_url"),
        )
        .join(Checkpoint, col(Checkpoint.id) == col(CheckpointItem.checkpoint_id))
        .join(Item, col(Item.id) == col(CheckpointItem.item_id))
        .where(col(Checkpoint.race_id) == race.id)
        .order_by(col(Checkpoint.km).asc())
    )

    rows = session.exec(statement).all()

    return [
        CheckpointWithItemRead(
            checkpoint_id=checkpoint.checkpoint_id,
            checkpoint_name=checkpoint.checkpoint_name,
            km=checkpoint.km,
            item_id=checkpoint.item_id,
            item_name=checkpoint.item_name,
            unit_price=checkpoint.unit_price,
            unit=checkpoint.unit,
            quantity=checkpoint.quantity,
            image_url=checkpoint.image_url,
        )
        for checkpoint in rows
    ]

