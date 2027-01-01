/**
 *  src/test/actions/02.12.execute.default.executeDefault.test.ts: ts-notes-daily-note-structure
 *
 *  A click on the icon works with an empty, a valid and a damaged structure.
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
import   path               from "path";
import { fileURLToPath    } from "url";
import { App              } from "obsidian";
import { executeDefault   } from "../../lib/actions/execute.default";
import { DailyNoteStructurePluginSettings,
         DEFAULT_SETTINGS } from "../../lib/settings";

describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  describe("Testing executeDefault", () => {

    test("should run without errors for empty structure", async () => {
      const app = new App();
      const settings: DailyNoteStructurePluginSettings = {
        ...DEFAULT_SETTINGS,
        structure: "[]",
      };

      await expect(executeDefault(app, settings)).resolves.not.toThrow();
    });

    test("should run without errors for a valid structure", async () => {
      const app = new App();
      const settings: DailyNoteStructurePluginSettings = {
        ...DEFAULT_SETTINGS,
        structure: JSON.stringify([
          { namepattern: "file1.md", type: "FILE" },
          { namepattern: "folder1", type: "FOLDER", children: [] },
          { namepattern: "file2.md", type: "FILE" }
        ])
      };

      await expect(executeDefault(app, settings)).resolves.not.toThrow();
    });

    test("should return gracefully if structure JSON is invalid", async () => {
      const app = new App();
      const settings: DailyNoteStructurePluginSettings = {
        ...DEFAULT_SETTINGS,
        structure: "{ invalid json }"
      };

      await expect(executeDefault(app, settings)).resolves.not.toThrow();
    });

  });

});
