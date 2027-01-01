/**
 *  src/test/structure/01.06.daily.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the daily note: which entries can be it, how it is found in the structure, and
 *  that never more than one entry is selected.
 *
 *//*
 *  Issues:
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
import      { canBeDaily,
              findDaily,
              selectDaily     } from "../../lib/structure/daily";
import      { readStructure   } from "../../lib/structure/read";
import type { FolderStructure } from "../../lib/types";
import      { invalid         } from "../helpers";

/**
 *  Returns a structure with new entries: a folder in a folder, with two files, and a file
 *  next to them.
 *
 *  @returns The structure and its entries.
 *
 *  @issues #57
 */
function create() {
  const day:   FolderStructure = { type: "file",   namepattern: "day" };
  const tasks: FolderStructure = { type: "file",   namepattern: "tasks" };
  const month: FolderStructure = { type: "folder", namepattern: "month", children: [day, tasks] };
  const year:  FolderStructure = { type: "folder", namepattern: "year",  children: [month] };
  const other: FolderStructure = { type: "file",   namepattern: "other" };

  return { day, month, other, structure: [{ type: "folder", namepattern: "empty" } as FolderStructure, year, other], tasks, year };
}

describe("Running structure/01.06.daily.test.ts", () => {
  describe("Testing canBeDaily", () => {
    test.each([
      [true,  { type: "file",   namepattern: "a" }],
      [true,  { type: "file",   namepattern: "a", template: "t.md" }],
      [true,  { type: "folder", namepattern: "a", template: "t.md" }],
      [false, { type: "folder", namepattern: "a", template: "" }],
      [false, { type: "folder", namepattern: "a", template: undefined }],
      [false, { type: "folder", namepattern: "a" }]
    ] as [boolean, FolderStructure][])("returns %j for %j (#59)", (expected, entry) => {
      expect(canBeDaily(entry)).toBe(expected);
    });

    test.each([null, undefined])("throws for %j (#59)", entry => {
      expect(() => canBeDaily(invalid(entry))).toThrow(new TypeError(`canBeDaily: expected an entry, got ${String(entry)}`));
    });
  });

  describe("Testing findDaily", () => {
    test("returns an empty list if no file is selected (#57)", () => {
      expect(findDaily([])).toEqual([]);
      expect(findDaily(create().structure)).toEqual([]);
    });

    test("returns the selected file with the folders around it (#57)", () => {
      const { day, month, other, structure, year } = create();

      other.daily = true;
      expect(findDaily(structure)).toEqual([other]);

      day.daily = true;
      expect(findDaily(structure)).toEqual([year, month, day]);
    });

    test("returns a selected folder note with the folders around it (#59)", () => {
      const { day, month, structure, year } = create();

      Object.assign(month, { template: "t.md", daily: true });
      expect(findDaily(structure)).toEqual([year, month]);

      // the folder comes before its entries
      day.daily = true;
      expect(findDaily(structure)).toEqual([year, month]);
    });

    test("ignores a selected folder without a note, and the entries of a file (#57)", () => {
      expect(findDaily([{ type: "folder", namepattern: "a", daily: true }])).toEqual([]);
      expect(findDaily([{ type: "file", namepattern: "a", children: [{ type: "file", namepattern: "b", daily: true }] }])).toEqual([]);
    });

    test.each([null, undefined])("throws for %j (#57)", structure => {
      expect(() => findDaily(invalid(structure))).toThrow(new TypeError(`findDaily: expected a structure, got ${String(structure)}`));
    });
  });

  describe("Testing selectDaily", () => {
    test("selects a file instead of the one before (#57)", () => {
      const { day, structure, tasks } = create();

      selectDaily(structure, day);
      selectDaily(structure, tasks);
      expect(tasks.daily).toBe(true);
      expect(JSON.stringify(structure).split("daily")).toHaveLength(2);
    });

    test.each([null, undefined])("selects nothing for the entry %j (#57)", entry => {
      const { day, structure } = create();

      selectDaily(structure, day);
      selectDaily(structure, entry);
      expect(structure).toStrictEqual(create().structure);
    });

    test("selects a folder note instead of a file, and the other way round (#59)", () => {
      const { day, month, structure } = create();
      month.template = "t.md";

      selectDaily(structure, day);
      selectDaily(structure, month);
      expect([month.daily, day.daily]).toEqual([true, undefined]);

      selectDaily(structure, day);
      expect([month.daily, day.daily]).toEqual([undefined, true]);
    });

    test("does not select a folder without a note (#57)", () => {
      const { month, structure } = create();

      selectDaily(structure, month);
      expect(structure).toStrictEqual(create().structure);
    });

    test.each([null, undefined])("throws for the structure %j (#57)", structure => {
      expect(() => { selectDaily(invalid(structure), null); }).toThrow(new TypeError(`selectDaily: expected a structure, got ${String(structure)}`));
    });
  });

  describe("Testing readStructure", () => {
    test("returns the selection (#57)", () => {
      const { day, structure } = create();

      selectDaily(structure, day);
      expect(readStructure(JSON.stringify(structure))).toStrictEqual(structure);
    });

    test("returns a selected folder note (#59)", () => {
      const structure = [{ type: "folder", namepattern: "a", template: "t.md", daily: true, children: [{ type: "file", namepattern: "b" }] }];
      expect(readStructure(JSON.stringify(structure))).toStrictEqual(structure);
    });

    test("keeps only the first of two selected files (#57)", () => {
      const { day, other, structure, tasks } = create();
      for (const entry of [day, tasks, other]) entry.daily = true;
      const text = JSON.stringify(structure);

      selectDaily(structure, day);
      expect(readStructure(text)).toStrictEqual(structure);
    });

    test.each([
      { type: "folder", namepattern: "a", daily: true },
      { type: "file",   namepattern: "a", daily: false },
      { type: "file",   namepattern: "a", daily: "yes" },
      { type: "file",   namepattern: "a", daily: null }
    ])("leaves out the selection of %j (#57)", ({ daily: _daily, ...entry }) => {
      expect(readStructure(JSON.stringify([{ ...entry, daily: _daily }]))).toStrictEqual([entry]);
    });
  });
});
