/**
 *  src/test/structure/01.04.read.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of reading the stored structure: what the settings page shows, and when it is
 *  damaged.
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
import { readStructure } from "../../lib/structure/read";

describe("Running structure/01.04.read.test.ts", () => {
  test.each(["", "  ", null, undefined])("returns an empty list for %j (#15)", text => {
    expect(readStructure(text)).toEqual([]);
  });

  test("returns the entries with everything that belongs to them (#15)", () => {
    const structure = [{ type: "folder", namepattern: "a", template: "t.md", description: "d", children: [{ type: "file", namepattern: "b" }] }];
    expect(readStructure(JSON.stringify(structure))).toEqual(structure);
  });

  test("leaves out what older versions and the example of the README stored besides (#15)", () => {
    const text = JSON.stringify([{ type: "folder", namepattern: "a", template: null, children: null, __expanded: true }]);
    expect(readStructure(text)).toStrictEqual([{ type: "folder", namepattern: "a" }]);
  });

  test.each([
    "{ invalid",
    "{}",
    "null",
    "[null]",
    "[1]",
    JSON.stringify([{ type: "link", namepattern: "a" }]),
    JSON.stringify([{ type: "file" }]),
    JSON.stringify([{ type: "file", namepattern: 1 }]),
    JSON.stringify([{ type: "folder", namepattern: "a", children: {} }]),
    JSON.stringify([{ type: "folder", namepattern: "a", children: [{ type: "file" }] }])
  ])("returns null for the damaged text %s (#15)", text => {
    expect(readStructure(text)).toBeNull();
  });
});
