from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Base, User
from ..repositories import UserRepository
from ..schemas import UserCreate, UserOut

router = APIRouter(prefix="/users", tags=["users"])


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    repo = UserRepository(db)
    if repo.get_user_by_phone(payload.phone_number):
        raise HTTPException(status_code=400, detail="Phone number already registered")
    user = repo.create_user(payload.phone_number)
    db.commit()
    return UserOut(id=user.id, phone_number=user.phone_number)
