/**
 *  src/test/actions/02.13.execute.default.thrown.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the messages for what was thrown: the log gets it unchanged, also if it is no error.
 *  If nothing was thrown along, the message is shown as an error anyway.
 *
 *//*
 *  Issues:
 *  - #3 Upgrade ts-obsidian-log to ^2.0.0 and remove error casts
 *  - #8 Add ESLint and a type check
 *  - #34 Show a notice if a file or a folder cannot be created
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { App          } from "obsidian";
import { vi           } from "vitest";
import { createFile,
         createFolder } from "../../lib/actions/execute.default";
import { I18N         } from "../../lib/bootstrap";
import { FILE,
         FOLDER       } from "../../lib/types";

/*
 *  The log that the code under test uses. Some tests before this one replace the
 *  package with `vi.mock`, so a normal import would return another log.
 */
const { Log } = await vi.importActual<typeof import("ts-obsidian-log")>("ts-obsidian-log");

// What can be thrown, with a name for the test.
const THROWN: [string, unknown][] = [
  ["an error", new TypeError("no folder")],
  ["a text", "no folder"],
  ["a number", 7],
  ["null", null],
  ["undefined", undefined]
];

describe("Running actions/02.13.execute.default.thrown.test.ts", () => {
  test.each(THROWN)("a file that cannot be created reports %s (#3)", async (_name, thrown) => {
    const app    = new App();
    const notice = vi.spyOn(Log.init(), "notice").mockClear();
    vi.spyOn(app.vault, "create").mockRejectedValueOnce(thrown);

    await expect(createFile(app, [], { type: FILE, namepattern: "a.md" })).resolves.toBeUndefined();
    expect(notice.mock.calls).toEqual([[`${I18N("error.fail.create.file")} 'a.md'`, thrown ?? "error"]]);
  });

  test.each(THROWN)("a folder that cannot be created reports %s (#3)", async (_name, thrown) => {
    const app    = new App();
    const notice = vi.spyOn(Log.init(), "notice").mockClear();
    vi.spyOn(app.vault, "createFolder").mockRejectedValueOnce(thrown);

    await createFolder(app, [], { type: FOLDER, namepattern: "a" });
    expect(notice.mock.calls).toEqual([[`${I18N("error.fail.create.folder")} 'a'`, thrown ?? "error"]]);
  });
});
