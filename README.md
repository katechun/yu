# Phase 1 – AMap integration & reusable map components

This repository demonstrates a lazy AMap (Gaode) Web JS SDK loader, a reusable Map component, and simple integrations into a dashboard and a catch form location picker.

## Environment setup

The AMap JS SDK requires an API key. Create a `.env` file at the project root and set:

```
VITE_AMAP_KEY=your_amap_web_key_here
```

You can create a key in your AMap developer account. The app reads this at runtime using Vite's `import.meta.env.VITE_AMAP_KEY`.

If the key is missing, the Map component renders a graceful fallback UI explaining that the key is required.

## Development

- Install dependencies: `pnpm i` or `npm i` or `yarn`
- Start dev server: `npm run dev`
- Run unit tests: `npm test`

## Key parts

- src/shared/amapLoader.ts — lazy, singleton loader for the AMap JS SDK that respects `VITE_AMAP_KEY`.
- src/shared/Map.tsx — reusable Map component with markers, current location, and a placeholder for route overlays.
- src/pages/DashboardSeaConditions.tsx — example integration in a dashboard.
- src/pages/CatchForm.tsx — example integration for a location picker.

## Testing

The test suite includes unit tests and thin mocks for:
- The map loader singleton behavior and key handling
- The Map component's props behavior (markers, current location, route placeholder, and fallback)

No external network calls are made during tests — script loading is simulated.
