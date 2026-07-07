# Implementation Plan

## Checklist

1. Update markup in `index.html`.
   - Add a primary compare button near the input controls.
   - Add result toolbar markup with view and precision segmented controls.
   - Keep existing IDs for current controls where practical.
   - Add IDs/data attributes needed by rendering and merge actions.
2. Update styles in `styles.css`.
   - Add result shell layout with left toolbar and main viewport.
   - Add segmented control styles for view and precision.
   - Add selected-difference, stale-result, merge-action, split-view, and unified-view styles.
   - Add responsive behavior that moves the toolbar above results on narrow screens.
3. Refactor state and diff rows in `app.js`.
   - Add `viewMode`, `precision`, `selectedRowId`, `hasCompared`, and `isDirty`.
   - Add source indexes and stable IDs to diff rows.
   - Keep stats generation compatible with existing counts.
4. Implement explicit comparison flow.
   - Textarea input updates metadata and marks results dirty.
   - Compare button runs diff, clears dirty state, updates stats, and renders.
   - Swap/clear/merge actions re-run comparison immediately.
5. Implement precision renderers.
   - Keep smart prefix/suffix highlighting.
   - Add word/token LCS highlighting.
   - Add character LCS highlighting.
6. Implement split and unified renderers.
   - Split view keeps side-by-side cells.
   - Unified view renders one signed stream.
   - Both views support row selection and merge actions.
7. Implement merge handling.
   - Use event delegation from result output.
   - Support changed, added, and removed row semantics in both directions.
   - Update textarea values, re-run comparison, and preserve a useful selected difference when possible.
8. Update docs if the visible feature list changes.
   - Refresh `README.md` text comparison bullets.

## Validation Commands

- `node --check app.js`
- `python3 -m http.server 8088`
- Manual browser check at `http://localhost:8088`

## Validation Results

- `node --check app.js`: passed.
- Local static server: port `8088` was already in use, so preview server is running on `http://127.0.0.1:8090/`.
- HTTP resource check for `/`, `/app.js`, and `/styles.css`: passed.
- Playwright main acceptance: passed.
  - Initial toolbar hidden before compare.
  - Compare button generates results.
  - Split/unified view switching works.
  - Smart/word/character precision switching works.
  - Difference selection works.
  - Left-to-right merge updates the right textarea.
  - Mobile toolbar remains visible and within viewport width.
- Playwright merge acceptance: passed for changed, added, and removed rows in both directions.
- Playwright compatibility acceptance: passed for ignore whitespace, ignore case, show only diffs, swap, clear, and copy summary fallback/toast.
- Desktop and mobile screenshots reviewed from `/private/tmp/personal-tools-diff-screens/`.
- Revision after visual feedback:
  - Removed the unused explain button.
  - Removed the lower auxiliary original/changed result table.
  - Moved view, precision, rule, compare, edit, and difference navigation controls into a left-side toolbar.
  - Kept unchanged/added/removed/changed statistics under the primary comparison surface.
  - Added global previous/next difference buttons in the left toolbar.
  - Reworked the primary comparison surface to avoid horizontal scrolling and match the provided reference more closely.
  - `node --check app.js`: passed after revision.
  - Playwright left-toolbar primary acceptance: passed.
  - Playwright left-toolbar merge acceptance: passed for changed, added, and removed rows in both directions.
  - Playwright view/precision acceptance: passed.
  - Playwright compatibility acceptance: passed.
  - Desktop and mobile screenshots reviewed from `/private/tmp/personal-tools-diff-left-toolbar/`.
- Visual polish revision:
  - Moved unchanged/added/removed/changed statistics to the top of the changed-text editor area and the changed side of the primary comparison header.
  - Reworked scrollbars to use a thinner modern track/thumb style.
  - Changed the overall page background and panels from warm yellow/cream to a white/cool-gray utility surface.
  - `node --check app.js`: passed after polish.
  - Playwright stats/scrollbar/background acceptance: passed.
  - Screenshot reviewed from `/private/tmp/personal-tools-diff-white-stats/`.
- Follow-up visual pass:
  - Removed remaining warm neutral backgrounds from utility controls and empty-line stripes while preserving the semantic changed-diff highlight color.
  - Adjusted WebKit scrollbars to a thinner transparent-track style.
  - `node --check app.js`: passed after follow-up.
  - Python Playwright visual smoke test: passed.
  - Screenshots reviewed from `/private/tmp/personal-tools-diff-current/`.

## Manual Acceptance Pass

- Compare sample text with the default smart precision.
- Switch split to unified and back.
- Switch smart, word, and character precision on a changed row.
- Select a changed row and verify it is visually emphasized.
- Merge changed row left-to-right and verify the right textarea updates.
- Merge changed row right-to-left and verify the left textarea updates.
- Merge an added row left-to-right and verify the added right line is removed.
- Merge an added row right-to-left and verify the added right line is inserted on the left.
- Merge a removed row left-to-right and verify the removed left line is inserted on the right.
- Merge a removed row right-to-left and verify the removed left line is removed from the left.
- Toggle ignore whitespace, ignore case, and show only diffs after a comparison.
- Check mobile/narrow layout for control access and non-overlapping text.

## Risk Notes

- Merge semantics depend on accurate source indexes; test added and removed rows near file start/end.
- Word precision must handle Chinese and English without breaking punctuation-heavy config text.
- Unified rendering should not remove access to merge actions.
