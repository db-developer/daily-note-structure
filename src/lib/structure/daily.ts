/**
 *  src/lib/structure/daily.ts: ts-notes-daily-note-structure
 *
 *  The daily note: the file or the folder note that the user has selected in the settings.
 *
 *  @module ts-notes-daily-note-structure/structure/daily
 *
 *//*
 *  Issues:
 *  - #57 Select the daily note of the structure
 *  - #59 Reset the daily note and select a folder note as the daily note
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { FILE,
         FolderStructure } from "../types";

/**
 *  Tells whether an entry can be the daily note: it has to be a file, or a folder that gets
 *  a note of its own, because it has a template.
 *
 *  @param entry - The entry to check.
 *
 *  @returns `true` if the plugin creates a note for the entry.
 *  @throws TypeError if the entry is missing.
 *
 *  @issues #59
 */
export function canBeDaily(entry: FolderStructure): boolean {
  if (!entry) throw new TypeError(`canBeDaily: expected an entry, got ${String(entry)}`);

  return (entry.type === FILE) || !!entry.template;
}

/**
 *  Returns the daily note together with the folders around it.
 *
 *  @param structure - The entries to search.
 *
 *  @returns The folders from the outside to the inside and the daily note as the last
 *    entry, or an empty list if nothing is selected. If the last entry is a folder, its
 *    note is the daily note.
 *  @throws TypeError if the structure is missing.
 *
 *  @issues #57, #59 (folder notes)
 */
export function findDaily(structure: FolderStructure[]): FolderStructure[] {
  if (!structure) throw new TypeError(`findDaily: expected a structure, got ${String(structure)}`);

  for (const entry of structure) {
    if (entry.daily && canBeDaily(entry)) return [entry];
    if (entry.type === FILE) continue;

    const path = findDaily(entry.children ?? []);
    if (path.length) return [entry, ...path];
  }
  return [];
}

/**
 *  Makes a file or a folder note the daily note. Every other entry loses the selection, so
 *  there is never more than one daily note.
 *
 *  @param structure - The entries to change.
 *  @param daily - The entry to select. Without it, or with a folder that has no note, nothing
 *    is selected.
 *
 *  @throws TypeError if the structure is missing.
 *
 *  @issues #57, #59 (folder notes)
 */
export function selectDaily(structure: FolderStructure[], daily: FolderStructure | null | undefined): void {
  if (!structure) throw new TypeError(`selectDaily: expected a structure, got ${String(structure)}`);

  for (const entry of structure) {
    if ((entry === daily) && canBeDaily(entry)) entry.daily = true;
    else                                        delete entry.daily;

    selectDaily(entry.children ?? [], daily);
  }
}
