/**
 *  src/test/actions/02.13.execute.default.toError.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the function that turns what was thrown into an error.
 *
 *//*
 *  Issues:
 *  - #8 Add ESLint and a type check
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { toError } from "../../lib/actions/execute.default";

describe("Running actions/02.13.execute.default.toError.test.ts", () => {
  describe("Testing function toError", () => {
    test("returns an error as it is (#8)", () => {
      const error = new TypeError("no folder");
      expect(toError(error)).toBe(error);
    });

    test.each([
      ["a text", "no folder", "no folder"],
      ["a number", 7, "7"],
      ["null", null, "null"],
      ["undefined", undefined, "undefined"]
    ])("returns a new error for %s (#8)", (_name, thrown, message) => {
      const error = toError(thrown);

      expect(error).toBeInstanceOf(Error);
      expect(error.message).toBe(message);
    });
  });
});
