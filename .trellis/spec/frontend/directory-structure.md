# Directory Structure

> How frontend code is organized in this project.

---

## Overview

The frontend is a Vite + React + TypeScript static SPA. The production artifact is `dist/`, served by Nginx. There is no backend runtime for tool logic.

---

## Directory Layout

```
src/
├── app/
│   ├── App.tsx          # route table
│   └── tools.ts         # tool registry used by routing and navigation
├── components/
│   ├── app-shell.tsx
│   ├── code-editor.tsx
│   ├── status-bar.tsx
│   └── ui/              # small shadcn-style primitives
├── features/
│   ├── base64/         # UTF-8/Base64 codec engine, tests, and UI
│   ├── formatters/      # JSON/YAML formatter engines and UI
│   └── text-compare/    # text diff engine and UI
├── lib/                 # shared browser utilities
├── styles/
│   └── globals.css
└── main.tsx
```

---

## Module Organization

- New tools get a folder under `src/features/<tool-name>/`.
- Pure domain logic lives next to the feature UI, for example `diff.ts`, `json.ts`, or `yaml.ts`.
- Shared utilities are extracted only when at least two tools need them.
- The app shell must learn about a tool only through `src/app/tools.ts` and `src/app/App.tsx`.
- Do not put feature-specific parsing, formatting, or merge logic inside generic components.

---

## Naming Conventions

- Use kebab-case filenames for components and utilities.
- Use PascalCase exported React component names.
- Use `*.test.ts` for unit tests next to the feature logic they cover.
- Route paths should be stable, lowercase, and human-readable.

---

## Examples

- `src/features/formatters/json.ts`: JSON parse/format/minify boundary.
- `src/features/formatters/yaml.ts`: YAML parse/format boundary.
- `src/features/base64/base64.ts`: strict UTF-8/standard Base64 codec boundary.
- `src/features/text-compare/diff.ts`: pure text diff and merge logic.
- `src/lib/storage.ts`: versioned local autosave helper.
