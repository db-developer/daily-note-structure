/**
 *  src/test/actions/02.11.execute.default.parseStructure.test.ts: ts-notes-daily-note-structure
 *
 *  The structure is read from the settings. Text that is no JSON or no list gives an empty
 *  structure.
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
import { vi,
         beforeEach,
         afterEach     } from "vitest";
import * as Execute from "../../lib/actions/execute.default";

describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Testing parseStructure", () => {

    test("should import parseStructure successfully", () => {
      expect(Execute.parseStructure).toBeDefined();
      expect(typeof Execute.parseStructure).toBe("function");
    });

    test("should parse valid JSON array string correctly", () => {
      const json = '[{"namepattern":"file1.md","type":"FILE"},{"namepattern":"folder1","type":"FOLDER"}]';
      const result = Execute.parseStructure(json);
      expect(result).toEqual([
        { namepattern: "file1.md", type: "FILE" },
        { namepattern: "folder1", type: "FOLDER" }
      ]);
    });

    test("should return empty array on invalid JSON string", () => {
      const json = "{invalid json}";
      const result = Execute.parseStructure(json);
      expect(result).toEqual([]);
    });

    test("should return empty array if parsed object is not an array", () => {
      // an entry without the list around it
      const json = '{"namepattern":"file1.md","type":"FILE"}';
      const result = Execute.parseStructure(json);
      expect(result).toEqual([]);
    });

    test("should handle empty string gracefully", () => {
      const json = "";
      const result = Execute.parseStructure(json);
      expect(result).toEqual([]);
    });

  });

});
