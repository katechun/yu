from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .db import engine
from .models import Base
from .routers.users import router as users_router
from .routers.profiles import router as profiles_router

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="User Profile & Storage Service")

# Mount local storage for media
os.makedirs("./storage", exist_ok=True)
app.mount("/media", StaticFiles(directory="./storage"), name="media")

# Routers
app.include_router(users_router)
app.include_router(profiles_router)


@app.get("/health")
def health():
    return {"status": "ok"}
