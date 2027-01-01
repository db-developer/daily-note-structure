/**
 *  src/test/actions/02.01.execute.default.isSpecialWeekKey.test.ts: ts-notes-daily-note-structure
 *
 *  Patterns for the month in which the week begins are recognized, all other texts are not.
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
import { describe,
         test,
         expect           } from "vitest";
import { SPECIALWEEKMAP,
         SPECIALWEEKKEYS,
         SpecialWeekKey   } from "../../lib/actions/constants";
import { isSpecialWeekKey } from "../../lib/actions/execute.default";

describe(`Running ${(fileURLToPath(import.meta.url).split(path.sep).join("/").split("/test/")[1] || fileURLToPath(import.meta.url))}`, () => {
  describe("Testing isSpecialWeekKey", () => {
    test("Function exists and is callable", () => {
      expect(typeof isSpecialWeekKey).toBe("function");
    });

    test("Recognizes all valid SPECIALWEEKKEYS", () => {
      SPECIALWEEKKEYS.forEach((key: SpecialWeekKey) => {
        expect(isSpecialWeekKey(key)).toBe(true);
      });
    });

    test("Rejects invalid strings", () => {
      const invalidKeys = ["INVALID", "", "Mow", "mow", "123", "MMMM"];
      invalidKeys.forEach((key) => {
        expect(isSpecialWeekKey(key)).toBe(false);
      });
    });

    test("Type narrowing works", () => {
      const key: string = "MOW";
      if (isSpecialWeekKey(key)) {
        // inside this block, TypeScript knows that it is a key of the map
        const format = SPECIALWEEKMAP[key];
        expect(typeof format).toBe("string");
      }
    });
  });
});
