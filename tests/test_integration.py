from __future__ import annotations

import io
import os
import shutil
import tempfile

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.db import engine
from app.models import Base


@pytest.fixture(autouse=True)
def setup_db_and_storage(tmp_path):
    # Reset DB
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    # Reset storage directory
    storage_dir = "./storage"
    if os.path.exists(storage_dir):
        shutil.rmtree(storage_dir)
    os.makedirs(storage_dir, exist_ok=True)
    yield
    # Cleanup after tests
    if os.path.exists(storage_dir):
        shutil.rmtree(storage_dir)


def auth_headers(user_id: int, roles: str = ""):
    return {"X-User-Id": str(user_id), "X-Roles": roles}


def test_user_profile_flow():
    client = TestClient(app)

    # create users
    r = client.post("/users", json={"phone_number": "+15550000001"})
    assert r.status_code == 201, r.text
    user1 = r.json()
    r = client.post("/users", json={"phone_number": "+15550000002"})
    assert r.status_code == 201
    user2 = r.json()

    # self cannot create profile for other
    r = client.post("/profiles", json={"user_id": user2["id"], "nickname": "B"}, headers=auth_headers(user1["id"]))
    assert r.status_code == 403

    # create own profile
    r = client.post("/profiles", json={"nickname": "Alice", "locale": "en"}, headers=auth_headers(user1["id"]))
    assert r.status_code == 201, r.text
    prof1 = r.json()
    assert prof1["user_id"] == user1["id"]
    assert prof1["nickname"] == "Alice"

    # bootstrap not complete when locale missing; but we set locale, so complete
    r = client.get("/profiles/me/bootstrap", headers=auth_headers(user1["id"]))
    assert r.status_code == 200
    data = r.json()
    assert data["is_profile_complete"] is True

    # upload avatar
    img_bytes = b"\x89PNG\r\n\x1a\n" + b"0" * 16
    files = {"file": ("avatar.png", io.BytesIO(img_bytes), "image/png")}
    r = client.post(f"/profiles/{user1['id']}/avatar", files=files, headers=auth_headers(user1["id"]))
    assert r.status_code == 200, r.text
    prof1 = r.json()
    assert prof1["avatar_url"].startswith("/media/")

    # admin can update other profile
    r = client.put(f"/profiles/{user1['id']}", json={"nickname": "Alice2"}, headers=auth_headers(user2["id"], roles="admin"))
    assert r.status_code == 200
    assert r.json()["nickname"] == "Alice2"

    # non-admin cannot get other profile
    r = client.get(f"/profiles/{user1['id']}", headers=auth_headers(user2["id"]))
    assert r.status_code == 403

    # admin can get other profile
    r = client.get(f"/profiles/{user1['id']}", headers=auth_headers(user2["id"], roles="admin"))
    assert r.status_code == 200


def test_phone_number_uniqueness():
    client = TestClient(app)
    r1 = client.post("/users", json={"phone_number": "+15550000003"})
    assert r1.status_code == 201
    r2 = client.post("/users", json={"phone_number": "+15550000003"})
    assert r2.status_code == 400
