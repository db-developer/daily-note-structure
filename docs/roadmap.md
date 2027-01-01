# Roadmap

[\[BOTTOM\]](#feedback) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

Where `ts-notes-daily-note-structure` is meant to go: the goal of its
further development, the current state, the planned releases, known limits
and collected ideas. Nothing here is a promise. There are no dates, the
content of a planned release can change, and an idea is not a decision.
Work is tracked as issues in the repository; released changes are listed
in [CHANGELOG.md](../CHANGELOG.md).

## Goal

Everyone who sorts their daily notes into folders gets all folders and notes for
the day with one click, in a structure of their own. The plugin stays small: it
creates this structure, and leaves everything else to Obsidian and to the plugins
that are made for it, e.g. Templater and Folder notes. And the long-term goal
stays: having fun with Obsidian and AI.

The plugin does not:

- change, overwrite, move or delete files and folders that exist,
- create anything without a click,
- create files other than notes.

## Current state

- The settings define the structure: any number of folders and notes, nested as
  the user likes. Their names can contain placeholders for the date. An entry is
  edited in a dialog that checks the name and suggests notes as templates.
- One click on the icon in the ribbon creates what is missing for today. A new
  note can start with the text of a template, and a folder can get a note with its
  own name.
- The settings page is available in English and German. The names of months and
  days follow the language of Obsidian.
- The settings say how the plugin works together with Folder notes, Templater and the
  daily notes of Obsidian. The same text is in [Compatibility](compatibility.md).

## Planned releases

The README, section [versioning](../README.md#versioning), defines what a
major, a minor and a patch release may change. Patch releases are not
planned: they follow when a bug is fixed.

| Version | Kind | Topic | State |
| --- | --- | --- | --- |
| 2.1.0 | minor | Language for the names, selection of the daily note, template folder | implemented, not released |

<!-- volatile begin: legend of the marks; check it on every update, do not copy it unchanged -->

📦 implemented, waiting for the release

<!-- volatile end -->

### 2.1.0: language for the names, selection of the daily note, template folder

- 📦 **The language of the names can be selected.** A new setting defines the
  language for the names of months and days and for the weeks of `{{w}}` and
  `{{ww}}`. By default, they still follow the language of Obsidian, and the
  settings say what happens if this language changes
  ([#44](https://github.com/db-developer/ts-notes-daily-note-structure/issues/44)).
- 📦 **The daily note can be selected.** One file or folder note of the structure is
  the daily note. The settings show it in blue, with the path that it has today
  ([#57](https://github.com/db-developer/ts-notes-daily-note-structure/issues/57),
  [#59](https://github.com/db-developer/ts-notes-daily-note-structure/issues/59)).
- 📦 **Templates come from the template folder.** The dialog suggests the notes of the
  folder that is set in Templater or in the core plugin Templates, no longer all notes of
  the vault. Templates that do not exist anymore are red
  ([#61](https://github.com/db-developer/ts-notes-daily-note-structure/issues/61)).
- 📦 **The path of a template is checked while you type.** The text is red until the note
  exists, and a line below the field shows which part of the path fits
  ([#63](https://github.com/db-developer/ts-notes-daily-note-structure/issues/63)).
- 📦 **The settings say if Templater ignores new notes.** Then the commands of a template
  would stay in the note as text. An update of Templater can switch off the option for it
  ([#65](https://github.com/db-developer/ts-notes-daily-note-structure/issues/65)).
- 📦 **A click on the icon opens the daily note.** This applies to the note that is selected in
  the settings. Without a selection, the click only creates the structure, as before
  ([#66](https://github.com/db-developer/ts-notes-daily-note-structure/issues/66)).

## Known limits

- The names of months and days, and the weeks of `{{w}}` and `{{ww}}`, follow the
  language of Obsidian. If you change it, new folders get names in the new
  language, next to the existing ones. Version 2.1.0 is meant to change this.
- If another plugin creates a note first, its template from the structure is not
  used. [Compatibility](compatibility.md#better-not) names the known cases.
- Obsidian documents no way to tell Escape from the close button of a dialog,
  or to refuse a swipe on phones. The plugin relies on undocumented methods for
  both ([design decision](design-decisions.md#the-dialog-of-an-entry-has-no-save-button)).
- Templater and the core plugin Templates do not document how to read their template folder.
  If one of them changes this, its folder counts as missing until the plugin is adapted. The
  same is true for the option of Templater for new notes: it would count as switched off
  ([design decision](design-decisions.md#templates-come-from-the-template-folder-of-the-user)).

## Ideas and open questions

- **Access for AI.** An AI assistant can use the plugin, e.g. through the Model
  Context Protocol (MCP), to create the structure for a day.
- **Connection to AI services.** Open question: what the plugin would use such a
  service for, and how the user grants access to it.

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#roadmap) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-30 05:53 -->
