/**
 *  src/test/structure/01.03.names.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the names of files: adding and removing the extension.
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
import { addExtension,
         addSlash,
         removeExtension,
         shortenPath } from "../../lib/structure/names";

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

  test.each([
    ["T/day.md",       "T",       "day"],
    ["T/a/day.md",     "T",       "a/day"],
    ["T/a/day.md",     "T/a",     "day"],
    ["T2/day.md",      "T",       "T2/day"],
    ["a/T/day.md",     "T",       "a/T/day"],
    ["T/day.md",       "/",       "T/day"],
    ["T/day.md",       "",        "T/day"],
    ["T/day.md",       null,      "T/day"],
    ["T/day.md",       undefined, "T/day"],
    ["",               "T",       ""],
    [null,             "T",       ""],
    [undefined,        "T",       ""]
  ])("shortenPath: %s in the folder %s becomes %s (#61)", (path, folder, expected) => {
    expect(shortenPath(path, folder)).toBe(expected);
  });

  test.each([["T", "T/"], ["T/a", "T/a/"], ["T/", "T/"], ["/", "/"], ["", "/"], [null, "/"], [undefined, "/"]])("addSlash: %s becomes %s (#61)", (path, expected) => {
    expect(addSlash(path)).toBe(expected);
  });
});
