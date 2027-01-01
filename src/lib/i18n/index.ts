/**
 *  src/lib/i18n/index.ts: ts-notes-daily-note-structure
 *
 *  Interface of the module `i18n`.
 *
 *  @module ts-notes-daily-note-structure/i18n
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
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
import type { I18NResourcesByLang } from "ts-obsidian-i18n";
import      { en                  } from "./en";
import      { de                  } from "./de";
import type { I18NKeyMap          } from "./types";

// The texts of all languages; TypeScript checks that none is missing.
export const RESOURCES: I18NResourcesByLang<I18NKeyMap> = { en, de };
