# Component Guidelines

> How components are built in this project.

---

## Overview

Components should feel like a compact utility workbench: dense, scannable, and precise. Avoid landing pages, decorative hero sections, nested cards, and controls far away from the work they affect.

---

## Component Structure

- Route/page components live in feature folders and compose shared primitives.
- Shared primitives live under `src/components/` or `src/components/ui/`.
- Pure formatting/parsing/diff logic stays outside React components.
- Components that wrap imperative libraries, such as CodeMirror or JSONEditor, own only the integration boundary and expose typed props/callbacks.

---

## Props Conventions

- Define props as local `type` aliases.
- Prefer explicit discriminated props such as `kind: "json" | "yaml"` for multi-mode tools.
- Callback props should describe domain events, not DOM events, for example `onChange(value: JsonValue)`.
- Keep third-party unknown data at the boundary and convert it before passing deeper into the app.

---

## Styling Patterns

- Use Tailwind utility classes with OKLCH CSS variables in `src/styles/globals.css`.
- Use small shadcn-style local primitives for buttons and badges.
- Use Lucide icons in icon-bearing buttons.
- Keep cards for framed tools, repeated items, and modals; do not nest cards.
- Use stable dimensions for editors, toolbars, and result rows to avoid layout jumps.

---

## Accessibility

- Tool navigation must use real links so route state is visible to the browser.
- Icon-only controls need `aria-label` or visible text.
- Error diagnostics must be clickable/focusable and move focus to the editor location when possible.
- Editors need accessible labels.
- Editable CodeMirror instances should bind `Tab` to `insertTab` and `Shift-Tab` to `indentLess`; keep this binding out of read-only output editors so users can still tab through non-editable UI.
- Disabled controls should be visibly disabled and not rely only on color.

---

## Common Mistakes

- Do not hide the active tool behind a dashboard or landing page.
- Do not implement editor diagnostics as a banner only; the editor must also receive markers.
- Do not hand-roll complex JSON tree editing if a mature editor dependency already owns that behavior.
