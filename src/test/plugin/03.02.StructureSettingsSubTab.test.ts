/**
 *  src/test/plugin/03.02.StructureSettingsSubTab.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the page for the structure: what the user sees, and what is stored after
 *  a change. The dialog for an entry has tests of its own.
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class with tests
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
import      { moment                  } from "obsidian";
import      { afterEach,
              beforeEach,
              vi                      } from "vitest";
import      { I18N                    } from "../../lib/bootstrap";
import      { StructureSettingsSubTab } from "../../lib/plugin/tabs";
import type { FolderStructure         } from "../../lib/types";
import      { Modal                   } from "../__mocks__/obsidian";
import      { defined,
              invalid,
              pageContext             } from "../helpers";

/*
 *  Some tests before this one replace the package with `vi.mock`. This module is the first
 *  one that imports the code for saving, which would get their log without this line.
 */
vi.unmock("ts-obsidian-log");

// The log that the code under test uses.
const { Log } = await vi.importActual<typeof import("ts-obsidian-log")>("ts-obsidian-log");

/**
 *  Returns the names of the entries, with their type and their children.
 *
 *  @param nodes - The entries.
 *
 *  @returns One text per entry, e.g. `folder a [file b]`.
 *
 *  @issues #16
 */
function describeNodes(nodes: FolderStructure[]): string[] {
  return nodes.map(({ type, namepattern, children }) =>
    `${type} ${namepattern}${children ? ` [${describeNodes(children).join(", ")}]` : ""}`);
}

/**
 *  Opens the page.
 *
 *  @param structure - The stored structure, as entries or as text.
 *  @param saveSettings - Called when the page saves the settings.
 *  @param language - The stored language of the names.
 *
 *  @returns The page, its elements, and what is stored.
 *
 *  @issues #15, #16
 */
function open(structure: FolderStructure[] | string, saveSettings = vi.fn(async () => {}), language = "obsidian") {
  const context = pageContext(typeof structure === "string" ? structure : JSON.stringify(structure), saveSettings);
  context.settings.language = language;

  const all     = (name: string) => Array.from(context.containerEl.querySelectorAll<HTMLElement>(name));
  const get     = (name: string, index = 0) => defined(all(name)[index], `${name} ${index}`);

  new StructureSettingsSubTab().render(context);

  return {
    all,
    click:    (icon: string, index = 0) => { get(`[data-icon='${icon}']`, index).click(); },
    disabled: (icon: string) => all(`[data-icon='${icon}']`).map(el => el.classList.contains("is-disabled")),
    get,
    names:    () => all(".dns-text > :first-child").map(el => el.textContent),
    saveSettings,
    settings: context.settings,
    stored:   () => describeNodes(invalid<FolderStructure[]>(JSON.parse(context.settings.structure)))
  };
}

/**
 *  Enters a name in the open dialog and closes it.
 *
 *  @param name - The name.
 *
 *  @issues #15
 */
function finishDialog(name: string): void {
  const modal = defined(Modal.last, "the dialog");
  const input = defined(modal.contentEl.querySelector("input"), "the field");

  input.value = name;
  input.dispatchEvent(new Event("input"));
  modal.closeEl.click();
}

// The language that the other tests use.
const LANGUAGE = moment.locale();
// Three files next to each other.
const FILES: FolderStructure[] = ["a", "b", "c"].map(namepattern => ({ type: "file", namepattern }));
// A folder with two files.
const TREE: FolderStructure[]  = [{ type: "folder", namepattern: "dir", children: [{ type: "file", namepattern: "a" }, { type: "file", namepattern: "b" }] }];

describe("Running plugin/03.02.StructureSettingsSubTab.test.ts", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-31T12:00:00") });
    moment.locale("en");
  });

  afterEach(() => {
    vi.useRealTimers();
    moment.locale(LANGUAGE);
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  describe("Testing the page", () => {
    test("has a header (#16)", () => {
      expect(new StructureSettingsSubTab().header).toBe(I18N("settings.tab.structure"));
    });

    test("shows an empty list without a structure (#16)", () => {
      const { all, get } = open("");

      expect(all(".dns-name")).toHaveLength(0);
      expect(get(".dns-empty").textContent).toBe(I18N("structure.empty"));
      expect(all("button").map(el => el.textContent)).toEqual([I18N("button.add.file"), I18N("button.add.folder")]);
    });

    test("shows every entry with its icon, its name and the name of today (#15)", () => {
      const { all, names } = open([{ type: "folder", namepattern: "{{YYYY}}", children: [{ type: "file", namepattern: "{{YYYY}}-{{MM}} x.md" }] }]);

      expect(names()).toEqual(["{{YYYY}}", "{{YYYY}}-{{MM}} x.md"]);
      expect(all(".dns-name .dns-icon").map(el => el.dataset["icon"])).toEqual(["folder", "file-text"]);
      expect(all(".dns-row:not(.dns-head) .dns-today").map(el => el.textContent)).toEqual(["2026", "2026-07 x.md"]);
      expect(all(".dns-placeholder").map(el => el.textContent)).toEqual(["{{YYYY}}", "{{YYYY}}", "{{MM}}"]);
      expect(all(".dns-name").map(el => el.querySelectorAll(".dns-indent").length)).toEqual([0, 1]);
      expect(all(".dns-empty")).toHaveLength(0);
    });

    test("shows the templates (#15)", () => {
      const { all } = open([{ type: "folder", namepattern: "a", template: "T/year.md" }, { type: "file", namepattern: "b", template: "T/daily.md" }, { type: "file", namepattern: "c" }]);

      expect(all(".dns-template").map(el => el.textContent)).toEqual([`${I18N("entry.foldernote")} T/year`, `${I18N("entry.template")} T/daily`]);
    });

    test("does not show entries of a file, but keeps them (#15)", () => {
      const { click, names, stored } = open([{ type: "file", namepattern: "a", children: [{ type: "file", namepattern: "b" }] }, { type: "file", namepattern: "c" }]);
      expect(names()).toEqual(["a.md", "c.md"]);

      click("arrow-down");
      expect(stored()).toEqual(["file c", "file a [file b]"]);
    });
  });

  describe("Testing the language of the names", () => {
    // A folder whose name depends on the language.
    const DAY: FolderStructure[] = [{ type: "folder", namepattern: "{{dddd}}", children: [{ type: "file", namepattern: "a" }] }];

    // The texts below the setting, with the one for Obsidian and the one for a selected language.
    const hints = () => ({ obsidian: `${I18N("language.desc")} ${I18N("language.hint.obsidian")}`, selected: `${I18N("language.desc")} ${I18N("language.hint.selected")}` });

    /**
     *  Opens the page and returns the setting for the language as well.
     *
     *  @param language - The stored language.
     *
     *  @returns The page, the list of languages, and how to select one.
     *
     *  @issues #44
     */
    function openLanguage(language?: string) {
      const page   = open(DAY, undefined, language);
      const row    = page.get(`[data-name='${I18N("language.name")}']`);
      const select = defined(row.querySelector("select"), "the list");

      return {
        ...page,
        hint:    () => row.dataset["desc"],
        options: Array.from(select.options),
        pick:    (value: string) => { select.value = value; select.dispatchEvent(new Event("change")); },
        select,
        today:   () => page.get(".dns-folder .dns-today").textContent
      };
    }

    test("shows the language of Obsidian first, with its name (#44)", () => {
      const { hint, options, select, today } = openLanguage();

      expect(select.value).toBe("obsidian");
      expect([options[0]?.value, options[0]?.text]).toEqual(["obsidian", `${I18N("language.obsidian")} (English)`]);
      expect(options.map(({ value }) => value)).toEqual(expect.arrayContaining(["de", "en", "fr"]));
      expect(hint()).toBe(hints().obsidian);
      expect(today()).toBe("Friday");
    });

    test("shows the code of the language of Obsidian if it has no name (#44)", () => {
      // Montenegrin: Moment.js knows it, but the system has no name for this code
      moment.locale("me");

      expect(openLanguage().options[0]?.text).toBe(`${I18N("language.obsidian")} (me)`);
    });

    test("shows a stored language (#44)", () => {      const { hint, select, today } = openLanguage("de");

      expect(select.value).toBe("de");
      expect(hint()).toBe(hints().selected);
      expect(today()).toBe("Freitag");
    });

    test("stores a selected language and shows its names at once (#44)", () => {
      const { get, hint, pick, saveSettings, select, settings, stored, today } = openLanguage();
      pick("de");

      expect(settings.language).toBe("de");
      expect(saveSettings).toHaveBeenCalledTimes(1);
      expect([today(), hint()]).toEqual(["Freitag", hints().selected]);
      // the list is still the same element, so it keeps the focus
      expect(get("select")).toBe(select);

      pick("obsidian");
      expect(settings.language).toBe("obsidian");
      expect([today(), hint()]).toEqual(["Friday", hints().obsidian]);
      expect(stored()).toEqual(["folder {{dddd}} [file a]"]);
    });

    test("keeps hidden entries hidden (#44)", () => {
      const { click, names, pick } = openLanguage();
      click("chevron-down");
      pick("de");

      expect(names()).toEqual(["{{dddd}}"]);
    });

    test("opens the dialog with the language (#44)", () => {
      const { click, pick } = openLanguage();
      pick("de");

      for (const icon of ["pencil", "plus"]) {
        click(icon);
        expect(defined(Modal.last, "the dialog").contentEl.querySelector<HTMLElement>(".dns-placeholders button:last-child")?.title).toBe("{{dddd}}: Freitag");
      }
    });

    test.each(["", "xx", invalid<string>(null)])("shows %j as the language of Obsidian and does not store anything (#44)", language => {
      const { saveSettings, select, settings } = openLanguage(language);

      expect(select.value).toBe("obsidian");
      expect(settings.language).toBe(language);
      expect(saveSettings).not.toHaveBeenCalled();
    });

    test("shows a stored language without a name by its code (#44)", () => {
      const { options, select } = openLanguage("x-pseudo");

      expect(select.value).toBe("x-pseudo");
      expect(options.at(-1)?.text).toBe("x-pseudo");
    });
  });

  describe("Testing a damaged structure", () => {    test("is shown as text and can be reset (#15)", () => {
      const { all, get, names, saveSettings, stored } = open("{ invalid");

      expect(get("p").textContent).toBe(I18N("structure.damaged"));
      expect(get("pre").textContent).toBe("{ invalid");
      expect(all("button").map(el => el.textContent)).toEqual([I18N("button.reset")]);
      expect(saveSettings).not.toHaveBeenCalled();

      get("button").click();
      expect(stored()).toEqual([]);
      expect(saveSettings).toHaveBeenCalledTimes(1);
      expect([names(), all("pre")]).toEqual([[], []]);
    });
  });

  describe("Testing changes of an entry", () => {
    test("stores what the dialog returns (#15)", () => {
      const { click, names, saveSettings, stored } = open(FILES);
      click("pencil", 1);
      finishDialog("new");

      expect(stored()).toEqual(["file a", "file new", "file c"]);
      expect(names()).toEqual(["a.md", "new.md", "c.md"]);
      expect(saveSettings).toHaveBeenCalledTimes(1);
    });

    test("keeps the entries of a folder that gets a new name (#15)", () => {
      const { click, stored } = open(TREE);
      click("pencil");
      finishDialog("new");

      expect(stored()).toEqual(["folder new [file a, file b]"]);
    });

    test("shows a notice if saving fails (#16)", async () => {
      const notice = vi.spyOn(Log.init(), "notice").mockReturnValue(invalid(undefined));
      const error  = new Error("no permission");
      const { click } = open(FILES, vi.fn(async () => { throw error; }));
      click("trash-2");

      await vi.waitFor(() => { expect(notice).toHaveBeenCalledWith(I18N("error.save"), error); });
    });
  });

  describe("Testing adding and deleting entries", () => {
    test.each([[0, "file"], [1, "folder"]])("button %i adds a %s at the end (#15)", (index, type) => {
      const { get, saveSettings, stored } = open(FILES.slice(0, 1));
      get("button", index).click();
      expect(saveSettings).not.toHaveBeenCalled();

      finishDialog("new");
      expect(stored()).toEqual(["file a", `${type} new`]);
    });

    test("adds entries only to folders, and shows them (#15)", () => {
      const { all, click, names, stored } = open([...TREE, { type: "folder", namepattern: "empty" }]);
      expect(all("[data-icon='plus']")).toHaveLength(2);

      click("chevron-down");
      expect(names()).toEqual(["dir", "empty"]);
      click("plus");
      finishDialog("new");
      expect(stored()).toEqual(["folder dir [file a, file b, file new]", "folder empty"]);
      expect(names()).toEqual(["dir", "a.md", "b.md", "new.md", "empty"]);

      click("plus", 1);
      finishDialog("first");
      expect(stored()[1]).toBe("folder empty [file first]");
    });

    test("deletes an entry (#16)", () => {
      const { click, names, stored } = open(FILES);
      click("trash-2", 1);

      expect(stored()).toEqual(["file a", "file c"]);
      expect(names()).toEqual(["a.md", "c.md"]);
    });

    test("deletes a folder only without entries, and keeps it a folder until then (#15)", () => {
      const { click, disabled, get, stored } = open(TREE);
      expect(disabled("trash-2")).toEqual([true, false, false]);
      expect(get("[data-icon='trash-2']").title).toBe(I18N("entry.remove.blocked"));

      click("trash-2");
      expect(stored()).toEqual(["folder dir [file a, file b]"]);

      click("trash-2", 1);
      click("trash-2", 1);
      expect(stored()).toEqual(["folder dir []"]);

      click("trash-2");
      expect(stored()).toEqual([]);
    });
  });

  describe("Testing moving entries", () => {
    test("moves an entry up and down (#16)", () => {
      const { click, stored } = open(FILES);
      click("arrow-down");
      expect(stored()).toEqual(["file b", "file a", "file c"]);

      click("arrow-up", 2);
      expect(stored()).toEqual(["file b", "file c", "file a"]);
    });

    test("does not move the first entry up and the last one down (#16)", () => {
      const { disabled } = open(FILES);

      expect(disabled("arrow-up")).toEqual([true, false, false]);
      expect(disabled("arrow-down")).toEqual([false, false, true]);
    });
  });

  describe("Testing hiding the entries of a folder", () => {
    test("hides and shows them, and keeps this after a change (#15, #16)", () => {
      const { click, names, saveSettings } = open([...TREE, ...FILES.slice(2)]);
      click("chevron-down");
      expect(names()).toEqual(["dir", "c.md"]);
      expect(saveSettings).not.toHaveBeenCalled();

      click("arrow-down");
      expect(names()).toEqual(["c.md", "dir"]);

      click("chevron-right");
      expect(names()).toEqual(["c.md", "dir", "a.md", "b.md"]);
    });

    test("is possible only for folders with entries (#16)", () => {
      const { all } = open([...TREE, { type: "folder", namepattern: "empty" }]);

      expect(all(".dns-toggle").map(el => el.childElementCount)).toEqual([1, 0, 0, 0]);
    });
  });
});
