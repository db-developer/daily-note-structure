/**
 *  src/lib/settings/DailyNoteStructurePluginSettings.ts: ts-notes-daily-note-structure
 *
 *  The settings of the plugin and their default values.
 *
 *  @module ts-notes-daily-note-structure/settings/DailyNoteStructurePluginSettings
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #17 Remove unused code and translate the German comments
 *  - #18 Add file headers and doc comments to all source files
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
/**
 *  The settings of the plugin, as they are stored in `data.json`.
 */
export interface DailyNoteStructurePluginSettings {
  // The entries of the structure as JSON; empty if there is no structure yet.
  structure: string;
}

// The settings of a plugin that was just installed.
export const DEFAULT_SETTINGS: DailyNoteStructurePluginSettings = {
  structure: ""
};
