/**
 *  src/lib/structure/check.ts: ts-notes-daily-note-structure
 *
 *  Checks an entry of the structure before it is saved.
 *
 *  @module ts-notes-daily-note-structure/structure/check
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
import { removeExtension } from "./names";

// Characters that a name cannot contain in Obsidian or in one of the systems it runs on.
const FORBIDDEN = /[\\/:*?"<>|]/;
// What is left of a placeholder that the plugin does not know.
const BRACES    = /{{|}}/;

/**
 *  The problems an entry can have; each one is the key of its message.
 */
export type EntryProblem =
  | "problem.name.missing"
  | "problem.name.placeholder"
  | "problem.name.characters"
  | "problem.template.missing";

/**
 *  The problems of an entry: the key is the field that has to be corrected, the value is
 *  its problem. Fields without a problem are missing.
 */
export type EntryProblems = Partial<Record<"namepattern" | "template", EntryProblem>>;

/**
 *  Returns the problems of an entry, an empty object if it can be saved. The name is
 *  checked as it would be created now, because a placeholder can add a character.
 *
 *  @param entry - The entry to check.
 *  @param isTemplate - Tells whether a path belongs to a note.
 *  @param amoment - The date of today, in the language of the name.
 *
 *  @returns The problems by field, see {@link EntryProblems}.
 *  @throws TypeError if a parameter is missing.
 *
 *  @issues #15, #44 (language)
 */
export function checkEntry(entry: FolderStructure, isTemplate: (path: string) => boolean, amoment: moment.Moment = moment()): EntryProblems {
  if (!entry)                           throw new TypeError(`checkEntry: expected an entry, got ${String(entry)}`);
  if (typeof isTemplate !== "function") throw new TypeError(`checkEntry: expected a function, got ${String(isTemplate)}`);

  const problems: EntryProblems = {};
  const name = resolve(entry.type === FILE ? removeExtension(entry.namepattern) : entry.namepattern, amoment).trim();

  if      (!name)                                         problems.namepattern = "problem.name.missing";
  else if (BRACES.test(name))                             problems.namepattern = "problem.name.placeholder";
  else if (FORBIDDEN.test(name) || name.startsWith("."))  problems.namepattern = "problem.name.characters";

  if (entry.template && !isTemplate(entry.template))      problems.template    = "problem.template.missing";

  return problems;
}
