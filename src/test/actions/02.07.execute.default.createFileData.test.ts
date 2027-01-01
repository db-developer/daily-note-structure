/**
 *  src/test/actions/02.07.execute.default.createFileData.test.ts: ts-notes-daily-note-structure
 *
 *  The content for a new file is the text of its template. There is none without a template,
 *  and a notice if the template is missing.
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
import   path              from "path";
import { fileURLToPath   } from "url";
import { App,
         TFile           } from "obsidian";
import { vi              } from "vitest";
import { createFileData  } from "../../lib/actions/execute.default";
import { FolderStructure } from "../../lib/types";
import { invalid,
         stub            } from "../helpers";

// The notices that the code under test shows.
const noticeMock = vi.fn();

// Vitest runs this before the imports.
vi.mock("ts-obsidian-log", () => ({
  Log: {
    init: () => ({
      notice: noticeMock,
      error: vi.fn(),
      warn: vi.fn(),
      info: vi.fn(),
    }),
  },
}));

describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  describe("Testing createFileData", () => {

    test("should import createFileData successfully", () => {
      expect(createFileData).toBeDefined();
      expect(typeof createFileData).toBe("function");
    });

    test("should return undefined if node.template is missing", async () => {
      const app = new App();
      const node = invalid<FolderStructure>({});

      const result = await createFileData(app, node);

      expect(result).toBeUndefined();
    });

    test("should return file content if template exists", async () => {
      const app = new App();
      const templatePath = "template.md";
      const fileContent = "Hello Template";

      // Mock vault.getAbstractFileByPath and read
      const mockFile = new TFile();
      mockFile.path = templatePath;

      app.vault.getAbstractFileByPath = (p: string) =>
        p === templatePath ? mockFile : null;
      app.vault.read = async () => fileContent;

      const node = stub<FolderStructure>({ template: templatePath });
      const result = await createFileData(app, node);

      expect(result).toBe(fileContent);
    });

  });

});
