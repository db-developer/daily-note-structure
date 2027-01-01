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
