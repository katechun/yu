# Project README

Phase 1 – Documentation and onboarding

This repository is the home for a web application and its backend API, plus shared documentation and local development tooling. In this phase we focus on a smooth onboarding experience: clear prerequisites, environment setup, Docker infrastructure, Aliyun SMS and AMap integration notes, and Makefile-driven workflows. Application code will be introduced in subsequent phases.

If you are new to the project, start with Quickstart, then review the docs referenced below.

- Quickstart: docs/quickstart.md
- Architecture: docs/architecture.md
- Environment variables: docs/env.md
- Feature flags: docs/feature-flags.md
- Contributing guide: CONTRIBUTING.md

## Repository layout

The repository is structured to support a typical "web + api" stack with optional shared packages. Not all directories exist yet; they will be added as code lands.

- /api – Backend API service (e.g., Node.js/NestJS, Go, or similar)
- /web – Frontend web app (e.g., Next.js)
- /docs – Developer documentation (lives in-repo so it version tracks)
- /infra – Optional infrastructure as code and ops scripts (to be added)
- docker-compose.yml – Local development dependencies (PostgreSQL, Redis, etc.)
- Makefile – Common developer commands for a consistent DX

## Prerequisites

Install the following before you begin:

- Git
- Make (GNU make)
- Docker and Docker Compose (Docker Desktop on macOS/Windows; docker + docker compose on Linux)
- Node.js 18+ and a package manager (npm, pnpm, or yarn) – used once the /api and /web apps are introduced

Optional but recommended:

- direnv or dotenv support in your shell for automatic environment loading
- A modern editor (VS Code, JetBrains, etc.) with Markdown and Docker extensions

## Environment setup

1) Clone the repository and create your local .env file

- cp .env.example .env
- Open docs/env.md and fill in the values you have (you can leave placeholders for now)

2) Start local infrastructure with Docker (optional for now, required when services are added)

- make docker-up
- make docker-ps to verify containers are running

3) When the API and Web apps are added, bootstrap each app (examples):

API (example for Node.js):

- cd api
- npm install
- npm run dev

Web (example for Next.js):

- cd web
- npm install
- npm run dev

Refer to docs/quickstart.md for a step-by-step guide validated for a fresh clone.

## Aliyun SMS integration (overview)

We use Alibaba Cloud SMS for sending verification and notification messages.

1) Create access keys in the Aliyun Console

- Navigate to the RAM console and create an AccessKey for a user with SMS permissions.
- Save AccessKey ID and AccessKey Secret.

2) Configure SMS sign name and template(s)

- In the SMS console, request and get approval for a SignName (签名) and one or more TemplateCodes (模板CODE).

3) Add credentials to your .env

- ALIYUN_SMS_ACCESS_KEY_ID
- ALIYUN_SMS_ACCESS_KEY_SECRET
- ALIYUN_SMS_SIGN_NAME
- ALIYUN_SMS_TEMPLATE_CODE_VERIFICATION (or additional template codes as needed)

4) Region and endpoints

- Default region is usually cn-hangzhou for Dysmsapi; override if your account uses a different region.

See docs/env.md for details and naming conventions.

## AMap (Gaode) integration (overview)

We use AMap Web Service APIs for geocoding, place search, and maps.

1) Create a developer account and an application in AMap Console.

2) Generate a Web Service API Key.

3) Add credentials to your .env

- AMAP_API_KEY

4) Security considerations

- For browser usage, restrict the key by domain; for server usage, keep the key on the server side.

See docs/env.md for details and usage notes.

## Makefile usage

The Makefile provides a consistent local workflow. Run make help to see all targets.

Common targets:

- make help – List available commands and descriptions
- make setup – Create .env from .env.example if missing
- make check – Verify prerequisites (non-fatal checks)
- make docker-up – Start local infra (PostgreSQL, Redis)
- make docker-down – Stop and remove containers
- make docker-ps – Show container status
- make docker-logs – Tail logs for all containers
- make docker-reset – Remove containers and volumes (DANGEROUS: destroys local data)

## Troubleshooting

- Docker not installed – make docker-* commands will print a helpful message and exit successfully without doing anything. Install Docker to use them.
- Port conflicts – Stop other local services using ports 5432 (PostgreSQL) and 6379 (Redis), or change the published ports in docker-compose.yml.
- Environment variables – If something reads a missing or empty env var, double-check your .env and docs/env.md.

## Contributing

See CONTRIBUTING.md for the branch strategy, coding standards, and testing expectations.
