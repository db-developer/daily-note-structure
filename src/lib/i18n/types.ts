/**
 *  src/lib/i18n/types.ts: ts-notes-daily-note-structure
 *
 *  The keys of the texts. Every language has to have a text for each of them.
 *
 *  @module ts-notes-daily-note-structure/i18n/types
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
import "ts-obsidian-i18n";

/**
 *  The keys of all texts. Only the keys count; the values are never used.
 */
export const I18NKeys = {
  "error.fail.create.file": true,
  "error.fail.create.file.content": true,
  "error.fail.create.folder": true,
  "error.fail.parse.settings.structure": true,
  "error.fail.open.file": true,
  "error.missing.template.file": true,
  "error.settings.structure.unknown.type": true,
  "error.settings.structure.must.be.array": true,
  "error.save": true,
  "settings.tab.structure": true,
  "settings.tab.compatibility": true,
  "settings.tab.info": true,
  "structure.intro": true,
  "structure.today": true,
  "structure.empty": true,
  "structure.damaged": true,
  "daily.name": true,
  "daily.missing": true,
  "daily.select": true,
  "daily.reset": true,
  "language.name": true,
  "language.desc": true,
  "language.obsidian": true,
  "language.hint.obsidian": true,
  "language.hint.selected": true,
  "templates.name": true,
  "templates.missing": true,
  "templates.templater.off": true,
  "templates.problem.none": true,
  "templates.problem.missing": true,
  "templates.problem.empty": true,
  "button.add.file": true,
  "button.add.folder": true,
  "button.reset": true,
  "button.discard": true,
  "entry.add": true,
  "entry.up": true,
  "entry.down": true,
  "entry.edit": true,
  "entry.remove": true,
  "entry.remove.blocked": true,
  "entry.expand": true,
  "entry.collapse": true,
  "entry.template.missing": true,
  "modal.title": true,
  "modal.hint": true,
  "modal.hint.mobile": true,
  "field.type.name": true,
  "field.type.desc": true,
  "field.type.locked": true,
  "field.type.folder": true,
  "field.type.file": true,
  "field.name.name": true,
  "field.name.desc": true,
  "field.template.name": true,
  "field.template.placeholder": true,
  "field.template.placeholder.none": true,
  "field.template.remove": true,
  "field.template.desc.file": true,
  "field.template.desc.folder": true,
  "placeholder.year": true,
  "placeholder.month": true,
  "placeholder.month.name": true,
  "placeholder.week": true,
  "placeholder.day": true,
  "placeholder.day.name": true,
  "problem.name.missing": true,
  "problem.name.placeholder": true,
  "problem.name.characters": true,
  "problem.template.missing": true,
  "info.version": true,
  "info.author": true,
  "info.documentation": true,
  "info.readme": true,
  "help.namepattern": true,
  "help.namepattern.title": true,
  "help.type": true,
  "help.type.title": true,
  "help.template": true,
  "help.template.title": true,
  "help.readme.title": true,
  "help.compatibility": true,
  "info.settings.structure.missing": true,
  "tooltip.create.daily.note.structure": true
} as const;

// The keys of all texts, in the form `ts-obsidian-i18n` expects.
export type I18NKeyMap = typeof I18NKeys;

/**
 *  Tells `ts-obsidian-i18n` the keys, so that TypeScript reports an unknown key.
 */
declare module "ts-obsidian-i18n" {
  // The keys of all texts.
  type I18NKeyMap = typeof I18NKeys;
}
