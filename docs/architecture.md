# Architecture overview

This project uses a simple, modular architecture optimized for fast iteration. At a high level, we have:

- Web app (web): Serves the UI, communicates with the API, and calls AMap from the browser when appropriate.
- API service (api): Exposes REST/GraphQL endpoints, owns business logic and integrates with external services.
- Datastores: PostgreSQL for relational data, Redis for caching/queues.
- Integrations: Aliyun SMS (Dysmsapi) for messaging; AMap for maps/geospatial data.

The repository is a monorepo to keep versioning, changes, and local development simple. Shared code and configuration can be centralized.

## Data flow

- Users interact with the web app.
- The web app calls the API for domain operations.
- The API persists state in PostgreSQL and uses Redis for caching/background jobs.
- The API calls Aliyun SMS to send verification/notification messages.
- The web app uses AMap for client-side map rendering and autocomplete; the API may call AMap Web Service APIs for server-side geocoding/validation.

## Diagram (Mermaid)

```mermaid
flowchart TD
    A[User] --> B[Web App]
    B -->|HTTP/JSON| C[API Service]
    C -->|SQL| D[(PostgreSQL)]
    C -->|Cache/Queues| E[(Redis)]
    C -->|Dysmsapi| F[[Aliyun SMS]]
    B -->|Web SDK/REST| G[[AMap / Gaode]]

    subgraph External
      F
      G
    end

    subgraph Local Infra (Docker)
      D
      E
    end
```

## Modules and responsibilities

- Web
  - UI components, routing, auth sessions
  - Calls API; reads feature flags to enable/disable UI paths
  - Integrates AMap in the browser with restricted key

- API
  - Authentication/authorization
  - Domain and application services
  - Persistence, caching, background jobs
  - Integrations (Aliyun SMS and server-side AMap when needed)

- Shared
  - Types, DTOs, validation schemas
  - Feature-flag helper(s) and configuration

## Environments

- Local: Docker provides PostgreSQL and Redis. API and Web run via local Node processes when present.
- Dev/QA: Similar to local; seeded data and expanded logging.
- Prod: Managed PostgreSQL/Redis, production-grade observability, locked-down external credentials.

## Notes

- Feature flags allow safe rollout of new behavior. See docs/feature-flags.md.
- Environment variables bind configuration to the environment. See docs/env.md.
