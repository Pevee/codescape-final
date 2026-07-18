from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models
from ..auth import get_optional_user

router = APIRouter(prefix="/api", tags=["worlds"])


def get_room_progress_map(db: Session, user: models.User | None, room_ids: list[int]) -> dict:
    if not user or not room_ids:
        return {}
    progress_list = db.query(models.RoomProgress).filter(
        models.RoomProgress.user_id == user.id,
        models.RoomProgress.room_id.in_(room_ids)
    ).all()
    return {p.room_id: p for p in progress_list}


def room_to_dict(room: models.Room, progress: models.RoomProgress | None, is_locked: bool) -> dict:
    return {
        "id": room.id,
        "worldId": room.world_id,
        "number": room.number,
        "name": room.name,
        "description": room.description,
        "difficulty": room.difficulty,
        "isCompleted": progress.is_completed if progress else False,
        "isLocked": is_locked,
        "stars": progress.stars if progress else 0,
    }


def world_to_dict(world: models.World, completed_rooms: int, total_rooms: int, is_locked: bool) -> dict:
    return {
        "id": world.id,
        "name": world.name,
        "slug": world.slug,
        "description": world.description,
        "theme": world.theme,
        "totalRooms": total_rooms,
        "completedRooms": completed_rooms,
        "isLocked": is_locked,
        "concepts": world.concepts or [],
        "imageUrl": world.image_url,
    }


@router.get("/worlds")
def list_worlds(
    db: Session = Depends(get_db),
    user: models.User | None = Depends(get_optional_user)
):
    worlds = db.query(models.World).order_by(models.World.order).all()
    result = []
    prev_completed = True
    for world in worlds:
        rooms = world.rooms
        room_ids = [r.id for r in rooms]
        progress_map = get_room_progress_map(db, user, room_ids)
        completed = sum(1 for r in rooms if progress_map.get(r.id) and progress_map[r.id].is_completed)
        is_locked = not prev_completed and world.order > 0
        result.append(world_to_dict(world, completed, len(rooms), is_locked))
        prev_completed = completed == len(rooms) and len(rooms) > 0
    return result


@router.get("/worlds/{world_id}")
def get_world(
    world_id: int,
    db: Session = Depends(get_db),
    user: models.User | None = Depends(get_optional_user)
):
    world = db.query(models.World).filter(models.World.id == world_id).first()
    if not world:
        raise HTTPException(status_code=404, detail="Mundo nao encontrado")
    rooms = world.rooms
    room_ids = [r.id for r in rooms]
    progress_map = get_room_progress_map(db, user, room_ids)
    completed = sum(1 for r in rooms if progress_map.get(r.id) and progress_map[r.id].is_completed)

    rooms_list = []
    for i, room in enumerate(rooms):
        prog = progress_map.get(room.id)
        is_locked = i > 0 and not (progress_map.get(rooms[i-1].id) and progress_map[rooms[i-1].id].is_completed)
        rooms_list.append(room_to_dict(room, prog, is_locked))

    data = world_to_dict(world, completed, len(rooms), False)
    data["rooms"] = rooms_list
    return data


@router.get("/worlds/{world_id}/rooms")
def list_rooms(
    world_id: int,
    db: Session = Depends(get_db),
    user: models.User | None = Depends(get_optional_user)
):
    world = db.query(models.World).filter(models.World.id == world_id).first()
    if not world:
        raise HTTPException(status_code=404, detail="Mundo nao encontrado")
    rooms = world.rooms
    room_ids = [r.id for r in rooms]
    progress_map = get_room_progress_map(db, user, room_ids)

    result = []
    for i, room in enumerate(rooms):
        prog = progress_map.get(room.id)
        is_locked = i > 0 and not (progress_map.get(rooms[i-1].id) and progress_map[rooms[i-1].id].is_completed)
        result.append(room_to_dict(room, prog, is_locked))
    return result


@router.get("/worlds/{world_id}/rooms/{room_id}")
def get_room(
    world_id: int,
    room_id: int,
    db: Session = Depends(get_db),
    user: models.User | None = Depends(get_optional_user)
):
    room = db.query(models.Room).filter(
        models.Room.id == room_id,
        models.Room.world_id == world_id
    ).first()
    if not room:
        raise HTTPException(status_code=404, detail="Sala nao encontrada")

    progress = None
    revealed_hint_ids = set()
    if user:
        progress = db.query(models.RoomProgress).filter(
            models.RoomProgress.user_id == user.id,
            models.RoomProgress.room_id == room_id
        ).first()
        reveals = db.query(models.HintReveal).filter(
            models.HintReveal.user_id == user.id,
            models.HintReveal.hint_id.in_([h.id for h in room.hints])
        ).all()
        revealed_hint_ids = {r.hint_id for r in reveals}

    hints = [
        {
            "id": h.id,
            "roomId": h.room_id,
            "order": h.order,
            "text": h.text,
            "isRevealed": h.id in revealed_hint_ids,
        }
        for h in room.hints
    ]

    return {
        "id": room.id,
        "worldId": room.world_id,
        "number": room.number,
        "name": room.name,
        "description": room.description,
        "difficulty": room.difficulty,
        "isCompleted": progress.is_completed if progress else False,
        "isLocked": False,
        "stars": progress.stars if progress else 0,
        "challenge": room.challenge,
        "starterCode": room.starter_code,
        "expectedOutput": room.expected_output,
        "hints": hints,
    }
