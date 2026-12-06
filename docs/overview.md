# Form-Tool: what it does and where it fits

## In one paragraph

Form-Tool is `form-builder-kit`, a form and survey builder that can be dropped into any React project. A person builds a form from sections and questions, brands it, previews it, publishes it, and sends respondents a link. Respondents fill it in and the answers are collected for the form's owner to read or export. The kit is only the engine: the consuming project supplies the brand, the storage and the hosting. With no backend configured everything runs in the browser's own storage, so it works as a stand-alone tool too.

## What a person can do

| Capability | What it means | Detail |
|---|---|---|
| Build forms | Sections of questions of seven types (short answer, paragraph, yes/no, multiple choice, rating scale, pass/fail, and a non-answerable section header), required flags, hints, reordering | [features/authoring.md](features/authoring.md) |
| Run a guided sequence | Split one form into stages by audience; each stage sends the respondent on to the next | [features/authoring.md](features/authoring.md) |
| Publish and collect | Publish a form to a backend, share a link, read submissions, unpublish without losing answers | [features/publish-and-respond.md](features/publish-and-respond.md) |
| Brand it | A form can carry its own look; saved brands (Projects) apply in one click; the app itself has a default brand; light and dark mode | [features/branding.md](features/branding.md) |
| Bring forms in and out | Form JSON import and export, Markdown survey import, responses export, a generated stand-alone React component | [features/import-export.md](features/import-export.md) |
| Plug in a backend | Ready-made request handlers for Vercel-style and Azure Functions hosts, a reference Vercel Blob store, a documented store contract | [features/server-and-storage.md](features/server-and-storage.md) |

## Where it sits in the larger build

```
Respondent ── fill app (mode="fill", no token) ──┐
                                                 ├── HTTP ── handlers from form-builder-kit/server ── a store the project supplies
Author ────── admin app (mode="admin" + token) ──┘
          both are form-builder-kit UI mounted by a consuming project
```

- **It is a package, not a service.** The repository root is the npm package `form-builder-kit`. Projects install it from GitHub (`github:ljohnson2382/Form-Tool`); its `prepare` script builds `dist/` on install.
- **Forms is its consumer.** The Forms app (`ljohnson2382/form-builder`, served at `forms.steadytechit.com`) mounts the kit, supplies the SteadyTech IT brand, and implements the storage the handlers call (Cosmos DB and Azure Blob Storage, as Azure Functions). The kit holds the engine; Forms holds the wiring.
- **It is separate from NexusOS Forms.** NexusOS has its own forms service built into the platform. This kit is a personal-account project used by the Forms app and is not part of the NexusOS repositories.
- **`demo/` and `fill/` are examples and a deploy shape.** `demo/` is a runnable admin app; `fill/` is a respondent-only app with no admin token anywhere in its build.

## What it is not

- Not a database or a backend. It ships one reference store (`blobStore`, Vercel Blob) and no database integration.
- Not a login system. Admin actions are gated by one shared secret header, not by user accounts.
- Not a place to put respondent data in the repository.

## Status notes

- Built and merged to `main`: everything listed above.
- Which parts are verified running on a deployment is not recorded here; check the Forms app's deploys for the commit you care about.
- Known gaps and drift are listed in [decisions.md](decisions.md), including that the `demo/api` functions import a store that no longer exists.
