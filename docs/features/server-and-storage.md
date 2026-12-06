# Server handlers and storage

The kit's server half is `src/server/`, exported from `form-builder-kit/server`. It is the HTTP contract between the browser stores and a backend. It ships no database.

## Handler factories

Each factory returns a `(req, res)` function in the Vercel Node shape. Options: `adminToken`, `allowedOrigin`, `store`.

| Factory | Path | Methods and access |
|---|---|---|
| `createFormsHandler` | `/forms` | GET `?id=` public; POST publish and DELETE `?id=` unpublish need the admin token |
| `createResponsesHandler` | `/responses` | POST `{ formId, answers }` public; GET `?formId=` needs the admin token |
| `createDraftsHandler` | `/drafts` | Every method needs the admin token; GET without `id` lists drafts, each with `publishedAt` |
| `createProjectsHandler` | `/projects` | Every method needs the admin token |
| `createSettingsHandler` | `/settings` | GET public (the shell brand); POST needs the admin token |
| `createUploadHandler` | `/upload` | POST needs the admin token; body is the raw image, `Content-Type` must start with `image/`; returns `{ url }` |

Admin check: the `x-admin-token` request header must equal the configured `adminToken`; a missing configured token rejects everything with 401. CORS (`src/server/cors.js`) sets `Access-Control-Allow-Origin` only when `allowedOrigin` is given and always allows the `Content-Type` and `x-admin-token` headers.

`toAzureFunctionHandler` adapts any of these to an Azure Functions v4 `(request, context)` function. POST bodies are parsed as JSON when the content type says so, otherwise passed through as bytes (that is how uploads work).

## The store contract

A `store` is any object with these functions; each handler needs only its own subset.

| Handler | Functions it calls |
|---|---|
| forms | `getPublishedForm`, `putPublishedForm`, `deletePublishedForm` |
| responses | `listResponsesFor`, `appendResponse` |
| drafts | `listDraftForms`, `getDraftForm`, `putDraftForm`, `deleteDraftForm`, `getPublishedForm` |
| projects | `listProjects`, `getProject`, `putProject`, `deleteProject` |
| settings | `getAppSettings`, `putAppSettings` |
| upload | `uploadImage(bytes, contentType)` returning a URL |

## The reference store

`blobStore` (`src/server/blobStore.js`, Vercel Blob) is the default and the only store shipped. It implements published forms, responses, projects and uploads. It does **not** implement drafts or settings, so the drafts and settings handlers cannot work with the default store; a project must supply its own. Facts about it: paths are `forms/<id>.json`, `responses/<formId>.json` (one shared array, read and rewritten on every submission), `projects.json`; blobs are created with public access and fixed paths, so the store's base URL is effectively the secret; uploads get a random id.

## What a consuming project does

The Forms app implements the full contract against Cosmos DB and Azure Blob Storage and wraps each handler with `toAzureFunctionHandler`. Its storage lives in its own repository, not here.

## Deployment shape

1. Admin app: build `demo/` (or your own mount) with `VITE_API_BASE_URL`, `VITE_ADMIN_TOKEN` and optionally `VITE_FILL_BASE_URL`.
2. API: the handlers with `ADMIN_API_TOKEN` and `FILL_APP_ORIGIN` as server settings.
3. Respondent app: build `fill/` with `VITE_API_BASE_URL` (and optionally `VITE_DEFAULT_FORM_ID`). It must have no admin token.

## Known gap

`demo/api/*.js` import `cosmosStore` from `form-builder-kit/server`, but that export was removed (commit `c41abac`). Those five functions cannot load as written. See [../decisions.md](../decisions.md).
