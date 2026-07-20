# Optimize text compare

## Goal

Make the existing browser-only text comparison tool feel closer to Diffchecker for the core compare workflow: users paste original and changed text, click a compare button, then review differences in split or unified views with merge controls for each difference.

The feature should preserve the project's local-only constraint: all comparison and merge logic runs in the browser, with no backend service or upload path.

## Confirmed Facts

- The app is a pure static page served by Nginx for NAS/self-hosted use.
- The current tool already has two textareas, line-level LCS comparison, changed-line inline highlighting, unchanged/added/removed/changed counts, ignore-leading/trailing-whitespace, ignore-case, show-only-diffs, swap, clear, and copy-summary actions.
- The current comparison runs immediately on input/change. The requested workflow asks for users to click a compare button after entering text.
- The precision options should be smart / word / character. The earlier "single" wording was a typo and should be "word".
- The public Diffchecker text page uses the concepts "Original text", "Changed text", and "Find difference"; the local UI should use the same left/right mental model.
- There are no project-specific frontend implementation rules filled in beyond the existing single-page static HTML/CSS/JS shape.

## Requirements

- Input layout:
  - Keep left input as original text and right input as changed text.
  - Add a primary compare button for the explicit "paste, then compare" workflow.
  - After comparing, show the comparison workspace with a left-side toolbar for result controls.
- Result toolbar:
  - Provide a view switch with at least split and unified modes.
  - Split view shows original and changed sides next to each other.
  - Unified view shows one combined result stream where differences appear vertically and can still be understood by side.
  - Provide comparison precision choices labeled smart, word, and character.
  - Smart precision is the default and keeps the current line-level alignment while emphasizing changed content inside modified rows.
  - Word precision highlights changed words/tokens inside modified rows.
  - Character precision highlights changed characters inside modified rows.
- Difference review:
  - Difference rows/blocks are clickable.
  - Clicking a difference makes that difference visually prominent without losing the surrounding result context.
  - Each difference exposes merge actions in both directions:
    - merge original to changed / left to right
    - merge changed to original / right to left
  - Merge actions update the underlying textareas and refresh the comparison result so counts and highlights remain consistent.
- Existing behavior compatibility:
  - Preserve swap, clear, copy summary, ignore whitespace, ignore case, and show-only-diffs unless a later product decision explicitly removes or relocates them.
  - Keep the app usable on desktop and mobile within the current static frontend architecture.

## Acceptance Criteria

- [x] Users can paste or edit original and changed text, then click a visible compare button to generate a result.
- [x] After a comparison, a vertical result toolbar appears to the left of the comparison result area.
- [x] Users can switch between split and unified result views without losing the current texts.
- [x] Split view presents original and changed result cells side by side.
- [x] Unified view presents a single result stream with added/removed/changed differences stacked vertically.
- [x] Users can switch comparison precision between smart, word, and character.
- [x] Smart precision uses a readable default highlight for modified rows.
- [x] Word precision highlights changed word/token spans inside modified rows.
- [x] Character precision highlights changed character spans inside modified rows.
- [x] Clicking a difference selects or focuses it and makes it visibly stronger than surrounding rows.
- [x] Each selectable difference provides a left-to-right merge action when the right side can be changed.
- [x] Each selectable difference provides a right-to-left merge action when the left side can be changed.
- [x] After a merge, the source textarea values, diff rows, counts, and active result view all update.
- [x] Existing controls for ignore whitespace, ignore case, show only diffs, swap, clear, and copy summary continue to work.
- [x] The app remains browser-only and requires no backend changes.

## Likely Out of Scope

- Account features, saved diffs, file upload, folders, documents, images, Excel, or cloud sync.
- Multi-file comparison.
- Diff history or undo stack beyond preserving the immediate editable textarea contents.
- Full pixel parity with Diffchecker beyond the requested workflow and concepts.

## Open Questions

- None yet.

## Notes

- Keep `prd.md` focused on requirements, constraints, and acceptance criteria.
- Lightweight tasks can remain PRD-only.
- For complex tasks, add `design.md` for technical design and `implement.md` before `task.py start`.
