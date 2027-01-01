/**
 *  src/test/actions/02.20.execute.default.open.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the path of the daily note, and that a click on the icon opens this note.
 *
 *//*
 *  Issues:
 *  - #66 Open the daily note after a click on the icon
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
              moment,
              TFile            } from "obsidian";
import      { afterEach,
              beforeEach,
              vi               } from "vitest";
import      { dailyPath,
              executeDefault   } from "../../lib/actions/execute.default";
import      { I18N             } from "../../lib/bootstrap";
import      { DEFAULT_SETTINGS } from "../../lib/settings";
import type { FolderStructure  } from "../../lib/types";
import      { invalid          } from "../helpers";

/*
 *  The log that the code under test uses. Some tests before this one replace the
 *  package with `vi.mock`, so a normal import would return another log.
 */
const { Log } = await vi.importActual<typeof import("ts-obsidian-log")>("ts-obsidian-log");

// A daily note in folders, followed by another note.
const NOTE: FolderStructure[] = [
  { type: "folder", namepattern: "{{YYYY}}", children: [{ type: "file", namepattern: "{{YYYY}}-{{MM}}-{{DD}}", daily: true }] },
  { type: "file",   namepattern: "last" }
];
// The note of a folder as the daily note.
const FOLDER_NOTE: FolderStructure[] = [{ type: "folder", namepattern: "{{YYYY}}", children: [{ type: "folder", namepattern: "{{DD}}.md", template: "t.md", daily: true }] }];

/**
 *  Returns an app whose vault keeps what is created, and that records what is opened.
 *
 *  @param open - The paths of the notes in the open tabs; `null` for an empty tab.
 *  @param existing - The paths of the notes that exist.
 *
 *  @returns The app, the steps in their order, and the function that opens a file.
 *
 *  @issues #66
 */
function createApp(open: (string | null)[] = [], existing: string[] = []) {
  const app   = new App();
  const steps: string[] = [];
  const files = new Map([...existing, "t.md"].map(path => [path, Object.assign(new TFile(), { path })]));

  const openFile = vi.fn(async (note: TFile) => { steps.push(`open ${note.path}`); });
  const leaves   = open.map((path, index) => ({ name: `tab ${index}`, getViewState: () => ({ type: "markdown", state: path ? { file: path } : undefined }) }));
  // The name by which the steps mention a tab.
  const nameOf   = (leaf: unknown) => invalid<{ name: string }>(leaf).name;

  Object.assign(app.vault, {
    getAbstractFileByPath: (path: string) => files.get(path) ?? null,
    getFileByPath:         (path: string) => files.get(path) ?? null,
    create:                async (path: string) => { steps.push(`create ${path}`); const note = Object.assign(new TFile(), { path }); files.set(path, note); return note; }
  });
  Object.assign(app, { workspace: {
    getLeaf:         (isNew: boolean) => ({ name: `current tab, new: ${isNew}`, openFile }),
    getLeavesOfType: (type: string) => (type === "markdown" ? leaves : []),
    revealLeaf:      async (leaf: unknown) => { steps.push(`show ${nameOf(leaf)}`); },
    setActiveLeaf:   (leaf: unknown, options: unknown) => { steps.push(`activate ${nameOf(leaf)} ${JSON.stringify(options)}`); }
  } });

  return { app, openFile, steps };
}

/**
 *  Clicks on the icon.
 *
 *  @param app - The app.
 *  @param structure - The structure in the settings.
 *
 *  @returns A promise that is fulfilled when everything is done.
 *
 *  @issues #66
 */
const click = (app: App, structure: FolderStructure[]) => executeDefault(app, { ...DEFAULT_SETTINGS, structure: JSON.stringify(structure) });

describe("Running actions/02.20.execute.default.open.test.ts", () => {
  const notice = vi.spyOn(Log.init(), "notice");

  beforeEach(() => {
    notice.mockClear();
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-31T12:00:00") });
  });
  afterEach(() => { vi.useRealTimers(); });

  describe("Testing dailyPath", () => {
    test.each([
      [NOTE,                                             ["2026", "2026-07-31.md"]],
      [FOLDER_NOTE,                                      ["2026", "31.md", "31.md.md"]],
      [[{ type: "file", namepattern: "a" }],             []],
      [[],                                               []]
    ] as [FolderStructure[], string[]][])("returns the names of %j: %j (#66)", (structure, expected) => {
      expect(dailyPath(structure, moment("2026-07-31"))).toEqual(expected);
      expect(dailyPath(structure)).toEqual(expected);
    });

    test.each([null, undefined])("throws for the structure %j (#66)", structure => {
      expect(() => dailyPath(invalid(structure))).toThrow(TypeError);
    });
  });

  describe("Testing a click on the icon", () => {
    // What happens when a note opens that is not open yet.
    const opened = (path: string) => [`open ${path}`, "show current tab, new: false", 'activate current tab, new: false {"focus":true}'];

    test("opens a new daily note after everything is created (#66)", async () => {
      const { app, steps } = createApp(["other.md", null]);
      await click(app, NOTE);

      expect(steps).toEqual(["create 2026/2026-07-31.md", "create last.md", ...opened("2026/2026-07-31.md")]);
    });

    test("opens a daily note that exists (#66)", async () => {
      const { app, steps } = createApp([], ["2026/2026-07-31.md", "last.md"]);
      await click(app, NOTE);

      expect(steps).toEqual(opened("2026/2026-07-31.md"));
    });

    test("opens the note of a folder (#66)", async () => {
      const { app, steps } = createApp();
      await click(app, FOLDER_NOTE);

      expect(steps).toEqual(["create 2026/31.md/31.md.md", ...opened("2026/31.md/31.md.md")]);
    });

    test("activates the tab in which the note is open (#66)", async () => {
      const { app, steps } = createApp(["other.md", null, "2026/2026-07-31.md"], ["2026/2026-07-31.md", "last.md"]);
      await click(app, NOTE);

      expect(steps).toEqual(["show tab 2", 'activate tab 2 {"focus":true}']);
    });

    test("opens nothing if no daily note is selected (#66)", async () => {
      const { app, steps } = createApp();
      await click(app, [{ type: "file", namepattern: "a" }]);

      expect(steps).toEqual(["create a.md"]);
    });

    test("opens nothing if the daily note cannot be created (#66)", async () => {
      const { app, steps } = createApp([], ["last.md"]);
      app.vault.create = vi.fn(async () => { throw new Error("disk full"); });
      await click(app, NOTE);

      expect(steps).toEqual([]);
      expect(notice).toHaveBeenCalledTimes(1);
    });

    test.each([[new Error("no view"), new Error("no view")], [undefined, "error"]])("says if the note cannot be opened, with the reason %s (#66)", async (reason, expected) => {
      const { app, openFile } = createApp([], ["2026/2026-07-31.md", "last.md"]);
      openFile.mockRejectedValueOnce(reason);
      await click(app, NOTE);

      expect(notice.mock.calls).toEqual([[`${I18N("error.fail.open.file")} '2026/2026-07-31.md'`, expected]]);
    });
  });
});