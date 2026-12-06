# Publishing and responding

## Two surfaces

- **Admin** (`mode="admin"`): everything on the dashboard, including previewing and filling out a form to test it.
- **Fill** (`mode="fill"`): one form identified by `formId`, submit only. A project hands respondents a link to a fill mount: either a separate deployment (`fill/`, link built from `fillBaseUrl`) or the admin app itself at `/?mode=fill&formId=<id>` (`fillUrlFor` in `src/utils/fillLink.js` always uses the origin root, so an admin path never leaks into a respondent link).

## Local mode (no backend)

Forms, responses, projects and the app brand live in the browser's IndexedDB. A respondent on another browser cannot reach the form. This is for trying the tool and for single-browser use. Use `storageNamespace` to keep two mounts on one origin apart.

## Backend mode

With `apiBaseUrl`, the lifecycle is:

1. **Draft.** `saveForm` posts to `/drafts` (admin token). Drafts are private.
2. **Publish.** `publishForm` posts the form to `/forms` (admin token). The server validates it strictly and stores it as the live copy.
3. **Share.** `PublishedLinkModal` shows the link right after a publish; Copy link is also in the form menu.
4. **Respond.** The fill app does `GET /forms?id=` (public) to load the form and `POST /responses` (public) to submit.
5. **Read.** The admin Responses screen does `GET /responses?formId=` (admin token) and sorts newest first. `PreviewScreen` can export a form's responses to a `.responses.json` file.
6. **Unpublish.** `DELETE /forms?id=` removes the live copy; collected responses stay.

A republish replaces the whole live document (a full upsert, not a patch). The fill app has no local copy by design, so a form that is not published cannot be filled there.

## What a response is

`{ id, formId, answers, submittedAt }`. `answers` maps each question id to its value: text, a chosen option, a number, yes or no, or for pass/fail an object with the result (and notes when allowed). `submitResponse` writes locally without a backend, otherwise posts to `/responses`.

## Behavior to know

- The server does not check that `formId` is published or that `answers` fit the form; it only requires a `formId` and an object `answers`.
- `FillScreen.handleSubmit` has no error handling and no in-flight guard: if the request fails the respondent sees nothing, and a double click sends two responses.
- `deleteResponse` and `deleteResponsesForForm` only touch local IndexedDB; the HTTP contract has no response delete.
- With `backendReadOnly`, submissions are kept in the respondent's own browser and shown alongside the backend's responses for that browser.

## Migration

`listMigratableForms` and `migrateFormsToBackend` push forms that exist only in local IndexedDB (or are newer than the backend copy) to `/drafts`. The dashboard offers this when a backend is configured and writable. Local copies are never deleted.
