/**
 *  src/test/actions/02.16.execute.default.errors.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the messages when a file or a folder cannot be created, and for a missing
 *  template.
 *
 *//*
 *  Issues:
 *  - #4 Add CSS rules for the notice-* classes
 *  - #16 Cover the settings page and the plugin class with tests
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
import { App     } from "obsidian";
import { afterAll,
         beforeEach,
         vi      } from "vitest";
import { build   } from "../../lib/actions/execute.default";
import { I18N    } from "../../lib/bootstrap";
import { FILE,
         FOLDER  } from "../../lib/types";
import { invalid } from "../helpers";

/*
 *  The log that the code under test uses. Some tests before this one replace the
 *  package with `vi.mock`, so a normal import would return another log.
 */
const { Log } = await vi.importActual<typeof import("ts-obsidian-log")>("ts-obsidian-log");

describe("Running actions/02.16.execute.default.errors.test.ts", () => {
  const notice = vi.spyOn(Log.init(), "notice");

  beforeEach(() => { notice.mockClear(); });
  afterAll(() => { notice.mockClear(); });

  test("reports a missing template and creates the file without content (#16)", async () => {
    const app    = new App();
    const create = vi.spyOn(app.vault, "create");
    await build(app, [], [{ type: FILE, namepattern: "note.md", template: "missing.md" }]);

    expect(notice).toHaveBeenCalledTimes(1);
    expect(notice).toHaveBeenCalledWith(I18N("error.fail.create.file.content"), expect.any(Error));
    expect(String(notice.mock.calls[0]?.[1])).toContain("'missing.md'");
    expect(create).toHaveBeenCalledWith("note.md", "");
  });

  test("shows a file that cannot be created and goes on (#16, #34)", async () => {
    const app    = new App();
    const reason = new Error("disk full");
    const create = vi.spyOn(app.vault, "create").mockRejectedValueOnce(reason);
    await build(app, [], [{ type: FILE, namepattern: "a.md" }, { type: FILE, namepattern: "b.md" }]);

    expect(notice.mock.calls).toEqual([[`${I18N("error.fail.create.file")} 'a.md'`, reason]]);
    expect(create).toHaveBeenLastCalledWith("b.md", "");
  });

  test("shows a folder that cannot be created and creates nothing in it (#16, #34)", async () => {
    const app    = new App();
    const reason = new Error("no permission");
    const create = vi.spyOn(app.vault, "create");
    vi.spyOn(app.vault, "createFolder").mockRejectedValueOnce(reason);
    await build(app, [], [{ type: FOLDER, namepattern: "folder", children: [{ type: FILE, namepattern: "a.md" }] }]);

    expect(notice.mock.calls).toEqual([[`${I18N("error.fail.create.folder")} 'folder'`, reason]]);
    expect(create).not.toHaveBeenCalled();
  });

  test("reports an entry of an unknown type as an error (#4, #16)", async () => {
    await build(new App(), [], [invalid({ type: "link", namepattern: "a" })]);

    expect(notice.mock.calls).toEqual([[`${I18N("error.settings.structure.unknown.type")} 'link'`, "error"]]);
  });
});
