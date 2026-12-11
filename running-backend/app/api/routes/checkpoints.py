from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlmodel import Session, col, func, select, delete
from db.session import get_session
from models.race import Race
from models.checkpoint import Checkpoint
from api.deps import get_current_user_id
from services.event_access import get_event_for_member
from models.checkpoint import CheckpointItemRead, CheckpointItem

router = APIRouter(prefix="/checkpoints", tags=["checkpoints"])

@router.delete("/{checkpoint_id}", status_code=status.HTTP_204_NO_CONTENT)
def deleteCheckpoint(checkpoint_id: UUID, session: Session = Depends(get_session), user_id: UUID = Depends(get_current_user_id)):
    checkpoint = session.get(Checkpoint, checkpoint_id)
    if not checkpoint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Checkpoint not found")

    race = session.get(Race, checkpoint.race_id)
    if not race:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Race not found")

    get_event_for_member(session, race.event_id, user_id)

    session.delete(checkpoint)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/{checkpoint_id}/checkpoints", response_model=list[CheckpointItemRead])
def fetchCheckpointItems(checkpointId : UUID, session: Session = Depends(get_current_user_id)):
    statement = (
        select(CheckpointItem)
        .where(col(CheckpointItem.checkpoint_id) == checkpointId)
    )

    rows = session.exec(statement).all()

    return [
        CheckpointItemRead(
            id=checkpoint_item.id,
            checkpoint_id=checkpoint_item.checkpoint_id,
            item_id=checkpoint_item.item_id,
            quantity=checkpoint_item.quantity,
            is_delivered=checkpoint_item.is_delivered,
            created_at=checkpoint_item.created_at,
        )
        for checkpoint_item in rows
    ]


@router.delete("/{checkpoint_id}/items", status_code=status.HTTP_204_NO_CONTENT)
def deleteCheckpointItem(checkpoint_id: UUID, session: Session = Depends(get_session)):
    checkpoint = session.get(Checkpoint, checkpoint_id)
    if not checkpoint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Checkpoint not found")

    statement = delete(CheckpointItem).where(
        col(CheckpointItem.checkpoint_id) == checkpoint_id
    )

    session.exec(statement)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)