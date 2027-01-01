/**
 *  src/test/plugin/03.05.CompatibilitySettingsSubTab.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the page that says how the plugin works together with other plugins.
 *
 *//*
 *  Issues:
 *  - #40 Add a tab for compatibility and show the README offline
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { I18N                        } from "../../lib/bootstrap";
import { RESOURCES                   } from "../../lib/i18n";
import { CompatibilitySettingsSubTab } from "../../lib/plugin/tabs";
import { pageContext                 } from "../helpers";

describe("Running plugin/03.05.CompatibilitySettingsSubTab.test.ts", () => {
  test("has a header (#40)", () => {
    expect(new CompatibilitySettingsSubTab().header).toBe(I18N("settings.tab.compatibility"));
  });

  test("shows only the text, also if it is opened again (#40)", () => {
    const context = pageContext();
    const tab     = new CompatibilitySettingsSubTab();

    tab.render(context);
    tab.render(context);
    expect(Array.from(context.containerEl.children).map(el => el.textContent)).toEqual([I18N("help.compatibility")]);
  });

  test("the text has the language of Obsidian (#40)", () => {
    expect(RESOURCES.de?.["help.compatibility"]).toBe("Compatibility DE");
    expect(RESOURCES.en?.["help.compatibility"]).toBe("Compatibility EN");
  });
});
