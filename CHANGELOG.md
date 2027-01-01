# Changelog

[\[BOTTOM\]](#100---2021-06-18-1900) • [\[AI\]](AI.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md) • [\[README\]](README.md)

All notable changes to this project will be documented in this file.

## [Unreleased] - \<date\>

### Added

- No additions yet

### Changed

- No changes yet

### Deprecated

- No deprecations yet

### Removed

- No removals yet

### Fixed

- No fixes yet

### Security

- No security fixes yet

## [2.1.1] - 2027-01-01

### Changed

- The code follows a recommendation of the review of the Obsidian directory. The plugin works the
  same as before (#70)

## [2.1.0] - 2027-01-01

### Added

- Settings page: the language of the names can be selected. It applies to the names of months
  and days and to the weeks of `{{w}}` and `{{ww}}`. By default, they follow the language of
  Obsidian, as before (#44)
- Settings page: a file or a folder note of the structure can be selected as the daily note. It
  is blue, and the settings show the path that it has today. As long as nothing is selected,
  they say so (#57, #59)
- Settings page: the settings show the template folder. It is the one of Templater, otherwise
  the one of the core plugin Templates (#61)
- The dialog of an entry shows while you type whether the template exists: the text is red until
  it does. A line below the field shows which part of the path fits, in yellow, and from where
  on it is wrong, in red (#63)
- Settings page: if Templater is enabled, but does not carry out the commands in new notes, a
  yellow text says so and names the option of Templater (#65)
- A click on the icon opens the daily note, if one is selected, and gives it the focus. If it is
  open already, its tab becomes active (#66)

### Changed

- The dialog of an entry suggests only the notes of the template folder, no longer all notes of
  the vault. Without a template folder, no template can be selected. Templates that were
  selected before stay (#61)
- Settings page: the tree shows a template with its path within the template folder, and in red
  if it does not exist anymore (#61)

### Fixed

- All names that a click creates are for the same time. Before, a click at midnight could mix
  the names of two days (#44)
- The icon in the ribbon is visible right after an update from 1.4.0. Before, it was only a
  tiny dot until Obsidian was restarted (#55)

## [2.0.1] - 2027-01-01

### Changed

- The styles follow a recommendation of the review of the Obsidian directory. The settings
  look the same as before (#49)

## [2.0.0] - 2027-01-01

### Added

- Settings page: the tab "Compatibility" says how the plugin works together with Folder notes,
  Templater and the daily notes of Obsidian. The same text is in `docs/compatibility.md` (#40)
- The files of a release carry an artifact attestation (#9)
- Notices have a colored bar: blue for information, yellow for warnings, red for errors, green
  for success (#4)

### Changed

- **Breaking:** Obsidian 1.13.0 or later is required, before it was 1.6.3. Obsidian 1.8.7
  and later keep getting 1.4.0 of the plugin, older versions 1.1.0: the messages of 1.4.0 use
  a function that Obsidian does not have before 1.8.7, so they ended in an error there
  (#2, #14)
- **Breaking:** every file of the structure is a note: the plugin adds `.md` to its name. Names
  that already end in `.md` stay as they are. Before, a name without an extension led to a
  file without one, and other extensions were possible; `note.canvas` now becomes
  `note.canvas.md` (#15)
- The settings page is new: the structure is a list with the type, the name and the template
  of every entry, and the name it has today. An entry is edited in a dialog that checks the
  name, offers the placeholders, and suggests the notes of the vault as templates (#15)
- Settings page: a folder stays a folder when its last entry is deleted. Before, it became a
  file (#15)
- If no language is set in Obsidian, the texts follow the language of the system, like
  Obsidian itself. Before, they were in English (#14)
- The search in the settings of Obsidian finds the settings page by the names of its tabs (#14)
- The plugin names `db-developer` as its author and links to the profile on GitHub. The
  address before could not be reached (#37)
- README: rewritten for the new settings page, with pictures. It also says what the plugin
  reads and creates in the vault, and which changes lead to a new major version (#25)
- Settings page: the help texts and the README in the tab "Info" are collapsed at first, and the
  tab links to the README on GitHub. The installation is only described there (#25, #40)

### Fixed

- The help on hiding the icon of the daily notes described a way that Obsidian does not have
  anymore (#40)
- README: the example created a folder such as `07 - Aug 2026` for the first days of a
  month whose week began in the month before. They now go into `08 - Aug 2026` (#11)
- Settings page: a changed or emptied template is saved at once. Before, it was lost if
  nothing else was changed (#12)
- Settings page: a damaged structure is shown as text and can be reset. Before, there was
  only an error message (#15)
- A click on the icon without a structure asks to create one in the settings. Before, it
  showed an error, e.g. right after the installation (#13)
- A notice names a file or folder that cannot be created. Before, the error appeared only in
  the developer console (#34)

## [1.4.0] - 2026-01-18

### Known Issues

- In some cases, the algorithm becomes inconsistent at the beginning
  of a month when generating calendar-week-dependent patterns.

### Changed

- Moved logging to `ts-obsidian-log`
- Moved i18n to `ts-obsidian-i18n`
- Moved settings handling to `ts-obsidian-plugin`
- Moved tabular settings UI to `ts-obsidian-ui-settings`
- `execute.default` now consistently uses `async`

### Added

- Added a full test suite for `execute.default`

## [1.3.0] - 2025-12-23

Reorganized and Refactored

### Changed

- Moved config files to ./config
- Moved all source (test and lib folder) to src

### Removed

- Toolchain: mocha
- Toolchain: nyc
- Toolchain: chai
- Toolchain: esbuild
- Toolchain: sinon
- Toolchain: bump version

## [1.2.0] - 2024-09-02

### Added

- Folder 'lib' for typescript files
- Folder 'test' for javascript testing files
- Overrides to 'eslint.rc' for linting typescript and javascript files
- Unit testing with mocha and nyc

### Changed

- Moved typescript files to new folder lib

## [1.1.0] - 2024-06-23

### Added

- Changelog
- Tabbed settings page
- Folder structure help info on settings page
- Ribbon toggle info on settings page

### Changed

- Handling of css classes.
- CSS classname strings replaced by constant strings.
- HTML element strings replaced by constant strings.

### Removed

- Settings for toggling ribbon buttons removed on request by 'obsidian plugin review'

## [1.0.1] - 2024-06-18 21:00

### Fixed

- Obsidian plugin validation bot requests
  - ❌ Please don't use the word plugin in the plugin ID. The ID is used for your plugin's folder so keeping it short and simple avoids clutter and helps with sorting.
    ✔️ The word 'plugin' was removed from the plugin ID.
  - ❌ Please don't use the word Plugin in the plugin name since it's redundant and adds clutter to the plugin list.
    ✔️ The word 'Plugin' was removed from the plugins name.
  - ❌ Please don't include Obsidian in the plugin description.
    ✔️ The word 'Obsidian' was removed from the plugin description.
  - ❌ Unable to find a release with the tag 1.0.0. Make sure that the version in your manifest.json file in your repo points to the correct Github Release.
    ✔️ Tag for release v1.0.0 adjusted to 1.0.0

## [1.0.0] - 2021-06-18 19:00

- Initial version

### Features

- Create a structure for 'daily notes'
- Toggle 'daily note' and 'daily note structure' buttons

[\[TOP\]](#changelog) • [\[AI\]](AI.md) • [\[LICENSE\]](LICENSE) • [\[ROADMAP\]](docs/roadmap.md) • [\[README\]](README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true } } -->
