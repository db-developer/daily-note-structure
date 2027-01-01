/**
 *  src/test/actions/02.14.execute.default.readme.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the folders that the example of the README creates around the turn of a
 *  month and of a year: a week that spans two months has a folder in each of them,
 *  with the days of that month only.
 *
 *//*
 *  Issues:
 *  - #11 The example of the README creates a wrong folder at the turn of a month
 *  - #25 Restructure the README
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { readFileSync     } from "node:fs";
import { App,
         moment,
         TFile,
         TFolder          } from "obsidian";
import { afterEach,
         vi               } from "vitest";
import { executeDefault   } from "../../lib/actions/execute.default";
import { DEFAULT_SETTINGS } from "../../lib/settings";
import { FILE,
         FOLDER,
         FolderStructure  } from "../../lib/types";
import { stub             } from "../helpers";
import "moment/min/locales";

// The language that the other tests use.
const LANGUAGE = moment.locale();
// A row in the table of the README with the entries of the example: type, name and template.
const ROW      = /^\| (Folder|File) \| `([^`]+)` \| (?:`([^`]+)`|none) \|\r?$/gm;
// The entries of the example in the README, each of them inside the one before.
const ENTRIES  = [...readFileSync("README.md", "utf8").matchAll(ROW)].map(([, type, namepattern = "", template]): FolderStructure => ({
  type:     type === "File" ? FILE : FOLDER,
  namepattern,
  template: template && `${template}.md`
}));
// The same entries as the structure that the plugin stores.
const EXAMPLE  = JSON.stringify(ENTRIES.reduceRight<FolderStructure[]>((children, entry) => [{ ...entry, children }], []));

/**
 *  Creates the structure of the README once per day, as with a click on the icon.
 *
 *  @param language - The language of the names.
 *  @param days - The days, e.g. `2026-07-31`.
 *
 *  @returns The folders of all days and the daily notes, without the folder notes.
 *
 *  @issues #11, #25 (entries of the table)
 */
async function create(language: string, days: string[]): Promise<{ folders: string[]; notes: string[] }> {
  const app     = new App();
  const folders = new Set<string>();
  const files   = new Set<string>();

  app.vault.getFolderByPath = path => (folders.has(path) ? stub<TFolder>({ path }) : null);
  app.vault.getFileByPath   = path => (files.has(path) ? stub<TFile>({ path }) : null);
  app.vault.createFolder    = async path => { folders.add(path); return stub<TFolder>({ path }); };
  app.vault.create          = async path => { files.add(path); return stub<TFile>({ path }); };

  moment.locale(language);
  for (const day of days) {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${day}T12:00:00`) });
    await executeDefault(app, { ...DEFAULT_SETTINGS, structure: EXAMPLE });
  }
  return { folders: [...folders], notes: [...files].filter(path => /\d{4}-\d{2}-\d{2}\.md$/.test(path)) };
}

describe("Running actions/02.14.execute.default.readme.test.ts", () => {
  afterEach(() => {
    vi.useRealTimers();
    moment.locale(LANGUAGE);
  });

  describe("Testing the example of the README", () => {
    test("the README has a table with the entries of the example (#25)", () => {
      expect(ENTRIES.map(({ type, template }) => [type, template])).toEqual([
        [FOLDER, "Templates/Year.md"],
        [FOLDER, undefined],
        [FOLDER, undefined],
        [FILE,   "Templates/Day.md"],
      ]);
    });

    test("a week in two months has a folder in each of them (#11)", async () => {
      const { folders, notes } = await create("en", ["2026-07-30", "2026-07-31", "2026-08-01", "2026-08-02", "2026-08-03"]);

      expect(folders).toEqual([
        "2026",
        "2026/07 - Jul 2026",
        "2026/07 - Jul 2026/Week 31 (Jul 2026)",
        "2026/08 - Aug 2026",
        "2026/08 - Aug 2026/Week 31 (Aug 2026)",
        "2026/08 - Aug 2026/Week 32 (Aug 2026)",
      ]);
      expect(notes).toEqual([
        "2026/07 - Jul 2026/Week 31 (Jul 2026)/2026-07-30.md",
        "2026/07 - Jul 2026/Week 31 (Jul 2026)/2026-07-31.md",
        "2026/08 - Aug 2026/Week 31 (Aug 2026)/2026-08-01.md",
        "2026/08 - Aug 2026/Week 31 (Aug 2026)/2026-08-02.md",
        "2026/08 - Aug 2026/Week 32 (Aug 2026)/2026-08-03.md",
      ]);
    });

    test("a week in two years has a folder in each of them (#11)", async () => {
      const { folders } = await create("en", ["2026-12-31", "2027-01-01", "2027-01-03", "2027-01-04"]);

      expect(folders).toEqual([
        "2026",
        "2026/12 - Dec 2026",
        "2026/12 - Dec 2026/Week 53 (Dec 2026)",
        "2027",
        "2027/01 - Jan 2027",
        "2027/01 - Jan 2027/Week 53 (Jan 2027)",
        "2027/01 - Jan 2027/Week 01 (Jan 2027)",
      ]);
    });

    test("the folders are the same in German, with German names (#11)", async () => {
      const { folders } = await create("de", ["2026-07-31", "2026-08-01"]);

      expect(folders).toEqual([
        "2026",
        "2026/07 - Juli 2026",
        "2026/07 - Juli 2026/Week 31 (Juli 2026)",
        "2026/08 - Aug. 2026",
        "2026/08 - Aug. 2026/Week 31 (Aug. 2026)",
      ]);
    });
  });
});
