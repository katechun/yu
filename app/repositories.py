from __future__ import annotations

from typing import List, Optional

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .models import User, Profile


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_user(self, phone_number: str) -> User:
        user = User(phone_number=phone_number)
        self.db.add(user)
        try:
            self.db.flush()
        except IntegrityError as e:
            self.db.rollback()
            raise ValueError("phone_number must be unique") from e
        return user

    def get_user(self, user_id: int) -> Optional[User]:
        return self.db.get(User, user_id)

    def get_user_by_phone(self, phone_number: str) -> Optional[User]:
        return self.db.query(User).filter(User.phone_number == phone_number).first()


class ProfileRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_profile(self, user_id: int) -> Optional[Profile]:
        return self.db.get(Profile, user_id)

    def create_or_update_profile(
        self,
        user_id: int,
        nickname: Optional[str] = None,
        avatar_url: Optional[str] = None,
        bio: Optional[str] = None,
        roles: Optional[List[str]] = None,
        locale: Optional[str] = None,
    ) -> Profile:
        profile = self.get_profile(user_id)
        if not profile:
            profile = Profile(user_id=user_id)
            self.db.add(profile)
        if nickname is not None:
            profile.nickname = nickname
        if avatar_url is not None:
            profile.avatar_url = avatar_url
        if bio is not None:
            profile.bio = bio
        if roles is not None:
            profile.set_roles_list(roles)
        if locale is not None:
            profile.locale = locale
        self.db.flush()
        return profile

    def delete_profile(self, user_id: int) -> None:
        profile = self.get_profile(user_id)
        if profile:
            self.db.delete(profile)
            self.db.flush()
