# Form-Tool (`form-builder-kit`)

An embeddable, brandable form and survey builder for React. Build forms from sections and questions, brand them, publish them to a backend, share a link, and collect responses. The repository root is the installable package; the engine runs in the browser with no backend, and ships HTTP handlers so a project can add one.

Documentation for people and AI tools starts at [AGENTS.md](AGENTS.md). What it does and where it fits: [docs/overview.md](docs/overview.md). How it works: [docs/architecture.md](docs/architecture.md). Decisions and known gaps: [docs/decisions.md](docs/decisions.md).

## What is here

```
src/     the engine: this is what gets installed (browser entry src/index.js, server entry src/server/index.js)
demo/    a runnable admin app that consumes the kit as "file:.." (not an npm workspace member)
fill/    a respondent-only app: the kit in fill mode with no admin token in its build
docs/    the documentation layer
```

## Install in another project

```bash
npm install github:ljohnson2382/Form-Tool
```

npm clones the repository, installs the dev dependencies and runs the `prepare` script (`vite build`), which writes `dist/`. Nothing is published to a registry.

## Mount it

```jsx
import { createRoot } from 'react-dom/client'
import 'form-builder-kit/style.css'
import { FormBuilderApp } from 'form-builder-kit'

createRoot(document.getElementById('root')).render(
  <FormBuilderApp brand={myBrand} seedForms={myStarterForms} />,
)
```

`seedForms` are written only to an empty form store on first load. Every `brand` field is optional; omitted fields use the neutral default (see `src/context/BrandContext.jsx`).

### Authoring and responding

```jsx
// Authoring: dashboard, builder, preview, responses, settings.
<FormBuilderApp brand={myBrand} />

// A respondent: one form, submit only.
<FormBuilderApp brand={myBrand} mode="fill" formId={someFormId} />
```

The mode is a convenience, not a security boundary. With a backend, the server handlers enforce who may publish and who may read responses. Never give a fill mount the admin token.

### Props

| Prop | Meaning |
|---|---|
| `brand` | Default shell brand (the Settings screen can override it) |
| `seedForms` | Forms to load into an empty store |
| `mode`, `formId` | `admin` (default) or `fill`; `formId` is required in fill mode |
| `storageNamespace` | Separates the browser database of two mounts on one origin |
| `apiBaseUrl`, `adminToken` | Use a backend instead of the browser's storage; the token is admin mode only |
| `backendReadOnly` | Reads from the backend, writes stay in the browser, publish is disabled |
| `fillBaseUrl` | Origin respondents are sent to when building a share link |
| `detectedBrands` | Brand presets from `parseDetectedBrands` |

## Run the demo

```bash
npm install
npm --prefix demo install
npm --prefix demo run dev
```

The demo reads the built `dist/`, so rerun `npm install` (or `npm run build`) at the root after changing `src/`. The respondent app runs the same way from `fill/`. Note that `demo/api/` currently imports a store the kit no longer ships; see [docs/decisions.md](docs/decisions.md).

## Backend

`form-builder-kit/server` exports handler factories (`createFormsHandler`, `createResponsesHandler`, `createDraftsHandler`, `createProjectsHandler`, `createSettingsHandler`, `createUploadHandler`), `toAzureFunctionHandler` and a reference `blobStore` (Vercel Blob). A project supplies its own `store` implementing the function contract in [docs/features/server-and-storage.md](docs/features/server-and-storage.md). Admin routes require the `x-admin-token` header to match the configured token.

## Avoid a flash of the wrong theme

Paste this into your `index.html` `<head>`; the kit cannot inject into your file. The key is also exported as `THEME_STORAGE_KEY`.

```html
<script>
  (function () {
    try {
      var stored = localStorage.getItem('form-builder-theme');
      var theme = stored === 'light' || stored === 'dark'
        ? stored
        : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', theme === 'dark');
      document.documentElement.style.colorScheme = theme;
    } catch (e) {}
  })();
</script>
```

## Keeping the documentation true

```bash
node scripts/gen-docs.mjs          # rewrite docs/reference/ from the code
node scripts/gen-docs.mjs --check  # fail if it is stale
node scripts/check-docs.mjs        # fail if a written page points at something that no longer exists
```

Both checks run on every pull request.
