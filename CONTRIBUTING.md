# Contributing Guide

Thank you for contributing. This guide summarizes how we work in this repo so that changes are easy to review, test, and ship.

## Branch strategy

- main is the protected, deployable branch.
- Use short-lived branches off main.
  - feature/<short-description> for new features
  - bugfix/<short-description> for fixes
  - chore/<short-description> for refactors, docs-only changes, or build/infra tweaks
- Prefer focused, incremental pull requests over large, multi-purpose ones.

## Commit messages

- Follow Conventional Commits where practical:
  - feat: add something new
  - fix: bug fix
  - docs: documentation-only changes
  - chore: tooling, build, infra, refactors without behavior change
  - test: add or improve tests
- Keep messages concise; include context and rationale when it’s not obvious.

## Code style and quality

- Linting and formatting: Use the project-standard linters/formatters once they are added (e.g., ESLint/Prettier for JS/TS). In this phase, prioritize clear, consistent code.
- Types and null-safety: Prefer explicit types and defensive coding where appropriate.
- Keep functions small and focused. Avoid premature abstraction.
- Document public interfaces (README/inline docs) where necessary.

## Tests

- Add or update tests alongside your change.
- Prefer fast, deterministic unit tests for core logic.
- Add integration tests for critical behavior that crosses process boundaries.
- If you change behavior guarded by a feature flag, test both on and off paths.

## Feature flags

- See docs/feature-flags.md for naming, lifecycle, and usage conventions.
- Default new flags to off; measure/observe impact; plan a removal date.

## Environment variables

- See docs/env.md for required variables and meaning. Add new variables to .env.example and docs/env.md when you introduce them.

## Pull request checklist

- The branch name follows the convention.
- The change is scoped and self-contained.
- Tests are added or updated (if applicable).
- Docs are updated (README, docs/*, .env.example) as needed.
- The feature flag and config story is clear (default, rollout, cleanup plan).

## Code review

- Be kind and specific. Focus on correctness, clarity, and maintainability.
- Ask questions instead of making assumptions.
- It’s okay to suggest improvements that can be handled in follow-ups; avoid blocking on polish.

## Local dev workflow

- See README for Makefile commands and local infra via Docker.
- Quickstart for a fresh clone: docs/quickstart.md

## Security

- Do not commit secrets. Keep sensitive credentials in .env (not committed) or secret stores.
- Follow least privilege when creating cloud credentials (Aliyun RAM users for SMS).
- Inform maintainers immediately if you discover a security issue.
