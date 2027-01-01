/**
 *  src/lib/plugin/DailyNoteStructurePlugin.ts: ts-notes-daily-note-structure
 *
 *  The class of the plugin.
 *
 *  @module ts-notes-daily-note-structure/plugin/DailyNoteStructurePlugin
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #17 Remove unused code and translate the German comments
 *  - #18 Add file headers and doc comments to all source files
 *  - #55 Show the icon in the ribbon after an update from 1.4.0
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { App,
         PluginManifest                     } from "obsidian";
import { AbstractObsidianPluginWithSettings } from "ts-obsidian-plugin";
import { I18N,
         I18NService                        } from "../bootstrap";
import { executeDefault                     } from "../actions";
import { DailyNoteStructurePluginSettings,
         DEFAULT_SETTINGS                   } from "../settings";
import { DailyNoteStructurePluginSettingTab } from "./DailyNoteStructurePluginSettingTab";

/**
 *  The plugin: an icon in the ribbon that creates the structure, and a settings page.
 */
export class DailyNoteStructurePlugin extends AbstractObsidianPluginWithSettings<
  DailyNoteStructurePluginSettings
> {
  /*
   *  The name of the icon in the ribbon. The prefix is necessary: version 1.4.0 registered
   *  a drawing of its own as "calendar-fold", and Obsidian keeps it until a restart.
   */
  private static ribbonName = "lucide-calendar-fold";

  // The element of the icon; it exists as soon as the plugin is loaded.
  private ribbon!: HTMLElement;

  /**
   *  Creates the plugin and gives the texts the language of Obsidian.
   *
   *  @param app - The app of Obsidian.
   *  @param manifest - The manifest of the plugin.
   *
   *  @issues none (initial implementation)
   */
  public constructor(app: App, manifest: PluginManifest) {
    super(app, manifest);
    I18NService.init({ app });
  }

  /**
   *  Returns the settings of a plugin that was just installed.
   *
   *  @returns The default settings.
   *
   *  @issues none (initial implementation)
   */
  public getDefaultSettings(): DailyNoteStructurePluginSettings {
    return DEFAULT_SETTINGS;
  }

  /**
   *  Adds the icon to the ribbon. A click on it creates the structure.
   *
   *  @issues none (initial implementation)
   */
  private addRibbons() {
    const tooltip = I18N( "tooltip.create.daily.note.structure" );
    this.ribbon = this.addRibbonIcon( DailyNoteStructurePlugin.ribbonName, tooltip, () => {
      void executeDefault( this.app, this.settings );
    });

    // a class of its own, by which styles can find the icon
    this.ribbon.addClass( "dly-nt-strct-action-ribbon-class" );
  }

  /**
   *  Returns the icon in the ribbon.
   *
   *  @returns The element of the icon.
   *
   *  @issues none (initial implementation)
   */
  get ribbonElement(): HTMLElement { return this.ribbon; }

  /**
   *  Loads the settings, then adds the settings page and the icon. Obsidian calls this when
   *  it starts and when the plugin is enabled.
   *
   *  @returns A promise that is fulfilled when the plugin is ready.
   *
   *  @issues none (initial implementation)
   */
  override async onload() {
    await this.loadSettings();

    this.addSettingTab( new DailyNoteStructurePluginSettingTab( this.app, this ));
    this.addRibbons();
  }

  /**
   *  Called when the plugin is disabled. There is nothing to do: Obsidian removes the icon
   *  and the settings page by itself.
   *
   *  @issues none (initial implementation)
   */
  override onunload() { }
}
