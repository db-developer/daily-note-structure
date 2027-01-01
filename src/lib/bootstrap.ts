/**
 *  src/lib/bootstrap.ts: ts-notes-daily-note-structure
 *
 *  Sets up the texts before any other part of the plugin uses them.
 *
 *  @module ts-notes-daily-note-structure/bootstrap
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
import { I18NService } from "ts-obsidian-i18n";
import { RESOURCES   } from "./i18n";

export { I18NService } from "ts-obsidian-i18n";

/**
 *  Returns the text for a key, in English if the language of Obsidian has none.
 *
 *  @issues none (initial implementation)
 */
export const I18N = I18NService.init({resources: RESOURCES, fallbackLanguage: "en"});
