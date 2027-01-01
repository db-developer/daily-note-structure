/**
 *  src/test/structure/01.07.templates.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the template folder: which plugin it comes from, and which notes are in it.
 *
 *//*
 *  Issues:
 *  - #61 Use the template folder of Templater or Obsidian
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { App,
              TFile,
              TFolder         } from "obsidian";
import      { findTemplates,
              isNote,
              notesIn         } from "../../lib/structure/templates";
import      { invalid,
              setTemplates    } from "../helpers";
import type { TemplateSources } from "../helpers";

// Values that are no folder: nothing is entered, or the settings are damaged.
const EMPTY = ["", "  ", null, undefined, 1, {}];

/**
 *  Returns a file.
 *
 *  @param path - Its path.
 *  @param extension - Its extension without the dot.
 *
 *  @returns The file.
 *
 *  @issues #61
 */
const file = (path: string, extension = "md"): TFile => Object.assign(new TFile(), { path, extension });

describe("Running structure/01.07.templates.test.ts", () => {
  describe("Testing findTemplates", () => {
    // What the plugins have stored, and the folder that is expected.
    const FOUND: [TemplateSources, { name: string; path: string }][] = [
      [{ templater: "T", obsidian: "O" },  { name: "Templater", path: "T" }],
      [{ templater: " T " },               { name: "Templater", path: "T" }],
      [{ obsidian: "O" },                  { name: "Obsidian",  path: "O" }]
    ];
    EMPTY.forEach(templater => { FOUND.push([{ templater, obsidian: "O" }, { name: "Obsidian", path: "O" }]); });

    test.each(FOUND)("finds the folder for %j (#61)", (sources, expected) => {
      const app = new App();
      setTemplates(app, sources, ["T/a.md", "O/a.md"]);
      const found = findTemplates(app);

      expect([found?.name, found?.path, found?.folder?.path]).toEqual([expected.name, expected.path, expected.path]);
    });

    test.each([{}, ...EMPTY.map(value => ({ templater: value, obsidian: value }))])("finds no folder for %j (#61)", sources => {
      const app = new App();
      setTemplates(app, sources, ["T/a.md"]);

      expect(findTemplates(app)).toBeNull();
    });

    test("names a folder that does not exist (#61)", () => {
      const app = new App();
      setTemplates(app, { templater: "T", obsidian: "O" }, ["O/a.md"]);

      expect(findTemplates(app)).toEqual({ name: "Templater", path: "T", folder: null });
    });

    test.each([
      {},
      { plugins: null, internalPlugins: null },
      { plugins: {}, internalPlugins: {} },
      { plugins: { plugins: { "templater-obsidian": {} } }, internalPlugins: { getEnabledPluginById: () => ({}) } }
    ])("finds no folder if Obsidian or Templater has changed: %j (#61)", members => {
      expect(findTemplates(Object.assign(new App(), members))).toBeNull();
    });

    test.each([null, undefined])("throws for the app %j (#61)", app => {
      expect(() => findTemplates(invalid(app))).toThrow(new TypeError(`findTemplates: expected an app, got ${String(app)}`));
    });
  });

  describe("Testing notesIn", () => {
    test("returns the notes of the folder and of its subfolders, but no other files (#61)", () => {
      const sub    = Object.assign(new TFolder(), { path: "T/sub", children: [file("T/sub/b.md")] });
      const folder = Object.assign(new TFolder(), { path: "T", children: [file("T/a.md"), file("T/picture.png", "png"), sub] });

      expect(notesIn(folder).map(({ path }) => path)).toEqual(["T/a.md", "T/sub/b.md"]);
    });

    test.each([null, undefined, new TFolder()])("returns an empty list for %j (#61)", folder => {
      expect(notesIn(folder)).toEqual([]);
    });
  });

  describe("Testing isNote", () => {
    test("is true only for a note that exists (#61)", () => {
      const app = new App();
      app.vault.getAbstractFileByPath = path => [file("a.md"), file("b.png", "png")].find(note => note.path === path) ?? null;

      expect(["a.md", "b.png", "c.md", "", null, undefined].map(path => isNote(app, path))).toEqual([true, false, false, false, false, false]);
    });

    test.each([null, undefined])("throws for the app %j (#61)", app => {
      expect(() => isNote(invalid(app), "a.md")).toThrow(new TypeError(`isNote: expected an app, got ${String(app)}`));
    });
  });
});
