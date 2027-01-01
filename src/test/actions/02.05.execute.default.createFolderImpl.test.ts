/**
 *  src/test/actions/02.05.execute.default.createFolderImpl.test.ts: ts-notes-daily-note-structure
 *
 *  A folder is created only if it does not exist.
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
import   path               from "path";
import { fileURLToPath    } from "url";
import { App,
         normalizePath,
         TFolder          } from "obsidian";
import { createFolderImpl } from "../../lib/actions/execute.default";
import { stub             } from "../helpers";

describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  describe("Testing createFolderImpl", () => {

    test("should import createFolderImpl function successfully", () => {
      expect(createFolderImpl).toBeDefined();
      expect(typeof createFolderImpl).toBe("function");
    });

    test("should return existing path if folder already exists", async () => {
      const app = new App();
      const parents = ["parent"];
      const foldername = "existingFolder";

      // simulate an existing folder
      const folderPath = normalizePath([...parents, foldername].join("/"));
      app.vault.getFolderByPath = (p: string) => (p === folderPath ? stub<TFolder>({}) : null);

      const result = await createFolderImpl(app, parents, foldername);
      expect(result).toEqual([...parents, foldername]);
    });

    test("should create folder if it does not exist", async () => {
      const app = new App();
      const parents = ["parent"];
      const foldername = "newFolder";

      let createdPath = "";
      app.vault.getFolderByPath = () => null;
      app.vault.createFolder = async (p: string) => {
        createdPath = p;
        return stub<TFolder>({ path: p });
      };

      const result = await createFolderImpl(app, parents, foldername);
      expect(result).toEqual([...parents, foldername]);
      expect(createdPath).toBe(normalizePath([...parents, foldername].join("/")));
    });

  });

});
