import      { App                              } from "obsidian";
import      { PluginSettingsTabWithSubTabs     } from "ts-obsidian-ui-settings";
import type { PluginSettingsSubTabIdMap,
              PluginSettingsSubTabRegistry     } from "ts-obsidian-ui-settings";
import      { DailyNoteStructurePlugin         } from "./DailyNoteStructurePlugin";
import      { GeneralSettingsSubTab,
              StructureSettingsSubTab,
              UISettingsSubTab                 } from "./tabs";
import      { DailyNoteStructurePluginSettings } from "../settings";

// The pages of the settings. They get the app in the constructor of the settings tab.
const general       = new GeneralSettingsSubTab();
const structure     = new StructureSettingsSubTab();
const userinterface = new UISettingsSubTab();

const subTabRegistry: PluginSettingsSubTabRegistry<DailyNoteStructurePluginSettings, PluginSettingsSubTabIdMap> = {
  general,
  structure,
  userinterface
};

export class DailyNoteStructurePluginSettingTab extends PluginSettingsTabWithSubTabs<
  DailyNoteStructurePluginSettings,
  PluginSettingsSubTabIdMap
> {
  constructor(app: App, plugin: DailyNoteStructurePlugin ) {
    super(app, plugin, subTabRegistry, "general");
    // TODO: igittibäh ... mach' das weg
    general.app       = app;
    structure.app     = app;
    userinterface.app = app;
  }
}