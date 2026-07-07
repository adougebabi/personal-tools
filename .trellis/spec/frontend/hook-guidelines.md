# Hook Guidelines

> How hooks are used in this project.

---

## Overview

The app is browser-only and currently has no server-state fetching hooks. Custom hooks are used for browser-local behavior such as autosave.

---

## Custom Hook Patterns

- Put shared hooks in `src/lib/` when they are browser utilities rather than UI.
- `useLocalDraft<T>(key, fallback)` is the standard autosave hook.
- Hooks that touch browser-only APIs must guard for `typeof window === "undefined"`.
- Debounce localStorage writes so typing does not write on every keystroke.

---

## Data Fetching

There is no data fetching layer in the MVP. Do not add React Query, SWR, or backend fetch wrappers unless a future task introduces remote data.

---

## Naming Conventions

- Hook names must start with `use`.
- Storage keys should be versioned and tool-scoped.

---

## Common Mistakes

- Do not store user content in URLs.
- Do not create a new storage hook per tool if `useLocalDraft` already covers the behavior.
