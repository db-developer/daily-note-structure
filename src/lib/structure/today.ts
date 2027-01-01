/**
 *  src/lib/structure/today.ts: ts-notes-daily-note-structure
 *
 *  The name of an entry as a click on the icon would create it now.
 *
 *  @module ts-notes-daily-note-structure/structure/today
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *  - #44 Select the language for the names of folders and notes
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { moment          } from "obsidian";
import { resolve         } from "../actions/execute.default";
import { FILE,
         FolderStructure } from "../types";
import { addExtension    } from "./names";

/**
 *  Returns the name that an entry has today.
 *
 *  @param entry - The entry.
 *  @param amoment - The date of today, in the language of the name.
 *
 *  @returns The name with the date of today, for a file with its extension.
 *  @throws TypeError if the entry is missing.
 *
 *  @issues #15, #44 (language)
 */
export function todaysName(entry: FolderStructure, amoment: moment.Moment = moment()): string {
  if (!entry) throw new TypeError(`todaysName: expected an entry, got ${String(entry)}`);

  const name = resolve(entry.namepattern, amoment);
  return entry.type === FILE ? addExtension(name) : name;
}
