/**
 *  src/test/00.00.sequence.of.test.ts: ts-notes-daily-note-structure
 *
 *  Runs all tests in their order: first the tools and the test environment, then the plugin
 *  from its smallest parts to the settings page. A new test has to be added here.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 Raise minAppVersion to 1.8.7
 *  - #3 Upgrade ts-obsidian-log to ^2.0.0 and remove error casts
 *  - #5 Enforce 100 % coverage thresholds in the Vitest configuration
 *  - #6 Build with Grunt and add scripts to clean and deploy
 *  - #8 Add ESLint and a type check
 *  - #11 The example of the README creates a wrong folder at the turn of a month
 *  - #12 A changed template is lost if nothing else is changed
 *  - #13 The first click after the installation shows an error
 *  - #14 Update ts-obsidian-i18n, ts-obsidian-plugin and ts-obsidian-ui-settings
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class
 *  - #40 Add a tab for compatibility and show the README offline
 *  - #18 Add file headers and doc comments to all source files
 *  - #44 Select the language for the names of folders and notes
 *  - #57 Select the daily note of the structure
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #66 Open the daily note after a click on the icon
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import "./@config/eslint/00.05.align-imports.test";
import "./@config/rollup/00.05.markdown.test";
import "./00.10.mocktest.for.moment.test";
import "./00.20.manifest.test";
import "./utils/01.01.utils.test";
import "./i18n/01.02.resources.test";
import "./structure/01.03.names.test";
import "./structure/01.04.read.test";
import "./structure/01.05.language.test";
import "./structure/01.06.daily.test";
import "./structure/01.07.templates.test";
import "./actions/02.01.execute.default.isSpecialWeekKey.test";
import "./actions/02.02.execute.default.patterns.test";
import "./actions/02.03.execute.default.resolve.test";
import "./actions/02.04.execute.default.resolved.test";
import "./actions/02.05.execute.default.createFolderImpl.test";
import "./actions/02.06.execute.default.createFileImpl.test";
import "./actions/02.07.execute.default.createFileData.test";
import "./actions/02.08.execute.default.createFile.test";
import "./actions/02.09.execute.default.createFolder.test";
import "./actions/02.10.execute.default.build.test";
import "./actions/02.11.execute.default.parseStructure.test";
import "./actions/02.12.execute.default.executeDefault.test";
import "./actions/02.13.execute.default.thrown.test";
import "./actions/02.14.execute.default.readme.test";
import "./actions/02.15.execute.default.missing.test";
import "./actions/02.16.execute.default.errors.test";
import "./structure/02.17.check.test";
import "./structure/02.18.today.test";
import "./actions/02.19.execute.default.language.test";
import "./actions/02.20.execute.default.open.test";
import "./plugin/03.01.EntryModal.test";
import "./plugin/03.02.StructureSettingsSubTab.test";
import "./plugin/03.03.InfoSettingsSubTab.test";
import "./plugin/03.04.DailyNoteStructurePlugin.test";
import "./plugin/03.05.CompatibilitySettingsSubTab.test";
