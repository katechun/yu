from __future__ import annotations

from typing import List, Optional

from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint, Text
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        UniqueConstraint("phone_number", name="uq_users_phone_number"),
    )

    id = Column(Integer, primary_key=True, index=True)
    phone_number = Column(String(32), nullable=False, unique=True, index=True)

    # One-to-one relationship with Profile
    profile = relationship(
        "Profile", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )


class Profile(Base):
    __tablename__ = "profiles"

    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    nickname = Column(String(64), nullable=True, index=True)
    avatar_url = Column(String(512), nullable=True)
    bio = Column(Text, nullable=True)
    roles = Column(String(256), nullable=True)  # comma-separated roles
    locale = Column(String(16), nullable=True)

    user = relationship("User", back_populates="profile")

    def roles_list(self) -> List[str]:
        if not self.roles:
            return []
        return [r.strip() for r in self.roles.split(",") if r.strip()]

    def set_roles_list(self, roles: List[str]) -> None:
        self.roles = ",".join(sorted(set([r.strip() for r in roles if r.strip()])))
