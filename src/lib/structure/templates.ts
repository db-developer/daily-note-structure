/**
 *  src/lib/structure/templates.ts: ts-notes-daily-note-structure
 *
 *  The template folder: the one of Templater, or the one of the core plugin "Templates"; and
 *  the check of the path of a template.
 *
 *  Both plugins offer no way to ask for their folder, so this module reads their settings.
 *  Neither these settings nor the way to them is documented. Everything is checked, and
 *  whatever has changed counts as "no folder".
 *
 *  @module ts-notes-daily-note-structure/structure/templates
 *
 *//*
 *  Issues:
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
import { App,
         normalizePath,
         TFile,
         TFolder,
         Vault } from "obsidian";

/**
 *  The template folder of a plugin.
 */
export interface TemplateFolder {
  // Whose folder it is.
  name:   "Templater" | "Obsidian";
  // Its path, as the plugin has stored it.
  path:   string;
  // The folder itself, or `null` if it does not exist.
  folder: TFolder | null;
}

/*
 *  The parts of the app that hold the settings of the other plugins. Obsidian does not
 *  document them, so each of them can be missing. Only enabled plugins are in `plugins`.
 */
interface UndocumentedApp {
  plugins?:         { plugins?: Record<string, { settings?: { templates_folder?: unknown; trigger_on_file_creation?: unknown } } | undefined> } | null;
  internalPlugins?: { getEnabledPluginById?: (id: string) => { options?: { folder?: unknown } } | null } | null;
}

// The name under which Templater stores its settings for the device.
const LOCAL_SETTINGS = "templater-local-settings";

/**
 *  Returns the template folder: the one of Templater if it is enabled and has one, otherwise
 *  the one of the core plugin "Templates".
 *
 *  @param app - The app of Obsidian.
 *
 *  @returns The folder and its source, or `null` if none of the two has a folder.
 *  @throws TypeError if the app is missing.
 *
 *  @issues #61
 */
export function findTemplates(app: App): TemplateFolder | null {
  if (!app) throw new TypeError(`findTemplates: expected an app, got ${String(app)}`);

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- every part is optional and checked below
  const { plugins, internalPlugins } = app as unknown as UndocumentedApp;
  const sources = [
    ["Templater", plugins?.plugins?.["templater-obsidian"]?.settings?.templates_folder],
    ["Obsidian",  internalPlugins?.getEnabledPluginById?.("templates")?.options?.folder]
  ] as const;

  for (const [name, value] of sources) {
    if ((typeof value !== "string") || !value.trim()) continue;

    const path = normalizePath(value.trim());
    return { name, path, folder: app.vault.getFolderByPath(path) };
  }
  return null;
}

/**
 *  Tells whether Templater is enabled, but does not carry out the commands in new notes. Its
 *  option "Trigger Templater on new file creation" belongs to the device and is off by
 *  default. Versions before 2.27.0 have it in their settings.
 *
 *  @param app - The app of Obsidian.
 *
 *  @returns `true` if the option is off, `false` also if Templater is disabled.
 *  @throws TypeError if the app is missing.
 *
 *  @issues #65
 */
export function ignoresNewNotes(app: App): boolean {
  if (!app) throw new TypeError(`ignoresNewNotes: expected an app, got ${String(app)}`);

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- every part is optional and checked below
  const templater = (app as unknown as UndocumentedApp).plugins?.plugins?.["templater-obsidian"];
  if (!templater) return false;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- the value is only compared
  const local = app.loadLocalStorage(LOCAL_SETTINGS) as { trigger_on_file_creation?: unknown } | null;
  return (templater.settings?.trigger_on_file_creation ?? local?.trigger_on_file_creation) !== true;
}

/**
 *  Returns the notes in a folder and its subfolders.
 *
 *  @param folder - The folder.
 *
 *  @returns The notes, an empty list if the folder is missing.
 *
 *  @issues #61
 */
export function notesIn(folder: TFolder | null | undefined): TFile[] {
  const notes: TFile[] = [];

  if (folder) {
    Vault.recurseChildren(folder, file => { if ((file instanceof TFile) && (file.extension === "md")) notes.push(file); });
  }
  return notes;
}

/**
 *  Tells whether a path belongs to a note.
 *
 *  @param app - The app of Obsidian.
 *  @param path - The path with its extension.
 *
 *  @returns `true` if the note exists, `false` also for a missing path.
 *  @throws TypeError if the app is missing.
 *
 *  @issues #61
 */
export function isNote(app: App, path: string | null | undefined): boolean {
  if (!app) throw new TypeError(`isNote: expected an app, got ${String(app)}`);

  const file = path ? app.vault.getAbstractFileByPath(path) : null;
  return (file instanceof TFile) && (file.extension === "md");
}

/**
 *  Returns the beginning of a path that fits to the vault: the folders that exist, and the
 *  last part if a folder or a note begins with it. The rest of the path is wrong.
 *
 *  @param app - The app of Obsidian.
 *  @param path - The path as the user types it, complete or not.
 *
 *  @returns The part that fits, the whole path if nothing is wrong so far; an empty text if
 *    the path is missing.
 *  @throws TypeError if the app is missing.
 *
 *  @issues #63
 */
export function fittingPart(app: App, path: string | null | undefined): string {
  if (!app)  throw new TypeError(`fittingPart: expected an app, got ${String(app)}`);
  if (!path) return "";

  let folder = app.vault.getRoot();
  let start  = 0;

  // Obsidian treats both slashes alike, and several of them like one
  for (const { index } of path.matchAll(/[\\/]/g)) {
    const name = path.slice(start, index);
    const next = name ? folder.children.find(child => (child instanceof TFolder) && (child.name === name)) : folder;

    if (!(next instanceof TFolder)) return path.slice(0, start);
    folder = next;
    start  = index + 1;
  }

  const rest = path.slice(start);
  const fits = folder.children.some(child => child.name.startsWith(rest) && ((child instanceof TFolder) || ((child instanceof TFile) && (child.extension === "md"))));
  return (fits || !rest) ? path : path.slice(0, start);
}
