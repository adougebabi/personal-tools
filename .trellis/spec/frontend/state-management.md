# State Management

> How state is managed in this project.

---

## Overview

Use React local state plus URL route state. Do not add a global state library for the current tool collection.

---

## State Categories

- URL state: active tool route (`/text-compare`, `/json`, `/yaml`, `/base64`).
- Local component state: selected diff row, cursor position, visible formatter panel, toast messages.
- Browser-local persisted state: tool drafts and options through versioned localStorage keys.
- Derived state: parse/format results, diagnostics, diff rows, and counts should be recomputed from source text.
- Server state: none.

---

## When to Use Global State

Promote state only when multiple unrelated tools need the same mutable value. The app shell should not know about tool input contents.

---

## Server State

Not applicable. Tool input and output stay in the browser.

---

## Common Mistakes

- Do not persist derived formatter output unless it cannot be recreated cheaply.
- Do not keep separate JSON text and JSON tree models that can drift. JSON text is the source of truth; tree edits must sync back to formatted text.
- Do not encode pasted content in query strings or paths.

## Scenario: Browser Local Drafts

### 1. Scope / Trigger

- Trigger: tool workspaces must restore the user's last local browser draft after refresh.

### 2. Signatures

- Hook: `useLocalDraft<T>(key: string, fallback: T)`
- Utility: `readDraft<T>(key: string, fallback: T): T`
- Utility: `removeDraft(key: string): void`

### 3. Contracts

- Storage keys are prefixed with `personal-tools:v1`.
- Text compare stores left text, right text, and compare options.
- JSON stores source text; tree edits update this source text.
- YAML stores source text.
- Base64 stores source text and encode/decode direction together. Output stays
  derived so a refresh restores the same operation without persisting duplicate data.
- Tool clear actions set the visible workspace to empty and clear or overwrite that tool's previous draft.

### 4. Validation & Error Matrix

- Missing key -> use fallback.
- Invalid JSON stored value -> use fallback.
- Browser storage unavailable -> keep in-memory state.
- Clear action -> no previous sensitive content should reappear on refresh.

### 5. Good/Base/Bad Cases

- Good: edit JSON, refresh `/json`, same source text appears.
- Base: first visit with no storage shows sample content.
- Bad: edit JSON and tree separately until text and tree disagree.
- Bad: persist Base64 source without its direction, causing a saved decode input
  to be treated as encode input after refresh.

### 6. Tests Required

- Unit-test pure parse/format/diff logic.
- Manually verify refresh restores each tool.
- Manually verify Base64 refresh restores both the source and direction while
  recomputing the output.
- Manually verify each tool clear action prevents old content from returning.

### 7. Wrong vs Correct

#### Wrong

```typescript
const [jsonText, setJsonText] = useState("");
const [treeValue, setTreeValue] = useState({});
```

#### Correct

```typescript
const jsonDraft = useLocalDraft("json:source", sampleJson);
const parseResult = parseJson(jsonDraft.value);
```

## Scenario: Tool-Scoped Draft Key Changes

### 1. Scope / Trigger

- Trigger: one reusable component or hook reads browser-local drafts for multiple tools, such as JSON and YAML formatter routes.

### 2. Signatures

- Hook: `useLocalDraft<T>(key: string, fallback: T)`
- Route element: `<FormatterTool key="json" kind="json" />`

### 3. Contracts

- `key` is part of the draft identity, not just a storage destination.
- When `key` changes, the visible value must come from `readDraft(nextKey, fallback)`.
- A stale value from the previous key must never be written to the next key during route transitions.
- When React may reuse the same component type for sibling routes, route elements should provide a stable React `key` per tool identity.

### 4. Validation & Error Matrix

- Switch `/json` -> `/yaml` -> YAML editor shows YAML draft or fallback.
- Switch `/yaml` -> `/json` -> JSON editor shows JSON draft or fallback.
- Missing next-key draft -> use that tool's fallback, not the previous tool's current value.
- Invalid stored next-key JSON -> use that tool's fallback.

### 5. Good/Base/Bad Cases

- Good: edit JSON, navigate to YAML, YAML content remains independent.
- Base: first visit to `/yaml` after editing JSON shows the YAML sample.
- Bad: editing JSON then opening YAML shows the JSON content and autosaves it into `yaml:source`.

### 6. Tests Required

- Manually verify route switching between `/json` and `/yaml` after editing one tool.
- For browser automation, seed `personal-tools:v1:json:source` and `personal-tools:v1:yaml:source`, then assert each route renders the matching value after client-side navigation.
- Run `npm run lint`, `npm run test`, and `npm run build`.

### 7. Wrong vs Correct

#### Wrong

```tsx
<Route path="json" element={<FormatterTool kind="json" />} />
<Route path="yaml" element={<FormatterTool kind="yaml" />} />
```

#### Correct

```tsx
<Route path="json" element={<FormatterTool key="json" kind="json" />} />
<Route path="yaml" element={<FormatterTool key="yaml" kind="yaml" />} />
```
