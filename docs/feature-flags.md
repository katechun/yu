# Feature flags

This project uses simple, environment-driven feature flags to safely roll out and test changes. A flag is a named, boolean configuration that gates code paths in the Web and API services.

## Goals

- Ship changes behind flags so we can test in production-like environments without exposing to all users.
- Minimize risk during rollouts; enable progressive exposure.
- Make it easy to remove flags after rollout (no long-lived dead code).

## Implementation

Phase 1 uses environment variables for flags. In later phases, we can optionally add a remote provider (e.g., ConfigCat, LaunchDarkly) if needed.

- Flag naming: Use uppercase snake case prefixed with FEATURE_. Example: FEATURE_REGISTER_WITH_SMS
- Scope: Flags may be read by both Web and API. Keep names consistent across services.
- Source of truth: Local .env for development; environment variables in cloud for non-local environments.

Example usage (pseudocode):

```ts
// web and api
const isRegisterWithSmsEnabled = getEnvBoolean('FEATURE_REGISTER_WITH_SMS', false);
if (isRegisterWithSmsEnabled) {
  // new path
} else {
  // old path
}
```

Helper suggestion:

- Implement a small helper that reads env vars, coalesces defaults, and caches values. Consider supporting typed flags and environment override via URL query string in local/dev (e.g., ?ff.REGISTER_WITH_SMS=1) for quick QA.

## Lifecycle

- Add: Introduce a flag defaulting to false; document in docs/env.md and .env.example.
- Roll out: Turn on in dev/QA, then canary/prod cohorts as appropriate.
- Observe: Use logs/metrics/analytics to verify behavior.
- Remove: After full rollout and stabilization, remove the dead code and the flag. Update docs to reflect removal.

## Operational notes

- Flags should be evaluated early to avoid unnecessary computation for disabled paths.
- Do not rely on flags for security boundaries; they are for behavior gating only.
- Keep the number of concurrent, active flags manageable to avoid combinatorial complexity.
