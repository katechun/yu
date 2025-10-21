Maritime Platform API - Phase 3

Overview
- Express.js API implementing Admin & RBAC essentials
- JWT auth with claims (role, kyc status) embedded in access and refresh tokens
- RBAC middleware for roles: user, captain, admin
- Protected CRUD endpoints for captains, boats, voyages
- Voyage approval workflow (admin approve/reject)
- Basic audit logging of sensitive actions
- KYC validation using Joi

Getting started
1. npm install
2. npm start (starts server on port 3000)
3. Default admin user: admin@example.com / adminpass

Auth
- POST /auth/register { email, password, role: user|captain }
- POST /auth/login { email, password } -> { accessToken, refreshToken, claims }
- POST /auth/refresh { token } -> rotates refresh token, returns new tokens and claims

RBAC
- Include Authorization: Bearer <accessToken>
- Roles: user, captain, admin

Captains
- GET /captains [admin]
- POST /captains [admin] { email, password }
- GET /captains/:id [self|admin]
- PUT /captains/:id [self|admin] { kyc: { ... } } (only admin can set status verified/rejected)
- DELETE /captains/:id [admin]

Boats
- GET /boats [admin sees all; captain sees own]
- POST /boats [captain|admin] { name, registrationNumber, capacity, captainId? }
- GET /boats/:id [owner|admin]
- PUT /boats/:id [owner|admin]
- DELETE /boats/:id [owner|admin]

Voyages
- GET /voyages [admin sees all; captain sees own]
- POST /voyages [captain] { boatId, origin, destination, departureTime, arrivalTime, cargo? }
- GET /voyages/:id [owner|admin]
- PUT /voyages/:id/approve [admin]
- PUT /voyages/:id/reject [admin] { reason }

Audit
- GET /admin/audit [admin]

KYC Validation
- KYC fields validated by Joi schema in payload: fullName (required), dateOfBirth (ISO), address, idNumber, idDocRef, documents (URLs), status (admin only)

Postman collection
- See docs/postman_collection.json. Import into Postman and set variable baseUrl to http://localhost:3000.
