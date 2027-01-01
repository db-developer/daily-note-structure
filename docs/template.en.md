<!-- rollup:hide -->

<!-- The settings show this text as a section of a page, without this heading. -->
<!-- markdownlint-configure-file { "MD041": false } -->

## Template

<!-- rollup:end -->

The **Template** is the path to a Markdown file whose content is used during creation.

The field suggests the notes of your template folder: the one of Templater, otherwise the one
of the core plugin **Templates**. Without such a folder, no template can be selected.

You can also type the path of any other note. The text is red until the note exists. The line
below the field shows in yellow which part of the path fits, and in red what is wrong. Upper
and lower case matter.

### Usage

- **For files**  
  The generated file’s content will exactly match the template.

- **For folders**  
  A Markdown file with the folder name is created inside the new folder
  **only if a `template` is specified**.  
  This file is always a Markdown file (`.md`), and both the file name
  and the `.md` suffix are **implicit and not configurable**.

### Note

When working with folders, using a **folder note plugin** is recommended for best results.

### Example

- `templates/daily`  
  → Used as content for new files or as a folder note.
