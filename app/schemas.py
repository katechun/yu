from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field, field_validator


class UserCreate(BaseModel):
    phone_number: str = Field(..., min_length=6, max_length=32)

    @field_validator("phone_number")
    @classmethod
    def phone_must_be_numeric(cls, v: str) -> str:
        # allow + and digits and spaces/dashes
        vv = v.replace(" ", "").replace("-", "")
        if not all(ch.isdigit() or ch == "+" for ch in vv):
            raise ValueError("phone_number must contain only digits, spaces, dashes, and optional leading +")
        return v


class UserOut(BaseModel):
    id: int
    phone_number: str


class ProfileBase(BaseModel):
    nickname: Optional[str] = Field(None, min_length=2, max_length=64)
    avatar_url: Optional[str] = Field(None, max_length=512)
    bio: Optional[str] = Field(None, max_length=2000)
    roles: Optional[List[str]] = None
    locale: Optional[str] = Field(None, max_length=16)


class ProfileCreate(ProfileBase):
    user_id: Optional[int] = None  # admins can set for other users


class ProfileUpdate(ProfileBase):
    pass


class ProfileOut(ProfileBase):
    user_id: int


class BootstrapOut(BaseModel):
    user: UserOut
    profile: Optional[ProfileOut] = None
    is_profile_complete: bool
