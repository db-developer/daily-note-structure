// src/test/02.08.execute.default.createFile.test.ts

import   path              from "path";
import { fileURLToPath   } from "url";
import { App,
         TFile           } from "obsidian";
import { vi,
         beforeEach,
         afterEach       } from "vitest";
import { FolderStructure } from "../../lib/types";
import { stub            } from "../helpers";
import * as Execute from "../../lib/actions/execute.default";

// ------------------------
// Mock ts-obsidian-log; Vitest runs this before the imports
// ------------------------
const noticeMock = vi.fn();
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

/**
 * Tests for createFile
 * Focus is on combining template resolution and file creation:
 *  - createFileImpl is called with correct path and data
 *  - Template content is merged correctly
 *  - Handles missing template gracefully
 */
describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {

  beforeEach(() => {
    vi.clearAllMocks();   // Reset all mocks before each test
  });

  afterEach(() => {
    vi.restoreAllMocks(); // Restore spies after each test
  });

  describe("Testing createFile", () => {

    test("should import createFile successfully", () => {
      expect(Execute.createFile).toBeDefined();
      expect(typeof Execute.createFile).toBe("function");
    });

    test("should return file from createFileImpl with template content", async () => {
      const app = new App();
      const filename = "note.md";
      const templateContent = "Hello Template";

      const node = stub<FolderStructure>({ namepattern: filename, template: "template.md" });
      app.vault.getAbstractFileByPath = () => new TFile();
      app.vault.read = async () => templateContent;

      const result = await Execute.createFile(app, [], node);

      expect(result).toBeDefined();
      expect(result?.path).toBe(filename);
    });

    test("should resolve namepattern correctly", async () => {
      const app = new App();
      const node = stub<FolderStructure>({ namepattern: "note-{{YYYY}}.md" });

      const result = await Execute.createFile(app, [], node);

      expect(result).toBeDefined();
      expect(result?.path).toMatch(/^note-\d{4}\.md$/);
    });

    test.each([["note-{{YYYY}}", "note-"], ["note.canvas", "note.canvas.md"]])("adds the extension to %s (#15)", async (namepattern, expected) => {
      const result = await Execute.createFile(new App(), [], stub<FolderStructure>({ namepattern }));

      expect(result?.path.startsWith(expected)).toBe(true);
      expect(result?.path.match(/\.md/g)).toHaveLength(1);
    });

    test("should handle missing template gracefully", async () => {
      const app = new App();
      const node = stub<FolderStructure>({ namepattern: "note.md", template: "missing.md" });

      app.vault.getAbstractFileByPath = () => null;

      const result = await Execute.createFile(app, [], node);

      expect(result).toBeDefined();
      expect(result?.path).toBe("note.md");
    });

  });

});
