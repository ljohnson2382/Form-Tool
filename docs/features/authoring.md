# Authoring forms

Screen to data, as read from the code.

## The dashboard

`DashboardScreen` (`src/screens/DashboardScreen.jsx`) lists forms from `listForms`, newest first. It has a text search, a status filter (all, draft, published, unpublished changes, custom branding, default branding), a Project filter and a sort (last updated either way, title either way, question count either way). The list is flat and sorted (earlier grouping was replaced; a leftover comment in the file still mentions it). Status is derived: **draft** (never published), **published** (live copy matches the latest save) or **unpublished changes** (`updatedAt` is newer than `publishedAt`). Status exists only with a backend, where `publishedAt` comes from the drafts handler.

Per-form buttons: Edit, Preview, Fill Out. Under More: Settings (opens the builder at the branding panel), Responses, Publish or Republish, Copy link and Unpublish (once published), Duplicate, Export `.form.json`, Delete. Page-level actions: new form, import form JSON, import Markdown, and (with a backend) migrate local forms to the database.

## The builder

`BuilderScreen` edits one form in memory and writes it with `saveForm` on Save. It edits title and description, sections (`SectionEditor`) and questions (`QuestionEditor`, added with `QuestionTypePicker`), and the form's branding panel (see [branding.md](branding.md)). Edits to the brand preview live in the surrounding page. Other actions: Preview, Publish or Update (saves, then publishes the saved copy), Deploy as component and Split into Stages.

## Question types

Defined in `QUESTION_TYPES` (`src/data/formSchema.js`):

| Type | Value | Extra fields |
|---|---|---|
| Section header | `section_header` | Not answerable; never required |
| Short answer | `short_text` | `placeholder` |
| Paragraph | `long_text` | `placeholder` |
| Yes / No | `yes_no` | none |
| Multiple choice | `multiple_choice` | `options` (list of strings) |
| Rating scale | `rating_scale` | `scale` (`min`, `max`, `minLabel`, `maxLabel`), at most `MAX_SCALE_POINTS` (51) buttons |
| Pass / Fail | `pass_fail` | `allowNotes` |

A question is required only when `required` is true and it is answerable. `validateResponses` returns one error per empty required question; for pass/fail, empty means no result chosen. On submit, `FillScreen` scrolls to the first error and does not submit.

## Split into Stages

`BuilderScreen`'s `handleSplitConfirm` turns each section of a form into its own standalone form and never modifies the source. The author gives each section an audience in `SplitIntoStagesModal`. Stages that share an audience are chained in their original order: each gets `seriesId`, `seriesIndex`, `seriesTotal` (counted within the audience) and `nextFormId` (null for the last stage). A blank or unique audience makes a chain of one. New forms copy `projectId` and `brand` from the source. After a respondent submits a stage that has `nextFormId`, `FillScreen` waits 1.5 seconds and navigates to the next stage on the same origin.

Duplicating a form clears all series fields so a copy never joins someone else's chain.

## Validation at the boundary

Every read and write passes through `normalizeForm`. Reads repair (an unreadable record becomes "Unreadable form" rather than throwing); imports and publishing are strict and throw `FormValidationError` when `title` is not a string or `sections` is not a list. Properties outside the schema are dropped on purpose.
