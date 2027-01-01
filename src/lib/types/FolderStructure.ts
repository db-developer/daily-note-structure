/**
 *  src/lib/types/FolderStructure.ts: ts-notes-daily-note-structure
 *
 *  The entries of the structure that the plugin creates.
 *
 *  @module ts-notes-daily-note-structure/types/FolderStructure
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #18 Add file headers and doc comments to all source files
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
// The type of an entry that is a file.
export const FILE = "file" as const;
// The type of an entry that is a folder.
export const FOLDER = "folder" as const;

/**
 *  An entry of the structure: a file, or a folder with the entries in it.
 */
export interface FolderStructure {
  // Whether it is a file or a folder.
  type: typeof FILE | typeof FOLDER;
  // The name; it can contain patterns such as {{YYYY}}.
  namepattern: string;
  // The path of the note whose text a new file gets; a folder gets a note of its own from it.
  template?: string | undefined;
  // A remark of the user; the plugin does not use it, but keeps it.
  description?: string;
  // Whether the file or the note of the folder is the daily note; only one entry of a structure has this property.
  daily?: true;
  // The entries in a folder.
  children?: FolderStructure[] | undefined;
}
