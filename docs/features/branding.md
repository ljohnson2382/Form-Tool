# Branding, projects and theme

## Three layers

1. **The app brand**: the `brand` prop on `FormBuilderApp` is the factory default for the shell. An admin can override it from the Settings screen (`AdminSettingsScreen`); the override is stored by `saveAppBrand` and read with `getAppBrand` (backend `/settings`, public read so respondents get the shell brand). The stored override wins over the prop.
2. **A form's brand**: `form.brand`, edited in the builder's branding panel with `BrandEditor`. It is part of the form, so it travels with export, import, publishing and the generated component.
3. **A Project**: a saved, reusable brand with a name (`createEmptyProject`), managed in Settings (`ProjectsPanel`, `ProjectEditorModal`). Applying one to a form copies its brand onto the form and sets `projectId`; the copy is still editable. A respondent never fetches a Project.

`mergeBrandLayers` (`src/context/BrandContext.jsx`) combines layers; `defaultBrand` is the neutral fallback (indigo accent, monogram, gradient background). In admin mode the app name in the header is fixed to "Form Builder".

## Brand fields

`appName`, `logoLight`, `logoDark`, `favicon`, `backgroundLight`, `backgroundDark`, `backgroundColorLight`, `backgroundColorDark`, and a `colors` map of shades 50 through 900. All optional; `normalizeBrand` returns null when nothing is set. `deriveColorScale` (`src/utils/colorScale.js`) builds a full scale from one hex color. `PageBackground` draws an image, else a solid color, else a soft gradient.

## Images

`BrandEditor` accepts a pasted URL or an uploaded file. With a backend, files go to `POST /upload` (cap 10 MB) and the returned URL is stored. Without one, the image is stored inline in the brand data (cap 200 KB), which is why Projects can hit document-size limits on a database; the projects handler answers 400 "Could not save project." in that case.

`parseDetectedBrands` turns a consuming project's own `import.meta.glob('/src/assets/brands/**/*', { eager: true })` into one-click presets: one preset per folder under `brands/`. Files are classified by name: a name containing `favicon`, `logo`, or `background` (or `-bg` / `_bg`), with `dark` anywhere in the name selecting the dark variant. An optional `brand.json` in the folder supplies `appName` and `colors`.

## Theme

`ThemeProvider` follows the OS preference until the user toggles; the choice is stored under `THEME_STORAGE_KEY` (`form-builder-theme`) and applied before first paint only if the project pastes the small script from the README into its `index.html`.
