/**
 *  src/test/structure/02.18.today.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the name that an entry has today.
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { afterEach,
         beforeEach,
         vi         } from "vitest";
import { todaysName } from "../../lib/structure/today";
import { invalid    } from "../helpers";

describe("Running structure/02.18.today.test.ts", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-31T12:00:00") }); });
  afterEach(() => { vi.useRealTimers(); });

  test.each([
    ["file",   "{{YYYY}}-{{MM}}-{{DD}}",    "2026-07-31.md"],
    ["file",   "{{YYYY}}-{{MM}}-{{DD}}.md", "2026-07-31.md"],
    ["folder", "{{YYYY}}",                  "2026"],
    ["folder", "KW {{WW}}",                 "KW 31"]
  ] as const)("the %s %s is %s (#15)", (type, namepattern, expected) => {
    expect(todaysName({ type, namepattern })).toBe(expected);
  });

  test.each([null, undefined])("throws if the entry is %s (#15)", value => {
    expect(() => todaysName(invalid(value))).toThrow(TypeError);
  });
});
