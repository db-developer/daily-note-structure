/**
 *  src/lib/structure/daily.ts: ts-notes-daily-note-structure
 *
 *  The daily note: the file of the structure that the user has selected in the settings.
 *
 *  @module ts-notes-daily-note-structure/structure/daily
 *
 *//*
 *  Issues:
 *  - #57 Select the daily note of the structure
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
 *  Returns the daily note together with the folders around it.
 *
 *  @param structure - The entries to search.
 *
 *  @returns The folders from the outside to the inside and the daily note as the last
 *    entry, or an empty list if no file is selected.
 *  @throws TypeError if the structure is missing.
 *
 *  @issues #57
 */
export function findDaily(structure: FolderStructure[]): FolderStructure[] {
  if (!structure) throw new TypeError(`findDaily: expected a structure, got ${String(structure)}`);

  for (const entry of structure) {
    if (entry.type === FILE) {
      if (entry.daily) return [entry];
      continue;
    }

    const path = findDaily(entry.children ?? []);
    if (path.length) return [entry, ...path];
  }
  return [];
}

/**
 *  Makes a file the daily note. Every other entry loses the selection, so there is never
 *  more than one daily note.
 *
 *  @param structure - The entries to change.
 *  @param daily - The file to select. Without it, or with a folder, no file is selected.
 *
 *  @throws TypeError if the structure is missing.
 *
 *  @issues #57
 */
export function selectDaily(structure: FolderStructure[], daily: FolderStructure | null | undefined): void {
  if (!structure) throw new TypeError(`selectDaily: expected a structure, got ${String(structure)}`);

  for (const entry of structure) {
    if ((entry === daily) && (entry.type === FILE)) entry.daily = true;
    else                                            delete entry.daily;

    selectDaily(entry.children ?? [], daily);
  }
}
