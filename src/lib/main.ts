/**
 *  src/lib/main.ts: ts-notes-daily-note-structure
 *
 *  The entry point of the bundle: Obsidian loads the class of the plugin from here.
 *
 *  @module ts-notes-daily-note-structure
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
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
import { DailyNoteStructurePlugin } from "./plugin";

// Obsidian expects the class of the plugin as the default export.
export default DailyNoteStructurePlugin;
