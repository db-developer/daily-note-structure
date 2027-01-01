<!-- rollup:hide -->

<!-- The settings show this text as a section of a page, without this heading. -->
<!-- markdownlint-configure-file { "MD041": false } -->

## Name Pattern

<!-- rollup:end -->

The **name pattern** defines how the name of a file or folder is generated.
It consists of arbitrary characters and **patterns** enclosed in **double curly braces**:
`{{<pattern>}}`.

### Important

- Patterns must be valid **moment.js** format tokens.
- **No inline combinations** are allowed:
  - ❌ Invalid: `{{YYYY-MM-DD}}`
  - ✅ Valid: `{{YYYY}}-{{MM}}-{{DD}}`
- The names of months and days, and the weeks of `{{w}}` and `{{ww}}`, follow the setting
  **Language and formatting**.

### File name and extension semantics

- The name is entered **without an extension**.
- Every file is a note: the plugin adds the extension `.md`.
- A folder gets no extension.
- The characters `\ / : * ? " < > |` and a dot at the beginning are not possible.

### Examples

- File `Daily Note - {{YYYY}}-{{MM}}-{{DD}}`  
  → Creates a note daily, for example: `Daily Note - 2026-01-15.md`

- File `Project_{{YYYY}}-{{MM}}_Summary`  
  → Creates a note monthly, for example: `Project_2026-01_Summary.md`

- Folder `{{MM}} - {{MMMM}}`  
  → Creates a folder monthly, for example: `01 - January`
