from __future__ import annotations

from typing import List, Optional

from fastapi import Header, HTTPException, status
from pydantic import BaseModel


class AuthUser(BaseModel):
    id: int
    roles: List[str]

    def is_admin(self) -> bool:
        return "admin" in self.roles


async def get_current_user(
    x_user_id: Optional[int] = Header(default=None, alias="X-User-Id"),
    x_roles: Optional[str] = Header(default="", alias="X-Roles"),
) -> AuthUser:
    if x_user_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing X-User-Id header for auth")
    roles = [r.strip() for r in (x_roles or "").split(",") if r.strip()]
    return AuthUser(id=int(x_user_id), roles=roles)
