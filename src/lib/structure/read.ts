/**
 *  src/lib/structure/read.ts: ts-notes-daily-note-structure
 *
 *  Reads the stored structure for the settings page.
 *
 *  @module ts-notes-daily-note-structure/structure/read
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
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
         FOLDER,
         FolderStructure } from "../types";
import { findDaily,
         selectDaily     } from "./daily";

/**
 *  Returns the stored structure as entries. They contain only what belongs to the
 *  structure: what older versions stored besides it, e.g. `__expanded`, is left out.
 *
 *  @param text - The stored text.
 *
 *  @returns The entries, an empty list if nothing is stored, or `null` if the text is
 *    damaged.
 *
 *  @issues #15
 */
export function readStructure(text: string | null | undefined): FolderStructure[] | null {
  if (!text?.trim()) return [];

  try {
    const structure = toEntries(JSON.parse(text));

    // a damaged text can select several entries, or a folder without a note
    if (structure) selectDaily(structure, findDaily(structure).at(-1));
    return structure;
  } catch {
    // not JSON: the page shows that the structure is damaged
    return null;
  }
}

/**
 *  Returns a value as a list of entries.
 *
 *  @param value - The parsed value.
 *
 *  @returns The entries, or `null` if the value is no list or contains something else.
 *
 *  @issues #15
 */
function toEntries(value: unknown): FolderStructure[] | null {
  if (!Array.isArray(value)) return null;

  const entries = value.map(toEntry);
  return entries.every(entry => entry !== null) ? entries : null;
}

/**
 *  Returns a value as an entry.
 *
 *  @param value - The parsed value.
 *
 *  @returns The entry, or `null` if the value is none.
 *
 *  @issues #15
 */
function toEntry(value: unknown): FolderStructure | null {
  // every property is checked below
  const { type, namepattern, template, description, daily, children } = (value ?? {}) as Partial<Record<keyof FolderStructure, unknown>>;

  if (((type !== FILE) && (type !== FOLDER)) || (typeof namepattern !== "string")) return null;

  const entry: FolderStructure = { type, namepattern };
  if (template && (typeof template === "string")) entry.template = template;
  if (typeof description === "string")            entry.description = description;
  if (daily === true)                             entry.daily = daily;

  if (children) {
    const entries = toEntries(children);
    if (!entries) return null;
    entry.children = entries;
  }
  return entry;
}
