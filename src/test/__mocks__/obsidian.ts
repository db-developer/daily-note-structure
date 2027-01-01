/**
 *  src/test/__mocks__/obsidian.ts: ts-notes-daily-note-structure
 *
 *  Hand-written replacement for the API of Obsidian, which exists only in the app. The
 *  components create real elements, so that tests can use the settings page like a user.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #12 A changed template is lost if nothing else is changed
 *  - #14 Update ts-obsidian-i18n, ts-obsidian-plugin and ts-obsidian-ui-settings
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class
 *  - #17 Remove unused code and translate the German comments
 *  - #18 Add file headers and doc comments to all source files
 *  - #44 Select the language for the names of folders and notes
 *  - #59 Reset the daily note and select a folder note as the daily note
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #63 Show while typing which part of a template path exists
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import   momentCJS           from "moment";
import { installDomMethods } from "./dom";
import { invalid           } from "../helpers";

installDomMethods();

/**
 *  The app with an empty vault. A test replaces the methods of the vault that it needs.
 *
 *  @issues none (initial implementation)
 */
export class App {
  // What a plugin has stored for this device; here, nothing.
  loadLocalStorage: (key: string) => any = () => null;
  // The vault: nothing exists in it, and what is created is returned, but not kept.
  vault: any = {
    getRoot: () => new TFolder(),
    getFolderByPath: () => undefined,
    createFolder: async (path: string) => ({ path }),
    getFileByPath: () => undefined,
    create: async (path: string, data: string) => ({ path, data }),
    getAbstractFileByPath: () => undefined,
    read: async () => "",
    getConfig: () => undefined,
    getMarkdownFiles: () => [],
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
   *  Adds an icon to the left side of the window; here, it is the attribute `data-icon`.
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
    element.dataset["icon"] = icon;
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

/**
 *  A file in the vault.
 *
 *  @issues none (initial implementation)
 */
export class TFile {
  // The path, beginning at the root of the vault.
  path: string = "";
  // The extension without its dot.
  extension: string = "md";

  /**
   *  Returns the name of the file with its extension.
   *
   *  @returns The last part of the path.
   *
   *  @issues #15
   */
  get name(): string { return this.path.slice(this.path.lastIndexOf("/") + 1); }

  /**
   *  Returns the name of the file without its extension.
   *
   *  @returns The last part of the path, up to the last dot.
   *
   *  @issues #15
   */
  get basename(): string { return this.name.replace(/\.[^.]*$/, ""); }
}

/**
 *  A folder in the vault.
 *
 *  @issues #61
 */
export class TFolder {
  // The path, beginning at the root of the vault.
  path: string = "";
  // What is in the folder.
  children: (TFile | TFolder)[] = [];

  /**
   *  Returns the name of the folder.
   *
   *  @returns The last part of the path.
   *
   *  @issues #63
   */
  get name(): string { return this.path.slice(this.path.lastIndexOf("/") + 1); }
}

/**
 *  The vault; only what does not need an app.
 *
 *  @issues #61
 */
export const Vault = {
  /**
   *  Calls a function for a folder and for everything in it.
   *
   *  @param root - The folder.
   *  @param callback - Gets every file and folder.
   *
   *  @issues #61
   */
  recurseChildren(root: TFolder, callback: (file: TFile | TFolder) => void): void {
    callback(root);
    root.children.forEach(child => { if (child instanceof TFolder) Vault.recurseChildren(child, callback); else callback(child); });
  }
};

/**
 *  Sets the text that is shown at the mouse pointer; here, it is the attribute `title`.
 *
 *  @param el - The element.
 *  @param text - The text.
 *
 *  @issues #61
 */
export function setTooltip(el: HTMLElement, text: string): void { el.title = text; }

// Where Obsidian runs; a test can replace the value.
export const Platform = { get isMobile(): boolean { return false; } };

/**
 *  Shows an icon in an element; here, it is the attribute `data-icon`.
 *
 *  @param el - The element.
 *  @param icon - The name of the icon.
 *
 *  @issues #15
 */
export function setIcon(el: HTMLElement, icon: string): void { el.dataset["icon"] = icon; }

/**
 *  The list of suggestions at a field. A test calls its methods like Obsidian.
 *
 *  @issues #15
 */
export class AbstractInputSuggest {
  // The list that was created last.
  static last: AbstractInputSuggest | null = null;
  // Whether the list was closed.
  isClosed = false;

  /**
   *  Adds the list to a field.
   *
   *  @param app - The app of Obsidian.
   *  @param inputEl - The field.
   *
   *  @issues #15
   */
  constructor(public app: unknown, private readonly inputEl: HTMLInputElement) { AbstractInputSuggest.last = this; }

  /**
   *  Sets the text of the field; no event is sent, as in Obsidian.
   *
   *  @param value - The text.
   *
   *  @issues #15
   */
  setValue(value: string): void { this.inputEl.value = value; }

  /**
   *  Closes the list.
   *
   *  @issues #15
   */
  close(): void { this.isClosed = true; }
}

/**
 *  A dialog. It closes like the dialog of Obsidian: with its button, a click next to
 *  it, and Escape.
 *
 *  @issues #15
 */
export class Modal {
  // The element around the whole dialog.
  containerEl = document.createElement("div");
  // The background; a click on it closes the dialog.
  bgEl        = this.containerEl.appendChild(document.createElement("div"));
  // The dialog itself.
  modalEl     = this.containerEl.appendChild(document.createElement("div"));
  // The button that closes the dialog.
  closeEl     = this.modalEl.appendChild(document.createElement("div"));
  // The title.
  titleEl     = this.modalEl.appendChild(document.createElement("div"));
  // The content; the plugin fills it.
  contentEl   = this.modalEl.appendChild(document.createElement("div"));
  // Whether the dialog is open.
  isOpen      = false;
  // The dialog that was opened last.
  static last: Modal | null = null;

  /**
   *  Creates the dialog without showing it.
   *
   *  @param app - The app of Obsidian.
   *
   *  @issues #15
   */
  constructor(public app: unknown) {
    this.closeEl.addEventListener("click", () => this.close());
    this.bgEl.addEventListener("click", () => this.close());
    this.containerEl.addEventListener("keydown", event => { if (event.key === "Escape") this.onEscapeKey(event); });
  }

  /**
   *  Shows the dialog.
   *
   *  @issues #15
   */
  open(): void {
    this.isOpen = true;
    Modal.last = this;
    document.body.appendChild(this.containerEl);
    this.onOpen();
  }

  /**
   *  Closes the dialog.
   *
   *  @issues #15
   */
  close(): void {
    this.isOpen = false;
    this.containerEl.remove();
    this.onClose();
  }

  /**
   *  Closes the dialog, unless the key was handled already.
   *
   *  @param event - The pressed key.
   *
   *  @issues #15
   */
  onEscapeKey(event: KeyboardEvent): void { if (!event.defaultPrevented) this.close(); }

  /**
   *  Called when the dialog opens; the plugin overrides it.
   *
   *  @issues #15
   */
  onOpen(): void {}

  /**
   *  Called when the dialog closes; the plugin overrides it.
   *
   *  @issues #15
   */
  onClose(): void {}

  /**
   *  Sets the title.
   *
   *  @param title - The title.
   *
   *  @returns The dialog itself.
   *
   *  @issues #15
   */
  setTitle(title: string): this {
    this.titleEl.textContent = title;
    return this;
  }
}

/**
 *  What all components with an `<input>` have in common.
 *
 *  @issues #15
 */
class InputComponent {
  // The element of the component.
  inputEl: HTMLInputElement;

  /**
   *  Adds the element.
   *
   *  @param container - The element that gets the component.
   *  @param type - The type of the `<input>`.
   *
   *  @issues #15
   */
  constructor(container: HTMLElement, type: string) {
    this.inputEl = container.appendChild(document.createElement("input"));
    this.inputEl.type = type;
  }

  /**
   *  Sets the text that is shown while the field is empty.
   *
   *  @param text - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #15
   */
  setPlaceholder(text: string): this {
    this.inputEl.placeholder = text;
    return this;
  }
}

/**
 *  A field for a text.
 *
 *  @issues #15
 */
export class TextComponent extends InputComponent {
  /**
   *  Adds the field.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #15
   */
  constructor(container: HTMLElement) { super(container, "text"); }

  /**
   *  Returns the text.
   *
   *  @returns The text of the field.
   *
   *  @issues #15
   */
  getValue(): string { return this.inputEl.value; }

  /**
   *  Sets the text.
   *
   *  @param value - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #15
   */
  setValue(value: string): this {
    this.inputEl.value = value;
    return this;
  }

  /**
   *  Calls the callback whenever the user changes the text.
   *
   *  @param callback - Gets the new value.
   *
   *  @returns The component itself.
   *
   *  @issues #15
   */
  onChange(callback: (value: string) => void): this {
    this.inputEl.addEventListener("input", () => callback(this.inputEl.value));
    return this;
  }
}

/**
 *  A button with an icon.
 *
 *  @issues #15
 */
export class ExtraButtonComponent {
  // The element of the component.
  extraSettingsEl: HTMLElement;
  // Whether the button cannot be used.
  private isDisabled = false;

  /**
   *  Adds the button.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #15
   */
  constructor(container: HTMLElement) { this.extraSettingsEl = container.appendChild(document.createElement("a")); }

  /**
   *  Sets the icon; here, it is the attribute `data-icon`.
   *
   *  @param icon - The name of the icon.
   *
   *  @returns The component itself.
   *
   *  @issues #15
   */
  setIcon(icon: string): this {
    this.extraSettingsEl.dataset["icon"] = icon;
    return this;
  }

  /**
   *  Sets the text that is shown at the mouse pointer.
   *
   *  @param text - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #15
   */
  setTooltip(text: string): this {
    this.extraSettingsEl.title = text;
    return this;
  }

  /**
   *  Sets whether the button can be used; Obsidian marks it with a class.
   *
   *  @param isDisabled - Whether the button cannot be used.
   *
   *  @returns The component itself.
   *
   *  @issues #15
   */
  setDisabled(isDisabled: boolean): this {
    this.isDisabled = isDisabled;
    this.extraSettingsEl.classList.toggle("is-disabled", isDisabled);
    return this;
  }

  /**
   *  Calls the callback for every click, unless the button is disabled.
   *
   *  @param callback - What the button does.
   *
   *  @returns The component itself.
   *
   *  @issues #15
   */
  onClick(callback: () => void): this {
    this.extraSettingsEl.addEventListener("click", () => { if (!this.isDisabled) callback(); });
    return this;
  }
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
 *  A list in which the user selects one option.
 *
 *  @issues #44
 */
class DropdownComponent {
  // The element of the component.
  selectEl: HTMLSelectElement;

  /**
   *  Adds the list.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #44
   */
  constructor(container: HTMLElement) { this.selectEl = container.appendChild(document.createElement("select")); }

  /**
   *  Adds an option at the end.
   *
   *  @param value - The value of the option.
   *  @param text - What the user sees.
   *
   *  @returns The component itself.
   *
   *  @issues #44
   */
  addOption(value: string, text: string): this {
    const option = this.selectEl.appendChild(document.createElement("option"));
    option.value       = value;
    option.textContent = text;
    return this;
  }

  /**
   *  Selects an option.
   *
   *  @param value - The value of the option.
   *
   *  @returns The component itself.
   *
   *  @issues #44
   */
  setValue(value: string): this {
    this.selectEl.value = value;
    return this;
  }

  /**
   *  Calls the callback whenever the user selects an option.
   *
   *  @param callback - Gets the value of the option.
   *
   *  @returns The component itself.
   *
   *  @issues #44
   */
  onChange(callback: (value: string) => void): this {
    this.selectEl.addEventListener("change", () => callback(this.selectEl.value));
    return this;
  }
}

/**
 *  A row of a settings page.
 *
 *  @issues #12
 */
export class Setting {
  // The element of the row.
  settingEl = document.createElement("div");
  // The element of the description.
  descEl = this.settingEl.appendChild(document.createElement("div"));
  // The element for the controls.
  controlEl = this.settingEl.appendChild(document.createElement("div"));

  /**
   *  Adds the row.
   *
   *  @param container - The element that gets the row.
   *
   *  @issues #12
   */
  constructor(container: HTMLElement) {
    this.settingEl.className = "setting-item";
    container.append(this.settingEl);
  }

  /**
   *  Sets the name; here, it is the attribute `data-name`.
   *
   *  @param name - The name of the setting.
   *
   *  @returns The row itself.
   *
   *  @issues #15
   */
  setName(name: string): this {
    this.settingEl.dataset["name"] = name;
    return this;
  }

  /**
   *  Sets the description; here, it is the attribute `data-desc`.
   *
   *  @param text - The description of the setting.
   *
   *  @returns The row itself.
   *
   *  @issues #15
   */
  setDesc(text: string): this {
    this.settingEl.dataset["desc"] = text;
    return this;
  }

  /**
   *  Adds a field for a text to the row.
   *
   *  @param callback - Gets the field.
   *
   *  @returns The row itself.
   *
   *  @issues #15
   */
  addText(callback: (component: TextComponent) => void): this {
    callback(new TextComponent(this.controlEl));
    return this;
  }

  /**
   *  Adds a list to the row.
   *
   *  @param callback - Gets the list.
   *
   *  @returns The row itself.
   *
   *  @issues #44
   */
  addDropdown(callback: (component: DropdownComponent) => void): this {
    callback(new DropdownComponent(this.controlEl));
    return this;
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
    this.controlEl.append(button.buttonEl);
    callback(button);
    return this;
  }
}

/**
 *  Returns a path as Obsidian writes it; here, it stays as it is.
 *
 *  @param p - The path.
 *
 *  @returns The same path.
 *
 *  @issues none (initial implementation)
 */
export const normalizePath = (p: string) => p;

// Obsidian exports the real Moment.js as well.
export const moment = momentCJS;
