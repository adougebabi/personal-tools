# Type Safety

> Type safety patterns in this project.

---

## Overview

Use strict TypeScript for frontend code. Runtime validation is implemented at parser boundaries rather than with a separate schema library in the MVP.

---

## Type Organization

- Feature-owned types live next to feature logic, for example `src/features/formatters/types.ts`.
- App-level tool definitions live in `src/app/tools.ts`.
- Component prop types should stay local unless shared by multiple components.

---

## Validation

- JSON validation boundary: `parseJson(input: string)`.
- YAML validation boundary: `parseYaml(input: string)`.
- Both return `FormatterResult`, a discriminated union with `ok: true | false`.
- UI must consume diagnostics from `FormatterResult` instead of catching parser errors directly.

---

## Common Patterns

- Use discriminated unions for success/failure results.
- Use explicit `JsonValue` for parsed JSON data.
- Keep unavoidable type assertions at third-party/unknown data boundaries.

---

## Forbidden Patterns

- Do not use `any` for parser outputs.
- Do not parse JSON/YAML inside React render paths without going through formatter engines.
- Do not duplicate diagnostic shapes in UI components.

## Scenario: Formatter Diagnostics

### 1. Scope / Trigger

- Trigger: JSON/YAML parse errors must be shown in the editor at the relevant location.

### 2. Signatures

```typescript
type FormatterDiagnostic = {
  message: string;
  from: number;
  to: number;
  line: number;
  column: number;
  severity: "error" | "warning" | "info";
  source: "json" | "yaml";
};
```

### 3. Contracts

- `from` and `to` are CodeMirror document offsets.
- `line` and `column` are 1-based labels for users.
- `source` identifies which parser produced the diagnostic.
- Empty input is invalid and returns a diagnostic.

### 4. Validation & Error Matrix

- Valid JSON/YAML -> `ok: true`, no diagnostics.
- Invalid JSON/YAML with offset -> diagnostic points to parser offset.
- Invalid JSON/YAML without offset -> diagnostic falls back to offset 0.

### 5. Good/Base/Bad Cases

- Good: malformed JSON shows "line/column" plus editor marker.
- Base: empty formatter input shows "content is empty".
- Bad: only showing a toast/banner without editor marker.

### 6. Tests Required

- JSON invalid input returns at least one diagnostic with line/column.
- YAML invalid input returns at least one diagnostic with line/column.
- UI manually verifies clicking a diagnostic focuses the editor location.

### 7. Wrong vs Correct

#### Wrong

```typescript
try {
  JSON.parse(text);
} catch (error) {
  setBanner(String(error));
}
```

#### Correct

```typescript
const result = parseJson(text);
const diagnostics = result.ok ? [] : result.diagnostics;
```
