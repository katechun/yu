# Quickstart (fresh clone)

This guide is validated to work from a fresh clone even before application code is added. It sets up your environment, provides local infrastructure, and verifies your toolchain.

## 1) Prerequisites

Install the following:

- Git
- Make (GNU make)
- Docker and Docker Compose
- Node.js 18+ (for when API/Web services are added)

Check versions (non-fatal if missing):

- make check

## 2) Clone the repo and prepare environment

- git clone <REPO_URL>
- cd <REPO_DIR>
- make setup  # creates .env from .env.example if it does not exist
- Open .env and adjust values as needed (you can keep placeholders for now)

## 3) Start local infrastructure (optional now, required when services exist)

- make docker-up
- make docker-ps  # verify postgres and redis are running

The docker-compose.yml included here runs:

- PostgreSQL on port 5432
- Redis on port 6379

Stop infra when done:

- make docker-down

## 4) When API and Web apps are added (examples)

API (Node.js example):

- cd api
- npm install
- npm run dev

Web (Next.js example):

- cd web
- npm install
- npm run dev

## 5) Configure integrations (when needed)

Aliyun SMS (Dysmsapi):

- Create a RAM user with SMS permissions; generate AccessKey ID/Secret
- Apply for SignName and TemplateCode(s)
- Fill ALIYUN_SMS_* variables in .env

AMap (Gaode):

- Create an app in the AMap console; generate a Web Service API key
- Add AMAP_API_KEY to .env

## 6) Validate environment

- make check  # prints versions and status of tools; does not fail if something is missing
- If docker containers are up, psql and redis-cli commands should be able to connect locally

## Troubleshooting

- Docker not installed: make docker-* commands print a hint and exit successfully; install Docker to use them.
- Port in use: Change published ports in docker-compose.yml or stop the conflicting service.
- Env not loading: Ensure you created .env (make setup) and reloaded your shell if using direnv.
