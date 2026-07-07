# Design

## Architecture And Boundaries

This feature stays inside the existing static frontend:

- `index.html` owns the document structure and control wiring targets.
- `styles.css` owns layout, responsive behavior, visual states, and result density.
- `app.js` owns compare state, diff generation, rendering, selection, and merge behavior.

No backend, build step, package manager, or external runtime dependency is required.

## UI Structure

The page remains a direct workbench:

1. Header actions keep swap, copy summary, and clear.
2. Input area keeps two editors:
   - left: original text
   - right: changed text
3. A primary compare button runs the comparison after editing.
4. Result area becomes a two-column shell:
   - narrow left toolbar for result controls
   - main result viewport for split or unified output

The result toolbar contains:

- view mode segmented control: split, unified
- precision segmented control: smart, word, character
- existing comparison toggles that affect result review: ignore whitespace, ignore case, show only diffs

On narrow screens the result toolbar can become a top strip above the result viewport so controls remain available.

## State Model

Extend the current state object:

```js
{
  rows: [],
  stats: { same, added, removed, changed },
  viewMode: "split" | "unified",
  precision: "smart" | "word" | "character",
  selectedRowId: null,
  hasCompared: false,
  isDirty: false
}
```

`hasCompared` controls whether the result toolbar and result output show an initial empty state or actual results. `isDirty` records that text changed after the last explicit compare; the compare button clears it.

## Diff Row Contract

Rows continue to use the current row shape, with stable merge indexes added:

```js
{
  id,
  type: "equal" | "added" | "removed" | "changed",
  left,
  right,
  leftLine,
  rightLine,
  leftIndex,
  rightIndex
}
```

`leftLine` and `rightLine` are display numbers. `leftIndex` and `rightIndex` are zero-based source positions used by merge logic. For insertion-style rows, the missing side's index represents the insertion point in that side.

## Precision Semantics

- Smart: default. Keep the existing prefix/suffix changed-range highlighter for modified rows because it is readable and cheap.
- Word: tokenize modified row text into meaningful spans, then run LCS over tokens. Tokens include whitespace, Chinese text runs, Latin/digit word runs, and punctuation/symbol runs. Changed non-whitespace token spans are marked.
- Character: run LCS over Unicode code points and mark changed character spans.

Line alignment still happens at line level for all modes. Precision only changes inline emphasis inside changed rows.

## Merge Semantics

Every non-equal row/block exposes both directions:

- Changed row:
  - left to right: replace the right line with the left line
  - right to left: replace the left line with the right line
- Removed row, where content exists only on the left:
  - left to right: insert the left line into the right text at the row's right insertion index
  - right to left: remove that left line from the left text
- Added row, where content exists only on the right:
  - left to right: remove that right line from the right text
  - right to left: insert the right line into the left text at the row's left insertion index

After a merge:

1. Update the underlying textarea value.
2. Re-run comparison immediately.
3. Re-render the current view mode and precision.
4. Clear or move selection to the nearest remaining difference.

This makes merge actions behave like accepting one side's change into the other side.

## Rendering

Split view:

- Use the existing side-by-side grid.
- Each non-equal row gets a compact action rail with left-to-right and right-to-left merge buttons.
- Clicking anywhere on the row selects it.

Unified view:

- Render one vertical stream.
- Equal rows render as neutral lines.
- Added and removed rows render as single signed lines.
- Changed rows render as a compact block with a removed line followed by an added line.
- Merge controls live on the block, not on each signed line.

## Compatibility

- Existing sample text can remain for fast local verification.
- Existing copy summary stays count-based.
- Changing view mode, precision, or show-only-diffs only re-renders rows.
- Changing ignore whitespace or ignore case re-runs the comparison when results already exist.
- Text input updates line/character metadata and marks results dirty; explicit compare recomputes rows.

## Rollback

The feature is isolated to the three static frontend files. A rollback is restoring `index.html`, `styles.css`, and `app.js` to the pre-task version.
