/**
 *  src/test/structure/01.05.language.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the language for the names: which stored values are valid, which languages can
 *  be selected, and that the language of Obsidian never changes.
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
import { moment   } from "obsidian";
import { afterEach,
         beforeEach,
         vi       } from "vitest";
import { languageName,
         languageOf,
         languages,
         now,
         OBSIDIAN } from "../../lib/structure/language";
import { invalid  } from "../helpers";
import "moment/min/locales";

// The language that the other tests use.
const LANGUAGE = moment.locale();
// Values that are no language: damaged, unknown, or a member that every object has.
const INVALID  = [undefined, null, "", " ", 1, true, {}, ["de"], "xx", "DE", "constructor", "__proto__"];

describe("Running structure/01.05.language.test.ts", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-08-01T12:00:00") }); });

  afterEach(() => {
    vi.useRealTimers();
    moment.locale(LANGUAGE);
  });

  describe("Testing languageOf", () => {
    test("the language of Obsidian is stored as a word of its own (#44)", () => {
      expect(OBSIDIAN).toBe("obsidian");
      expect(moment.locales()).not.toContain(OBSIDIAN);
    });

    test.each([OBSIDIAN, "de", "en", "en-gb", "pt-br"])("keeps %s (#44)", value => {
      expect(languageOf(value)).toBe(value);
    });

    test.each(INVALID)("takes %j as the language of Obsidian (#44)", value => {
      expect(languageOf(value)).toBe(OBSIDIAN);
    });
  });

  describe("Testing now", () => {
    test.each([
      ["de", OBSIDIAN, "August Samstag"],
      ["en", OBSIDIAN, "August Saturday"],
      ["de", "en",     "August Saturday"],
      ["en", "de",     "August Samstag"],
      ["en", "fr",     "août samedi"]
    ])("with Obsidian in %s and the value %s, the names are %s (#44)", (obsidian, value, expected) => {
      moment.locale(obsidian);

      expect(now(value).format("MMMM dddd")).toBe(expected);
      expect(moment.locale()).toBe(obsidian);
      expect(moment().locale()).toBe(obsidian);
    });

    test.each(INVALID)("with the value %j, the names follow Obsidian (#44)", value => {
      moment.locale("de");

      expect(now(invalid(value)).format("dddd")).toBe("Samstag");
    });

    test("returns the current time (#44)", () => {
      expect(now("de").format("YYYY-MM-DD HH:mm")).toBe("2026-08-01 12:00");
    });
  });

  describe("Testing languageName", () => {
    test.each([["de", "fr", "Französisch"], ["en", "fr", "French"], ["en", "pt-br", "Brazilian Portuguese"], ["en", "x-pseudo", undefined], ["en", "xx", undefined]])("in %s, %s is %s (#44)", (display, code, expected) => {
      moment.locale(display);

      expect(languageName(code)).toBe(expected);
    });

    test.each([null, undefined])("there is no name for %s (#44)", value => {
      expect(languageName(invalid(value))).toBeUndefined();
    });
  });

  describe("Testing languages", () => {    test.each([
      ["de", ["Deutsch", "Englisch", "Französisch"]],
      ["en", ["English", "French", "German"]]
    ])("in %s, the names are %j, in their order (#44)", (display, expected) => {
      moment.locale(display);

      const list  = languages();
      const names = list.map(({ name }) => name);

      expect(names.filter(name => expected.includes(name))).toEqual(expected);
      expect(names).toEqual([...names].sort(new Intl.Collator(display).compare));
      expect(moment.locale()).toBe(display);
    });

    test("every language has a name and can be stored (#44)", () => {
      moment().locale("xx");
      const list = languages();

      expect(list.length).toBeGreaterThan(50);
      expect(list.filter(({ name }) => !name)).toEqual([]);
      expect(list.filter(({ code }) => languageOf(code) !== code)).toEqual([]);
      expect(list.map(({ code }) => code)).not.toContain("x-pseudo");
      expect(new Set(list.map(({ code }) => code)).size).toBe(list.length);
    });
  });
});
