from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from .. import models
from ..auth import get_optional_user

router = APIRouter(prefix="/api", tags=["ranking"])


@router.get("/ranking")
def get_ranking(
    db: Session = Depends(get_db),
    user: models.User | None = Depends(get_optional_user),
):
    users = db.query(models.User).order_by(models.User.xp.desc()).limit(50).all()
    result = []
    for i, u in enumerate(users):
        rooms_completed = db.query(models.RoomProgress).filter(
            models.RoomProgress.user_id == u.id,
            models.RoomProgress.is_completed == True,
        ).count()
        result.append({
            "rank": i + 1,
            "userId": u.id,
            "username": u.username,
            "level": u.level,
            "totalXp": u.xp,
            "roomsCompleted": rooms_completed,
            "avatar": u.avatar,
        })
    return result
