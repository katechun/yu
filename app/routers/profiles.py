from __future__ import annotations

import os
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..dependencies import AuthUser, get_current_user
from ..db import get_db
from ..models import Base, Profile, User
from ..repositories import ProfileRepository, UserRepository
from ..schemas import BootstrapOut, ProfileCreate, ProfileOut, ProfileUpdate, UserOut
from ..services.profile_service import ProfileService
from ..services.storage import LocalDiskStorageService, StorageService

router = APIRouter(prefix="/profiles", tags=["profiles"])


# Storage service instance
storage_service: StorageService = LocalDiskStorageService(base_dir="./storage", base_url="/media")


@router.get("/me/bootstrap", response_model=BootstrapOut)
def get_bootstrap(
    current: AuthUser = Depends(get_current_user), db: Session = Depends(get_db)
):
    user = db.get(User, current.id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    profile = db.get(Profile, current.id)
    is_complete = ProfileService(db).is_profile_complete(user, profile)
    po: Optional[ProfileOut] = None
    if profile:
        po = ProfileOut(
            user_id=profile.user_id,
            nickname=profile.nickname,
            avatar_url=profile.avatar_url,
            bio=profile.bio,
            roles=profile.roles_list(),
            locale=profile.locale,
        )
    return BootstrapOut(
        user=UserOut(id=user.id, phone_number=user.phone_number),
        profile=po,
        is_profile_complete=is_complete,
    )


@router.get("/{user_id}", response_model=ProfileOut)
def get_profile(
    user_id: int,
    current: AuthUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current.id != user_id and not current.is_admin():
        raise HTTPException(status_code=403, detail="Not authorized to fetch this profile")
    profile = db.get(Profile, user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return ProfileOut(
        user_id=profile.user_id,
        nickname=profile.nickname,
        avatar_url=profile.avatar_url,
        bio=profile.bio,
        roles=profile.roles_list(),
        locale=profile.locale,
    )


@router.post("", response_model=ProfileOut, status_code=status.HTTP_201_CREATED)
def create_profile(
    payload: ProfileCreate,
    current: AuthUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user_id = payload.user_id or current.id
    # Authorization: user can create own profile; admin can create for others
    if user_id != current.id and not current.is_admin():
        raise HTTPException(status_code=403, detail="Not authorized to create profile for this user")

    if not db.get(User, user_id):
        raise HTTPException(status_code=404, detail="User not found")

    repo = ProfileRepository(db)
    if repo.get_profile(user_id):
        raise HTTPException(status_code=400, detail="Profile already exists")

    profile = repo.create_or_update_profile(
        user_id=user_id,
        nickname=payload.nickname,
        avatar_url=payload.avatar_url,
        bio=payload.bio,
        roles=payload.roles or [],
        locale=payload.locale,
    )

    db.commit()

    return ProfileOut(
        user_id=profile.user_id,
        nickname=profile.nickname,
        avatar_url=profile.avatar_url,
        bio=profile.bio,
        roles=profile.roles_list(),
        locale=profile.locale,
    )


@router.put("/{user_id}", response_model=ProfileOut)
def update_profile(
    user_id: int,
    payload: ProfileUpdate,
    current: AuthUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not (current.id == user_id or current.is_admin()):
        raise HTTPException(status_code=403, detail="Not authorized to update this profile")

    if not db.get(User, user_id):
        raise HTTPException(status_code=404, detail="User not found")

    profile = ProfileRepository(db).create_or_update_profile(
        user_id=user_id,
        nickname=payload.nickname,
        avatar_url=payload.avatar_url,
        bio=payload.bio,
        roles=payload.roles,
        locale=payload.locale,
    )

    db.commit()

    return ProfileOut(
        user_id=profile.user_id,
        nickname=profile.nickname,
        avatar_url=profile.avatar_url,
        bio=profile.bio,
        roles=profile.roles_list(),
        locale=profile.locale,
    )


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_profile(
    user_id: int,
    current: AuthUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not (current.id == user_id or current.is_admin()):
        raise HTTPException(status_code=403, detail="Not authorized to delete this profile")
    ProfileRepository(db).delete_profile(user_id)
    db.commit()
    return JSONResponse(status_code=status.HTTP_204_NO_CONTENT, content=None)


@router.post("/{user_id}/avatar", response_model=ProfileOut)
async def upload_avatar(
    user_id: int,
    file: UploadFile = File(...),
    current: AuthUser = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not (current.id == user_id or current.is_admin()):
        raise HTTPException(status_code=403, detail="Not authorized to upload avatar for this user")
    if file.content_type not in {"image/jpeg", "image/png", "image/gif", "image/webp"}:
        raise HTTPException(status_code=400, detail="Unsupported media type for avatar")

    data = await file.read()
    url = storage_service.save_bytes(data, file.content_type, filename_hint=f"avatar_{user_id}")

    profile = ProfileRepository(db).create_or_update_profile(
        user_id=user_id, avatar_url=url
    )

    db.commit()

    return ProfileOut(
        user_id=profile.user_id,
        nickname=profile.nickname,
        avatar_url=profile.avatar_url,
        bio=profile.bio,
        roles=profile.roles_list(),
        locale=profile.locale,
    )
