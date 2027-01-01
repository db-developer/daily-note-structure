/**
 *  src/test/actions/02.15.execute.default.missing.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the messages for a missing and for an invalid structure, as after a click
 *  on the icon.
 *
 *//*
 *  Issues:
 *  - #4 Add CSS rules for the notice-* classes
 *  - #13 The first click after the installation shows an error
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { App              } from "obsidian";
import { afterEach,
         beforeEach,
         vi               } from "vitest";
import { executeDefault   } from "../../lib/actions/execute.default";
import { I18N             } from "../../lib/bootstrap";
import { DEFAULT_SETTINGS } from "../../lib/settings";
import { invalid          } from "../helpers";

/*
 *  The log that the code under test uses. Some tests before this one replace the
 *  package with `vi.mock`, so a normal import would return another log.
 */
const { Log } = await vi.importActual<typeof import("ts-obsidian-log")>("ts-obsidian-log");

describe("Running actions/02.15.execute.default.missing.test.ts", () => {
  const notice = vi.spyOn(Log.init(), "notice");

  beforeEach(() => { notice.mockClear(); });
  afterEach(() => { notice.mockClear(); });

  describe("Testing executeDefault without a structure", () => {
    test("asks for a structure with the default settings (#13)", async () => {
      await executeDefault(new App(), DEFAULT_SETTINGS);

      expect(notice.mock.calls).toEqual([[I18N("info.settings.structure.missing")]]);
    });

    test.each([
      ["spaces only", " \n\t"],
      ["an empty list", "[]"],
      ["null", null],
      ["undefined", undefined]
    ])("asks for a structure for %s (#13)", async (_name, structure) => {
      await executeDefault(new App(), { ...DEFAULT_SETTINGS, structure: invalid<string>(structure) });

      expect(notice.mock.calls).toEqual([[I18N("info.settings.structure.missing")]]);
    });
  });

  describe("Testing executeDefault with an invalid structure", () => {
    test("reports invalid JSON as an error (#13)", async () => {
      await executeDefault(new App(), { ...DEFAULT_SETTINGS, structure: "{ invalid" });

      expect(notice.mock.calls).toEqual([[I18N("error.fail.parse.settings.structure"), expect.any(SyntaxError)]]);
    });

    test("reports JSON that is no list as an error (#4, #13)", async () => {
      await executeDefault(new App(), { ...DEFAULT_SETTINGS, structure: "{}" });

      expect(notice.mock.calls).toEqual([[I18N("error.settings.structure.must.be.array"), "error"]]);
    });
  });
});
