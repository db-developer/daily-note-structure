/**
 *  src/test/actions/02.19.execute.default.language.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the names that a click creates with a selected language: for the names of
 *  months and days, for the weeks, and for the month in which the week begins.
 *
 *//*
 *  Issues:
 *  - #44 Select the language for the names of folders and notes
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
              moment                           } from "obsidian";
import      { afterEach,
              vi                               } from "vitest";
import      { executeDefault                   } from "../../lib/actions/execute.default";
import      { DEFAULT_SETTINGS                 } from "../../lib/settings";
import type { DailyNoteStructurePluginSettings } from "../../lib/settings";
import      { checkEntry                       } from "../../lib/structure/check";
import      { now                              } from "../../lib/structure/language";
import      { todaysName                       } from "../../lib/structure/today";
import      { invalid                          } from "../helpers";
import "moment/min/locales";

// The language that the other tests use.
const LANGUAGE = moment.locale();

/**
 *  Clicks on the icon.
 *
 *  @param day - The day, e.g. `2026-08-01`.
 *  @param structure - The entries.
 *  @param settings - The other settings.
 *
 *  @returns The paths of the created folders and notes, in their order.
 *
 *  @issues #44
 */
async function click(day: string, structure: object[], settings: Partial<DailyNoteStructurePluginSettings>): Promise<string[]> {
  const app    = new App();
  const create = vi.spyOn(app.vault, "create");
  const folder = vi.spyOn(app.vault, "createFolder");

  vi.useFakeTimers({ toFake: ["Date"], now: new Date(`${day}T12:00:00`) });
  await executeDefault(app, invalid<DailyNoteStructurePluginSettings>({ ...settings, structure: JSON.stringify(structure) }));
  return [...folder.mock.calls, ...create.mock.calls].map(([path]) => path);
}

describe("Running actions/02.19.execute.default.language.test.ts", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    moment.locale(LANGUAGE);
  });

  describe("Testing a click on the icon", () => {
    test("uses the language for folders, their notes and everything inside (#44)", async () => {
      const structure = [{ type: "folder", namepattern: "{{MMMM}}", template: "T.md", children: [{ type: "folder", namepattern: "{{dddd}}", children: [{ type: "file", namepattern: "{{MMM}} {{ddd}}" }] }] }];
      moment.locale("en");

      expect(await click("2026-07-31", structure, { language: "de" })).toEqual(["Juli", "Juli/Freitag", "Juli/Juli.md", "Juli/Freitag/Juli Fr..md"]);
      expect(await click("2026-07-31", structure, { language: "obsidian" })).toEqual(["July", "July/Friday", "July/July.md", "July/Friday/Jul Fri.md"]);
      expect(moment.locale()).toBe("en");
    });

    test.each([{}, { language: invalid<string>(null) }, { language: "" }, { language: "xx" }])("with the settings %j, the names follow Obsidian (#44)", async settings => {
      moment.locale("de");

      expect(await click("2026-07-31", [{ type: "file", namepattern: "{{dddd}}" }], settings)).toEqual(["Freitag.md"]);
    });

    /*
     *  2027-01-03 is a Sunday. In English, a new week begins on this day, and the week with
     *  January 1 is week 1; in German, the week ends on this day and is week 53 by ISO 8601.
     */
    test.each([
      ["de", "53 53 53 12 Dezember"],
      ["en", "2 02 53 12 December"]
    ])("in %s, the weeks and the month of the week are %s (#44)", async (language, expected) => {
      moment.locale(language === "de" ? "en" : "de");

      expect(await click("2027-01-03", [{ type: "file", namepattern: "{{w}} {{ww}} {{WW}} {{MMOW}} {{MMMMOW}}" }], { language })).toEqual([`${expected}.md`]);
    });

    test("uses one time for all names, also at midnight (#44)", async () => {
      const app    = new App();
      const create = vi.spyOn(app.vault, "create").mockImplementation(async () => { vi.setSystemTime(new Date("2026-08-01T00:00:01")); return invalid(undefined); });

      vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-31T23:59:59") });
      await executeDefault(app, { ...DEFAULT_SETTINGS, structure: JSON.stringify([{ type: "file", namepattern: "a {{DD}}" }, { type: "file", namepattern: "b {{DD}}" }]) });
      expect(create.mock.calls.map(([path]) => path)).toEqual(["a 31.md", "b 31.md"]);
    });
  });

  describe("Testing the name of today and its check", () => {
    test("todaysName uses the language of the date (#44)", () => {
      vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-31T12:00:00") });

      expect(todaysName({ type: "file", namepattern: "{{dddd}}" }, now("de"))).toBe("Freitag.md");
      expect(todaysName({ type: "file", namepattern: "{{dddd}}" }, now("en"))).toBe("Friday.md");
    });

    test("checkEntry finds a character that only one language adds (#44)", () => {
      vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-08-01T12:00:00") });
      // The problems of a name that only contains the day, in a language.
      const check = (language: string) => checkEntry({ type: "file", namepattern: "{{Do}}" }, () => true, now(language));

      expect(check("en")).toEqual({});
      expect(check("sv")).toEqual({ namepattern: "problem.name.characters" });
    });
  });
});
