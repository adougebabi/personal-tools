# Frontend Development Guidelines

> Best practices for frontend development in this project.

---

## Overview

This directory contains guidelines for frontend development. Fill in each file with your project's specific conventions.

---

## Guidelines Index

| Guide | Description | Status |
|-------|-------------|--------|
| [Directory Structure](./directory-structure.md) | Module organization and file layout | Active |
| [Component Guidelines](./component-guidelines.md) | Component patterns, props, composition | Active |
| [Hook Guidelines](./hook-guidelines.md) | Custom hooks, data fetching patterns | Active |
| [State Management](./state-management.md) | Local state, global state, server state | Active |
| [Quality Guidelines](./quality-guidelines.md) | Code standards, forbidden patterns | Active |
| [Type Safety](./type-safety.md) | Type patterns, validation | Active |

---

## Pre-Development Checklist

- Read the feature PRD/design/implementation plan before coding.
- Keep the app browser-only unless a task explicitly introduces a backend.
- Add new tools through the route/tool registry pattern in `src/app/tools.ts`.
- Put feature-specific logic under `src/features/<feature>/`.
- Put shared UI and utilities under `src/components/` and `src/lib/`.
- Preserve static deployment through Vite build output and Nginx SPA fallback.

## Quality Check

- Run `npm run lint`.
- Run `npm run test`.
- Run `npm run build`.
- For route changes, verify direct visits to every tool route return the SPA.
- For formatter/editor changes, verify invalid input produces line/column diagnostics and editor markers.
- For Docker/Nginx changes, build a Docker image when Docker is available.

---

**Language**: All documentation should be written in **English**.
