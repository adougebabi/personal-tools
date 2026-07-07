# JSON/YAML formatter validation

## Goal

Turn the reserved JSON and YAML formatter entries into real browser-only tools, while moving Personal Tools toward a maintainable self-hosted product that can keep accumulating common personal utilities.

The most important product quality is precise validation feedback: when JSON or YAML is invalid, the app must point users to the relevant line, column, and editor location instead of only showing a generic error banner.

## User Value

- Users can paste JSON or YAML config/data, format it, minify it when useful, and immediately understand whether it is valid.
- Users can fix invalid JSON/YAML faster because the interface highlights the error location and gives a readable diagnostic.
- The project gains an app structure that can support more tools without turning the single page into an unmaintainable script.

## Confirmed Facts

- The current project is a pure static app with `index.html`, `app.js`, and `styles.css`.
- There is no `package.json`, build tool, frontend framework, or Git repository in the current directory yet.
- Deployment is currently static Nginx through `Dockerfile`, `nginx.conf`, and `compose.yaml`.
- `README.md` says the first version implements text compare and explicitly reserves JSON/YAML formatter entries for future tools.
- Existing navigation already has disabled JSON and YAML buttons.
- The user wants this to grow into a product that integrates commonly used personal tools.
- The user plans to create a Git repository for the project.
- The user approved migrating the static single-page implementation into a proper frontend product structure.
- The user wants the visual design improved and is open to using a polished UI framework.
- The user wants the JSON tree view to support node editing in the MVP.
- Popular formatter/validator sites commonly provide paste/type input, validate, beautify/format, minify/compact, upload/download, and conversion actions.
- JSON Formatter describes validation, formatting, tree view, indentation choices, minify/compact, browser-local validation, upload/download, and line-number-highlighted error descriptions.
- JSONLint positions itself as a JSON validator/reformatter and emphasizes pointing out line numbers containing errors.
- CodeBeautify's YAML validator exposes YAML input, line/column cursor status, auto check, validate, file loading, URL loading, and download.
- Online YAML Tools emphasizes immediate browser-side validation and says YAML errors should include a detailed message, error position, and conflicting snippet.
- Context7 documentation for `yaml` confirms browser-usable `parse` / `stringify` APIs and `LineCounter` for converting offsets to line/column positions.
- Context7 documentation for CodeMirror lint confirms diagnostics, lint gutter markers, hover tooltips, and line/column report generation from editor positions.
- Context7 documentation for `shadcn/ui` confirms Vite support, Tailwind CSS v4 setup, CSS-variable theming, path aliases, and Lucide icon integration.
- Context7 documentation for `josdejong/jsoneditor` confirms editable JSON tree mode, `set`, `get`, `update`, `updateText`, `setMode`, `onChangeJSON`, and `onChangeText`.
- Context7 documentation for React Router confirms Vite/React SPA routing with `BrowserRouter` or `createBrowserRouter`, plus static-host fallback to `index.html`.

## Product Requirements

- Add real JSON and YAML tools to the existing tool navigation.
- Add real URL routes for tool pages:
  - `/text-compare`
  - `/json`
  - `/yaml`
  - `/` redirects or defaults to `/text-compare`
- Automatically save tool workspace content in the local browser so refreshes or accidental closes can restore the user's work.
- Default each tool to the last local browser draft when one exists.
- Keep autosaved content local to the browser and do not encode pasted content into URLs.
- Clearing a tool workspace should also clear that tool's saved local draft.
- Do not add a global "clear all drafts" action in MVP; each tool's own clear action is enough.
- Preserve the local-only privacy model: user input is processed in the browser and not uploaded.
- Keep static self-hosting as the deployment model, even if a frontend build step is introduced.
- JSON formatter:
  - accept pasted or typed JSON
  - validate JSON
  - format JSON with readable indentation
  - minify JSON
  - show an editable JSON tree view for valid JSON
  - support full JSON structure editing in tree view:
    - edit primitive values
    - rename object keys
    - add object properties
    - delete object properties
    - insert array items
    - delete array items
    - reorder or move array items when supported by the chosen editor
  - synchronize JSON tree edits back to the JSON text/output
  - copy output
  - clear input/output
  - show input metadata such as line count and character count
  - show success status when valid
  - show precise error feedback when invalid
- YAML formatter:
  - accept pasted or typed YAML
  - validate YAML
  - format YAML
  - copy output
  - clear input/output
  - show input metadata such as line count and character count
  - show success status when valid
  - show precise error feedback when invalid
- Error feedback:
  - errors must include a human-readable message
  - errors must include line and column when derivable
  - errors must highlight or mark the corresponding editor line/location
  - errors should scroll or focus the editor near the problem when the user clicks the diagnostic
  - the status area may summarize the error, but it must not be the only feedback location
- Interface direction:
  - reference the workflow density of popular formatter sites: input/editor area, prominent action buttons, validation status, and compact utility actions
  - avoid copying branding or visual assets from third-party sites
  - fit the existing Personal Tools look unless an explicit redesign is chosen
- Product structure:
  - treat JSON/YAML as the first expansion beyond text compare
  - migrate to a maintainable `Vite + React + TypeScript` frontend structure
  - use CodeMirror for code-like editor surfaces where line numbers and diagnostics matter
  - use Tailwind CSS plus `shadcn/ui`-style accessible components for the main UI shell and controls
  - use Lucide icons for tool actions where matching icons exist
  - do not add backend services for this feature

## Acceptance Criteria

- [ ] The navigation exposes working JSON formatter and YAML formatter tools.
- [ ] Users can switch among text compare, JSON formatter, and YAML formatter without a page reload.
- [ ] Users can open `/text-compare`, `/json`, and `/yaml` directly.
- [ ] Refreshing any tool route keeps the user on that tool.
- [ ] The root route `/` lands on the default text compare tool or redirects to `/text-compare`.
- [ ] Text compare input is restored from local browser storage after refresh.
- [ ] JSON formatter/editor content is restored from local browser storage after refresh.
- [ ] YAML formatter content is restored from local browser storage after refresh.
- [ ] Clearing a tool clears that tool's autosaved local draft.
- [ ] Autosaved content is scoped to this browser and is never added to the route URL.
- [ ] No global draft-clear action is required in MVP.
- [ ] JSON input can be formatted into stable pretty output.
- [ ] JSON input can be minified into compact output.
- [ ] Valid JSON can be viewed as an editable collapsible tree.
- [ ] JSON tree nodes show object keys or array indexes clearly.
- [ ] JSON tree leaves distinguish strings, numbers, booleans, nulls, objects, and arrays.
- [ ] JSON tree editing supports value edits, object key renames, object property add/delete, and array item add/delete.
- [ ] JSON tree editing supports array item reordering or moving if the selected editor exposes that capability.
- [ ] JSON tree edits update the underlying JSON value and can be reflected in formatted text.
- [ ] Valid JSON shows a successful validation state.
- [ ] Invalid JSON shows a diagnostic with message, line, column, and an editor marker at or near the invalid token.
- [ ] YAML input can be formatted into stable pretty output.
- [ ] Valid YAML shows a successful validation state.
- [ ] Invalid YAML shows a diagnostic with message, line, column, and an editor marker at or near the invalid token.
- [ ] Clicking an error diagnostic focuses or scrolls the relevant editor location.
- [ ] Users can copy formatted output.
- [ ] Users can clear each formatter workspace.
- [ ] The feature remains browser-only and does not require a backend.
- [ ] The Nginx/Docker self-hosted deployment path still works after the frontend changes.
- [ ] The app has a maintainable structure for adding more tools later.
- [ ] The app uses a polished UI framework/component foundation instead of one-off handcrafted controls for every new tool.
- [ ] Existing text compare functionality survives the migration or is ported into the new app shell without losing accepted behavior from the prior task.

## Likely Out of Scope

- User accounts, cloud sync, saved snippets, public share links, or online persistence.
- Server-side parsing or validation.
- JSON Schema validation.
- YAML schema-specific validation beyond syntax/parse errors.
- Automatic repair of malformed JSON/YAML.
- File upload, URL loading, download, and JSON/YAML conversion.
- YAML tree view.
- Full visual parity with any third-party formatter site.
- Git remote setup inside this task unless the user asks for it explicitly.

## Open Questions

- None. Planning is ready for user review and approval to start implementation.

## Research Notes

- JSON Formatter: https://jsonformatter.org/
- JSONLint: https://jsonlint.com/
- CodeBeautify YAML Validator: https://codebeautify.org/yaml-validator
- Online YAML Tools validator: https://onlineyamltools.com/validate-yaml
- Context7 docs checked:
  - `/eemeli/yaml` for YAML parse/stringify and line counting
  - `/codemirror/lint` for diagnostics, gutter markers, and editor-position reporting
  - `/shadcn-ui/ui` for Vite/Tailwind setup, theming, and component conventions
  - `/josdejong/jsoneditor` for editable JSON tree mode and change-sync APIs
  - `/remix-run/react-router` for Vite/React SPA routing and static-host fallback
