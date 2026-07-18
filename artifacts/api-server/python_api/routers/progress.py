import subprocess
import tempfile
import os
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from ..database import get_db
from .. import models
from ..auth import get_current_user

router = APIRouter(prefix="/api", tags=["progress"])

XP_PER_LEVEL = 200


class CodeSubmission(BaseModel):
    code: str
    language: str = "python"


def execute_python_code(code: str, expected_output: str | None) -> dict:
    try:
        with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False) as f:
            f.write(code)
            tmp_path = f.name

        result = subprocess.run(
            ["python3", tmp_path],
            capture_output=True,
            text=True,
            timeout=5,
        )
        os.unlink(tmp_path)

        output = result.stdout.strip()
        stderr = result.stderr.strip()

        if result.returncode != 0:
            errors = [line for line in stderr.split("\n") if line.strip()]
            return {
                "passed": False,
                "output": stderr,
                "errors": errors,
                "feedback": "Seu codigo tem erros. Verifique a saida e tente novamente.",
            }

        if expected_output:
            passed = output.strip() == expected_output.strip()
            return {
                "passed": passed,
                "output": output,
                "errors": [],
                "feedback": "Parabens! Voce completou o desafio!" if passed else "A saida nao esta correta. Continue tentando!",
            }

        return {
            "passed": True,
            "output": output,
            "errors": [],
            "feedback": "Codigo executado com sucesso!",
        }
    except subprocess.TimeoutExpired:
        return {
            "passed": False,
            "output": "",
            "errors": ["Tempo limite excedido (5 segundos)"],
            "feedback": "Seu codigo demorou muito para executar. Verifique se ha loops infinitos.",
        }
    except Exception as e:
        return {
            "passed": False,
            "output": "",
            "errors": [str(e)],
            "feedback": "Erro ao executar o codigo.",
        }


@router.post("/rooms/{room_id}/submit")
def submit_code(
    room_id: int,
    data: CodeSubmission,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    room = db.query(models.Room).filter(models.Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Sala nao encontrada")

    exec_result = execute_python_code(data.code, room.expected_output)

    current_user.codes_executed += 1

    progress = db.query(models.RoomProgress).filter(
        models.RoomProgress.user_id == current_user.id,
        models.RoomProgress.room_id == room_id,
    ).first()

    xp_earned = 0
    stars_earned = 0

    if exec_result["passed"]:
        if not progress:
            progress = models.RoomProgress(
                user_id=current_user.id,
                room_id=room_id,
                is_completed=True,
                stars=3,
                completed_at=datetime.now(timezone.utc),
            )
            db.add(progress)
            xp_earned = room.xp_reward
            stars_earned = 3
        elif not progress.is_completed:
            progress.is_completed = True
            progress.stars = 3
            progress.completed_at = datetime.now(timezone.utc)
            xp_earned = room.xp_reward
            stars_earned = 3

        if xp_earned > 0:
            current_user.xp += xp_earned
            new_level = (current_user.xp // XP_PER_LEVEL) + 1
            if new_level > current_user.level:
                current_user.level = new_level

    db.commit()

    return {
        "passed": exec_result["passed"],
        "output": exec_result["output"],
        "xpEarned": xp_earned,
        "starsEarned": stars_earned,
        "feedback": exec_result["feedback"],
        "errors": exec_result.get("errors", []),
    }


@router.get("/rooms/{room_id}/hints")
def get_hints(
    room_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    room = db.query(models.Room).filter(models.Room.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Sala nao encontrada")

    reveals = db.query(models.HintReveal).filter(
        models.HintReveal.user_id == current_user.id,
        models.HintReveal.hint_id.in_([h.id for h in room.hints])
    ).all()
    revealed_ids = {r.hint_id for r in reveals}

    hints_to_reveal = []
    for h in room.hints:
        if h.id not in revealed_ids:
            hints_to_reveal.append(h)
            reveal = models.HintReveal(user_id=current_user.id, hint_id=h.id)
            db.add(reveal)
            current_user.hints_used += 1
            break

    db.commit()

    revealed_ids_updated = {r.hint_id for r in reveals} | {h.id for h in hints_to_reveal}

    return [
        {
            "id": h.id,
            "roomId": h.room_id,
            "order": h.order,
            "text": h.text,
            "isRevealed": h.id in revealed_ids_updated,
        }
        for h in room.hints
    ]


@router.get("/progress")
def get_user_progress(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    worlds = db.query(models.World).order_by(models.World.order).all()
    world_progress = []
    total_completed = 0

    for world in worlds:
        rooms = world.rooms
        room_ids = [r.id for r in rooms]
        if not room_ids:
            continue
        completed = db.query(models.RoomProgress).filter(
            models.RoomProgress.user_id == current_user.id,
            models.RoomProgress.room_id.in_(room_ids),
            models.RoomProgress.is_completed == True,
        ).count()
        total_completed += completed
        pct = int((completed / len(rooms)) * 100) if rooms else 0
        world_progress.append({
            "worldId": world.id,
            "worldName": world.name,
            "completedRooms": completed,
            "totalRooms": len(rooms),
            "percentage": pct,
        })

    return {
        "userId": current_user.id,
        "totalRoomsCompleted": total_completed,
        "totalXp": current_user.xp,
        "level": current_user.level,
        "worldProgress": world_progress,
    }


@router.get("/progress/summary")
def get_progress_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rooms_completed = db.query(models.RoomProgress).filter(
        models.RoomProgress.user_id == current_user.id,
        models.RoomProgress.is_completed == True,
    ).count()

    xp_to_next = (current_user.level * XP_PER_LEVEL) - current_user.xp

    return {
        "roomsCompleted": rooms_completed,
        "totalXp": current_user.xp,
        "currentLevel": current_user.level,
        "xpToNextLevel": max(0, xp_to_next),
        "currentStreak": current_user.current_streak,
        "hintsUsed": current_user.hints_used,
        "codesExecuted": current_user.codes_executed,
        "daysPlayed": current_user.days_played,
    }
