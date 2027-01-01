/**
 *  src/test/plugin/03.01.EntryModal.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the dialog for one entry, and of the suggestions for its template.
 *
 *//*
 *  Issues:
 *  - #12 A changed template is lost if nothing else is changed
 *  - #15 Rework the settings page
 *  - #18 Add file headers and doc comments to all source files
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
              invalid              } from "../helpers";

// The language that the other tests use.
const LANGUAGE = moment.locale();

// The notes in the vault.
const NOTES = ["Notes/My daily.md", "Templates/daily.md", "Templates/daily short.md", "Templates/year.md"]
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
 *
 *  @returns The dialog, its elements, and everything it has saved.
 *
 *  @issues #15
 */
function open(entry: FolderStructure, language?: string) {
  const app   = new App();
  const saved: FolderStructure[] = [];

  app.vault.getMarkdownFiles      = () => [...NOTES];
  app.vault.getAbstractFileByPath = path => NOTES.find(note => note.path === path) ?? (path === "picture.md" ? Object.assign(new TFile(), { extension: "png" }) : null);

  const modal = invalid<EntryModal & Reachable>(new EntryModal(app, entry, result => { saved.push(result); }, language));
  modal.open();

  const all   = <T extends HTMLElement = HTMLElement>(name: string) => Array.from(modal.contentEl.querySelectorAll<T>(name));
  const get   = <T extends HTMLElement = HTMLElement>(name: string, index = 0) => defined(all<T>(name)[index], `${name} ${index}`);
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

  describe("Testing the fields", () => {    test("shows the entry without extensions, and how to save (#15)", () => {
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
      const paths = (query: string) => suggest.getSuggestions(query).map(({ path }) => path);

      expect(paths(" DAI ")).toEqual(["Templates/daily.md", "Templates/daily short.md", "Notes/My daily.md"]);
      expect(paths("templates/y")).toEqual(["Templates/year.md"]);
      expect(paths(".md")).toEqual([]);
      expect(paths("")).toHaveLength(NOTES.length);
    });

    test("shows a note with its folder (#15)", () => {
      const element = document.createElement("div");
      open(file()).suggest.renderSuggestion(defined(NOTES[0], "the note"), element);

      expect(Array.from(element.children).map(el => el.textContent)).toEqual(["My daily", "Notes/"]);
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
  });
});
