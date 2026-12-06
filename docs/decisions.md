# Decisions and known gaps

Decisions are recorded with date and who decided. Dates come from commit history unless marked.

## Decisions (read from the repository history)

| Decision | Where it shows | Date |
|---|---|---|
| The repository root is the installable package; `demo/` is a plain Vite project that depends on it as `file:..`. An npm-workspaces layout was abandoned because npm git installs cannot install a single workspace member | `package.json`, `demo/package.json`, README history | before 2026-08 |
| A `prepare` script builds `dist/` so `npm install github:...` works without publishing or committing `dist/` | `package.json`, commit `dcde26a` | 2026 |
| The kit ships no database integration; `cosmosStore` was removed and concrete stores belong to the consuming project | commit `c41abac`, `src/server/index.js` comment | 2026 |
| `backendReadOnly` mode: reads hit the backend, writes stay local, publish fails | `src/utils/backendConfig.js`, commit `171ff10` | 2026-08-15 |
| Brand images go through a generic upload contract instead of being inlined when a backend exists | `src/server/uploadHandler.js`, commit `ebc13f8` | 2026-08-15 |
| Imports and publishing validate strictly; reads repair | `src/data/formValidation.js` | early |
| One shared admin secret header gates admin actions | `src/server/*Handler.js` | early; owner accepted as fine for an internal tool |

## Known gaps (found while documenting, 2026-12-06)

These were found by reading the code. None was changed.

1. **`demo/api` cannot load.** All five wrappers import `cosmosStore` from `form-builder-kit/server`, which no longer exports it. A deployment of `demo/` as written fails at the API. The Forms app is unaffected because it supplies its own store.
2. **The README is out of date.** It still describes `cosmosStore`, the files `demo/src/seeds/itzipperUatSurvey.js` and `demo/src/brands/itzipper.js` (neither exists; the seed is `sampleFeedbackSurvey.js`), an install branch name that no longer matches, and calls the repository private although it is public. This documentation layer replaces the README's claims.
3. **`blobStore` is incomplete for the handlers.** It has no draft or settings functions, so `createDraftsHandler` and `createSettingsHandler` cannot use the default store.
4. **Responses are not tied to forms.** The responses handler accepts any `formId` and any `answers` object, with no check that the form is published, no size limit and no authentication. Anyone with the API URL can write responses.
5. **Submission failures are silent.** `FillScreen.handleSubmit` has no catch and no in-flight guard.
6. **Admin token weaknesses.** It is one shared secret baked into the admin bundle (`VITE_ADMIN_TOKEN`) and compared with `!==`. The owner has said this is acceptable for the internal tool.
7. **`blobStore` blobs are public.** Forms, responses and projects are stored with public access at predictable paths; the store's base URL is the only secret.
8. **Response deletion is local only.** There is no delete in the HTTP contract.
9. **No tests and no build check in CI.** The only workflow is the documentation check added with this layer.
10. **Branch policy.** The repository has only `main`; whether to add `staging` is the owner's decision.
