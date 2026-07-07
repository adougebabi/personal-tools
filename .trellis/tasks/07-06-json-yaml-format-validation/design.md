# JSON/YAML formatter validation design

## Architecture

Migrate the app from no-build static files to a static-build frontend product:

- Runtime app: `Vite + React + TypeScript`
- Styling and components: Tailwind CSS plus `shadcn/ui`-style local components
- Icons: Lucide React
- Code editors: CodeMirror 6
- JSON tree editor: `josdejong/jsoneditor` tree mode, unless implementation proves integration or styling unsuitable
- YAML engine: `yaml`
- JSON engine: browser-native `JSON.parse` / `JSON.stringify`
- Deployment: Vite builds static files, Docker/Nginx serves the built output

The migration keeps the privacy and deployment model unchanged: all tool logic runs in the browser, and there is no backend service.

## Product Shell

The app shell should make Personal Tools feel like a small utility workbench rather than a single page experiment.

- Left navigation lists available tools.
- Main workspace renders the selected route's tool.
- Tool selection is URL state.
- Routes:
  - `/text-compare`
  - `/json`
  - `/yaml`
  - `/` redirects or defaults to `/text-compare`
- Browser refresh on a tool URL should keep the same tool open.
- The shell should remain dense and work-focused: no marketing hero, oversized cards, or decorative background effects.

## Recommended Source Layout

```text
src/
  app/
    App.tsx
    tools.ts
  components/
    app-shell.tsx
    code-editor.tsx
    status-bar.tsx
    toolbar.tsx
    ui/
  features/
    text-compare/
      text-compare-tool.tsx
      diff.ts
      types.ts
    formatters/
      formatter-tool.tsx
      json.ts
      yaml.ts
      diagnostics.ts
      types.ts
  lib/
    clipboard.ts
    cn.ts
  styles/
    globals.css
```

`components/ui` holds imported or adapted `shadcn/ui` primitives. Feature folders own domain logic and feature-specific UI.

## Routing

Use React Router for real tool URLs.

- Prefer the current React Router library-mode APIs for a Vite SPA.
- Use navigation components that expose active route state for the sidebar.
- Keep route paths stable and human-readable.
- Do not encode user-pasted content into the URL.
- Configure Nginx to serve `index.html` for unknown frontend routes so direct visits and refreshes work.
- Keep `/` as a durable default entry and route users to the text compare tool.

## Local Autosave

Autosave workspace content in browser-local storage so refreshes restore the user's work.

- Use versioned, per-tool storage keys to avoid collisions and allow future migrations.
- Store text compare left/right text and relevant compare options.
- Store JSON editor text as the source of truth; tree edits update text and then autosave through the same path.
- Store YAML editor text.
- Prefer storing derived formatter output only when it cannot be recreated cheaply. Formatter output can usually be recomputed from restored input.
- Debounce writes so normal typing does not spam storage.
- Never write tool content into route URLs.
- A tool's clear action should remove both visible content and that tool's saved draft.
- No global "clear all drafts" action is required in MVP.
- On first opening a tool, restore the last saved local browser draft when one exists; otherwise show a useful sample or empty starter state.
- Surface local-save status unobtrusively, for example in a small status-bar label.

## Editor And Diagnostics

Use CodeMirror for formatter inputs and outputs because precise diagnostics are a core requirement.

- Editors show line numbers.
- Invalid input produces CodeMirror diagnostics.
- Diagnostics include `from`, `to`, severity, and message.
- The UI derives line/column from editor positions for the visible error panel.
- The lint gutter marks lines with errors.
- Clicking an error summary focuses the editor and scrolls to the diagnostic.

For JSON, map `JSON.parse` syntax errors to a character offset when possible. Modern browser messages often include a position. If the exact offset cannot be derived, fall back to the closest known location and make that limitation visible in the diagnostic wording.

For YAML, use the `yaml` package's parser errors and line counter support to map offsets to line/column. The formatter should report parser diagnostics instead of swallowing warnings or returning partial output silently.

## Formatter Contracts

Each formatter engine should expose a small contract:

```ts
type FormatterResult = {
  ok: true;
  output: string;
  meta: FormatterMeta;
} | {
  ok: false;
  diagnostics: FormatterDiagnostic[];
  meta: FormatterMeta;
};
```

Shared formatter actions:

- `validate`
- `format`
- `copyOutput`
- `clear`

JSON-only action:

- `minify`
- `treeView`

YAML may not need minify in MVP because compacting YAML can make configs less readable and is less common than JSON minification.

## JSON Tree Editing

Editable JSON tree view is in MVP. It should provide structure editing for valid JSON while keeping the text editor as the precise syntax/error surface.

- Render from the parsed JSON value, not from formatted text.
- Support nested objects and arrays.
- Use collapsible rows for objects and arrays.
- Show object keys and array indexes as stable labels.
- Show primitive value types with subtle badges or type color.
- Default to a useful initial expansion depth so small payloads are readable and large payloads are not overwhelming.
- Hide or disable the tree panel when JSON is invalid and show the active diagnostic instead.
- Prefer a mature tree editor dependency over hand-rolling nested object editing.
- Use `josdejong/jsoneditor` tree mode if it integrates cleanly with React/Vite and can be visually adapted to the app shell.
- Use `onChangeJSON` or equivalent change hooks to update the app's parsed JSON model.
- Use `update` / `updateText` style APIs to refresh tree content while preserving expansion and selection state when text edits produce new valid JSON.
- Tree edits should update formatted JSON text through the same formatter engine so the text and tree do not drift.
- Text edits should update the tree after successful parsing.
- Tree editing should support the full structure-editing surface exposed by the selected mature editor:
  - primitive value edits
  - object key renames
  - object property add/delete
  - array item add/delete
  - array item move/reorder when available
- The app should not hand-roll these structural editing primitives unless the selected editor cannot be integrated.

File import, result download, URL loading, and JSON/YAML conversion are not in MVP.

## Text Compare Migration

The existing text compare implementation should be ported conservatively.

- Keep the accepted workflow from the previous task: explicit compare button, split/unified result modes, precision choices, clickable differences, merge actions, and existing rules.
- Move pure diff logic into `features/text-compare/diff.ts`.
- Convert DOM rendering into React components.
- Avoid changing diff behavior unless a migration bug requires it.

## UI Direction

Use a quiet, polished utility style:

- restrained neutral base with distinct status colors for success/error/warning
- compact action toolbars
- tabs or segmented controls for mode switches
- icon buttons for copy, clear, format, minify, swap, and navigation
- visible status bar with line count, character count, cursor line/column, and validation state
- JSON tree panel that feels like an inspector/editor, not a disconnected third-party widget
- no nested cards or marketing-style hero layout

`shadcn/ui` is a good fit because components are local, accessible, themeable with CSS variables, and easy to adapt for a self-hosted utility product.

## Compatibility

- `Dockerfile` should build the Vite app and copy `dist` into the Nginx image, or use a local build output if the Docker approach remains simple.
- `nginx.conf` should include SPA fallback for `/text-compare`, `/json`, `/yaml`, and future frontend routes.
- `compose.yaml` should keep the same external behavior and port defaults.
- `README.md` should document the new local development and production build commands.
- Existing static `index.html`, `app.js`, and `styles.css` may be replaced by Vite entry files.

## Trade-Offs

- Migrating now costs more implementation time than adding two vanilla JS panels, but it prevents the product from accumulating fragile manual DOM state.
- CodeMirror adds bundle weight, but it directly supports the most important requirement: precise editor-local error feedback.
- `shadcn/ui` plus Tailwind gives high visual quality without locking the project into a heavy runtime UI kit.
- Full JSON tree editing increases the feature surface, so implementation should lean on `jsoneditor` rather than duplicating tree-editing behavior in custom React components.
- Autosave improves resilience against refresh/close mistakes, but it creates local privacy residue. Clear actions and visible local-save status should make this behavior understandable.

## Rollback Considerations

- Keep the current behavior discoverable while porting text compare.
- If the migration destabilizes text compare, restore the previous static files from the working tree or commit history after the user creates Git.
- The Docker/Nginx boundary should be verified before considering the task complete.
