Catch Records Service

Overview
- Simple WSGI service implementing catch records with media uploads, built using Python standard library (no external deps).
- Features:
  - Catch model (species, weight, length, location, visibility, media) with SQLite storage and indexes by user/date
  - Create and list endpoints
  - Multi-photo upload via pluggable storage (local disk by default). Interface is OSS-ready.
  - Optional location (lat/lng) and optional voyage association
  - Permissions: owner or admin (X-User-Role: admin). Public/private visibility respected on listing and fetching.
  - Unit tests cover creation, media handling (with mock storage), and access rules

Running the server
- Python 3 standard library only.
- Env vars:
  - DB_PATH: path to SQLite database file. Default: app/data/app.sqlite3
  - MEDIA_ROOT: directory to store uploaded files for LocalStorage. Default: app/../storage
  - PORT: port to listen on when running server directly

Example:
  DB_PATH=./dev.db MEDIA_ROOT=./storage python -m app.server

Endpoints
- POST /catches
  - Content-Type: multipart/form-data (supports multiple media fields named "media") or application/json (no media)
  - Fields: species (required), weight, length, visibility (public|private), lat, lng, captured_at (ISO string), voyage_id (int)
- GET /catches
  - Query params: user_id (optional to list a specific user's catches), limit, offset
  - Auth via headers: X-User-Id (required for owner-only results), X-User-Role (optional, "admin" sees all)
- GET /catches/:id
  - Fetch a specific catch with permissions enforced
- GET /media/<stored_name>
  - Serves media when using LocalStorage

Testing
- Run: python -m unittest discover -s tests -v

