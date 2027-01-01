/**
 *  src/test/structure/01.07.templates.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the template folder: which plugin it comes from, and which notes are in it; and
 *  of the check of a path.
 *
 *//*
 *  Issues:
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #63 Show while typing which part of a template path exists
 *  - #65 Say in the settings if Templater ignores new notes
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
              fittingPart,
              ignoresNewNotes,
              isNote,
              notesIn         } from "../../lib/structure/templates";
import      { invalid,
              rootOf,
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

  describe("Testing ignoresNewNotes", () => {
    test.each([
      // Templater is disabled
      [{},                                                                      false],
      [{ obsidian: "O" },                                                       false],
      // the option belongs to the device
      [{ templater: "T", local: { trigger_on_file_creation: true } },           false],
      [{ templater: "T", local: { trigger_on_file_creation: false } },          true],
      [{ templater: "T", local: {} },                                           true],
      [{ templater: "T", local: "damaged" },                                    true],
      [{ templater: "T" },                                                      true],
      [{ templater: "" },                                                       true],
      // older versions have it in their settings
      [{ templater: "T", older: true },                                         false],
      [{ templater: "T", older: false },                                        true]
    ] as [TemplateSources, boolean][])("for %j, it is %j (#65)", (sources, expected) => {
      const app = new App();
      setTemplates(app, sources);

      expect(ignoresNewNotes(app)).toBe(expected);
    });

    test.each([{}, { plugins: null }, { plugins: {} }])("is false if Obsidian has changed: %j (#65)", members => {
      expect(ignoresNewNotes(Object.assign(new App(), members))).toBe(false);
    });

    test("is true if Templater has no settings (#65)", () => {
      expect(ignoresNewNotes(Object.assign(new App(), { plugins: { plugins: { "templater-obsidian": {} } } }))).toBe(true);
    });

    test.each([null, undefined])("throws for the app %j (#65)", app => {
      expect(() => ignoresNewNotes(invalid(app))).toThrow(new TypeError(`ignoresNewNotes: expected an app, got ${String(app)}`));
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

  describe("Testing fittingPart", () => {
    // The files of the vault.
    const PATHS = ["root.md", "picture.png", "Family/Dirk/2027-01-01.md", "Family/notes.md", "Familie/Dirk/other.md", "Familie/photo.png"];

    test.each([
      // at the root of the vault
      ["",                         "",                         ""],
      ["roo",                      "roo",                      ""],
      ["root.m",                   "root.m",                   ""],
      ["Fam",                      "Fam",                      ""],
      ["fam",                      "",                         "fam"],
      ["pic",                      "",                         "pic"],
      ["x",                        "",                         "x"],
      // in folders
      ["Family/",                  "Family/",                  ""],
      ["Family/Di",                "Family/Di",                ""],
      ["Family/Dirk/2027-01-01",   "Family/Dirk/2027-01-01",   ""],
      ["Family/Dirk/2028",         "Family/Dirk/",             "2028"],
      ["Familie/Dirk/2027-01-01",  "Familie/Dirk/",            "2027-01-01"],
      ["Familie/ph",               "Familie/",                 "ph"],
      ["Fam/Dirk/2027-01-01",      "",                         "Fam/Dirk/2027-01-01"],
      ["Family/x/Dirk",            "Family/",                  "x/Dirk"],
      ["root.md/x",                "",                         "root.md/x"],
      // slashes that Obsidian corrects
      ["/Family//Dirk/2027",       "/Family//Dirk/2027",       ""],
      ["Family\\Dirk\\x",          "Family\\Dirk\\",           "x"]
    ])("divides %j into %j and %j (#63)", (text, fits, rest) => {
      const app = new App();
      app.vault.getRoot = () => rootOf(PATHS);

      expect(fittingPart(app, text)).toBe(fits);
      expect(text.slice(fits.length)).toBe(rest);
    });

    test.each([null, undefined])("returns an empty text for %j (#63)", text => {
      expect(fittingPart(new App(), text)).toBe("");
    });

    test.each([null, undefined])("throws for the app %j (#63)", app => {
      expect(() => fittingPart(invalid(app), "a")).toThrow(new TypeError(`fittingPart: expected an app, got ${String(app)}`));
    });
  });
});
