/**
 *  src/test/plugin/03.04.DailyNoteStructurePlugin.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the plugin class: the icon, its settings and the pages of the settings.
 *
 *//*
 *  Issues:
 *  - #14 Update ts-obsidian-i18n, ts-obsidian-plugin and ts-obsidian-ui-settings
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
import      { App                      } from "obsidian";
import type { PluginManifest           } from "obsidian";
import      { vi                       } from "vitest";
import      { I18N                     } from "../../lib/bootstrap";
import        DailyNoteStructurePlugin   from "../../lib/main";
import      { DEFAULT_SETTINGS         } from "../../lib/settings";
import      { CALENDARFOLDSVG          } from "../../lib/utils";
import      { icons,
              openPage                 } from "../__mocks__/obsidian";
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

    test("shows a page for every tab (#16)", async () => {
      const { recorded } = await start();
      const tab   = defined(recorded.tabs[0], "the settings page");
      const names = () => Array.from(tab.containerEl.querySelectorAll<HTMLElement>(".plugin-settings-subtab-nav-tab"));
      const open  = (index: number) => { defined(names()[index], "the tab").click(); };

      openPage(tab);
      expect(names().map(name => name.textContent)).toEqual([I18N("settings.tab.general"), I18N("settings.tab.structure"), I18N("settings.tab.userinterface")]);
      expect(tab.containerEl.querySelector("h2")?.textContent).toBe("Plugin Name");

      open(1);
      expect(tab.containerEl.querySelector(".dns-tree-root")).not.toBeNull();

      open(2);
      expect(tab.containerEl.querySelector(".dns-plugin-html")?.textContent).toBe(I18N("settings.tab.userinterface.ribbons"));
    });

    test("saves a change on the page for the structure (#16)", async () => {
      const { recorded } = await start();
      const tab = defined(recorded.tabs[0], "the settings page");

      openPage(tab);
      defined(tab.containerEl.querySelectorAll<HTMLElement>(".plugin-settings-subtab-nav-tab")[1], "the tab").click();
      defined(tab.containerEl.querySelector<HTMLElement>(".dns-root-controls button"), "the button").click();

      await vi.waitFor(() => { expect(JSON.stringify(recorded.data)).toContain("new-item"); });
    });
  });

  describe("Testing the icon", () => {
    test("adds the icon with its attributes (#16)", async () => {
      const { plugin } = await start();
      const svg = defined(plugin.ribbonElement.querySelector("svg"), "the icon");

      expect(icons.get("calendar-fold")).toBe(CALENDARFOLDSVG);
      expect(plugin.ribbonElement.title).toBe(I18N("tooltip.create.daily.note.structure"));
      expect(plugin.ribbonElement.classList.contains("dly-nt-strct-action-ribbon-class")).toBe(true);
      expect(svg.getAttribute("stroke-width")).toBe("2");
    });

    test("creates the structure with a click (#16)", async () => {
      const { plugin } = await start({ structure: JSON.stringify([{ type: "file", namepattern: "note.md" }]) });
      const create = vi.spyOn(plugin.app.vault, "create");

      plugin.ribbonElement.click();
      await vi.waitFor(() => { expect(create).toHaveBeenCalledWith("note.md", ""); });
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
