# Vue 3 + Vite Web Scaffold

Phase 1 scaffold with Vue 3, TypeScript, Vite, Ant Design Vue, TailwindCSS, Pinia, Vue Router, Axios, and i18n.

## Features

- Vite + Vue 3 + TypeScript
- Ant Design Vue (v4) with ConfigProvider and reset.css
- TailwindCSS (JIT by default in v3)
- Router with guarded layouts (public/authenticated)
- Pinia state management (auth store with JWT token)
- Axios HTTP client wrapper with JWT header + error interceptors
- i18n scaffolding (zh-CN default, en-US fallback)
- Environment variables: `VITE_API_BASE_URL`, `VITE_AMAP_KEY`
- ESLint + Prettier
- Vitest base setup

## Getting started

```bash
pnpm install
pnpm dev
```

## Environment

Copy `.env.example` to `.env.local` and adjust values if needed.

```
VITE_API_BASE_URL=https://api.example.com
VITE_AMAP_KEY=YOUR_AMAP_KEY_HERE
```

## Scripts

- `pnpm dev` – start dev server
- `pnpm build` – production build
- `pnpm preview` – preview dist
- `pnpm lint` – run ESLint
- `pnpm lint:fix` – fix lint issues
- `pnpm format` – run Prettier
- `pnpm test` – run unit tests (Vitest)
- `pnpm test:watch` – watch mode
