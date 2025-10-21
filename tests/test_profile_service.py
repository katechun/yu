from __future__ import annotations

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.models import Base, User, Profile
from app.services.profile_service import ProfileService


def make_session():
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    return SessionLocal()


def test_profile_completion_checks():
    db = make_session()
    svc = ProfileService(db)

    user = User(phone_number="+1234567")
    db.add(user)
    db.flush()

    # no profile
    assert svc.is_profile_complete(user, None) is False

    profile = Profile(user_id=user.id, nickname="A", locale=None)
    db.add(profile)
    db.flush()

    # nickname too short and locale missing
    assert svc.is_profile_complete(user, profile) is False

    profile.nickname = "Alice"
    profile.locale = "en"
    db.flush()

    assert svc.is_profile_complete(user, profile) is True
