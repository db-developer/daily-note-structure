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
 *  - #57 Select the daily note of the structure
 *  - #59 Reset the daily note and select a folder note as the daily note
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #65 Say in the settings if Templater ignores new notes
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { moment,
              TFile                   } from "obsidian";
import      { afterEach,
              beforeEach,
              vi                      } from "vitest";
import      { I18N                    } from "../../lib/bootstrap";
import      { StructureSettingsSubTab } from "../../lib/plugin/tabs";
import      { findDaily               } from "../../lib/structure/daily";
import type { FolderStructure         } from "../../lib/types";
import      { Modal                   } from "../__mocks__/obsidian";
import      { defined,
              invalid,
              pageContext,
              setTemplates            } from "../helpers";
import type { TemplateSources         } from "../helpers";

/*
 *  Some tests before this one replace the package with `vi.mock`. Without this line, the code
 *  for saving could get their log.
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
 *  @param sources - The template folders of Templater and of the core plugin; only the folder
 *    `T` exists.
 *
 *  @returns The page, its elements, and what is stored.
 *
 *  @issues #15, #16, #61 (template folder)
 */
function open(structure: FolderStructure[] | string, saveSettings = vi.fn(async () => {}), language = "obsidian", sources: TemplateSources = {}) {
  const context = pageContext(typeof structure === "string" ? structure : JSON.stringify(structure), saveSettings);
  context.settings.language = language;

  // every note exists, except for one with this name
  context.plugin.app.vault.getAbstractFileByPath = path => (path.endsWith("gone.md") ? null : Object.assign(new TFile(), { path }));
  setTemplates(context.plugin.app, sources, ["T/year.md"]);

  // All elements of the page that match a selector.
  const all     = (name: string) => Array.from(context.containerEl.querySelectorAll<HTMLElement>(name));
  // One of these elements, the first one by default; it has to exist.
  const get     = (name: string, index = 0) => defined(all(name)[index], `${name} ${index}`);

  new StructureSettingsSubTab().render(context);

  return {
    all,
    containerEl: context.containerEl,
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

    test("shows the templates without a label and without the template folder, and the whole path as a tooltip (#15, #61)", () => {
      const structure: FolderStructure[] = [{ type: "folder", namepattern: "a", template: "T/year.md" }, { type: "file", namepattern: "b", template: "T2/daily.md" }, { type: "file", namepattern: "c" }];
      // The text and the tooltip of every template in the tree.
      const templates = (sources: TemplateSources) => open(structure, undefined, undefined, sources).all(".dns-template").map(el => [el.textContent, el.title]);

      expect(templates({ templater: "T" })).toEqual([["year", "T/year"], ["T2/daily", "T2/daily"]]);
      expect(templates({})).toEqual([["T/year", "T/year"], ["T2/daily", "T2/daily"]]);
    });

    test("marks a template that does not exist anymore (#61)", () => {
      const { all } = open([{ type: "folder", namepattern: "a", template: "T/gone.md" }, { type: "file", namepattern: "b", template: "T/daily.md" }], undefined, undefined, { templater: "T" });

      expect(all(".dns-template").map(el => el.classList.contains("dns-missing"))).toEqual([true, false]);
      expect(all(".dns-template").map(el => [el.textContent, el.title])).toEqual([["gone", `${I18N("entry.template.missing")} T/gone`], ["daily", "T/daily"]]);
    });
  });

  describe("Testing the template folder", () => {
    /**
     *  Opens the page and returns the row for the template folder.
     *
     *  @param sources - The template folders of Templater and of the core plugin.
     *
     *  @returns The text, whether it is marked as missing, and the names of all rows.
     *
     *  @issues #61
     */
    function openFolder(sources: TemplateSources) {
      const { all, get } = open([], undefined, undefined, sources);
      const row = get(`[data-name='${I18N("templates.name")}']`);

      return { isMissing: row.classList.contains("dns-templates-missing"), rows: all("[data-name]").map(el => el.dataset["name"]), text: row.dataset["desc"] };
    }

    test("is between the language and the daily note (#61)", () => {
      expect(openFolder({}).rows).toEqual([I18N("language.name"), I18N("templates.name"), I18N("daily.name")]);
    });

    test.each([
      [{ templater: "T", obsidian: "O" }, () => "Templater: T/",                                false],
      [{ obsidian: "T" },                 () => "Obsidian: T/",                                 false],
      [{ templater: "Gone" },             () => `Templater: Gone/ ${I18N("templates.missing")}`, true],
      [{},                                () => I18N("templates.missing"),                      true]
    ] as [TemplateSources, () => string, boolean][])("shows the folder and its source for %j (#61)", (sources, expected, expectedMissing) => {
      const { isMissing, text } = openFolder(sources);

      expect([text, isMissing]).toEqual([expected(), expectedMissing]);
    });

    test.each([
      [{ templater: "T" },                                             true],
      [{ obsidian: "T" },                                              false],
      [{ templater: "T", local: { trigger_on_file_creation: true } },  false],
      [{},                                                             false]
    ] as [TemplateSources, boolean][])("says for %j whether Templater ignores new notes: %j (#65)", (sources, isShown) => {
      const { all } = open([], undefined, undefined, sources);

      expect(all(".dns-templater-off").map(el => el.textContent)).toEqual(isShown ? [I18N("templates.templater.off")] : []);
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

    test("shows a stored language (#44)", () => {
      const { hint, select, today } = openLanguage("de");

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

  describe("Testing the daily note", () => {
    // A folder with two files, and a file next to it.
    const DAYS: FolderStructure[] = [
      { type: "folder", namepattern: "{{YYYY}}", children: [{ type: "file", namepattern: "{{dddd}}" }, { type: "file", namepattern: "tasks" }] },
      { type: "file", namepattern: "other" }
    ];
    // The same entries with the first file as the daily note.
    const SELECTED: FolderStructure[] = [{ type: "folder", namepattern: "{{YYYY}}", children: [{ type: "file", namepattern: "{{dddd}}", daily: true }, { type: "file", namepattern: "tasks" }] }, ...DAYS.slice(1)];

    /**
     *  Opens the page and returns what it shows of the daily note as well.
     *
     *  @param structure - The stored entries.
     *
     *  @returns The page, the radio buttons, and the daily note as it is shown and stored.
     *
     *  @issues #57
     */
    function openDaily(structure: FolderStructure[]) {
      const page   = open(structure);
      // The row with the path of the daily note.
      const row    = () => page.get(`[data-name='${I18N("daily.name")}']`);
      // The radio buttons of the tree.
      const radios = () => page.all("input[type='radio']").map(el => invalid<HTMLInputElement>(el));

      // a radio button reports a click, and can have the focus, only in the document
      document.body.append(page.containerEl);

      return {
        ...page,
        blue:     () => page.all(".dns-row.dns-daily .dns-today").map(el => el.textContent),
        checked:  () => radios().map(({ checked }) => checked),
        isBlue:   () => row().classList.contains("dns-daily-path"),
        isYellow: () => row().classList.contains("dns-daily-missing"),
        kept:     () => findDaily(invalid<FolderStructure[]>(JSON.parse(page.settings.structure))).map(({ namepattern }) => namepattern),
        radios,
        select:   (index: number) => { defined(radios()[index], `radio button ${index}`).click(); },
        text:     () => row().dataset["desc"]
      };
    }

    test("says so if no file is selected, and does not select one (#57)", () => {
      for (const structure of [DAYS, []]) {
        const { blue, checked, isBlue, isYellow, saveSettings, text } = openDaily(structure);

        expect(text()).toBe(I18N("daily.missing"));
        expect([isYellow(), isBlue()]).toEqual([true, false]);
        expect([blue(), checked().filter(Boolean)]).toEqual([[], []]);
        expect(saveSettings).not.toHaveBeenCalled();
      }
    });

    test("has a radio button for every file, and none for a folder without a note (#57)", () => {
      const { all, radios } = openDaily(DAYS);

      expect(all(".dns-row:not(.dns-head)").map(el => el.querySelectorAll("input[type='radio']").length)).toEqual([0, 1, 1, 1]);
      expect(new Set(radios().map(({ name }) => name)).size).toBe(1);
      expect(radios()[0]?.getAttribute("aria-label")).toBe(I18N("daily.select"));
    });

    test("stores the selected file at once, and shows it with its path of today (#57)", () => {
      const { blue, checked, isBlue, isYellow, kept, saveSettings, select, text } = openDaily(DAYS);
      select(0);

      expect(kept()).toEqual(["{{YYYY}}", "{{dddd}}"]);
      expect(saveSettings).toHaveBeenCalledTimes(1);
      expect(checked()).toEqual([true, false, false]);
      expect(blue()).toEqual(["Friday.md"]);
      expect(text()).toBe("2026 / Friday.md");
      expect([isYellow(), isBlue()]).toEqual([false, true]);

      select(2);
      expect(kept()).toEqual(["other"]);
      expect(checked()).toEqual([false, false, true]);
      expect([blue(), text()]).toEqual([["other.md"], "other.md"]);
    });

    test("keeps the focus at the radio button (#57)", () => {
      const { radios, select } = openDaily(DAYS);
      select(1);

      expect(document.activeElement).toBe(radios()[1]);
    });

    test("shows the stored selection, also if its folder is closed (#57)", () => {
      const { blue, checked, click, saveSettings, text } = openDaily(SELECTED);
      expect(checked()).toEqual([true, false, false]);

      click("chevron-down");
      expect([blue(), text()]).toEqual([[], "2026 / Friday.md"]);
      expect(saveSettings).not.toHaveBeenCalled();
    });

    test("shows the path in the language of the names (#57)", () => {
      const { get, text } = openDaily(SELECTED);
      const select = invalid<HTMLSelectElement>(get("select"));

      select.value = "de";
      select.dispatchEvent(new Event("change"));
      expect(text()).toBe("2026 / Freitag.md");
    });

    test("keeps the selection of an entry that is moved or edited (#57)", () => {
      const { checked, click, kept, text } = openDaily(SELECTED);
      click("arrow-down", 1);
      expect(checked()).toEqual([false, true, false]);

      click("pencil", 2);
      finishDialog("new");
      expect(kept()).toEqual(["{{YYYY}}", "new"]);
      expect(text()).toBe("2026 / new.md");
    });

    test("resets the selection with a button, which is shown only with a selection (#59)", () => {
      const { all, blue, checked, click, get, isYellow, kept, saveSettings, select, text } = openDaily(SELECTED);
      expect(get("[data-icon='x']").title).toBe(I18N("daily.reset"));

      click("x");
      expect(kept()).toEqual([]);
      expect(saveSettings).toHaveBeenCalledTimes(1);
      expect([isYellow(), text(), blue()]).toEqual([true, I18N("daily.missing"), []]);
      expect(checked()).toEqual([false, false, false]);
      expect(all("[data-icon='x']")).toHaveLength(0);

      select(0);
      expect(all("[data-icon='x']")).toHaveLength(1);
    });

    test("selects the note of a folder that has one (#59)", () => {
      const { all, blue, checked, kept, select, text } = openDaily([{ type: "folder", namepattern: "{{YYYY}}", template: "T/year.md", children: [{ type: "folder", namepattern: "a.md", template: "T/a.md" }, { type: "folder", namepattern: "b" }] }]);
      expect(all(".dns-row:not(.dns-head)").map(el => el.querySelectorAll("input[type='radio']").length)).toEqual([1, 1, 0]);

      select(0);
      expect([kept(), blue(), text()]).toEqual([["{{YYYY}}"], ["2026"], "2026 / 2026.md"]);

      // the note of a folder always gets the extension
      select(1);
      expect([kept(), blue(), text()]).toEqual([["{{YYYY}}", "a.md"], ["a.md"], "2026 / a.md / a.md.md"]);
      expect(checked()).toEqual([false, true]);
    });

    test("keeps the selection as long as the entry has a note (#59)", () => {
      const { click, isYellow, kept, text } = openDaily([{ type: "file", namepattern: "a", template: "T/a.md", daily: true }]);

      // the file becomes a folder, and its template the one of the folder note
      click("pencil");
      defined(defined(Modal.last, "the dialog").contentEl.querySelector<HTMLElement>(".dns-types [data-icon='folder']"), "the type").click();
      finishDialog("new");
      expect([kept(), text()]).toEqual([["new"], "new / new.md"]);

      // without a template, the folder has no note
      click("pencil");
      const template = defined(defined(Modal.last, "the dialog").contentEl.querySelector<HTMLInputElement>(`[data-name='${I18N("field.template.name")}'] input`), "the template");
      template.value = "";
      template.dispatchEvent(new Event("input"));
      finishDialog("new");
      expect([kept(), isYellow()]).toEqual([[], true]);
    });

    test("has no selection after the entry is deleted (#57)", () => {
      const { click, isYellow, kept } = openDaily(SELECTED);
      click("trash-2", 1);

      expect(kept()).toEqual([]);
      expect(isYellow()).toBe(true);
    });

    test("has no selection after the entry becomes a folder without a note, also if it is a file again later (#57)", () => {
      const { click, isYellow, settings } = openDaily(SELECTED);

      for (const type of ["folder", "file-text"]) {
        click("pencil", 1);
        defined(defined(Modal.last, "the dialog").contentEl.querySelector<HTMLElement>(`.dns-types [data-icon='${type}']`), type).click();
        finishDialog("new");
        expect(isYellow()).toBe(true);
        expect(settings.structure).not.toContain("daily");
      }
    });
  });

  describe("Testing a damaged structure", () => {
    test("is shown as text and can be reset (#15)", () => {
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
