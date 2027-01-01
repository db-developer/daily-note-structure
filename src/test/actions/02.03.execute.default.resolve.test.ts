/**
 *  src/test/actions/02.03.execute.default.resolve.test.ts: ts-notes-daily-note-structure
 *
 *  The patterns in a name are replaced by the text for a date, also several ones and the
 *  month in which the week begins. Unknown patterns and names without a pattern stay as
 *  they are.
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
import { resolve       } from "../../lib/actions/execute.default";

describe( `Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  describe("Testing resolve", () => {

    test("should import resolve function successfully", () => {
      expect(resolve).toBeDefined();
      expect(typeof resolve).toBe("function");
    });

    test("should return input string unchanged if no patterns", () => {
      const input = "simple-note.md";
      const output = resolve(input, moment("2026-01-17"));
      expect(output).toBe(input);
    });

    test("should replace a single standard pattern", () => {
      const input = "note-{{YYYY}}.md";
      const output = resolve(input, moment("2026-01-17"));
      expect(output).toBe("note-2026.md");
    });

    test("should replace multiple patterns in order", () => {
      const input = "note-{{YYYY}}-{{MM}}-{{DD}}.md";
      const output = resolve(input, moment("2026-01-17"));
      expect(output).toBe("note-2026-01-17.md");
    });

    test("should handle repeated patterns correctly", () => {
      const input = "note-{{YYYY}}-{{YYYY}}.md";
      const output = resolve(input, moment("2026-01-17"));
      expect(output).toBe("note-2026-2026.md");
    });

    test("should resolve special week patterns correctly", () => {
      const input = "week-{{MOW}}.md";
      // a Saturday; its week began on Monday, 2026-01-12
      const output = resolve(input, moment("2026-01-17"));
      expect(output).toBe("week-1.md");
    });

    test("should handle combination of standard and special patterns", () => {
      const input = "week-{{MOW}}-{{YYYY}}.md";
      const output = resolve(input, moment("2026-01-17"));
      expect(output).toBe("week-1-2026.md");
    });

    test("should handle empty string gracefully", () => {
      const input = "";
      const output = resolve(input, moment("2026-01-17"));
      expect(output).toBe("");
    });

    test("should use pattern.key if pattern cannot be resolved", () => {
      const input = "note-{{UNKNOWN}}.md";
      const output = resolve(input, moment("2026-01-17"));
      // pattern is not in FORMATKEYS or SPECIALWEEKKEYS, so resolved is undefined
      expect(output).toBe("note-{{UNKNOWN}}.md");
    });

  });
});
