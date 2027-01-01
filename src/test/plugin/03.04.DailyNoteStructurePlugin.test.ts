/**
 *  src/test/plugin/03.04.DailyNoteStructurePlugin.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the plugin class: the icon, its settings and the pages of the settings.
 *
 *//*
 *  Issues:
 *  - #13 The first click after the installation shows an error
 *  - #14 Update ts-obsidian-i18n, ts-obsidian-plugin and ts-obsidian-ui-settings
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class with tests
 *  - #17 Remove unused code and translate the German comments
 *  - #40 Add a tab for compatibility and show the README offline
 *  - #44 Select the language for the names of folders and notes
 *  - #55 Show the icon in the ribbon after an update from 1.4.0
 *  - #57 Select the daily note of the structure
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { App                      } from "obsidian";
import type { PluginManifest           } from "obsidian";
import      { vi                       } from "vitest";
import      { I18N                     } from "../../lib/bootstrap";
import        DailyNoteStructurePlugin   from "../../lib/main";
import      { DEFAULT_SETTINGS         } from "../../lib/settings";
import      { openPage                 } from "../__mocks__/obsidian";
import type { Plugin                   } from "../__mocks__/obsidian";
import      { defined,
              invalid                  } from "../helpers";

/*
 *  The log that the code under test uses. Some tests before this one replace the
 *  package with `vi.mock`, so a normal import would return another log.
 */
const { Log } = await vi.importActual<typeof import("ts-obsidian-log")>("ts-obsidian-log");

/**
 *  Starts the plugin like Obsidian.
 *
 *  @param data - The saved settings; `null` after the installation.
 *
 *  @returns The plugin, and what it has registered.
 *
 *  @issues #16
 */
async function start(data: unknown = null) {
  const plugin   = new DailyNoteStructurePlugin(new App(), invalid<PluginManifest>({}));
  const recorded = invalid<Plugin>(plugin);

  recorded.data = data;
  await plugin.onload();
  return { plugin, recorded };
}

describe("Running plugin/03.04.DailyNoteStructurePlugin.test.ts", () => {
  describe("Testing the settings", () => {
    test("uses the default settings after the installation (#16)", async () => {
      const { plugin } = await start();
      expect(plugin.settings).toEqual(DEFAULT_SETTINGS);
    });

    test("loads the saved settings (#16)", async () => {
      const { plugin } = await start({ structure: "[]" });
      expect(plugin.settings).toEqual({ ...DEFAULT_SETTINGS, structure: "[]" });
    });

    test("has only these settings, and ignores stored ones of older versions (#17, #44)", async () => {
      const { plugin } = await start({ hideClassicDailiesIcon: true, hidePluginsDailiesIcon: true, structure: "[]" });

      expect(DEFAULT_SETTINGS).toEqual({ structure: "", language: "obsidian" });
      expect(plugin.settings.structure).toBe("[]");
    });

    test("uses the language of Obsidian if none is stored, and keeps a stored one (#44)", async () => {
      expect((await start({ structure: "[]" })).plugin.settings.language).toBe("obsidian");
      expect((await start({ structure: "[]", language: "de" })).plugin.settings.language).toBe("de");
    });

    test("shows a page for every tab, the settings first (#16, #40)", async () => {
      const { recorded } = await start();
      const tab   = defined(recorded.tabs[0], "the settings page");
      // The elements with the names of the tabs.
      const names = () => Array.from(tab.containerEl.querySelectorAll<HTMLElement>(".plugin-settings-subtab-nav-tab"));
      // Opens a tab by its position.
      const open  = (index: number) => { defined(names()[index], "the tab").click(); };

      openPage(tab);
      expect(names().map(name => name.textContent)).toEqual(["settings.tab.structure", "settings.tab.compatibility", "settings.tab.info"].map(key => I18N(invalid(key))));
      expect(tab.containerEl.querySelector(".dns-tree")).not.toBeNull();

      open(1);
      expect(tab.containerEl.textContent).toContain(I18N("help.compatibility"));

      open(2);
      expect(tab.containerEl.querySelector("h2")?.textContent).toBe("Plugin Name");
    });

    test("saves a change on the page for the structure (#16)", async () => {
      const { recorded } = await start({ structure: JSON.stringify([{ type: "file", namepattern: "a" }, { type: "file", namepattern: "b" }]) });
      const tab = defined(recorded.tabs[0], "the settings page");

      openPage(tab);
      defined(tab.containerEl.querySelector<HTMLElement>("[data-icon='trash-2']"), "the button").click();

      await vi.waitFor(() => { expect(recorded.data).toEqual({ ...DEFAULT_SETTINGS, structure: JSON.stringify([{ type: "file", namepattern: "b" }]) }); });
    });
  });

  describe("Testing the icon", () => {
    test("adds the icon of Obsidian by its full name (#16, #17, #55)", async () => {
      const { plugin } = await start();

      expect(plugin.ribbonElement.dataset["icon"]).toBe("lucide-calendar-fold");
      expect(plugin.ribbonElement.title).toBe(I18N("tooltip.create.daily.note.structure"));
      expect(plugin.ribbonElement.classList.contains("dly-nt-strct-action-ribbon-class")).toBe(true);
    });

    test("creates the structure with a click (#16)", async () => {
      const { plugin } = await start({ structure: JSON.stringify([{ type: "file", namepattern: "note.md" }]) });
      const create = vi.spyOn(plugin.app.vault, "create");

      plugin.ribbonElement.click();
      await vi.waitFor(() => { expect(create).toHaveBeenCalledWith("note.md", ""); });
    });

    test("creates the whole structure, also if a daily note is selected (#57)", async () => {
      const { plugin } = await start({ structure: JSON.stringify([{ type: "file", namepattern: "day", daily: true }, { type: "file", namepattern: "tasks" }]) });
      const create = vi.spyOn(plugin.app.vault, "create");

      plugin.ribbonElement.click();
      await vi.waitFor(() => { expect(create.mock.calls).toEqual([["day.md", ""], ["tasks.md", ""]]); });
    });

    test("asks for a structure with a click after the installation (#13)", async () => {
      const notice = vi.spyOn(Log.init(), "notice").mockClear();
      const { plugin } = await start();

      plugin.ribbonElement.click();
      await vi.waitFor(() => { expect(notice).toHaveBeenCalledWith(I18N("info.settings.structure.missing")); });
    });
  });

  test("can be unloaded (#16)", async () => {
    const { plugin } = await start();
    expect(() => { plugin.onunload(); }).not.toThrow();
  });
});
