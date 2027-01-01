/**
 *  src/test/structure/01.03.names.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the names of files: adding and removing the extension.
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
import { addExtension,
         removeExtension } from "../../lib/structure/names";

describe("Running structure/01.03.names.test.ts", () => {
  test.each([
    ["note",       "note.md"],
    ["note.md",    "note.md"],
    ["note.MD",    "note.MD"],
    ["v1.2",       "v1.2.md"],
    ["a.canvas",   "a.canvas.md"],
    ["",           ""],
    [null,         ""],
    [undefined,    ""]
  ])("addExtension: %s becomes %s (#15)", (name, expected) => {
    expect(addExtension(name)).toBe(expected);
  });

  test.each([
    ["note",           "note"],
    ["a/note.md",      "a/note"],
    ["note.MD",        "note"],
    ["note.md.md",     "note.md"],
    ["a.canvas",       "a.canvas"],
    ["",               ""],
    [null,             ""],
    [undefined,        ""]
  ])("removeExtension: %s becomes %s (#15)", (name, expected) => {
    expect(removeExtension(name)).toBe(expected);
  });
});
