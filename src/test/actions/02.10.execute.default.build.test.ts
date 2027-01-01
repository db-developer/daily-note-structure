/**
 *  src/test/actions/02.10.execute.default.build.test.ts: ts-notes-daily-note-structure
 *
 *  The files and folders of a structure are created, also nested ones.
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
         TFile,
         TFolder         } from "obsidian";
import { vi,
         beforeEach,
         afterEach       } from "vitest";
import { FILE,
         FOLDER,
         FolderStructure } from "../../lib/types";
import { stub            } from "../helpers";
import * as Execute from "../../lib/actions/execute.default";

describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Testing build", () => {

    test("should import build successfully", () => {
      expect(Execute.build).toBeDefined();
      expect(typeof Execute.build).toBe("function");
    });

    test("should create files for FILE nodes", async () => {
      const app = new App();
      const structure: FolderStructure[] = [
        { namepattern: "file1.md", type: FILE },
        { namepattern: "file2.md", type: FILE },
      ];

      const createdFiles: string[] = [];
      app.vault.create = async (path: string) => {
        createdFiles.push(path);
        return stub<TFile>({ path });
      };
      app.vault.getFileByPath = () => null;

      await Execute.build(app, [], structure);

      expect(createdFiles).toEqual(["file1.md", "file2.md"]);
    });

    test("should create folders for FOLDER nodes", async () => {
      const app = new App();
      const structure: FolderStructure[] = [
        { namepattern: "folder1", type: FOLDER },
      ];

      const createdFolders: string[] = [];
      app.vault.createFolder = async (path: string) => {
        createdFolders.push(path);
        return stub<TFolder>({ path });
      };
      app.vault.getFolderByPath = () => null;

      await Execute.build(app, [], structure);

      expect(createdFolders).toEqual(["folder1"]);
    });

    test("should recursively create nested folders and files", async () => {
      const app = new App();
      const structure: FolderStructure[] = [
        {
          namepattern: "parent",
          type: FOLDER,
          children: [
            { namepattern: "childFile.md", type: FILE },
            { namepattern: "childFolder", type: FOLDER, children: [
              { namepattern: "grandchildFile.md", type: FILE }
            ] },
          ],
        },
      ];

      const createdFolders: string[] = [];
      const createdFiles: string[] = [];

      app.vault.createFolder = async (path: string) => {
        createdFolders.push(path);
        return stub<TFolder>({ path });
      };
      app.vault.getFolderByPath = () => null;
      app.vault.create = async (path: string) => {
        createdFiles.push(path);
        return stub<TFile>({ path });
      };
      app.vault.getFileByPath = () => null;

      await Execute.build(app, [], structure);

      expect(createdFolders).toEqual(["parent", "parent/childFolder"]);
      expect(createdFiles).toEqual(["parent/childFile.md", "parent/childFolder/grandchildFile.md"]);
    });

  });

});
