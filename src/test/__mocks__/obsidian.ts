// src/test/__mocks__/obsidian.ts
import   momentCJS           from "moment";
import { installDomMethods } from "./dom";
import { invalid           } from "../helpers";

installDomMethods();

export class App {
  vault: any = {
    getFolderByPath: () => undefined,
    createFolder: async (path: string) => ({ path }),
    getFileByPath: () => undefined,
    create: async (path: string, data: string) => ({ path, data }),
    getAbstractFileByPath: () => undefined,
    read: async () => "",
    getConfig: () => undefined,
  };
}

/**
 *  Returns the language of the app.
 *
 *  @returns The code of the language; here, always English.
 *
 *  @issues #14
 */
export function getLanguage(): string { return "en"; }

// The icons that the plugin has added, by their name.
export const icons = new Map<string, string>();

/**
 *  Adds an icon.
 *
 *  @param name - The name of the icon.
 *  @param svg - The content of the icon.
 *
 *  @issues #16
 */
export function addIcon(name: string, svg: string): void { icons.set(name, svg); }

/**
 *  The base class of a plugin. It records what the plugin registers.
 *
 *  @issues #16
 */
export class Plugin {
  // The registered settings pages.
  tabs: PluginSettingTab[] = [];
  // The saved settings; `null` if there are none.
  data: unknown            = null;

  /**
   *  Creates the plugin.
   *
   *  @param app - The app of Obsidian.
   *  @param manifest - The manifest of the plugin.
   *
   *  @issues #16
   */
  constructor(public app: unknown, public manifest: unknown) {}

  /**
   *  Registers a settings page.
   *
   *  @param tab - The settings page.
   *
   *  @issues #16
   */
  addSettingTab(tab: PluginSettingTab): void { this.tabs.push(tab); }

  /**
   *  Adds an icon to the left side of the window.
   *
   *  @param icon - The name of the icon.
   *  @param title - The text that is shown at the mouse pointer.
   *  @param callback - What a click does.
   *
   *  @returns The element with the icon.
   *
   *  @issues #16
   */
  addRibbonIcon(icon: string, title: string, callback: () => void): HTMLElement {
    const element = document.createElement("div");
    element.title     = title;
    element.innerHTML = `<svg>${icons.get(icon)}</svg>`;
    element.addEventListener("click", callback);
    return element;
  }

  /**
   *  Loads the saved settings.
   *
   *  @returns The settings, or `null` if there are none.
   *
   *  @issues #16
   */
  async loadData(): Promise<unknown> { return this.data; }

  /**
   *  Saves the settings as a copy, like a file.
   *
   *  @param data - The settings.
   *
   *  @returns A promise that is fulfilled when they are saved.
   *
   *  @issues #16
   */
  async saveData(data: unknown): Promise<void> { this.data = structuredClone(data); }
}

/**
 *  The base class of a settings page.
 *
 *  @issues #16
 */
export class PluginSettingTab {
  // The element of the page.
  containerEl = document.createElement("div");

  /**
   *  Creates the page.
   *
   *  @param app - The app of Obsidian.
   *  @param plugin - The plugin.
   *
   *  @issues #16
   */
  constructor(public app: unknown, public plugin: unknown) {}

  /**
   *  Returns the definitions of the rows; the page of the plugin replaces it.
   *
   *  @returns The definitions in their order.
   *
   *  @issues #14
   */
  getSettingDefinitions(): object[] { return []; }
}

/**
 *  Opens a settings page like Obsidian: a group with a row for every definition, which
 *  renders its own content.
 *
 *  @param page - The settings page.
 *
 *  @issues #14
 */
export function openPage(page: PluginSettingTab): void {
  const group = document.createElement("div");
  const definitions = invalid<{ render(setting: Setting, group: HTMLElement): void }[]>(page.getSettingDefinitions());

  page.containerEl.replaceChildren(group);
  definitions.forEach(definition => { definition.render(new Setting(group), group); });
}

// Shows Markdown; here, its source text is shown.
export const MarkdownRenderer = {
  render: async (_app: unknown, markdown: string, el: HTMLElement): Promise<void> => { el.textContent = markdown; }
};

export class TFile {
  path: string = "";
  extension: string = "md";
}

/**
 *  A button with a text.
 *
 *  @issues #12
 */
class ButtonComponent {
  // The element of the component.
  buttonEl = document.createElement("button");

  /**
   *  Sets the text of the button.
   *
   *  @param text - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #12
   */
  setButtonText(text: string): this { this.buttonEl.textContent = text; return this; }

  /**
   *  In Obsidian, highlights the button; here, nothing has to be done for it.
   *
   *  @returns The component itself.
   *
   *  @issues #12
   */
  setCta(): this { return this; }

  /**
   *  Calls the callback for every click.
   *
   *  @param callback - What the button does.
   *
   *  @returns The component itself.
   *
   *  @issues #12
   */
  onClick(callback: () => void): this { this.buttonEl.addEventListener("click", callback); return this; }
}

/**
 *  A row of a settings page.
 *
 *  @issues #12
 */
export class Setting {
  // The element of the row.
  settingEl = document.createElement("div");

  /**
   *  Adds the row.
   *
   *  @param container - The element that gets the row.
   *
   *  @issues #12
   */
  constructor(private readonly container: HTMLElement) {
    this.settingEl.className = "setting-item";
    container.append(this.settingEl);
  }

  /**
   *  Adds a button to the row.
   *
   *  @param callback - Gets the button.
   *
   *  @returns The row itself.
   *
   *  @issues #12
   */
  addButton(callback: (component: ButtonComponent) => void): this {
    const button = new ButtonComponent();
    this.container.append(button.buttonEl);
    callback(button);
    return this;
  }
}

export const normalizePath = (p: string) => p;

/**
 * Re-export real moment as provided by Obsidian.
 *
 * - moment is a callable function
 * - moment(...) returns a real Moment instance
 * - moment.Moment exists as a type/runtime reference
 */
export const moment = momentCJS;
