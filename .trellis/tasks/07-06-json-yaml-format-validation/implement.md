# JSON/YAML formatter validation implementation plan

## Checklist

- [ ] Confirm MVP feature scope for formatter extras.
- [ ] Initialize frontend build structure with Vite, React, and TypeScript.
- [ ] Install runtime and UI dependencies:
  - React/Vite/TypeScript toolchain
  - React Router
  - Tailwind CSS
  - `shadcn/ui` support files/components
  - Lucide React
  - CodeMirror packages
  - `yaml`
- [ ] Create the app shell and tool registry.
- [ ] Add real routes for `/text-compare`, `/json`, `/yaml`, and `/`.
- [ ] Implement versioned local autosave helpers.
- [ ] Port the existing text compare tool into React without intentionally changing behavior.
- [ ] Restore and autosave text compare content/options locally.
- [ ] Ensure text compare clear removes its local draft.
- [ ] Build shared editor, toolbar, status, copy, and diagnostic components.
- [ ] Implement JSON formatter engine.
- [ ] Implement editable JSON tree view for valid parsed JSON.
- [ ] Verify tree editing supports value edits, key renames, object property add/delete, and array item add/delete.
- [ ] Verify array item move/reorder if supported by the chosen editor.
- [ ] Synchronize JSON tree edits back into formatted JSON text.
- [ ] Synchronize successful JSON text edits into the tree editor without losing tree state unnecessarily.
- [ ] Restore and autosave JSON editor content locally.
- [ ] Ensure JSON clear removes its local draft.
- [ ] Implement YAML formatter engine.
- [ ] Restore and autosave YAML editor content locally.
- [ ] Ensure YAML clear removes its local draft.
- [ ] Wire CodeMirror diagnostics to JSON/YAML validation results.
- [ ] Add formatter pages to navigation.
- [ ] Refresh styling with a polished utility-product look.
- [ ] Update Docker/Nginx build path for Vite output.
- [ ] Configure Nginx SPA fallback so direct route visits and refreshes work.
- [ ] Update README with local development, build, and Docker deployment instructions.
- [ ] Run validation commands and manually verify key workflows.

## Validation Commands

Use the final scripts defined in `package.json`, expected to include:

```bash
npm run build
npm run lint
npm run test
```

If test tooling is not added in the first implementation pass, document the gap and at minimum run:

```bash
npm run build
```

Manual verification:

- Open the app locally.
- Switch among text compare, JSON formatter, and YAML formatter.
- Open `/text-compare`, `/json`, and `/yaml` directly.
- Refresh each tool route and verify the same tool remains open.
- Enter content in each tool, refresh, and verify it restores from local browser storage.
- Use each tool's clear action and verify its local draft is removed.
- Verify valid JSON formats and minifies.
- Verify valid JSON renders an editable collapsible tree.
- Verify JSON tree can add, delete, rename, and edit nested values.
- Verify JSON tree can add and delete array items.
- Verify JSON tree edits update formatted JSON text.
- Verify invalid JSON marks the editor location and shows line/column.
- Verify valid YAML formats.
- Verify invalid YAML marks the editor location and shows line/column.
- Verify copy and clear actions.
- Verify Docker build and Nginx serving path if Docker is available.

## Risky Files

- `index.html`
- `app.js`
- `styles.css`
- `Dockerfile`
- `nginx.conf`
- `compose.yaml`
- `README.md`

These files may be replaced or substantially changed by the migration.

## Rollback Points

- Before replacing the static app entry files.
- After the React shell is running.
- After text compare is ported.
- After JSON/YAML formatters are wired.
- After Docker/Nginx deployment is updated.

## Notes

- Do not start implementation until planning is approved.
- The current directory is not a Git repository yet, so be extra conservative about preserving current files until the migration is underway.
- Once the user creates Git or asks for it, commit checkpoints should be small and meaningful.
