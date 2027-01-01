/**
 *  .config/vitest/vitest.config.mts: ts-notes-daily-note-structure
 *
 *  Settings of the tests and of the coverage report.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #5 Enforce 100 % coverage thresholds in the Vitest configuration
 *  - #6 Build with Grunt and add scripts to clean and deploy
 *  - #7 Update the devDependencies and remove unused ones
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
import   path           from "node:path";
import { defineConfig } from "vitest/config";

// The root of the project; all paths start there.
const projectRoot = path.resolve(import.meta.dirname, "../..");

// The tests run in a fixed order, in a DOM without a browser.
export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,

    root: projectRoot,

    sequence: {
      // no random order
      shuffle: false,
      // run tests one after another, not in parallel
      concurrent: false,
    },
    setupFiles: [ path.resolve(projectRoot, "src/test/__setup__/globals.ts") ],
    include: ["src/test/**/00.00.sequence.of.test.ts"],
    /*
     *  the packages import "obsidian", which exists only inside the app: they
     *  are transformed by Vite, so that the alias below reaches them, too
     */
    server: { deps: { inline: [/ts-obsidian-/] } },
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: path.resolve(projectRoot, "build/coverage"),
      // every file of the plugin, also those no test loads
      include: ["src/lib/**/*.ts"],
      thresholds: { lines: 100, statements: 100, functions: 100, branches: 100 }
    }
  },
  resolve: {
    alias: {
      obsidian:           path.resolve(projectRoot, "src/test/__mocks__/obsidian.ts"),
      "ts-obsidian-log":  path.resolve(projectRoot, "src/test/__mocks__/ts-obsidian-log.ts")
    },
  },
});
