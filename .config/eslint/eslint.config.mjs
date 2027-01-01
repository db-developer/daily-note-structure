/**
 *  .config/eslint/eslint.config.mjs: ts-notes-daily-note-structure
 *
 *  Rules of ESLint for the plugin, its tests and the tool scripts.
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
// @ts-check
import   path           from "node:path";
import   js             from "@eslint/js";
import   stylistic      from "@stylistic/eslint-plugin";
import { defineConfig } from "eslint/config";
import { importX      } from "eslint-plugin-import-x";
import   globals        from "globals";
import   tseslint       from "typescript-eslint";
import   alignImports   from "./align-imports.mjs";

// The root of the project, where the TypeScript projects are found.
const repoRoot = path.resolve( import.meta.dirname, "../.." );

// Every entry applies to its `files`, and later entries win.
export default defineConfig(
  { ignores: ["dist/**", "build/**", "node_modules/**", ".obsidian/**", "main.js", "src/test/tmp/**"] },
  js.configs.recommended,
  {
    /*
     *  code style for every linted file; Prettier is not used, because
     *  it removes the table-like alignment of import blocks
     */
    plugins: {
      "@stylistic": stylistic,
      "import-x":   importX,
      "local":      alignImports,
    },
    rules: {
      // imports: platform, then third-party libraries, then the project
      "import-x/order": ["error", {
        groups: ["builtin", "external", ["internal", "parent", "sibling", "index"]],
        "newlines-between": "never",
      }],
      // import blocks aligned like a table
      "local/align-imports": "error",
      /*
       *  no rule against multiple spaces: code is aligned like a table on
       *  purpose (imports, declarations, case branches, arguments)
       */
      "@stylistic/no-trailing-spaces": "error",
      "@stylistic/quotes":             ["error", "double", { avoidEscape: true }],
      "@stylistic/semi":               ["error", "always"],
      "@stylistic/space-unary-ops":    ["error", { words: true, nonwords: false }],
    },
  },
  {
    files: ["src/**/*.ts"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: repoRoot,
      },
    },
    rules: {
      // no `any`, use `unknown` with type narrowing
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-type-assertion": "error",
    },
  },
  {
    /*
     *  tests: explicit any and async without await allowed;
     *  follow-up no-unsafe-* rules stay active and are disabled per line only
     */
    files: ["src/test/**/*.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/require-await":   "off",
      // @ts-ignore only with a reason
      "@typescript-eslint/ban-ts-comment":  ["error", { "ts-ignore": "allow-with-description" }],
    },
  },
  {
    // tool scripts in .config/ run in Node.js
    files: [".config/**/*.mjs"],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    // Grunt loads its configuration with require(); it is CommonJS
    files: ["Gruntfile.js", ".config/grunt/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node,
    },
    rules: {
      "no-unused-vars": ["error", { args: "none" }],
    },
  },
  {
    /*
     *  TypeScript files in .config/ belong to no tsconfig project, so they
     *  are linted without type information
     */
    files: [".config/**/*.mts"],
    extends: [tseslint.configs.recommended],
  },
);
