/**
 *  src/test/actions/02.09.execute.default.createFolder.test.ts: ts-notes-daily-note-structure
 *
 *  The folder of an entry is created unless it exists, with its name for today, its note and
 *  everything inside.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #17 Remove unused code and translate the German comments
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
import { FOLDER,
         FolderStructure } from "../../lib/types";
import { stub            } from "../helpers";
import * as Execute from "../../lib/actions/execute.default";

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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Testing createFolder", () => {

    test("should import createFolder successfully", () => {
      expect(Execute.createFolder).toBeDefined();
      expect(typeof Execute.createFolder).toBe("function");
    });

    test("should return void if folder already exists", async () => {
      const app = new App();
      const parents = ["root"];
      const node: FolderStructure = { namepattern: "existing", type: FOLDER };

      // Folder exists
      app.vault.getFolderByPath = () => stub<TFolder>({ path: "root/existing" });

      const result = await Execute.createFolder(app, parents, node);

      expect(result).toBeUndefined();
    });

    test("should create new folder if it does not exist", async () => {
      const app = new App();
      const parents: string[] = [];
      const node: FolderStructure = { namepattern: "newfolder", type: FOLDER };

      let createdPath = "";
      app.vault.getFolderByPath = () => null;
      app.vault.createFolder = async (path: string) => { createdPath = path; return stub<TFolder>({ path }); };

      const result = await Execute.createFolder(app, parents, node);

      expect(createdPath).toBe("newfolder");
      expect(result).toBeUndefined();
    });

    test("should create folder note if template is provided", async () => {
      const app = new App();
      const parents: string[] = [];
      const node: FolderStructure = { namepattern: "folderWithNote", type: FOLDER, template: "template.md" };

      const createdFiles: string[] = [];
      app.vault.getFolderByPath = () => null;
      app.vault.createFolder = async (path: string) => stub<TFolder>({ path });
      app.vault.create = async (path: string) => { createdFiles.push(path); return stub<TFile>({ path }); };

      await Execute.createFolder(app, parents, node);

      // check that the folder note was created
      expect(createdFiles.length).toBe(1);
      expect(createdFiles[0]).toMatch(/folderWithNote\/folderWithNote\.md$/);
    });

    test("should recursively create children folders", async () => {
      const app = new App();
      const parents: string[] = [];
      const childNode: FolderStructure = { namepattern: "child", type: FOLDER };
      const node: FolderStructure = { namepattern: "parent", type: FOLDER, children: [childNode] };

      const createdFolders: string[] = [];
      app.vault.getFolderByPath = () => null;
      app.vault.createFolder = async (path: string) => { createdFolders.push(path); return stub<TFolder>({ path }); };

      await Execute.createFolder(app, parents, node);

      // parent and child were created
      expect(createdFolders).toEqual(["parent", "parent/child"]);
    });

  });

});
