/**
 *  src/lib/plugin/tabs/InfoSettingsSubTab.ts: ts-notes-daily-note-structure
 *
 *  Tab with the details of the plugin, the help and the README.
 *
 *  @module ts-notes-daily-note-structure/plugin/tabs/InfoSettingsSubTab
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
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
   *  Shows the details of the plugin, and below them the help and the README. What the
   *  tab showed before is replaced.
   *
   *  @param context - The element of the tab and the plugin.
   *
   *  @issues #15
   */
  render({ containerEl, plugin }: PluginSettingsRenderContext<DailyNoteStructurePluginSettings>): void {
    containerEl.empty();
    this.renderDetails(containerEl.createDiv({ cls: "dns-plugin-html" }));

    const texts = [
      I18N("help.namepattern"),
      I18N("help.type"),
      I18N("help.template"),
      I18N("help.ribbons"),
      rollupReplace(__PLUGIN_README_MD__, "")
    ];

    for (const text of texts.filter(Boolean)) {
      void MarkdownRenderer.render(plugin.app, text, containerEl.createDiv({ cls: "dns-plugin-html dns-help" }), "", plugin);
    }
  }

  /**
   *  Shows name, description, version, author and repository of the plugin.
   *
   *  @param el - The element for the details.
   *
   *  @issues #15
   */
  private renderDetails(el: HTMLElement): void {
    const description = rollupReplace(__PLUGIN_DESCRIPTION__, "");
    const author      = rollupReplace(__PLUGIN_AUTHOR__,      "");
    const repository  = rollupReplace(__PLUGIN_REPOSITORY__,  "");

    el.createEl("h2", { text: rollupReplace(__PLUGIN_NAME__, "Plugin") });
    if (description) el.createEl("p", { text: description });

    const list = el.createEl("ul");
    list.createEl("li", { text: `${I18N("info.version")}: ${rollupReplace(__PLUGIN_VERSION__, "?")}` });
    if (author)     this.renderLink(list, I18N("info.author"),     author,     rollupReplace(__PLUGIN_AUTHOR_URL__, ""));
    if (repository) this.renderLink(list, I18N("info.repository"), repository, repository);
  }

  /**
   *  Adds a line with a link.
   *
   *  @param list - The list that gets the line.
   *  @param name - The text before the link.
   *  @param text - The text of the link.
   *  @param href - The target; without one, the line shows only the text.
   *
   *  @issues #15
   */
  private renderLink(list: HTMLElement, name: string, text: string, href: string): void {
    const item = list.createEl("li", { text: `${name}: ` });

    if (href) item.createEl("a", { text, href });
    else      item.appendText(text);
  }
}
