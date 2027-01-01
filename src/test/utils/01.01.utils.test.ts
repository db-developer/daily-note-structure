/**
 *  src/test/utils/01.01.utils.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the small helpers: values that Rollup puts into the bundle.
 *
 *//*
 *  Issues:
 *  - #16 Cover the settings page and the plugin class with tests
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { rollupReplace } from "../../lib/utils";

describe("Running utils/01.01.utils.test.ts", () => {
  describe("Testing rollupReplace", () => {
    test("returns a text (#16)", () => {
      expect(rollupReplace("value", "fallback")).toBe("value");
    });

    test.each([undefined, null, "", "  ", 1])("returns the fallback for %j (#16)", value => {
      expect(rollupReplace(value, "fallback")).toBe("fallback");
    });
  });
});
