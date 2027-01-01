/**
 *  src/test/plugin/03.01.StructureSettingsSubTab.template.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the field for the template on the settings page: what is stored after the
 *  user has changed it.
 *
 *//*
 *  Issues:
 *  - #12 A changed template is lost if nothing else is changed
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
              TFile                   } from "obsidian";
import      { vi                      } from "vitest";
import      { StructureSettingsSubTab } from "../../lib/plugin/tabs";
import type { FolderStructure         } from "../../lib/types";
import      { defined,
              invalid,
              pageContext             } from "../helpers";

// The only note in the vault.
const NOTE = "Templates/daily.md";

/**
 *  Opens the page with one file in the structure.
 *
 *  @param template - The stored template; without it, the file has none.
 *
 *  @returns The field, what a user can do with it, and what is stored.
 *
 *  @issues #12
 */
function open(template?: string) {
  const node: FolderStructure = { type: "file", namepattern: "note.md", template };
  const saveSettings = vi.fn(async () => {});
  const context      = pageContext(JSON.stringify([node]), saveSettings);
  const page         = new StructureSettingsSubTab();

  page.app = new App();
  page.app.vault.getAbstractFileByPath = path => (path === NOTE ? new TFile() : null);
  page.render(context);

  const field = defined(context.containerEl.querySelector<HTMLInputElement>(".dns-node-template"), "the field");
  return {
    field,
    page,
    saveSettings,
    enter:  (text: string) => { field.value = text; field.dispatchEvent(new Event("input")); },
    stored: () => defined(invalid<FolderStructure[]>(JSON.parse(context.settings.structure))[0], "the file").template
  };
}

describe("Running plugin/03.01.StructureSettingsSubTab.template.test.ts", () => {
  describe("Testing the field for the template", () => {
    test("saves the path of a note (#12)", () => {
      const { enter, field, saveSettings, stored } = open();
      enter(` ${NOTE} `);

      expect(stored()).toBe(NOTE);
      expect(saveSettings).toHaveBeenCalledTimes(1);
      expect(field.className).toBe("dns-node-template-valid");
    });

    test("saves an emptied field (#12)", () => {
      const { enter, field, saveSettings, stored } = open(NOTE);
      enter("");

      expect(stored()).toBeUndefined();
      expect(saveSettings).toHaveBeenCalledTimes(1);
      expect(field.className).toBe("dns-node-template");
    });

    test("marks a file that is no note and does not save it (#16)", () => {
      const { enter, field, page, saveSettings } = open();
      page.app.vault.getAbstractFileByPath = () => Object.assign(new TFile(), { extension: "png" });
      enter("Templates/picture.png");

      expect(saveSettings).not.toHaveBeenCalled();
      expect(field.className).toBe("dns-node-template-error");
    });

    test("marks a path without a note and does not save it (#12)", () => {
      const { enter, field, saveSettings, stored } = open(NOTE);
      enter("Templates/missing.md");

      expect(stored()).toBe(NOTE);
      expect(saveSettings).not.toHaveBeenCalled();
      expect(field.className).toBe("dns-node-template-error");
    });
  });
});
