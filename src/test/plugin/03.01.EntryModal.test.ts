/**
 *  src/test/plugin/03.01.EntryModal.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the dialog for one entry, and of the suggestions for its template.
 *
 *//*
 *  Issues:
 *  - #12 A changed template is lost if nothing else is changed
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class with tests
 *  - #18 Add file headers and doc comments to all source files
 *  - #44 Select the language for the names of folders and notes
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #63 Show while typing which part of a template path exists
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { App,
              moment,
              Platform,
              TFile                } from "obsidian";
import      { afterEach,
              beforeEach,
              vi                   } from "vitest";
import      { I18N                 } from "../../lib/bootstrap";
import      { EntryModal           } from "../../lib/plugin/EntryModal";
import type { TemplateSuggest      } from "../../lib/plugin/TemplateSuggest";
import type { FolderStructure      } from "../../lib/types";
import      { AbstractInputSuggest } from "../__mocks__/obsidian";
import      { defined,
              invalid,
              rootOf,
              setTemplates         } from "../helpers";
import type { TemplateSources      } from "../helpers";

/*
 *  Some tests before this one replace the package with `vi.mock`. This module is the first
 *  one that imports the code for notices in the settings, which would get their log without
 *  this line.
 */
vi.unmock("ts-obsidian-log");

// The log that the code under test uses.
const { Log, NoticeLevels } = await vi.importActual<typeof import("ts-obsidian-log")>("ts-obsidian-log");
// The language that the other tests use.
const LANGUAGE = moment.locale();

// The notes in the vault; all but the last one are in the template folder.
const NOTES = ["Templates/My daily.md", "Templates/daily.md", "Templates/daily short.md", "Templates/year.md", "Notes/daily.md"]
  .map(path => Object.assign(new TFile(), { path }));

// The parts of the replacement for the dialog of Obsidian that a user can reach.
interface Reachable { isOpen: boolean; bgEl: HTMLElement; closeEl: HTMLElement }

// The parts of the suggestions that Obsidian calls.
interface Suggestions { getSuggestions(query: string): TFile[]; isClosed: boolean }

/**
 *  Returns the entry of a file without a problem.
 *
 *  @param fields - The fields that differ.
 *
 *  @returns The entry.
 *
 *  @issues #15
 */
const file = (fields: Partial<FolderStructure> = {}): FolderStructure => ({ type: "file", namepattern: "note", ...fields });

/**
 *  Opens the dialog.
 *
 *  @param entry - The entry to edit.
 *  @param language - The language of the names.
 *  @param sources - The template folders of Templater and of the core plugin.
 *
 *  @returns The dialog, its elements, and everything it has saved.
 *
 *  @issues #15, #61 (template folder)
 */
function open(entry: FolderStructure, language?: string, sources: TemplateSources = { templater: "Templates" }) {
  const app   = new App();
  const saved: FolderStructure[] = [];

  setTemplates(app, sources, NOTES.map(({ path }) => path));
  app.vault.getRoot = () => rootOf(NOTES.map(({ path }) => path));
  app.vault.getAbstractFileByPath = path => NOTES.find(note => note.path === path) ?? (path === "picture.md" ? Object.assign(new TFile(), { extension: "png" }) : null);

  const modal = invalid<EntryModal & Reachable>(new EntryModal(app, entry, result => { saved.push(result); }, language));
  modal.open();

  // All elements of the dialog that match a selector.
  const all   = <T extends HTMLElement = HTMLElement>(name: string) => Array.from(modal.contentEl.querySelectorAll<T>(name));
  // One of these elements, the first one by default; it has to exist.
  const get   = <T extends HTMLElement = HTMLElement>(name: string, index = 0) => defined(all<T>(name)[index], `${name} ${index}`);
  // The input of a setting by the key of its name.
  const field = (key: "field.name.name" | "field.template.name") => get<HTMLInputElement>(`[data-name='${I18N(key)}'] input`);

  return {
    all,
    get,
    modal,
    name:     field("field.name.name"),
    problems: () => all(".dns-problem").map(el => el.textContent),
    saved,
    suggest:  invalid<TemplateSuggest & Suggestions>(AbstractInputSuggest.last),
    template: field("field.template.name")
  };
}

/**
 *  Enters a text like a user.
 *
 *  @param input - The field.
 *  @param value - The text.
 *
 *  @issues #15
 */
function enter(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event("input"));
}

/**
 *  Presses the key Escape in the dialog.
 *
 *  @param element - The element that has the focus.
 *
 *  @returns The event, to check whether it was handled.
 *
 *  @issues #15
 */
function escape(element: HTMLElement): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  element.dispatchEvent(event);
  return event;
}

describe("Running plugin/03.01.EntryModal.test.ts", () => {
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

  describe("Testing the language of the names", () => {
    test.each([["de", "Freitag"], ["obsidian", "Friday"], [undefined, "Friday"]])("with %s, the name of today and the placeholders show %s (#44)", (language, expected) => {
      const { all, get } = open(file({ namepattern: "{{dddd}}" }), language);

      expect(get(".dns-preview").textContent).toBe(`${I18N("structure.today")}: ${expected}.md`);
      expect(all(".dns-placeholders button").map(el => el.title)).toContain(`{{dddd}}: ${expected}`);
    });

    test("the name is checked in this language (#44)", () => {
      const { modal, problems, saved } = open(file({ namepattern: "{{Do}}" }), "sv");
      modal.closeEl.click();

      expect(saved).toEqual([]);
      expect(problems()).toContain(I18N("problem.name.characters"));
    });
  });

  describe("Testing the fields", () => {
    test("shows the entry without extensions, and how to save (#15)", () => {
      const { all, get, name, template } = open(file({ namepattern: "{{YYYY}}.md", template: "Templates/daily.md" }));

      expect([name.value, template.value]).toEqual(["{{YYYY}}", "Templates/daily"]);
      expect(all(".dns-types button").map(el => el.getAttribute("aria-pressed"))).toEqual(["false", "true"]);
      expect(get("p").textContent).toBe(I18N("modal.hint"));
      expect(get(".dns-preview").textContent).toBe(`${I18N("structure.today")}: 2026.md`);
      expect(get(".dns-extension").hidden).toBe(false);
      expect(document.activeElement).toBe(name);
    });

    test("saves what was entered, without spaces around it (#12, #15)", () => {
      const { modal, name, saved, template } = open(file());
      enter(name, "  {{DD}}  ");
      enter(template, " Templates/daily ");
      modal.closeEl.click();

      expect(saved).toEqual([{ type: "file", namepattern: "{{DD}}", template: "Templates/daily.md" }]);
      expect(modal.isOpen).toBe(false);
    });

    test("saves an emptied template (#12)", () => {
      const { modal, saved, template } = open(file({ template: "Templates/daily.md" }));
      enter(template, "");
      modal.closeEl.click();

      expect(saved).toEqual([{ type: "file", namepattern: "note", template: undefined }]);
    });

    test("does not save an extension that was typed (#15)", () => {
      const { get, modal, name, saved } = open(file());
      enter(name, "a.md");
      expect(get(".dns-preview").textContent).toBe(`${I18N("structure.today")}: a.md`);

      modal.closeEl.click();
      expect(saved[0]?.namepattern).toBe("a");
    });

    test.each(["a.md", "a.MD", " a.md "])("marks the extension in %j while it is typed, but only for a file (#15)", text => {
      const { get, name } = open(file());
      // Whether the field for the name is marked.
      const isMarked = () => name.classList.contains("dns-warning");
      expect(isMarked()).toBe(false);

      enter(name, text);
      expect(isMarked()).toBe(true);

      get(".dns-types button").click();
      expect(isMarked()).toBe(false);

      get(".dns-types button", 1).click();
      expect(isMarked()).toBe(true);

      enter(name, "a.m");
      expect(isMarked()).toBe(false);
    });

    test("turns a file into a folder (#15)", () => {
      const { all, get, modal, saved } = open(file());
      // The description of the field for the template.
      const descriptions = () => get(`[data-name='${I18N("field.template.name")}']`).dataset["desc"];
      expect(descriptions()).toBe(I18N("field.template.desc.file"));

      get(".dns-types button").click();
      expect(all(".dns-types button").map(el => el.classList.contains("is-active"))).toEqual([true, false]);
      expect(get(".dns-extension").hidden).toBe(true);
      expect(get(".dns-preview").textContent).toBe(`${I18N("structure.today")}: note`);
      expect(descriptions()).toBe(I18N("field.template.desc.folder"));

      modal.closeEl.click();
      expect(saved).toEqual([{ type: "folder", namepattern: "note" }]);
    });

    test("keeps a folder with entries a folder (#15)", () => {
      const entry: FolderStructure = { type: "folder", namepattern: "a.md", children: [file()] };
      const { all, get, modal, name, saved } = open(entry);

      expect(name.value).toBe("a.md");
      expect(all<HTMLButtonElement>(".dns-types button").map(el => el.disabled)).toEqual([false, true]);
      expect(get(".setting-item").dataset["desc"]).toBe(I18N("field.type.locked"));

      modal.closeEl.click();
      expect(saved).toEqual([entry]);
    });

    test("inserts a placeholder at the cursor, or instead of the selection (#15)", () => {
      const { all, get, name } = open(file({ namepattern: "a-b" }));
      expect(all(".dns-placeholders button").map(el => el.title)).toEqual([
        "{{YYYY}}: 2026", "{{MM}}: 07", "{{MMMM}}: July", "{{WW}}: 31", "{{DD}}: 31", "{{dddd}}: Friday"
      ]);

      name.setSelectionRange(1, 2);
      get(".dns-placeholders button").click();
      expect(name.value).toBe("a{{YYYY}}b");
      expect(name.selectionStart).toBe(9);
      expect(document.activeElement).toBe(name);

      get(".dns-placeholders button", 1).click();
      expect(name.value).toBe("a{{YYYY}}{{MM}}b");
      expect(get(".dns-preview").textContent).toBe(`${I18N("structure.today")}: a202607b.md`);
    });

    test("does not change the entry itself (#15)", () => {
      const entry = file();
      const { modal, name } = open(entry);
      enter(name, "changed");
      modal.closeEl.click();

      expect(entry).toEqual(file());
    });
  });

  describe("Testing the check", () => {
    test("shows every problem at its field, saves nothing and stays open (#15)", () => {
      const { get, modal, name, problems, saved, template } = open(file({ namepattern: "" }));
      expect(get(".dns-preview").textContent).toBe("");

      enter(template, "missing");
      modal.closeEl.click();
      expect(problems()).toEqual([I18N("problem.name.missing"), I18N("problem.template.missing")]);
      expect([saved.length, modal.isOpen]).toEqual([0, true]);
      expect(document.activeElement).toBe(name);

      enter(name, "a");
      expect(problems()).toEqual(["", I18N("problem.template.missing")]);
      modal.closeEl.click();
      expect(document.activeElement).toBe(template);

      enter(template, "Templates/year");
      expect(problems()).toEqual(["", ""]);
      modal.closeEl.click();
      expect(saved).toEqual([{ type: "file", namepattern: "a", template: "Templates/year.md" }]);
    });

    test("accepts only a note as the template (#16)", () => {
      const { modal, problems, template } = open(file());
      enter(template, "picture");
      modal.closeEl.click();

      expect(problems()).toEqual(["", I18N("problem.template.missing")]);
    });
  });

  describe("Testing the ways to close the dialog", () => {
    test("saves only once (#15)", () => {
      const { modal, saved } = open(file());
      modal.close();
      modal.close();

      expect(saved).toHaveLength(1);
    });

    test.each(["", "note"])("discards everything with Escape, with the name %j (#15)", namepattern => {
      const { modal, saved } = open(file({ namepattern }));

      expect(escape(modal.contentEl).defaultPrevented).toBe(true);
      expect([saved.length, modal.isOpen]).toEqual([0, false]);
    });

    test("leaves Escape to a control that has used it (#15)", () => {
      const { modal, name } = open(file());
      name.addEventListener("keydown", event => { event.preventDefault(); });
      escape(name);

      expect(modal.isOpen).toBe(true);
    });

    test("saves with a click next to the dialog, but not with the second click of a double click (#15)", () => {
      const { modal, saved } = open(file());

      modal.bgEl.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 2 }));
      expect([saved.length, modal.isOpen]).toEqual([0, true]);

      modal.bgEl.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
      expect([saved.length, modal.isOpen]).toEqual([1, false]);
    });

    test("passes on a double click within the dialog (#15)", () => {
      const { modal } = open(file());
      modal.closeEl.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 2 }));

      expect(modal.isOpen).toBe(false);
    });

    test("discards everything with a button on mobile devices (#15)", () => {
      vi.spyOn(Platform, "isMobile", "get").mockReturnValue(true);
      const { all, get, modal, saved } = open(file());
      expect(get("p").textContent).toBe(I18N("modal.hint.mobile"));

      const button = defined(all("button").at(-1), "the button");
      expect(button.textContent).toBe(I18N("button.discard"));
      button.click();
      expect([saved.length, modal.isOpen]).toEqual([0, false]);
    });

    test("cannot be swiped away on a phone with a problem, and shows it instead (#15)", () => {
      const wrong = open(file({ namepattern: "" }));
      const right = open(file());

      expect([wrong.modal.canDismiss(), right.modal.canDismiss()]).toEqual([false, true]);
      expect([wrong.problems()[0], right.problems()[0]]).toEqual([I18N("problem.name.missing"), ""]);
    });

    test("closes together with its window, and saves only a valid entry (#15)", () => {
      const wrong = open(file({ namepattern: "" }));
      const right = open(file());

      window.dispatchEvent(new Event("pagehide"));
      wrong.modal.close();
      right.modal.close();
      expect([wrong.saved.length, wrong.modal.isOpen]).toEqual([0, false]);
      expect([right.saved.length, right.modal.isOpen]).toEqual([1, false]);
    });
  });

  describe("Testing the suggestions for the template", () => {
    test("finds notes by name and folder, first those that begin with the text (#15)", () => {
      const { suggest } = open(file());
      // The paths that are suggested for a text.
      const paths = (query: string) => suggest.getSuggestions(query).map(({ path }) => path);

      expect(paths(" DAI ")).toEqual(["Templates/daily.md", "Templates/daily short.md", "Templates/My daily.md"]);
      expect(paths("templates/y")).toEqual(["Templates/year.md"]);
      expect(paths(".md")).toEqual([]);
      expect(paths("")).toHaveLength(NOTES.length - 1);
    });

    test("shows a note with its folder (#15)", () => {
      const element = document.createElement("div");
      open(file()).suggest.renderSuggestion(defined(NOTES[0], "the note"), element);

      expect(Array.from(element.children).map(el => el.textContent)).toEqual(["My daily", "Templates/"]);
    });

    test("takes the selected note over and removes the problem (#12, #15)", () => {
      const { modal, problems, saved, suggest, template } = open(file());
      enter(template, "dai");
      modal.closeEl.click();
      expect(problems()[1]).toBe(I18N("problem.template.missing"));

      suggest.selectSuggestion(defined(NOTES[1], "the note"));
      expect([template.value, suggest.isClosed, problems()[1]]).toEqual(["Templates/daily", true, ""]);

      modal.closeEl.click();
      expect(saved[0]?.template).toBe("Templates/daily.md");
    });

    test("accepts the path of a note in another folder (#61)", () => {
      const { modal, saved, template } = open(file());
      enter(template, "Notes/daily");
      modal.closeEl.click();

      expect(saved[0]?.template).toBe("Notes/daily.md");
    });
  });

  describe("Testing the path of the template while it is typed", () => {
    /**
     *  Returns what the dialog shows for the path.
     *
     *  @param dialog - The dialog.
     *
     *  @returns Whether the field is red, and the parts of the line below it with their class.
     *
     *  @issues #63
     */
    const shown = ({ all, template }: ReturnType<typeof open>) => [template.classList.contains("dns-wrong"), ...all(".dns-path span").map(el => [el.className, el.textContent])];

    test.each([
      ["Notes/daily",       false, []],
      [" Notes/daily.md ",  false, []],
      ["",                  false, []],
      ["  ",                false, []],
      ["Notes/da",          true,  [["dns-fits", "Notes/da"]]],
      [" Notes/x ",         true,  [["dns-fits", "Notes/"], ["dns-unfit", "x"]]],
      ["Note/daily",        true,  [["dns-unfit", "Note/daily"]]],
      // no path begins with it, but the list suggests a note
      ["dai",               true,  [["dns-fits", "dai"]]]
    ])("for %j, the field is red: %j, and the line below it shows %j (#63)", (text, isRed, parts) => {
      const dialog = open(file({ template: "Templates/year.md" }));
      expect(shown(dialog)).toEqual([false]);

      enter(dialog.template, text);
      expect(shown(dialog)).toEqual([isRed, ...parts]);
    });

    test("a selected suggestion is not red (#63)", () => {
      const dialog = open(file());
      enter(dialog.template, "dai");
      dialog.suggest.selectSuggestion(defined(NOTES[1], "the note"));

      expect(shown(dialog)).toEqual([false]);
    });

    test.each([[{ templater: "Templates" }], [{}]] as [TemplateSources][])("a template that is gone is red from the beginning, with the folders %j (#63)", sources => {
      expect(shown(open(file({ template: "Notes/gone.md" }), undefined, sources))).toEqual([true, ["dns-fits", "Notes/"], ["dns-unfit", "gone"]]);
    });

    test("the button that removes the template also removes the line (#63)", () => {
      const dialog = open(file({ template: "gone.md" }), undefined, {});
      dialog.get("[data-icon='x']").click();

      expect(shown(dialog)).toEqual([false]);
    });
  });

  describe("Testing the field for the template without templates", () => {
    test("shows no notice if there are templates (#61)", () => {
      const notice = vi.spyOn(Log.init(), "notice").mockReturnValue(invalid(undefined));
      const { all, template } = open(file({ template: "Templates/daily.md" }));
      template.click();

      expect([template.readOnly, template.placeholder]).toEqual([false, I18N("field.template.placeholder")]);
      expect(all("[data-icon='x']")).toHaveLength(0);
      expect(notice).not.toHaveBeenCalled();
    });

    test.each([
      [{},                                     () => I18N("templates.problem.none")],
      [{ templater: "Gone" },                  () => `${I18N("templates.problem.missing")} 'Gone/'`],
      [{ templater: "", obsidian: "Gone" },    () => `${I18N("templates.problem.missing")} 'Gone/'`]
    ] as [TemplateSources, () => string][])("cannot be changed for %j, and says why with a click (#61)", (sources, message) => {
      const notice = vi.spyOn(Log.init(), "notice").mockReturnValue(invalid(undefined));
      const { all, modal, saved, template } = open(file(), undefined, sources);
      expect([template.readOnly, template.placeholder]).toEqual([true, I18N("field.template.placeholder.none")]);
      expect(all("[data-icon='x']")).toHaveLength(0);
      expect(notice).not.toHaveBeenCalled();

      template.click();
      expect(notice.mock.calls).toEqual([[message(), NoticeLevels.ERROR]]);

      // the template is optional, so the entry can be saved
      modal.closeEl.click();
      expect(saved).toEqual([{ type: "file", namepattern: "note" }]);
    });

    test("says that the folder is empty (#61)", () => {
      const notice = vi.spyOn(Log.init(), "notice").mockReturnValue(invalid(undefined));

      // the folder exists, but contains a picture only
      const app = new App();
      setTemplates(app, { obsidian: "T" }, ["T/picture.png"]);

      const dialog = new EntryModal(app, file(), () => {});
      dialog.open();
      defined(dialog.contentEl.querySelector<HTMLInputElement>(`[data-name='${I18N("field.template.name")}'] input`), "the field").click();
      expect(notice.mock.calls).toEqual([[`${I18N("templates.problem.empty")} 'T/'`, NoticeLevels.ERROR]]);
    });

    test("keeps the template of the entry (#61)", () => {
      const { modal, saved, template } = open(file({ template: "Notes/daily.md" }), undefined, {});
      expect(template.value).toBe("Notes/daily");

      modal.closeEl.click();
      expect(saved).toEqual([{ type: "file", namepattern: "note", template: "Notes/daily.md" }]);
    });

    test("removes the template of the entry with a button, also if the note is gone (#61)", () => {
      const { all, get, modal, problems, saved, template } = open(file({ template: "gone.md" }), undefined, {});
      modal.closeEl.click();
      expect(problems()).toEqual(["", I18N("problem.template.missing")]);
      expect(get("[data-icon='x']").title).toBe(I18N("field.template.remove"));

      get("[data-icon='x']").click();
      expect([template.value, problems()[1]]).toEqual(["", ""]);
      expect(all("[data-icon='x']")).toHaveLength(0);

      modal.closeEl.click();
      expect(saved).toEqual([{ type: "file", namepattern: "note", template: undefined }]);
    });
  });
});
