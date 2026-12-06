# Form-Tool: start here

The one entry point for every person and every AI tool working in this repository, whatever the model. `CLAUDE.md` only points here. Keep this file short; detail lives in `docs/`.

## What this repository is

Form-Tool is `form-builder-kit`: an embeddable, brandable form and survey builder for React. The repository root **is** the installable package. It holds the whole form engine (build, brand, preview, fill, respond, import and export) and a small set of server handlers that a consuming project wires into its own backend. It ships no database. `demo/` is a runnable admin app and `fill/` is a respondent-only app, both consuming the kit.

Its place in the larger build: the Forms app (repository `ljohnson2382/form-builder`) installs this package from GitHub and adds the brand, the storage and the deployment. Change how forms are built, branded, stored or rendered **here**; change where they are stored or deployed in Forms.

Start with [docs/overview.md](docs/overview.md), then [docs/architecture.md](docs/architecture.md).

## Rules that must never be broken

1. **No secrets, tokens, keys or respondent data** in the repository or these documents. They are read by several AI providers.
2. **The server decides.** The admin token (`x-admin-token`) gates publishing, drafts, projects, settings writes, uploads and reading responses. Client-side mode switches (`mode="fill"`) are convenience, never the boundary.
3. **A fill mount never receives the admin token.** `fill/` and any `mode="fill"` mount must be built without `VITE_ADMIN_TOKEN`.
4. **Everything entering storage goes through `normalizeForm` / `normalizeProject`** (`src/data/formValidation.js`); imports use `strict: true`. Never render or store unvalidated JSON.
5. **The kit ships no database integration.** `blobStore` is the only reference store. Concrete stores live in the consuming project and implement the same function contract.
6. **The public API is `src/index.js` and `src/server/index.js`.** Adding or removing an export is a breaking change for the Forms app; say so in the pull request.
7. **US English spelling** everywhere.
8. **Never commit `node_modules` or `dist`.**

## Read before you touch an area

| If you are changing | Read first |
|---|---|
| What the kit is, where it sits | [docs/overview.md](docs/overview.md) |
| Structure, data flow, modes, storage switch | [docs/architecture.md](docs/architecture.md) |
| Building forms, question types, stages | [docs/features/authoring.md](docs/features/authoring.md) |
| Publishing, filling, responses | [docs/features/publish-and-respond.md](docs/features/publish-and-respond.md) |
| The HTTP contract and server handlers | [docs/features/server-and-storage.md](docs/features/server-and-storage.md) |
| Brands, projects, uploads, theme | [docs/features/branding.md](docs/features/branding.md) |
| Import, export, generated components | [docs/features/import-export.md](docs/features/import-export.md) |
| Where code lives | [docs/reference/code-map.md](docs/reference/code-map.md) |
| Scripts, dependencies, env names, workflows | [docs/reference/surface.md](docs/reference/surface.md) |
| Why something is the way it is, known gaps | [docs/decisions.md](docs/decisions.md) |

## Commands

- Kit: `npm install` (its `prepare` script runs `vite build` and writes `dist/`), `npm run build`.
- Demo admin app: `npm --prefix demo install`, `npm --prefix demo run dev`. It reads the built `dist/`, so rebuild the kit after changing `src/`.
- Respondent app: `npm --prefix fill install`, `npm --prefix fill run dev`.
- Documentation: `node scripts/gen-docs.mjs` rewrites `docs/reference/`; `--check` fails when stale. `node scripts/check-docs.mjs` checks that written pages still point at real files and names.
- There is no test suite. Verify changes by building and running the demo.

## Documentation and code stay together

- `docs/reference/` is generated from the code; run the generator after changing exports, dependencies, env names, workflows or a file's header comment.
- The code map uses each file's leading comment as its purpose. Many files have none yet; add one when you touch a file.
- `docs/overview.md`, `docs/architecture.md` and `docs/features/` are hand-written. A change that alters behavior updates the matching page in the same pull request.
- Decisions go in [docs/decisions.md](docs/decisions.md) with the date and who decided.
- A feature is *built* when merged and *verified* only when checked running; write which one you mean.

## Branches and environment

- `main` is what the Forms app installs for production; `staging` is for testing a kit change through Forms staging (install `github:ljohnson2382/Form-Tool#staging`).
- Pull requests go into `staging`. Promotion to `main` is a separate, owner-approved step.
- The GitHub environment `staging` is the preview site: every push to `staging` runs `.github/workflows/staging-preview.yml`, which builds `demo/` and publishes it to GitHub Pages. The environment URL is the site. It has no backend; forms live in the visitor's browser storage.
- Preview limits: the site is served under `/Form-Tool/`, but share links and stage-to-stage navigation (`fillUrlFor` in `src/utils/fillLink.js`) build URLs from the site root, so they do not resolve there. Everything else works.
