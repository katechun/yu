# Environment variables

Configuration is provided via environment variables. For local development, copy .env.example to .env and fill in values. In non-local environments, set variables via your platform’s secret manager or environment configuration.

A starter .env.example is provided at the repo root. Update it when you add new configuration.

## Core

- NODE_ENV
  - Values: development | test | production
  - Default: development
  - Purpose: Standard Node.js environment indicator

- LOG_LEVEL
  - Values: error | warn | info | debug | trace
  - Default: info
  - Purpose: Controls verbosity for logs

## Networking and ports

- PORT_API
  - Default: 3001
  - Purpose: Local port the API listens on

- PORT_WEB
  - Default: 3000
  - Purpose: Local port the web app listens on

## Datastores

- DATABASE_URL
  - Example: postgresql://postgres:postgres@localhost:5432/app?schema=public
  - Purpose: Connection string for PostgreSQL
  - Notes: Local Docker compose publishes PostgreSQL on 5432 by default

- REDIS_URL
  - Example: redis://localhost:6379
  - Purpose: Connection string for Redis (cache/queues)

## Aliyun SMS (Dysmsapi)

- ALIYUN_SMS_ACCESS_KEY_ID
  - Purpose: AccessKey ID for Aliyun RAM user with SMS permissions

- ALIYUN_SMS_ACCESS_KEY_SECRET
  - Purpose: AccessKey Secret for the same RAM user

- ALIYUN_SMS_SIGN_NAME
  - Purpose: Approved SMS sign name (签名)

- ALIYUN_SMS_TEMPLATE_CODE_VERIFICATION
  - Purpose: Template code for verification messages (e.g., login OTP)
  - Notes: You may add additional template codes as needed for other message types

- ALIYUN_SMS_REGION
  - Default: cn-hangzhou
  - Purpose: API region for Dysmsapi

## AMap (Gaode)

- AMAP_API_KEY
  - Purpose: Web Service API key
  - Notes: For client-side usage, restrict by domain; for server-side usage, keep this secret

## Observability

- SENTRY_DSN
  - Purpose: Error reporting DSN (optional)

## Feature flags

Boolean flags that gate behavior. By convention, use FEATURE_<NAME> and default to false.

- FEATURE_REGISTER_WITH_SMS
  - Purpose: Enables registration/login via SMS code flow
  - Default: false

- FEATURE_MAPS_AUTOCOMPLETE
  - Purpose: Enables AMap-powered address autocomplete in the UI
  - Default: false

## Adding new variables

1) Add to .env.example with a sensible placeholder/default.
2) Document here with purpose and notes.
3) Update code to read the variable via a central config module where possible.
