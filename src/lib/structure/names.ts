/**
 *  src/lib/structure/names.ts: ts-notes-daily-note-structure
 *
 *  The names of files: the plugin adds the extension, so that the user does not have to
 *  type it.
 *
 *  @module ts-notes-daily-note-structure/structure/names
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *  - #61 Use the template folder of Templater or Obsidian
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
// Files are always notes, so this is their only extension.
const EXTENSION = ".md";

/**
 *  Returns the name of a note with its extension.
 *
 *  @param name - The name, with or without the extension.
 *
 *  @returns The name with exactly one extension; an empty text if the name is missing.
 *
 *  @issues #15
 */
export function addExtension(name: string | null | undefined): string {
  if (!name) return "";
  return name.toLowerCase().endsWith(EXTENSION) ? name : name + EXTENSION;
}

/**
 *  Returns the name of a note without its extension.
 *
 *  @param name - The name or path, with or without the extension.
 *
 *  @returns The name without the extension; an empty text if the name is missing.
 *
 *  @issues #15
 */
export function removeExtension(name: string | null | undefined): string {
  if (!name) return "";
  return name.toLowerCase().endsWith(EXTENSION) ? name.slice(0, -EXTENSION.length) : name;
}

/**
 *  Returns the path of a note without its extension, and without a folder at its beginning.
 *
 *  @param path - The path of the note.
 *  @param folder - The path of the folder.
 *
 *  @returns The path within the folder, or the whole path if the note is not in the folder;
 *    an empty text if the path is missing.
 *
 *  @issues #61
 */
export function shortenPath(path: string | null | undefined, folder: string | null | undefined): string {
  const name = removeExtension(path);
  return (folder && name.startsWith(`${folder}/`)) ? name.slice(folder.length + 1) : name;
}

/**
 *  Returns the path of a folder with a slash at its end.
 *
 *  @param path - The path, with or without the slash.
 *
 *  @returns The path with exactly one slash at its end; only the slash, which stands for the
 *    whole vault, if the path is missing.
 *
 *  @issues #61
 */
export function addSlash(path: string | null | undefined): string {
  return path?.endsWith("/") ? path : `${path ?? ""}/`;
}
