# Architecture

How the kit fits together. Facts here were read from the code. Generated lists are in `docs/reference/`.

## Layout

| Part | Where | Role |
|---|---|---|
| Browser engine | `src/` | React components, screens, data model, browser-side stores. Public API: `src/index.js` |
| Server handlers | `src/server/` | Framework-neutral `(req, res)` handlers plus an Azure Functions adapter and one reference store. Public API: `src/server/index.js` |
| Build | `vite.config.js` | Library build with two entries: `form-builder-kit` (browser) and `form-builder-kit-server` (Node); package `exports` map `.`, `./style.css` and `./server` to `dist/` |
| Demo admin app | `demo/` | A Vite app that consumes the kit as `file:..`, plus `demo/api/` Vercel function wrappers |
| Respondent app | `fill/` | A Vite app that mounts the kit in fill mode only |

`@vercel/blob` is a runtime dependency but is external to the build, so it appears only in the server entry.

## The mount and the two modes

`FormBuilderApp` (`src/FormBuilderApp.jsx`) is the one component a project mounts. Props: `brand`, `seedForms`, `mode`, `formId`, `storageNamespace`, `apiBaseUrl`, `adminToken`, `backendReadOnly`, `fillBaseUrl`, `detectedBrands`.

- `mode="admin"` (default): dashboard, builder, preview, fill, responses and settings screens inside a chrome with the app brand mark.
- `mode="fill"` (`MODES.FILL`): one form, fill and submit only, no navigation to anything else.

On each render it calls `configureStorage` (IndexedDB name, namespaced by `storageNamespace`) and `configureBackend` (API base URL, admin token, read-only flag). Every screen is wrapped in `ErrorBoundary`, reset when the view changes, so one bad record cannot leave a blank page.

**The mode is not a security boundary.** Anyone can pass any props to a bundle they hold. The boundary is the admin token checked by the server handlers.

## The storage switch

Every browser-side store (`formStore`, `responseStore`, `projectStore`, `appSettings`) decides on each call with `hasBackend()` from `src/utils/backendConfig.js`:

- No `apiBaseUrl`: read and write the browser's IndexedDB (`src/utils/db.js`, object stores `forms`, `responses`, `publishState`, `appSettings`, `projects`).
- With `apiBaseUrl`: call the HTTP contract (see [features/server-and-storage.md](features/server-and-storage.md)). Authoring data is shared across devices; the admin token is sent as `x-admin-token`.
- With `backendReadOnly`: reads go to the backend, but every write goes to local IndexedDB, and local copies win on read. Publish and unpublish throw instead. This is for a staging app pointed at another environment's data with a read-only database key.

## Data model

Defined in `src/data/formSchema.js`; every value entering storage passes through `normalizeForm` or `normalizeProject` (`src/data/formValidation.js`), which repair rather than throw (strict mode, used for imports and publishing, rejects non-forms with `FormValidationError`).

- **Form**: id, title, description, `projectId`, `audience`, series fields (`seriesId`, `seriesIndex`, `seriesTotal`, `nextFormId`), timestamps, `sections`, optional `brand`.
- **Section**: id, title, description, `items`. **Item**: id, `type`, text, `required`, `hint`, plus type-specific fields (`options`, `scale`, `placeholder`, `allowNotes`).
- **Response**: id, `formId`, `answers` (a map from item id to value), `submittedAt`.
- **Project**: id, name, `brand`, timestamps. **Brand**: app name, logos, favicon, backgrounds, background colors, a 50 to 900 accent scale.

Ids come from `createId`, which prefers the browser's secure random source.

## Safety valves

- Rating scales are clamped to `MAX_SCALE_POINTS` (51) by `normalizeScale`.
- An unknown question type is repaired to a short-answer question rather than rendering blank.
- Brand image uploads are capped (10 MB with a backend, 200 KB inline without one; see `src/components/builder/BrandEditor.jsx`).

## Deploy shape

The package is built on install. A deployment is two web apps (admin and respondent, each its own static build) plus an API that wraps the handlers. The reference deployment is documented in [features/server-and-storage.md](features/server-and-storage.md).
