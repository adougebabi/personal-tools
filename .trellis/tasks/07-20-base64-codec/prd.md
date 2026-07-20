# Add Base64 encoder and decoder

## Goal

Add a browser-only Base64 workbench that lets users encode UTF-8 text to
standard Base64 and decode standard Base64 back to UTF-8 text without sending
input to a server.

## Confirmed Facts

- The application is a Vite + React + TypeScript static SPA.
- New tools are registered in `src/app/tools.ts`, routed in `src/app/App.tsx`,
  and implemented under `src/features/<tool-name>/`.
- Tool drafts use the existing versioned `useLocalDraft` browser storage hook.
- The user approved a UTF-8 text workflow with standard Base64, two work
  areas, direction switching, copy, swap, clear, invalid-input feedback, and
  local autosave.

## Requirements

- Register a new `/base64` tool in the sidebar and route table.
- Support UTF-8 text, including Chinese and emoji, when encoding and decoding.
- Encode text using standard padded Base64.
- Decode valid standard Base64 while tolerating surrounding and embedded
  ASCII whitespace commonly introduced by wrapped Base64 output.
- Reject malformed Base64 and Base64 bytes that are not valid UTF-8 with a
  clear inline error; do not show partial or replacement-character output.
- Provide encode and decode modes in a compact segmented control.
- Show source and derived output side by side on wide screens and stack them
  on narrower screens.
- Provide copy output, swap input/output, and clear actions.
- Persist the source draft and current direction locally so refresh restores
  the same workspace; derive output instead of storing it separately.
- Keep all conversion logic in the browser with no backend or network calls.

## Acceptance Criteria

- [x] `/base64` is directly routable and appears in the tool navigation.
- [x] Encoding `你好, Base64! 👋` produces a standard Base64 string that
  decodes back to exactly the original text.
- [x] Decoding accepts valid padded and unpadded standard Base64 plus ASCII
  whitespace between encoded characters.
- [x] Invalid alphabet, invalid padding, impossible length, and non-UTF-8 byte
  sequences produce an inline error and an empty output.
- [x] Switching modes updates labels and derives the corresponding output.
- [x] Swap moves the current output into the source and switches direction so
  the previous value can be recovered.
- [x] Copy output reports success or browser clipboard denial.
- [x] Clear removes the visible source and its persisted local draft.
- [x] Pure codec behavior has unit tests.
- [x] Type checking, all unit tests, and the production build pass.

## Out Of Scope

- URL-safe Base64 (`-` and `_`) and custom alphabets.
- Binary file upload/download or data URL generation.
- Character-set selection other than UTF-8.
- Backend APIs, history, or cloud sync.

## Open Questions

- None.

## Notes

- Keep `prd.md` focused on requirements, constraints, and acceptance criteria.
- Lightweight tasks can remain PRD-only.
- For complex tasks, add `design.md` for technical design and `implement.md` for execution planning before `task.py start`.
