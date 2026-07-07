# State Management

> How state is managed in this project.

---

## Overview

Use React local state plus URL route state. Do not add a global state library for the current tool collection.

---

## State Categories

- URL state: active tool route (`/text-compare`, `/json`, `/yaml`).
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

### 6. Tests Required

- Unit-test pure parse/format/diff logic.
- Manually verify refresh restores each tool.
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
