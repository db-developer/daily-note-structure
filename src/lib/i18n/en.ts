/**
 *  src/lib/i18n/en.ts: ts-notes-daily-note-structure
 *
 *  English texts.
 *
 *  @module ts-notes-daily-note-structure/i18n/en
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #13 The first click after the installation shows an error
 *  - #15 Rework the settings page
 *  - #17 Remove unused code and translate the German comments
 *  - #18 Add file headers and doc comments to all source files
 *  - #25 Restructure the README
 *  - #40 Add a tab for compatibility and show the README offline
 *  - #44 Select the language for the names of folders and notes
 *  - #57 Select the daily note of the structure
 *  - #59 Reset the daily note and select a folder note as the daily note
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #65 Say in the settings if Templater ignores new notes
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
import type { I18NResource  } from "ts-obsidian-i18n";
import type { I18NKeyMap    } from "./types";
import      { rollupReplace } from "../utils";

// The help texts of the settings; Rollup puts the files in `docs/` here.
const COMPATIBILITY      = rollupReplace( __PLUGIN_SETTINGS_COMPATIBILITY_EN__,      "Compatibility EN" );
const NAMEPATTERN_CTXHLP = rollupReplace( __PLUGIN_SETTINGS_NAMEPATTERN_CTXHLP_EN__, "Name Pattern EN" );
const TEMPLATE_CTXHLP    = rollupReplace( __PLUGIN_SETTINGS_TEMPLATE_CTXHLP_EN__,    "Template EN"     );
const TYPE_CTXHLP        = rollupReplace( __PLUGIN_SETTINGS_TYPE_CTXHLP_EN__,        "Type EN"         );

/**
 *  The English texts by key.
 */
export const en: I18NResource<I18NKeyMap> = {
  "error.fail.create.file": "Failed to create file",
  "error.fail.create.file.content": "Failed to create file content",
  "error.fail.create.folder": "Failed to create folder",
  "error.fail.parse.settings.structure": "Failed to parse settings property 'structure'",
  "error.fail.open.file": "Failed to open file",
  "error.missing.template.file": "Missing template file",
  "error.settings.structure.unknown.type": "Settings property 'structure' contains unknown type:",
  "error.settings.structure.must.be.array": "Settings property 'structure' must be of type 'array'",
  "error.save": "The settings could not be saved.",
  "settings.tab.structure": "Structure",
  "settings.tab.compatibility": "Compatibility",
  "settings.tab.info": "Info",
  "structure.intro": "A click on the icon in the ribbon creates these folders and files, as far as they are missing.",
  "structure.today": "Today",
  "structure.empty": "No entries yet",
  "structure.damaged": "The stored structure is damaged and cannot be shown. Copy the text, if you still need it, before you reset the structure.",
  "daily.name": "Daily note",
  "daily.missing": "No daily note selected yet",
  "daily.select": "Select as daily note",
  "daily.reset": "Reset the selection",
  "language.name": "Language and formatting",
  "language.desc": "For the names of months and days, and for the weeks {{w}} and {{ww}}.",
  "language.obsidian": "Like Obsidian",
  "language.hint.obsidian": "If you change the language of Obsidian, new folders and notes get names in the new language, next to the existing ones.",
  "language.hint.selected": "If you select another language here, new folders and notes get names in the new language, next to the existing ones.",
  "templates.name": "Template folder",
  "templates.missing": "Missing!",
  "templates.templater.off": "Templater is switched off for new notes. Switch on 'Trigger Templater on new file creation' in its settings.",
  "templates.problem.none": "There is no template folder. Please set it in the settings of Templater or of the core plugin 'Templates'.",
  "templates.problem.missing": "The following template folder does not exist:",
  "templates.problem.empty": "The following template folder contains no note:",
  "button.add.file": "Add file",
  "button.add.folder": "Add folder",
  "button.reset": "Reset structure",
  "button.discard": "Discard",
  "entry.add": "Add an entry to this folder",
  "entry.up": "Move up",
  "entry.down": "Move down",
  "entry.edit": "Edit",
  "entry.remove": "Delete",
  "entry.remove.blocked": "Only empty folders can be deleted",
  "entry.expand": "Expand",
  "entry.collapse": "Collapse",
  "entry.template.missing": "This template does not exist anymore:",
  "modal.title": "Entry",
  "modal.hint": "Closing saves the entry, Esc discards the changes.",
  "modal.hint.mobile": "Closing saves the entry, \"Discard\" discards the changes.",
  "field.type.name": "Type",
  "field.type.desc": "A folder can contain other entries.",
  "field.type.locked": "This folder contains entries, so it stays a folder.",
  "field.type.folder": "Folder",
  "field.type.file": "File",
  "field.name.name": "Name",
  "field.name.desc": "Without an extension. The placeholders in {{…}} are replaced with the date.",
  "field.template.name": "Template",
  "field.template.placeholder": "Search for a note",
  "field.template.placeholder.none": "No templates",
  "field.template.remove": "Remove the template",
  "field.template.desc.file": "Its content goes into the new file. Empty: the file stays empty.",
  "field.template.desc.folder": "It becomes a note with the name of the folder. Empty: the folder gets no note.",
  "placeholder.year": "Year",
  "placeholder.month": "Month",
  "placeholder.month.name": "Name of the month",
  "placeholder.week": "Week",
  "placeholder.day": "Day",
  "placeholder.day.name": "Day of the week",
  "problem.name.missing": "Please enter a name.",
  "problem.name.placeholder": "The name contains an unknown placeholder. Each one needs braces of its own, e.g. {{YYYY}}-{{MM}}.",
  "problem.name.characters": "The name cannot start with a dot or contain one of these characters: \\ / : * ? \" < > |",
  "problem.template.missing": "This note does not exist. Please select one from the list, or clear the field.",
  "info.version": "Version",
  "info.author": "By",
  "info.documentation": "Documentation",
  "info.readme": "README on GitHub",
  "help.namepattern": NAMEPATTERN_CTXHLP,
  "help.namepattern.title": "Names and placeholders",
  "help.type": TYPE_CTXHLP,
  "help.type.title": "Folders and files",
  "help.template": TEMPLATE_CTXHLP,
  "help.template.title": "Templates",
  "help.readme.title": "README",
  "help.compatibility": COMPATIBILITY,
  "info.settings.structure.missing": "No structure has been defined yet. Please create it in the settings of the plugin first.",
  "tooltip.create.daily.note.structure": "Create a daily note with folder structure"
};
