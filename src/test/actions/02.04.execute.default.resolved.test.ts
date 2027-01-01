/**
 *  src/test/actions/02.04.execute.default.resolved.test.ts: ts-notes-daily-note-structure
 *
 *  Every pattern gets the text for a date: formats of Moment.js, and the month in which the
 *  week begins for every day of a week. Unknown patterns get none.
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
import        path             from "path";
import      { fileURLToPath  } from "url";
import      { moment         } from "obsidian";
import      { SPECIALWEEKKEYS,
              SPECIALWEEKMAP } from "../../lib/actions/constants";
import      { resolved,
              patterns       } from "../../lib/actions/execute.default";
import      { defined        } from "../helpers";
import type { SpecialWeekKey } from "../../lib/actions/constants";
import type { NamePattern    } from "../../lib/actions/execute.default";

// A pattern for the first day of the week.
type SpecialWeekPattern = NamePattern & { format: SpecialWeekKey };

describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {
  describe("Testing resolved", () => {
    test("Function exists and is callable", () => {
      expect(typeof resolved).toBe("function");
    });

    test("Resolves standard Moment.js formats", () => {
      const now = moment("2026-01-17");
      const pttrns = patterns("{{YYYY}}-{{MM}}-{{DD}}");
      resolved(now, pttrns);

      pttrns.forEach((p) => {
        expect(p.resolved).toBe(now.format(p.format));
      });
    });

    test("Resolves SpecialWeekKeys correctly", () => {
      // a Saturday
      const now = moment("2026-01-17");
      const pttrns: SpecialWeekPattern[] = SPECIALWEEKKEYS.map((key) => ({ key: `{{${key}}}`, format: key }));

      resolved(now, pttrns);

      pttrns.forEach((p) => {
        const cday = now.day();
        const delta = cday < 1 ? 6 : cday - 1;
        const frstday = moment(now).add(-delta, "days");
        const expected = frstday.format(SPECIALWEEKMAP[p.format]);
        expect(p.resolved).toBe(expected);
      });
    });

    test("Leaves unknown patterns unresolved", () => {
      const now = moment();
      const pttrns: NamePattern[] = [{ key: "{{UNKNOWN}}", format: "UNKNOWN" }];
      resolved(now, pttrns);
      expect(defined(pttrns[0], "the pattern").resolved).toBeUndefined();
    });

    test("Mixed standard and special patterns", () => {
      const now = moment("2026-01-17");
      const pttrns: NamePattern[] = [
        { key: "{{YYYY}}", format: "YYYY" },
        { key: "{{MOW}}", format: "MOW" },
      ];
      resolved(now, pttrns);

      expect(pttrns[0]?.resolved).toBe(now.format("YYYY"));

      const cday = now.day();
      const delta = cday < 1 ? 6 : cday - 1;
      const frstday = moment(now).add(-delta, "days");
      expect(pttrns[1]?.resolved).toBe(frstday.format(SPECIALWEEKMAP["MOW"]));
    });

    test("SpecialWeekKeys resolve correctly for all weekdays", () => {
      // the days of one week by their number, beginning with Sunday
      const weekdays = {
        0: "2026-01-18",
        1: "2026-01-12",
        2: "2026-01-13",
        3: "2026-01-14",
        4: "2026-01-15",
        5: "2026-01-16",
        6: "2026-01-17",
      };

      Object.values(weekdays).forEach((date) => {
        const now = moment(date);
        const pttrns: SpecialWeekPattern[] = SPECIALWEEKKEYS.map((key) => ({ key: `{{${key}}}`, format: key }));

        resolved(now, pttrns);

        pttrns.forEach((p) => {
          const cday = now.day();
          const delta = cday < 1 ? 6 : cday - 1;
          const frstday = moment(now).add(-delta, "days");
          const expected = frstday.format(SPECIALWEEKMAP[p.format]);
          expect(p.resolved).toBe(expected);
        });
      });
    });

  });
});
