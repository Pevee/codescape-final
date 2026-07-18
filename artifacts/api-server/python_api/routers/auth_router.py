from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from ..database import get_db
from .. import models
from ..auth import verify_password, get_password_hash, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterInput(BaseModel):
    username: str
    email: str
    password: str


class LoginInput(BaseModel):
    email: str
    password: str


def user_to_dict(user: models.User):
    xp_to_next = (user.level * 200)
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "level": user.level,
        "xp": user.xp,
        "xpToNextLevel": xp_to_next,
        "avatar": user.avatar,
        "createdAt": user.created_at.isoformat() if user.created_at else None,
    }


@router.post("/register", status_code=201)
def register(data: RegisterInput, response: Response, db: Session = Depends(get_db)):
    if len(data.username) < 3:
        raise HTTPException(status_code=400, detail="Nome de usuario deve ter pelo menos 3 caracteres")
    if len(data.password) < 6:
        raise HTTPException(status_code=400, detail="Senha deve ter pelo menos 6 caracteres")

    existing = db.query(models.User).filter(
        (models.User.email == data.email) | (models.User.username == data.username)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email ou nome de usuario ja existe")

    user = models.User(
        username=data.username,
        email=data.email,
        password_hash=get_password_hash(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.id})
    response.set_cookie("access_token", token, httponly=True, samesite="lax", max_age=60 * 60 * 24 * 7)
    return {"user": user_to_dict(user)}


@router.post("/login")
def login(data: LoginInput, response: Response, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email ou senha incorretos")

    token = create_access_token({"sub": user.id})
    response.set_cookie("access_token", token, httponly=True, samesite="lax", max_age=60 * 60 * 24 * 7)
    return {"user": user_to_dict(user)}


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie("access_token")
    return {"success": True}


@router.get("/me")
def get_me(current_user: models.User = Depends(get_current_user)):
    return user_to_dict(current_user)
