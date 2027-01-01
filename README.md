<!-- rollup:hide -->

# Daily Note Structure

<!-- rollup:end -->

**Create the folders and notes for your day in Obsidian with one click, in a structure that you define.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Built with Grunt](https://cdn.gruntjs.com/builtwith.svg)](https://gruntjs.com/)
![Build & Test](https://github.com/db-developer/ts-notes-daily-note-structure/actions/workflows/ci.yml/badge.svg)
[![codecov](https://codecov.io/gh/db-developer/ts-notes-daily-note-structure/branch/master/graph/badge.svg)](https://codecov.io/gh/db-developer/ts-notes-daily-note-structure)
[![Obsidian>=1.13.0](docs/images/obsidian-version.svg)](https://obsidian.md)

<!-- rollup:hide -->

[\[BOTTOM\]](#contributing) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md)

[Overview](#overview) • [Features](#features) • [Quick Start](#quick-start) • [Usage](#usage) • [Configuration](#configuration) • [Scope](#what-this-plugin-does-not-do) • [Versioning](#versioning)

---

<!-- rollup:end -->

## Overview

Do you sort your daily notes into folders, e.g. by year, month and week? Then new
folders are due again and again, each with the right name and perhaps with a note
of its own. This plugin creates all of them together with the daily note. You define
the structure once; after that, one click a day is enough:

![The file explorer: the folder 2026 contains the folders "07 - Jul 2026" and "08 - Aug 2026", these contain folders such as "Week 31 (Jul 2026)", and these contain daily notes such as 2026-07-30](docs/images/explorer.png)

<!-- rollup:show
```text
2026
├─ 2026
├─ 07 - Jul 2026
│  └─ Week 31 (Jul 2026)
│     ├─ 2026-07-30
│     └─ 2026-07-31
└─ 08 - Aug 2026
   ├─ Week 31 (Aug 2026)
   │  └─ 2026-08-01
   └─ Week 32 (Aug 2026)
      └─ 2026-08-03
```
-->

If all your daily notes are in a single folder, you do not need this plugin: the core
plugin **Daily notes** of Obsidian is enough.

## Features

- **Your own structure:** any number of folders and notes, nested as you like.
- **Names with the date:** placeholders such as `{{YYYY}}` are replaced with the date of
  the day.
- **Templates:** a new note starts with the text of a note that you select.
- **Folder notes:** a folder can get a note with its own name.
- **Nothing gets lost:** the plugin creates only what is missing. It never changes,
  overwrites or deletes anything.
- **Your language:** the settings are in English or German. The names of months and days
  follow the language of Obsidian, or the language that you select.

## Quick Start

### Prerequisites

- Obsidian 1.13.0 or later

<!-- rollup:hide -->

### Installation

The plugin is listed in the
[Obsidian community directory](https://community.obsidian.md/plugins/daily-note-structure):

1. In Obsidian, open **Settings → Community plugins** and select **Browse**.
2. Search for **Daily Note Structure** and select **Install**.
3. Select **Enable**.

You can also install it with [BRAT](https://github.com/TfTHacker/obsidian42-brat),
a plugin that installs and updates other plugins directly from their GitHub
releases:

1. Install and enable **BRAT** under **Settings → Community plugins**.
2. Run the command **BRAT: Plugins: Add a beta plugin for testing (with or
   without version)**.
3. Enter `https://github.com/db-developer/ts-notes-daily-note-structure`, select
   **Latest version** and then **Add plugin**.

To install it by hand instead:

1. Download `main.js`, `manifest.json` and `styles.css` from the
   [latest release](https://github.com/db-developer/ts-notes-daily-note-structure/releases).
2. Put the three files into the folder
   `.obsidian/plugins/daily-note-structure/` of your vault. Create the folder if
   it does not exist.
3. Restart Obsidian and enable **Daily Note Structure** under
   **Settings → Community plugins**.

<!-- rollup:end -->

### Your first structure

The plugin starts without a structure. This example creates the folders of the
[overview](#overview): one for the year, in it one for the month, in it one for the week,
and in it the daily note.

| Type | Name | Template |
| --- | --- | --- |
| Folder | `{{YYYY}}` | `Templates/Year` |
| Folder | `{{MM}} - {{MMM}} {{YYYY}}` | none |
| Folder | `Week {{WW}} ({{MMM}} {{YYYY}})` | none |
| File | `{{YYYY}}-{{MM}}-{{DD}}` | `Templates/Day` |

1. Create the notes *Year* and *Day* in the folder *Templates* of your vault, and set this
   folder as your [template folder](#templates). Or leave the field **Template** empty in the
   next steps.
2. Open **Settings → Daily Note Structure** and select **Add folder**. Enter the name and
   the template of the first row, and close the dialog.
3. Select **+** in the row of the new folder, and enter the next row of the table. Repeat
   this for the other rows, each time with the **+** of the folder that you have added
   last.
4. Select the radio button in the row of the file: this is your [daily note](#daily-note).
5. Close the settings and click the icon **Create a daily note with folder structure** in
   the ribbon.

## Usage

Click the icon in the ribbon once a day. The plugin goes through your structure with the
date of today, and creates what does not exist yet. On most days, this is only the daily
note; on the first day of a month, it is also the folder of the month.

A second click on the same day does no harm: what exists stays as it is, also if you
have changed it.

Then the plugin opens your [daily note](#daily-note), also if it exists already. If it is open
in a tab, this tab becomes active. Otherwise, the note opens in the current tab, or in a new
one if the current tab is pinned. As long as you have not selected a daily note, the plugin
opens nothing.

If something cannot be created, a notice names the file or folder. The plugin skips it
and goes on with the rest.

### Weeks in two months

A week can begin in one month and end in the next. With the example above, such a week
has a folder in both months, each with the days of its own month. Week 31 of 2026 is
such a week: July 30 and 31 are in `07 - Jul 2026`, August 1 is in `08 - Aug 2026`.

## Configuration

Open **Settings → Daily Note Structure**.

### Structure

![The settings page: the structure as a tree, with the name that every entry has today](docs/images/settings.png)

The tree shows your folders and files. The column **Today** shows the name that an entry has
today. The column **Daily note** has a radio button for every note, see
[Daily note](#daily-note).

- **Add folder** and **Add file** add an entry at the top level of your vault.
- **+** adds an entry to a folder.
- The arrows move an entry up or down within its folder.
- The pencil opens an entry for editing.
- The trash can removes an entry from the structure at once. Folders and files in your
  vault stay. A folder that contains entries cannot be removed.

An entry opens in a window of its own:

![The dialog for an entry with the fields Type, Name and Template](docs/images/settings.dialog.png)

- **Closing the window saves the entry.** If a value is not valid, the window stays open
  and shows the problem at its field.
- **Esc discards your changes.** On phones and tablets, the button **Discard** at the end
  of the window does the same.

| Field | Values | Effect |
| --- | --- | --- |
| Type | Folder, File | A folder can contain other entries. As long as it does, its type cannot be changed. |
| Name | Text with [placeholders](#placeholders), required | The name of the folder or file, without an extension: every file is a note, and the plugin adds `.md`. The name cannot start with a dot or contain one of the characters `\ / : * ? " < >` and `\|`. |
| Template | A note of your [template folder](#templates), or empty | The text for a new note. For a folder, see [Folder notes](#folder-notes). |

### Daily note

Your structure can contain several notes, e.g. one for the day and one for the tasks of the
month. The **daily note** is the one that you select in the column **Daily note**. It is blue
in the tree, and above the tree, the settings show the path that it has today.

- Only one note can be the daily note: a file, or the [folder note](#folder-notes) of a
  folder. A folder without a template has no note, so it cannot be selected.
- The red **✕** behind the path resets the selection.
- As long as nothing is selected, a yellow text says so. The plugin does not select a note by
  itself.
- The selection stays if you move or edit the entry. It is gone if you remove the entry, or if
  the entry is a folder and has no template anymore.

A click on the icon [opens this note](#usage). The selection does not change what the click
creates: this is always the whole structure. It also does not change the daily note of the core
plugin **Daily notes**, which has settings of its own.

### Language and formatting

This setting defines the language for the names of months and days, and how `{{w}}` and
`{{ww}}` count the weeks. It does not change the language of the settings page.

| Value | Effect |
| --- | --- |
| Like Obsidian (default) | The names follow the language of Obsidian. |
| A language | The names stay in this language, also if you change the language of Obsidian. |

If the language of the names changes, in Obsidian or here, a click creates new folders and
notes with names in the new language, e.g. `07 - July` next to `07 - Juli`. The existing ones
stay as they are.

### Placeholders

A placeholder is a format of [Moment.js](https://momentjs.com/docs/#/displaying/format/)
in double braces. The buttons below the field insert the most common ones. Examples for
July 31, 2026:

| Placeholder | Meaning | Result |
| --- | --- | --- |
| `{{YYYY}}` | Year | `2026` |
| `{{MM}}` | Month with two digits | `07` |
| `{{MMM}}` | Short name of the month | `Jul` |
| `{{MMMM}}` | Name of the month | `July` |
| `{{WW}}` | Week with two digits | `31` |
| `{{DD}}` | Day with two digits | `31` |
| `{{dddd}}` | Day of the week | `Friday` |

Good to know:

- Every format needs braces of its own: `{{YYYY}}-{{MM}}-{{DD}}`, not `{{YYYY-MM-DD}}`.
- `{{W}}` and `{{WW}}` count the weeks by ISO 8601: a week begins on Monday, and week 1 is
  the week with the first Thursday of the year. `{{w}}` and `{{ww}}` count them as it is
  usual in the [language of the names](#language-and-formatting); in English, a week begins on
  Sunday.

These placeholders are not part of Moment.js. They stand for the month in which the week
begins, i.e. the month of its Monday. Examples for August 1, 2026, a Saturday; the Monday
of its week is July 27:

| Placeholder | Result | Instead of |
| --- | --- | --- |
| `{{MOW}}` | `7` | `{{M}}`: `8` |
| `{{MoW}}` | `7th` | `{{Mo}}`: `8th` |
| `{{MMOW}}` | `07` | `{{MM}}`: `08` |
| `{{MMMOW}}` | `Jul` | `{{MMM}}`: `Aug` |
| `{{MMMMOW}}` | `July` | `{{MMMM}}`: `August` |

### Templates

A new note gets the text of its template. The plugin copies this text unchanged. If the
template does not exist anymore, the note stays empty, and a notice says so. The settings show
such a template in red.

The plugin has no template folder of its own. It uses the one that you have already set, and
the settings show which one it is:

1. the folder of Templater: **Template folder location** in the settings of Templater,
2. otherwise the folder of Obsidian: **Template folder location** in the settings of the core
   plugin **Templates**.

The field **Template** suggests the notes of this folder and its subfolders. If there is no
such folder, the settings say **Missing!** in red, and no template can be selected. Templates
that you have selected before stay, also if they are in another folder.

You can also type the path of any other note of the vault. The text is red until the note
exists. A line below the field shows in yellow which part of the path fits, and in red what is
wrong. Upper and lower case matter.

To fill in dates or other values, use the plugin
[Templater](https://community.obsidian.md/plugins/templater-obsidian) as well: switch on its
option **Trigger Templater on new file creation**, and it carries out its commands in the
new note.

If the commands stay in the new note as text, this option is off. It applies only to the device
on which you set it, and an update of Templater can switch it off. As long as it is off, the
settings say so in yellow below the template folder. For the other options that matter, see
[settings of Templater](docs/compatibility.md#settings-of-templater).

### Folder notes

If a folder has a template, the plugin also creates a note in the folder that has the same
name, e.g. `2026/2026.md`. A folder without a template gets no note.

The plugin [Folder notes](https://community.obsidian.md/plugins/folder-notes) opens this
note with a click on the folder.

## Compatibility

[Compatibility](docs/compatibility.md) describes how the plugin works together with other
plugins, and how to hide the icon of Obsidian for the daily note. The settings show this text
as well, in the tab **Compatibility**.

## What This Plugin Does Not Do

To avoid misunderstandings, this plugin intentionally does **not**:

- change, overwrite, move or delete files and folders that exist,
- create anything without a click, e.g. when Obsidian starts,
- create folders and notes for another day than today,
- create files other than notes,
- rename existing folders and notes when you change the structure.

## Access to Your Vault

The plugin reads the text of the templates in your structure, and it creates the folders and
notes of your structure. To suggest templates, it reads the setting for the template folder of
Templater and of the core plugin **Templates**, and the names of the notes in this folder. It
does not list the other notes of your vault. It makes no network requests.

## Documentation & Resources

- [Compatibility](docs/compatibility.md): which other plugins were tested, and what is better
  avoided
- [Changelog](CHANGELOG.md): version history and release notes
- [Design decisions](docs/design-decisions.md): why the plugin is built the way it is
- [Roadmap](docs/roadmap.md): goal, planned releases, known limits and ideas
- [Grunt tasks](docs/grunt.md): how to test, build and deploy the plugin from its sources
- [Obsidian vault](docs/obsidian.md): why this repository is a vault, and which plugins it
  contains
- [Contributing guidelines](CONTRIBUTING.md): how to propose and submit a change
- [AI report](AI.md): about AI-assisted development in this repository
- [License](LICENSE): full license text

## Versioning

This plugin follows [Semantic Versioning](https://semver.org/).

The public interface of the plugin is:

- the settings: their fields, the values they accept and the placeholders, as
  described under [Configuration](#configuration),
- the settings you have saved: a new version can read them,
- what the plugin creates in your vault, and when, as described under
  [Usage](#usage) and [Configuration](#configuration),
- the lowest supported version of Obsidian (`minAppVersion` in
  `manifest.json`).

Not part of the public interface:

- the modules in `src/lib/`,
- the CSS classes of the settings,
- the texts and messages of the plugin.

Changes are classified as follows:

- **Major:** removing a setting, an accepted value or a placeholder; changing
  documented behavior; a version that cannot read saved settings; raising the
  lowest supported version of Obsidian.
- **Minor:** new settings, additional accepted values or placeholders; marking a part
  of the public interface as deprecated without removing it.
- **Patch:** bug fixes that restore documented behavior; documentation;
  internal changes that leave the public interface unchanged.
- In doubt, a change is major.

From version 2.0.0 on, breaking changes are announced: before a major release
removes or changes a part of the public interface, a minor release marks it as
deprecated, in this README and in the section "Deprecated" of the
[CHANGELOG](CHANGELOG.md).

## Contributing

Contributions are welcome! Please read the
[contributing guidelines](CONTRIBUTING.md) or open an issue on
[GitHub](https://github.com/db-developer/ts-notes-daily-note-structure/issues).

<!-- rollup:hide -->

[\[TOP\]](#overview) • [\[AI\]](AI.md) • [\[CHANGELOG\]](CHANGELOG.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md)

<!-- rollup:end -->
