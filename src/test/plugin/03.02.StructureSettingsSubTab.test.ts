/**
 *  src/test/plugin/03.02.StructureSettingsSubTab.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the page for the structure: what the user sees, and what is stored after
 *  a change. The field for the template has tests of its own.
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
import      { App                     } from "obsidian";
import      { vi                      } from "vitest";
import      { I18N                    } from "../../lib/bootstrap";
import      { StructureSettingsSubTab } from "../../lib/plugin/tabs";
import type { FolderStructure         } from "../../lib/types";
import      { defined,
              invalid,
              pageContext             } from "../helpers";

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
 *
 *  @returns The page, its elements, and what is stored.
 *
 *  @issues #16
 */
function open(structure: FolderStructure[] | string, saveSettings = vi.fn(async () => {})) {
  const context = pageContext(typeof structure === "string" ? structure : JSON.stringify(structure), saveSettings);
  const page    = new StructureSettingsSubTab();
  const all     = (name: string) => Array.from(context.containerEl.querySelectorAll<HTMLInputElement>(name));

  page.app = new App();
  page.render(context);

  return {
    all,
    container: context.containerEl,
    get:       (name: string, index = 0) => defined(all(name)[index], `${name} ${index}`),
    page,
    saveSettings,
    stored:    () => describeNodes(invalid<FolderStructure[]>(JSON.parse(context.settings.structure)))
  };
}

// Three files next to each other.
const FILES: FolderStructure[] = ["a", "b", "c"].map(namepattern => ({ type: "file", namepattern }));
// A folder with two files.
const TREE: FolderStructure[]  = [{ type: "folder", namepattern: "dir", children: [{ type: "file", namepattern: "a" }, { type: "file", namepattern: "b" }] }];

describe("Running plugin/03.02.StructureSettingsSubTab.test.ts", () => {
  describe("Testing the page", () => {
    test("has a header (#16)", () => {
      expect(new StructureSettingsSubTab().header).toBe(I18N("settings.tab.structure"));
    });

    test("shows an empty list and its styles without a structure (#16)", () => {
      const { all, get } = open("");

      expect(all(".dns-node")).toHaveLength(0);
      expect(get("style").textContent).toContain(".dns-tree-root");
    });

    test("shows a message for a structure that is invalid (#16)", () => {
      const { all, get } = open("{ invalid");

      expect(get("pre.error").textContent).toBe(I18N("error.settings.structure.invalid"));
      expect(all(".dns-tree-root")).toHaveLength(0);
    });

    test("shows every entry with its name and type (#16)", () => {
      const { all } = open(TREE);

      expect(all(".dns-node-name").map(el => el.value)).toEqual(["dir", "a", "b"]);
      expect(all(".dns-node-is-folder").map(el => el.checked)).toEqual([true, false, false]);
    });
  });

  describe("Testing changes of an entry", () => {
    test("stores a new name without spaces around it (#16)", () => {
      const { get, saveSettings, stored } = open(FILES);
      get(".dns-node-name", 1).value = "  new  ";
      get(".dns-node-name", 1).dispatchEvent(new Event("input"));

      expect(stored()).toEqual(["file a", "file new", "file c"]);
      expect(saveSettings).toHaveBeenCalledTimes(1);
    });

    test("stores whether the entry is a folder (#16)", () => {
      const { get, stored } = open(FILES);
      const box = get(".dns-node-is-folder");

      box.checked = true;
      box.dispatchEvent(new Event("change"));
      expect(stored()).toEqual(["folder a", "file b", "file c"]);

      box.checked = false;
      box.dispatchEvent(new Event("change"));
      expect(stored()).toEqual(["file a", "file b", "file c"]);
    });

    test("marks the page if saving fails, until it works again (#16)", () => {
      const save = vi.fn(async () => {}).mockImplementationOnce(() => { throw new Error("no permission"); });
      const { container, get } = open(FILES, save);

      get(".dns-node-name").dispatchEvent(new Event("input"));
      expect(container.classList.contains("error")).toBe(true);

      get(".dns-node-name").dispatchEvent(new Event("input"));
      expect(container.classList.contains("error")).toBe(false);
    });
  });

  describe("Testing adding and deleting entries", () => {
    test("adds an entry at the end (#16)", () => {
      const { get, stored } = open(FILES.slice(0, 1));
      get(".dns-root-controls button").click();

      expect(stored()).toEqual(["file a", "file new-item"]);
    });

    test("adds entries to an entry, which becomes a folder (#16)", () => {
      const { get, stored } = open(FILES.slice(0, 1));
      get(".dns-node-add-child").click();
      expect(stored()).toEqual(["folder a [file new-item]"]);

      get(".dns-node-add-child").click();
      expect(stored()).toEqual(["folder a [file new-item, file new-item]"]);
    });

    test("deletes an entry (#16)", () => {
      const { all, get, stored } = open(FILES);
      get(".dns-node-delete", 1).click();

      expect(stored()).toEqual(["file a", "file c"]);
      expect(all(".dns-node")).toHaveLength(2);
    });

    test("turns a folder into a file when its last entry is deleted (#16)", () => {
      const { get, stored } = open(TREE);
      get(".dns-node-delete", 1).click();
      expect(stored()).toEqual(["folder dir [file b]"]);

      get(".dns-node-delete", 1).click();
      expect(stored()).toEqual(["file dir"]);
    });
  });

  describe("Testing moving entries", () => {
    test("moves an entry up and down (#16)", () => {
      const { get, stored } = open(FILES);
      get(".dns-node-move-down", 0).click();
      expect(stored()).toEqual(["file b", "file a", "file c"]);

      get(".dns-node-move-up", 2).click();
      expect(stored()).toEqual(["file b", "file c", "file a"]);
    });

    test("does not move the first entry up and the last one down (#16)", () => {
      const { all } = open(FILES);

      expect(all(".dns-node-move-up").map(el => el.disabled)).toEqual([true, false, false]);
      expect(all(".dns-node-move-down").map(el => el.disabled)).toEqual([false, false, true]);
    });
  });

  describe("Testing a folder with entries", () => {
    test("cannot be deleted or turned into a file (#16)", () => {
      const { all } = open(TREE);

      expect(all(".dns-node-delete").map(el => el.disabled)).toEqual([true, false, false]);
      expect(all(".dns-node-is-folder").map(el => el.disabled)).toEqual([true, false, false]);
    });

    test("hides and shows its entries (#16)", () => {
      const { get } = open(TREE);
      const toggle   = get(".dns-node-toggle");
      const children = get(".dns-node-children");
      expect([toggle.textContent, children.hidden]).toEqual(["▾", false]);

      toggle.click();
      expect([toggle.textContent, children.hidden]).toEqual(["▸", true]);

      toggle.click();
      expect([toggle.textContent, children.hidden]).toEqual(["▾", false]);
    });

    test("is the only one with a switch for its entries (#16)", () => {
      const { all } = open(TREE);

      expect(all(".dns-node-toggle").map(el => el.classList.contains("dns-node-toggle-disabled"))).toEqual([false, true, true]);
    });
  });

  describe("Testing the help", () => {
    test.each([
      [".dns-node-name", "settings.tab.structure.ctxhlp.namepattern"],
      [".dns-node-template", "settings.tab.structure.ctxhlp.template"],
      [".dns-node-is-folder", "settings.tab.structure.ctxhlp.type"]
    ] as const)("explains %s for the mouse and the keyboard (#16)", (name, key) => {
      const { container, get } = open(FILES);
      const help = get(".dns-context-help");

      get(name).dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
      expect(help.textContent).toBe(I18N(key));
      container.dispatchEvent(new MouseEvent("mouseleave"));
      expect(help.textContent).toBe(I18N("settings.tab.structure.ctxhlp.default"));

      get(name).dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      expect(help.textContent).toBe(I18N(key));
      get(name).dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
      expect(help.textContent).toBe(I18N("settings.tab.structure.ctxhlp.default"));
    });

    test("stays empty for everything else (#16)", () => {
      const { get } = open(FILES);
      get(".dns-node-delete").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));

      expect(get(".dns-context-help").textContent).toBe(I18N("settings.tab.structure.ctxhlp.default"));
    });
  });
});
