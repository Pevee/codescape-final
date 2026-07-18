from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from ..database import get_db
from .. import models
from ..auth import get_current_user

router = APIRouter(prefix="/api", tags=["profile"])

XP_PER_LEVEL = 200


class ProfileUpdate(BaseModel):
    username: str | None = None
    bio: str | None = None
    avatar: str | None = None


def build_profile(user: models.User, db: Session) -> dict:
    rooms_completed = db.query(models.RoomProgress).filter(
        models.RoomProgress.user_id == user.id,
        models.RoomProgress.is_completed == True,
    ).count()

    xp_to_next = max(0, (user.level * XP_PER_LEVEL) - user.xp)

    all_achievements = db.query(models.Achievement).all()
    user_ach = {ua.achievement_id: ua for ua in user.user_achievements}
    achievements = []
    for ach in all_achievements:
        ua = user_ach.get(ach.id)
        achievements.append({
            "id": ach.id,
            "name": ach.name,
            "description": ach.description,
            "icon": ach.icon,
            "category": ach.category,
            "isUnlocked": ua is not None,
            "unlockedAt": ua.unlocked_at.isoformat() if ua else None,
        })

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "level": user.level,
        "xp": user.xp,
        "xpToNextLevel": xp_to_next,
        "bio": user.bio,
        "avatar": user.avatar,
        "achievements": achievements,
        "stats": {
            "roomsCompleted": rooms_completed,
            "totalXp": user.xp,
            "currentLevel": user.level,
            "xpToNextLevel": xp_to_next,
            "currentStreak": user.current_streak,
            "hintsUsed": user.hints_used,
            "codesExecuted": user.codes_executed,
            "daysPlayed": user.days_played,
        },
    }


@router.get("/profile")
def get_profile(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return build_profile(current_user, db)


@router.patch("/profile")
def update_profile(
    data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if data.username:
        current_user.username = data.username
    if data.bio is not None:
        current_user.bio = data.bio
    if data.avatar is not None:
        current_user.avatar = data.avatar
    db.commit()
    db.refresh(current_user)
    return build_profile(current_user, db)


@router.get("/achievements")
def list_achievements(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    all_achievements = db.query(models.Achievement).all()
    user_ach = {ua.achievement_id: ua for ua in current_user.user_achievements}
    result = []
    for ach in all_achievements:
        ua = user_ach.get(ach.id)
        result.append({
            "id": ach.id,
            "name": ach.name,
            "description": ach.description,
            "icon": ach.icon,
            "category": ach.category,
            "isUnlocked": ua is not None,
            "unlockedAt": ua.unlocked_at.isoformat() if ua else None,
        })
    return result
