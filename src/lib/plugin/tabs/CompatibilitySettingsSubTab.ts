/**
 *  src/lib/plugin/tabs/CompatibilitySettingsSubTab.ts: ts-notes-daily-note-structure
 *
 *  Tab that says how the plugin works together with other plugins.
 *
 *  @module ts-notes-daily-note-structure/plugin/tabs/CompatibilitySettingsSubTab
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
import      { MarkdownRenderer                 } from "obsidian";
import type { PluginSettingsRenderContext,
              PluginSettingsSubTab             } from "ts-obsidian-ui-settings";
import      { I18N                             } from "../../bootstrap";
import type { DailyNoteStructurePluginSettings } from "../../settings";

/**
 *  Only text: nothing can be changed here.
 */
export class CompatibilitySettingsSubTab implements PluginSettingsSubTab<DailyNoteStructurePluginSettings> {
  /**
   *  The title of the tab.
   *
   *  @returns The title in the language of Obsidian.
   *
   *  @issues #40
   */
  get header(): string { return I18N("settings.tab.compatibility"); }

  /**
   *  Shows the text in `docs/compatibility.md` or, in German, in
   *  `docs/compatibility.de.md`. What the tab showed before is replaced.
   *
   *  @param context - The element of the tab and the plugin.
   *
   *  @issues #40
   */
  render({ containerEl, plugin }: PluginSettingsRenderContext<DailyNoteStructurePluginSettings>): void {
    containerEl.empty();
    void MarkdownRenderer.render(plugin.app, I18N("help.compatibility"), containerEl.createDiv({ cls: "dns-plugin-html" }), "", plugin);
  }
}
