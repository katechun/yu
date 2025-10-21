from __future__ import annotations

import os
import uuid
from typing import Protocol, Tuple


class StorageService(Protocol):
    def save_bytes(self, data: bytes, content_type: str, filename_hint: str | None = None) -> str:
        """
        Save raw bytes and return a URL where the file can be accessed.
        """
        ...


class LocalDiskStorageService:
    def __init__(self, base_dir: str = "./storage", base_url: str = "/media"):
        self.base_dir = base_dir
        self.base_url = base_url.rstrip("/")
        os.makedirs(self.base_dir, exist_ok=True)

    def save_bytes(self, data: bytes, content_type: str, filename_hint: str | None = None) -> str:
        ext = self._extension_from_content_type(content_type)
        name = filename_hint or str(uuid.uuid4())
        filename = f"{name}{ext}"
        path = os.path.join(self.base_dir, filename)
        with open(path, "wb") as f:
            f.write(data)
        return f"{self.base_url}/{filename}"

    @staticmethod
    def _extension_from_content_type(content_type: str) -> str:
        mapping = {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/gif": ".gif",
            "image/webp": ".webp",
        }
        return mapping.get(content_type, "")
