User Profile & Storage Service

Overview
- FastAPI application providing user and profile CRUD with avatar upload and a storage abstraction.
- SQLite database via SQLAlchemy.
- Local disk storage implementation mounted at /media for serving uploaded files.
- Includes unit tests (repository/service) and integration tests (API with SQLite + local storage).

Getting Started
1. Install dependencies: `pip install -r requirements.txt`
2. Run the app: `uvicorn app.main:app --reload`
3. Run tests: `pytest -q`

Auth Model (for testing)
- Simple header-based auth:
  - X-User-Id: user id (int)
  - X-Roles: comma-separated roles (e.g., `admin,user`)

Endpoints
- POST /users: Create a user with unique phone_number.
- GET /profiles/me/bootstrap: Returns user, profile, and is_profile_complete boolean.
- POST /profiles: Create profile (self; admin can create for others via `user_id`).
- GET /profiles/{user_id}: Fetch profile (self or admin).
- PUT /profiles/{user_id}: Update profile (self or admin).
- DELETE /profiles/{user_id}: Delete profile (self or admin).
- POST /profiles/{user_id}/avatar: Upload avatar image (multipart), stores to local disk and updates avatar_url.

Profile Completion
- A profile is considered complete if the user has a phone_number, a profile exists with nickname length >= 2 and a locale set.
