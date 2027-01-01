/**
 *  .config/eslint/align-imports.d.mts: ts-notes-daily-note-structure
 *
 *  Types of the ESLint rule that aligns import blocks like a table
 *  (`align-imports.mjs`), so the tests in `src/test/@config/eslint/` can
 *  import it with type checking.
 *
 *//*
 *  Issues:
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
import type { ESLint,
              Rule } from "eslint";

/**
 *  An import statement that can be aligned.
 *
 *  @issues #8
 */
export interface ImportSpec {
  // `default`: `import name from ...`; `named`: `import { a, b } from ...`
  kind: "default" | "named";
  // The imported name (`default`) or names (`named`), at least one.
  names: string[];
  // The source with its quotes, e.g. `"node:path"`.
  source: string;
  // `import type { ... }`
  typeOnly: boolean;
}

/**
 *  The lines a statement spans, 1-based.
 *
 *  @issues #8
 */
export interface Statement {
  // The line on which the statement starts.
  startLine: number;
  // The line on which the statement ends.
  endLine: number;
}

/**
 *  Returns the aligned text of a block of import statements: the `from` column is
 *  aligned after the longest line, several names get one line each. Next to `import
 *  type`, all braces and names stand in one column.
 *
 *  @param specs - The statements of the block.
 *  @param eol - The line ending.
 *
 *  @returns The aligned text, without a line ending after the last statement.
 *
 *  @throws A `TypeError` if `specs` is no array or `eol` is no supported line ending,
 *          and an `Error` if `specs` is empty.
 *
 *  @issues #8
 */
export declare function alignBlock(specs: ImportSpec[], eol: "\n" | "\r\n"): string;

/**
 *  Splits statements into blocks of statements on consecutive lines.
 *
 *  @param statements - The statements, in source order.
 *
 *  @returns The blocks.
 *
 *  @throws A `TypeError` if `statements` is no array.
 *
 *  @issues #8
 */
export declare function splitBlocks<T extends Statement>(statements: T[]): T[][];

// The rule `align-imports`.
export declare const alignImportsRule: Rule.RuleModule;

// The plugin with the rule `align-imports`.
declare const plugin: ESLint.Plugin;
// ESLint gets the plugin as the default export.
export default plugin;
