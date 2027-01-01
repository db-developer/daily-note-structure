/**
 *  src/test/helpers.ts: ts-notes-daily-note-structure
 *
 *  Helpers for the tests; never imported by production code.
 *
 *//*
 *  Issues:
 *  - #8 Add ESLint and a type check
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class with tests
 *  - #61 Use the template folder of Templater or Obsidian
 *  - #63 Show while typing which part of a template path exists
 *  - #65 Say in the settings if Templater ignores new notes
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { App,
              TFile,
              TFolder                          } from "obsidian";
import type { PluginSettingsRenderContext      } from "ts-obsidian-ui-settings";
import      { DEFAULT_SETTINGS                 } from "../lib/settings";
import type { DailyNoteStructurePluginSettings } from "../lib/settings";

/**
 *  Returns what a page of the settings gets to render itself.
 *
 *  @param structure - The stored structure.
 *  @param saveSettings - Called when the page saves the settings.
 *
 *  @returns The context, with an empty element for the page.
 *
 *  @issues #15, #16
 */
export function pageContext(structure = "", saveSettings = async () => {}): PluginSettingsRenderContext<DailyNoteStructurePluginSettings> {
  return {
    containerEl: document.createElement("div"),
    settings:    { ...DEFAULT_SETTINGS, structure },
    saveSettings,
    plugin:      invalid({ app: new App() })
  };
}

/*
 *  What Templater and the core plugin have stored as their template folder, and what Templater
 *  has stored for new files: for the device (`local`), and in older versions in its settings.
 */
export interface TemplateSources { templater?: unknown; obsidian?: unknown; local?: unknown; older?: unknown }

/**
 *  Gives the app other plugins with a template folder, and the folders of some notes.
 *
 *  @param app - The app to change.
 *  @param sources - What Templater and the core plugin have stored as their folder; without
 *    a value, the plugin is disabled.
 *  @param paths - The paths of the files in the folders.
 *
 *  @issues #61
 */
export function setTemplates(app: App, sources: TemplateSources, paths: string[] = []): void {
  Object.assign(app, {
    plugins:         { plugins: "templater" in sources ? { "templater-obsidian": { settings: { templates_folder: sources.templater, trigger_on_file_creation: sources.older } } } : {} },
    internalPlugins: { getEnabledPluginById: (id: string) => ((id === "templates") && ("obsidian" in sources) ? { options: { folder: sources.obsidian } } : null) },
    loadLocalStorage: (key: string) => (key === "templater-local-settings" ? sources.local ?? null : null)
  });

  app.vault.getFolderByPath = folder => {
    const children = paths.filter(path => path.startsWith(`${folder}/`)).map(path => Object.assign(new TFile(), { path, extension: path.slice(path.lastIndexOf(".") + 1) }));
    return children.length ? Object.assign(new TFolder(), { path: folder, children }) : null;
  };
}

/**
 *  Returns the root folder of a vault with some files.
 *
 *  @param paths - The paths of the files. Their folders are created as well.
 *
 *  @returns The folder.
 *
 *  @issues #63
 */
export function rootOf(paths: string[]): TFolder {
  const root = new TFolder();

  for (const path of paths) {
    const names = path.split("/").slice(0, -1);
    let folder  = root;

    names.forEach((name, index) => {
      const found = folder.children.find((child): child is TFolder => (child instanceof TFolder) && (child.name === name));
      const next  = found ?? Object.assign(new TFolder(), { path: names.slice(0, index + 1).join("/"), children: [] });

      if (!found) folder.children.push(next);
      folder = next;
    });
    folder.children.push(Object.assign(new TFile(), { path, extension: path.slice(path.lastIndexOf(".") + 1) }));
  }
  return root;
}

/**
 *  Returns `value` typed as `T`, so a test can pass a deliberately invalid value (wrong
 *  type, `null`, ...) to a typed parameter.
 *
 *  @param value - Any value.
 *
 *  @returns The same value.
 *
 *  @issues #8
 */
export function invalid<T>(value: unknown): T {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- tests pass invalid input on purpose
  return value as T;
}

/**
 *  Returns an object of Obsidian with only the members that a test needs.
 *
 *  @param members - The members.
 *
 *  @returns The object, typed as complete.
 *
 *  @issues #8
 */
export function stub<T>(members: Partial<T>): T {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- a test sets what the code under test uses
  return members as T;
}

/**
 *  Returns `value` if it is defined, so a test can use a value that the compiler types
 *  as possibly missing without an assertion.
 *
 *  @param value - The value, possibly missing.
 *  @param what - What the value is, for the message.
 *
 *  @returns The same value.
 *
 *  @throws An error if the value is `null` or `undefined`.
 *
 *  @issues #8
 */
export function defined<T>(value: T | null | undefined, what: string): T {
  if ((value === undefined) || (value === null)) throw new Error(`expected ${what} to be defined`);
  return value;
}
