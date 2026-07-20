# Quality Guidelines

> Code quality standards for frontend development.

---

## Overview

Quality gates are TypeScript, Vitest, Vite production build, and targeted manual checks for browser/editor behavior.

---

## Forbidden Patterns

- Do not leave debug logging, `debugger`, or TODO/FIXME markers in shipped code.
- Do not add backend calls for local-only tools.
- Do not store pasted content in URLs.
- Do not implement duplicate parser or diff logic in components.
- Do not introduce a global state library unless multiple tools need shared mutable state.

---

## Required Patterns

- Use `npm run lint` for type checking.
- Use `npm run test` for unit tests.
- Use `npm run build` for production build validation.
- For Nginx route changes, verify SPA fallback for direct tool URLs.
- For Docker changes, build a Docker image when Docker is available.

---

## Testing Requirements

- Pure formatter, codec, and diff functions require unit tests.
- UI-only behavior may be verified manually unless a browser test harness is added.
- Parser error behavior must include invalid-input cases.
- Text codec tests must cover Unicode round trips and malformed or non-text
  decoded input instead of testing ASCII success cases only.

---

## Code Review Checklist

- Routes exist for every registered tool.
- Navigation and route definitions stay in sync with `src/app/tools.ts`.
- Parser diagnostics include offsets and line/column.
- Local autosave does not persist derived state unnecessarily.
- Docker still serves `dist/` through Nginx with SPA fallback.
