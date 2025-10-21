from __future__ import annotations

import os
import tempfile

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.models import Base, User, Profile
from app.repositories import UserRepository, ProfileRepository


def get_session():
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    return TestingSessionLocal()


def test_user_creation_and_phone_uniqueness():
    db = get_session()
    repo = UserRepository(db)
    u1 = repo.create_user("+123456789")
    assert u1.id is not None
    # duplicate
    try:
        repo.create_user("+123456789")
        assert False, "Expected ValueError for duplicate phone"
    except ValueError:
        pass


def test_profile_crud():
    db = get_session()
    user_repo = UserRepository(db)
    prof_repo = ProfileRepository(db)

    u = user_repo.create_user("+111111111")

    # create
    p = prof_repo.create_or_update_profile(u.id, nickname="Nick", bio="Hello", roles=["user"], locale="en")
    assert p.user_id == u.id
    assert p.nickname == "Nick"
    assert p.roles_list() == ["user"]

    # update
    p2 = prof_repo.create_or_update_profile(u.id, nickname="NewNick", bio="World", roles=["user", "admin"], locale="en-US")
    assert p2.nickname == "NewNick"
    assert set(p2.roles_list()) == {"user", "admin"}

    # delete
    prof_repo.delete_profile(u.id)
    assert prof_repo.get_profile(u.id) is None
