/**
 *  src/test/00.10.mocktest.for.moment.test.ts: ts-notes-daily-note-structure
 *
 *  The `moment` of the test environment works like the one of Obsidian: it creates dates,
 *  formats them and calculates with them.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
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
import   path            from "path";
import { fileURLToPath } from "url";
import { moment        } from "obsidian";

describe( `Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  describe("Testing moment mock / import", () => {

    test("should import moment successfully", () => {
      expect(moment).toBeDefined();
      expect(typeof moment).toBe("function");
    });

    test("should create a moment instance from a date string", () => {
      const m = moment("2026-01-17");
      expect(m).toBeDefined();
      expect(typeof m.format).toBe("function");
    });

    test("should return correct YYYY format", () => {
      const m = moment("2026-01-17");
      expect(m.format("YYYY")).toBe("2026");
    });

    test("should have day() method returning a number", () => {
      const m = moment("2026-01-17");
      const d = m.day();
      expect(typeof d).toBe("number");
    });

    test("should have add() method returning a moment instance", () => {
      const m = moment("2026-01-17");
      const m2 = m.add(1, "days");
      expect(m2).toBeDefined();
      expect(typeof m2.format).toBe("function");
    });

  });

});
