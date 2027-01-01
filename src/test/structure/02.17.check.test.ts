/**
 *  src/test/structure/02.17.check.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the check of an entry before it is saved.
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *  - #18 Add file headers and doc comments to all source files
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { afterEach,
              beforeEach,
              vi              } from "vitest";
import      { checkEntry      } from "../../lib/structure/check";
import type { FolderStructure } from "../../lib/types";
import      { invalid         } from "../helpers";

/**
 *  Returns whether a note exists; here, there is only one.
 *
 *  @param path - The path of the note.
 *
 *  @returns Whether it exists.
 *
 *  @issues #15
 */
const isTemplate = (path: string): boolean => path === "Templates/daily.md";

/**
 *  Returns the problem of a name.
 *
 *  @param namepattern - The name.
 *  @param type - The type of the entry.
 *
 *  @returns The problem, or `undefined` if there is none.
 *
 *  @issues #15
 */
const check = (namepattern: string, type: FolderStructure["type"] = "file") => checkEntry({ type, namepattern }, isTemplate).namepattern;

describe("Running structure/02.17.check.test.ts", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-31T12:00:00") }); });
  afterEach(() => { vi.useRealTimers(); });

  test.each(["note", "{{YYYY}}-{{MM}}-{{DD}}", "KW {{WW}} ({{MMM}} {{YYYY}})", "{{MMOW}}", "v1.2", "note.md"])("accepts the name %s (#15)", name => {
    expect([check(name), check(name, "folder")]).toEqual([undefined, undefined]);
  });

  test.each(["", "  "])("needs a name, not %j (#15)", name => {
    expect([check(name), check(name, "folder")]).toEqual(["problem.name.missing", "problem.name.missing"]);
  });

  test("needs more than the extension for a file (#15)", () => {
    expect(check(".md")).toBe("problem.name.missing");
  });

  test.each(["{{YYYY-MM-DD}}", "{{}}", "{{YYYY", "YYYY}}", "{{unknown}}"])("rejects the placeholder in %s (#15)", name => {
    expect(check(name)).toBe("problem.name.placeholder");
  });

  test.each(["a/b", "a\\b", "../a", "a:b", "a*", "a?", "a\"b", "<a>", "a|b", ".hidden"])("rejects the characters in %s (#15)", name => {
    expect([check(name), check(name, "folder")]).toEqual(["problem.name.characters", "problem.name.characters"]);
  });

  test("rejects a character that only the placeholder adds (#15)", () => {
    expect(check("{{Z}}")).toBe("problem.name.characters");
  });

  test.each([
    [undefined,            undefined],
    ["Templates/daily.md", undefined],
    ["Templates/none.md",  "problem.template.missing"]
  ])("checks the template %s (#15)", (template, expected) => {
    expect(checkEntry({ type: "file", namepattern: "a", template }, isTemplate).template).toBe(expected);
  });

  test.each([null, undefined])("throws if a parameter is %s (#15)", value => {
    expect(() => checkEntry(invalid(value), isTemplate)).toThrow(TypeError);
    expect(() => checkEntry({ type: "file", namepattern: "a" }, invalid(value))).toThrow(TypeError);
  });
});
