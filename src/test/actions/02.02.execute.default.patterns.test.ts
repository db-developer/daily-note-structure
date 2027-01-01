/**
 *  src/test/actions/02.02.execute.default.patterns.test.ts: ts-notes-daily-note-structure
 *
 *  All patterns in a name are found: none, one, several, and the same one several times, in
 *  their order. Whether a pattern is known is not checked here.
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
import { patterns      } from "../../lib/actions/execute.default";

describe( `Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  describe("Testing patterns", () => {

    test("patterns is exported and callable", () => {
      expect(patterns).toBeDefined();
      expect(typeof patterns).toBe("function");
    });

    test("returns an empty array if no patterns are present", () => {
      const result = patterns("no patterns here");
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
    });

    test("detects a single pattern", () => {
      const result = patterns("{{YYYY}}");
      expect(result.length).toBe(1);
      expect(result[0]).toEqual({
        key: "{{YYYY}}",
        format: "YYYY",
      });
    });

    test("detects multiple different patterns in correct order", () => {
      const result = patterns("{{YYYY}}-{{MM}}-{{DD}}");

      expect(result.length).toBe(3);
      expect(result.map(p => p.format)).toEqual([
        "YYYY",
        "MM",
        "DD",
      ]);
    });

    test("detects repeated identical patterns individually (completeness check)", () => {
      const input = "{{YYYY}}{{YYYY}}{{YYYY}}";
      const result = patterns(input);

      expect(result.length).toBe(3);
      result.forEach(pattern => {
        expect(pattern).toEqual({
          key: "{{YYYY}}",
          format: "YYYY",
        });
      });
    });

    test("detects all patterns in a complex mixed string (full coverage check)", () => {
      const input = "{{YYYY}}-{{MM}}-{{DD}}_{{YYYY}}{{YYYY}}";
      const result = patterns(input);

      expect(result.length).toBe(5);

      expect(result.map(p => p.format)).toEqual([
        "YYYY",
        "MM",
        "DD",
        "YYYY",
        "YYYY",
      ]);

      expect(result.map(p => p.key)).toEqual([
        "{{YYYY}}",
        "{{MM}}",
        "{{DD}}",
        "{{YYYY}}",
        "{{YYYY}}",
      ]);
    });
  });
});
