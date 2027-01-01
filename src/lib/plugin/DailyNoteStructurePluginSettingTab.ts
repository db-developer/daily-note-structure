/**
 *  src/lib/plugin/DailyNoteStructurePluginSettingTab.ts: ts-notes-daily-note-structure
 *
 *  The settings page of the plugin.
 *
 *  @module ts-notes-daily-note-structure/plugin/DailyNoteStructurePluginSettingTab
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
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
import      { App                              } from "obsidian";
import      { PluginSettingsTabWithSubTabs     } from "ts-obsidian-ui-settings";
import type { DailyNoteStructurePluginSettings } from "../settings";
import type { DailyNoteStructurePlugin         } from "./DailyNoteStructurePlugin";
import      { CompatibilitySettingsSubTab,
              InfoSettingsSubTab,
              StructureSettingsSubTab          } from "./tabs";

// The tabs of the settings page.
interface SubTabIds { structure: true; compatibility: true; info: true }

/**
 *  The settings page with its tabs. The settings come first; the tabs that only inform are
 *  the last ones.
 */
export class DailyNoteStructurePluginSettingTab extends PluginSettingsTabWithSubTabs<DailyNoteStructurePluginSettings, SubTabIds> {
  /**
   *  Creates the settings page with its tabs.
   *
   *  @param app - The app of Obsidian.
   *  @param plugin - The plugin the settings belong to.
   *
   *  @issues #15, #40 (compatibility)
   */
  constructor(app: App, plugin: DailyNoteStructurePlugin) {
    super(app, plugin, {
      structure:     new StructureSettingsSubTab(),
      compatibility: new CompatibilitySettingsSubTab(),
      info:          new InfoSettingsSubTab()
    }, "structure");
  }
}
