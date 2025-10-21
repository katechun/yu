# Web App

Vue 3 + Vite + TypeScript + Ant Design Vue + TailwindCSS scaffold.

- State & Router: Pinia, Vue Router
- UI & Styles: Ant Design Vue + TailwindCSS (JIT), CSS variables for theming, dark-mode toggle
- HTTP: Axios with typed API client, interceptors (auth, error), retry/backoff util
- i18n: vue-i18n (zh-CN default)
- Env: .env files with VITE_API_BASE_URL, VITE_AMAP_KEY, VITE_APP_NAME
- Testing: Vitest + Vue Testing Library; Playwright e2e
- Linting/Formatting: ESLint, Prettier, EditorConfig
- Git hooks: husky + lint-staged, commitlint

## Scripts

- pnpm dev: start dev server
- pnpm build: production build
- pnpm preview: preview build
- pnpm test: unit tests
- pnpm e2e: Playwright e2e tests
- pnpm lint, pnpm format

## Env

Copy .env.example to .env, or create environment-specific files.

## Docker

Use the Dockerfile to build a static site and serve via Nginx.
