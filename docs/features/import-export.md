# Import, export and generated components

## Form JSON

Export writes `<title>.form.json` (`saveJsonToFile`, `suggestedFormFilename`). Import reads a file (`openJsonFile` or `readJsonFromInputFile`) and passes it to `importForm`, which validates strictly. A file that is not a form is rejected with a specific message. If the form's id already exists, the import gets a new id so it never overwrites; otherwise id and timestamps are preserved.

File access uses the File System Access API where available (`supportsFileSystemAccess`) and a download or file-input fallback otherwise.

## Markdown survey import

`parseMarkdownToForm` (`src/utils/markdownImport.js`, uses `marked`) is a heuristic converter; the result always opens in the builder to be corrected.

| In the document | Becomes |
|---|---|
| `#` heading | form title |
| `##` heading | a section |
| `###` heading or a bold-only line | a section header item |
| text before the first list | form or section description |
| numbered or bulleted item | a question (type inferred below) |
| item starting with the word "Task" | a section header item (a moderator script, not answerable) |

Type inference from the item text, in order: a leading `[ Pass / Fail ]` is pass/fail; `(1=Label, 5=Label)` is a rating scale with labels; `(1-5)` is a rating scale; `(Yes/No)` is yes/no; `(A / B / C)` is multiple choice; anything else is short answer, or paragraph when longer than 80 characters. A blank line is inserted before a list item that follows text directly, so continued numbering is not swallowed into a paragraph.

## Responses export

`exportResponsesToFile` (called from `PreviewScreen`) writes `{ formId, formTitle, exportedAt, responses }` to `<title>.responses.json`.

## Generated component

The builder's Deploy action calls `generateFormComponent` and saves `<PascalCaseTitle>.jsx`. The file embeds the form's JSON and renders `FillScreen` inside `ThemeProvider` and `BrandProvider` from `form-builder-kit`. It submits to the browser's storage unless the host app calls `configureBackend` first. Edits to the file do not flow back into the builder.
