/**
 *  src/test/@config/eslint/00.05.align-imports.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the ESLint rule that aligns import blocks like a table
 *  (`.config/eslint/align-imports.mjs`).
 *
 *  Covers: `null` / `undefined` parameter checks, the aligned text of a
 *  block (default, named, several names, `import type` alone and next to other
 *  imports, line endings), the split into blocks, and the rule itself with
 *  `RuleTester`: aligned code, misaligned code and its fix, side-effect
 *  imports, unsupported forms that stay unchanged, CRLF and both parsers.
 *
 *//*
 *  Issues:
 *  - #8 Add ESLint and a type check
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { RuleTester  } from "eslint";
import        tseslint      from "typescript-eslint";
import      { alignBlock,
              alignImportsRule,
              splitBlocks } from "../../../../.config/eslint/align-imports.mjs";
import type { ImportSpec,
              Statement   } from "../../../../.config/eslint/align-imports.mjs";
import      { invalid     } from "../../helpers";

/**
 *  Returns the description of an import statement.
 *
 *  @param kind - The form of the import.
 *  @param names - The imported names.
 *  @param source - The module.
 *  @param typeOnly - Whether it is `import type`.
 *
 *  @returns The description.
 *
 *  @issues #8
 */
function spec(kind: ImportSpec["kind"], names: string[], source: string, typeOnly = false): ImportSpec {
  return { kind, names, source, typeOnly };
}

/**
 *  Joins lines with LF.
 *
 *  @param text - The lines.
 *
 *  @returns One text.
 *
 *  @issues #8
 */
function lines(...text: string[]): string {
  return text.join("\n");
}

describe("00.05.align-imports.test.ts", () => {

  describe("parameter checks", () => {
    test("alignBlock() throws a TypeError for null and undefined (#8)", () => {
      expect(() => alignBlock(invalid<ImportSpec[]>(null), "\n")).toThrow(TypeError);
      expect(() => alignBlock(invalid<ImportSpec[]>(undefined), "\n")).toThrow(TypeError);
      expect(() => alignBlock([spec("default", ["a"], "\"a\"")], invalid<"\n">(null))).toThrow(TypeError);
      expect(() => alignBlock([spec("default", ["a"], "\"a\"")], invalid<"\n">(undefined))).toThrow(TypeError);
    });

    test("splitBlocks() throws a TypeError for null and undefined (#8)", () => {
      expect(() => splitBlocks(invalid<Statement[]>(null))).toThrow(TypeError);
      expect(() => splitBlocks(invalid<Statement[]>(undefined))).toThrow(TypeError);
    });
  });

  describe("alignBlock()", () => {
    test("throws a TypeError for a line ending other than LF or CRLF (#8)", () => {
      expect(() => alignBlock([spec("default", ["a"], "\"a\"")], invalid<"\n">("\r"))).toThrow(TypeError);
    });

    test("throws for an empty block (#8)", () => {
      expect(() => alignBlock([], "\n")).toThrow(/at least one import/);
    });

    test("pads a default import, so its name lines up with named imports (#8)", () => {
      expect(alignBlock([spec("default", ["path"], "\"node:path\"")], "\n"))
        .toBe("import   path   from \"node:path\";");
    });

    test("writes a named import with one name on one line (#8)", () => {
      expect(alignBlock([spec("named", ["extract"], "\"./extract.mjs\"")], "\n"))
        .toBe("import { extract } from \"./extract.mjs\";");
    });

    test("aligns the from column after the longest line of the block (#8)", () => {
      expect(alignBlock([
        spec("default", ["path"],              "\"node:path\""),
        spec("named",   ["readFileSync"],      "\"node:fs\""),
        spec("default", ["typescript"],        "\"@rollup/plugin-typescript\""),
        spec("named",   ["packageSourcePath"], "\"./sourcemap.mjs\""),
      ], "\n")).toBe(lines(
        "import   path                from \"node:path\";",
        "import { readFileSync      } from \"node:fs\";",
        "import   typescript          from \"@rollup/plugin-typescript\";",
        "import { packageSourcePath } from \"./sourcemap.mjs\";",
      ));
    });

    test("puts several names on separate lines, indented under the first name (#8)", () => {
      expect(alignBlock([
        spec("default", ["fs"], "\"node:fs\""),
        spec("named",   ["consumerFiles", "consumerSteps", "tarballName"], "\"./package-test.mjs\""),
      ], "\n")).toBe(lines(
        "import   fs            from \"node:fs\";",
        "import { consumerFiles,",
        "         consumerSteps,",
        "         tarballName } from \"./package-test.mjs\";",
      ));
    });

    test("puts the braces of all imports in one column next to import type (#8)", () => {
      expect(alignBlock([
        spec("named", ["expectTypeOf"],            "\"vitest\""),
        spec("named", ["LogLevel", "NoticeLevel"], "\"../lib\"", true),
        spec("named", ["LogSettings"],             "\"../lib/types\"", true),
      ], "\n")).toBe(lines(
        "import      { expectTypeOf } from \"vitest\";",
        "import type { LogLevel,",
        "              NoticeLevel  } from \"../lib\";",
        "import type { LogSettings  } from \"../lib/types\";",
      ));
    });

    test("indents default imports and several names next to import type (#8)", () => {
      expect(alignBlock([
        spec("default", ["path"],   "\"node:path\""),
        spec("named",   ["a", "b"], "\"./x\""),
        spec("named",   ["C"],      "\"./types\"", true),
      ], "\n")).toBe(lines(
        "import        path   from \"node:path\";",
        "import      { a,",
        "              b    } from \"./x\";",
        "import type { C    } from \"./types\";",
      ));
    });

    test("aligns a default import type with the other names (#8)", () => {
      expect(alignBlock([
        spec("named",   ["a"],   "\"a\""),
        spec("default", ["Foo"], "\"./foo\"", true),
      ], "\n")).toBe(lines(
        "import      { a   } from \"a\";",
        "import type   Foo   from \"./foo\";",
      ));
    });

    test("adds no space if the block consists of import type only (#8)", () => {
      expect(alignBlock([
        spec("named", ["A"],  "\"a\"", true),
        spec("named", ["Bb"], "\"b\"", true),
      ], "\n")).toBe(lines(
        "import type { A  } from \"a\";",
        "import type { Bb } from \"b\";",
      ));
    });

    test("keeps the quotes of the source (#8)", () => {
      expect(alignBlock([spec("default", ["js"], "'@eslint/js'")], "\n"))
        .toBe("import   js   from '@eslint/js';");
    });

    test("joins lines with CRLF if asked to (#8)", () => {
      expect(alignBlock([
        spec("default", ["path"], "\"node:path\""),
        spec("named",   ["a", "b"], "\"./x\""),
      ], "\r\n")).toBe("import   path   from \"node:path\";\r\nimport { a,\r\n         b    } from \"./x\";");
    });
  });

  describe("splitBlocks()", () => {
    test("returns no block for no statements (#8)", () => {
      expect(splitBlocks([])).toEqual([]);
    });

    test("keeps statements on consecutive lines in one block (#8)", () => {
      const a = { startLine: 1, endLine: 1 };
      const b = { startLine: 2, endLine: 4 };
      const c = { startLine: 5, endLine: 5 };

      expect(splitBlocks([a, b, c])).toEqual([[a, b, c]]);
    });

    test("starts a new block after a gap (#8)", () => {
      const a = { startLine: 1, endLine: 1 };
      const b = { startLine: 3, endLine: 3 };
      expect(splitBlocks([a, b])).toEqual([[a], [b]]);
    });
  });

  describe("rule align-imports", () => {
    const aligned = lines(
      "import   path                from \"node:path\";",
      "import { readFileSync      } from \"node:fs\";",
      "import   typescript          from \"@rollup/plugin-typescript\";",
      "import { packageSourcePath } from \"./sourcemap.mjs\";",
    );

    const misaligned = lines(
      "import path from \"node:path\";",
      "import { readFileSync } from \"node:fs\";",
      "import typescript from \"@rollup/plugin-typescript\";",
      "import { packageSourcePath } from \"./sourcemap.mjs\";",
    );

    describe("with the TypeScript parser", () => {
      new RuleTester({ languageOptions: { parser: tseslint.parser } }).run("align-imports", alignImportsRule, {
        valid: [
          { name: "an aligned block (#8)", code: aligned },
          { name: "a single named import (#8)", code: "import { a } from \"a\";" },
          { name: "code without imports (#8)", code: "const a = 1;" },
          { name: "side-effect imports (#8)", code: lines("import \"./a\";", "import \"./b\";") },
          { name: "aligned blocks around a side-effect import (#8)", code: lines("import   a   from \"a\";", "import \"./x\";", "import { b } from \"b\";") },
          { name: "aligned import type (#8)", code: lines("import      { a } from \"a\";", "import type { B,", "              C } from \"b\";") },
          { name: "import type in a block of its own does not move other blocks (#8)", code: lines("import { a } from \"a\";", "", "import type { B } from \"b\";") },
          // unsupported forms stay unchanged, with their whole block
          { name: "a namespace import (#8)", code: lines("import * as ns from \"ns\";", "import { a } from \"a\";") },
          { name: "a default and named import (#8)", code: lines("import x, { y } from \"x\";", "import { a } from \"a\";") },
          { name: "an alias (#8)", code: lines("import { a as b } from \"a\";", "import c from \"c\";") },
          { name: "an inline type specifier (#8)", code: lines("import { type A } from \"a\";", "import c from \"c\";") },
          { name: "empty braces (#8)", code: lines("import {} from \"a\";", "import c from \"c\";") },
          { name: "import attributes (#8)", code: lines("import data from \"./d.json\" with { type: \"json\" };", "import c from \"c\";") },
          { name: "a comment inside an import (#8)", code: lines("import { a, /* b */ c } from \"a\";", "import d from \"d\";") },
          { name: "a comment after an import (#8)", code: lines("import { a } from \"a\"; // why", "import d from \"d\";") },
          { name: "a missing semicolon (#8)", code: lines("import { a } from \"a\"", "import d from \"d\";") },
          { name: "two imports on one line (#8)", code: "import a from \"a\"; import b from \"b\";" },
        ],
        invalid: [
          {
            name: "a misaligned block is aligned (#8)",
            code: misaligned,
            output: aligned,
            errors: [{ messageId: "notAligned" }],
          },
          {
            name: "blocks separated by a blank line are aligned separately (#8)",
            code: lines("import a from \"a\";", "import { bb } from \"b\";", "", "import c from \"c\";"),
            output: lines("import   a    from \"a\";", "import { bb } from \"b\";", "", "import   c   from \"c\";"),
            errors: [{ messageId: "notAligned" }, { messageId: "notAligned" }],
          },
          {
            name: "a side-effect import ends a block (#8)",
            code: lines("import a from \"a\";", "import \"./x\";", "import { bb } from \"b\";"),
            output: lines("import   a   from \"a\";", "import \"./x\";", "import { bb } from \"b\";"),
            errors: [{ messageId: "notAligned" }],
          },
          {
            name: "several names are put on separate lines (#8)",
            code: lines("import fs from \"node:fs\";", "import { a, b } from \"./x\";"),
            output: lines("import   fs   from \"node:fs\";", "import { a,", "         b  } from \"./x\";"),
            errors: [{ messageId: "notAligned" }],
          },
          {
            name: "import type is aligned (#8)",
            code: lines("import { a } from \"a\";", "import type {B} from \"b\";"),
            output: lines("import      { a } from \"a\";", "import type { B } from \"b\";"),
            errors: [{ messageId: "notAligned" }],
          },
          {
            name: "braces that are not in one column next to import type are aligned (#8)",
            code: lines("import { FULLOPACITY                } from \"./color\";", "import type { StatusDisplay,", "              StatusDisplaySettings } from \"./types\";"),
            output: lines("import      { FULLOPACITY           } from \"./color\";", "import type { StatusDisplay,", "              StatusDisplaySettings } from \"./types\";"),
            errors: [{ messageId: "notAligned" }],
          },
          {
            name: "CRLF line endings are kept (#8)",
            code: "import a from \"a\";\r\nimport { bb } from \"b\";\r\n",
            output: "import   a    from \"a\";\r\nimport { bb } from \"b\";\r\n",
            errors: [{ messageId: "notAligned" }],
          },
          {
            name: "single quotes are kept (#8)",
            code: "import js from '@eslint/js';",
            output: "import   js   from '@eslint/js';",
            errors: [{ messageId: "notAligned" }],
          },
        ],
      });
    });

    describe("with the default parser", () => {
      new RuleTester().run("align-imports", alignImportsRule, {
        valid: [
          { name: "an aligned block (#8)", code: aligned },
        ],
        invalid: [
          {
            name: "a misaligned block is aligned (#8)",
            code: misaligned,
            output: aligned,
            errors: [{ messageId: "notAligned" }],
          },
        ],
      });
    });
  });
});
