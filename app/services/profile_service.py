from __future__ import annotations

from typing import Optional

from sqlalchemy.orm import Session

from ..models import Profile, User
from ..repositories import ProfileRepository


class ProfileService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ProfileRepository(db)

    def is_profile_complete(self, user: User, profile: Optional[Profile]) -> bool:
        if not user or not user.phone_number:
            return False
        if not profile:
            return False
        if not profile.nickname or len(profile.nickname.strip()) < 2:
            return False
        if not profile.locale:
            return False
        return True
