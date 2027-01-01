/**
 *  src/lib/plugin/tabs/InfoSettingsSubTab.ts: ts-notes-daily-note-structure
 *
 *  Tab with the details of the plugin, a link to the README and the help.
 *
 *  @module ts-notes-daily-note-structure/plugin/tabs/InfoSettingsSubTab
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *  - #17 Remove unused code and translate the German comments
 *  - #25 Restructure the README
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
import      { rollupReplace                    } from "../../utils";

// The address of the README.
const README_URL = "https://github.com/db-developer/ts-notes-daily-note-structure#readme";

/**
 *  Only text: nothing can be changed here.
 */
export class InfoSettingsSubTab implements PluginSettingsSubTab<DailyNoteStructurePluginSettings> {
  /**
   *  The title of the tab.
   *
   *  @returns The title in the language of Obsidian.
   *
   *  @issues #15
   */
  get header(): string { return I18N("settings.tab.info"); }

  /**
   *  Shows the details of the plugin, and below them the help. What the tab showed before
   *  is replaced.
   *
   *  @param context - The element of the tab and the plugin.
   *
   *  @issues #15, #25 (without the README)
   */
  render({ containerEl, plugin }: PluginSettingsRenderContext<DailyNoteStructurePluginSettings>): void {
    containerEl.empty();
    this.renderDetails(containerEl.createDiv({ cls: "dns-plugin-html" }));

    const texts = [
      I18N("help.namepattern"),
      I18N("help.type"),
      I18N("help.template"),
      I18N("help.ribbons")
    ];

    for (const text of texts.filter(Boolean)) {
      void MarkdownRenderer.render(plugin.app, text, containerEl.createDiv({ cls: "dns-plugin-html dns-help" }), "", plugin);
    }
  }

  /**
   *  Shows name, description, version and author of the plugin, and the link to its README.
   *
   *  @param el - The element for the details.
   *
   *  @issues #15, #17, #25 (link to the README)
   */
  private renderDetails(el: HTMLElement): void {
    const description = rollupReplace(__PLUGIN_DESCRIPTION__, "");
    const author      = rollupReplace(__PLUGIN_AUTHOR__,      "");
    const href        = rollupReplace(__PLUGIN_AUTHOR_URL__,  "");

    el.createEl("h2", { text: rollupReplace(__PLUGIN_NAME__, "Plugin") });
    if (description) el.createEl("p", { text: description });

    const list = el.createEl("ul");
    list.createEl("li", { text: `${I18N("info.version")}: ${rollupReplace(__PLUGIN_VERSION__, "?")}` });

    if (author) {
      const item = list.createEl("li", { text: `${I18N("info.author")}: ` });

      if (href) item.createEl("a", { text: author, href });
      else      item.appendText(author);
    }

    list.createEl("li", { text: `${I18N("info.documentation")}: ` }).createEl("a", { text: I18N("info.readme"), href: README_URL });
  }
}
