/**
 *  src/lib/structure/templates.ts: ts-notes-daily-note-structure
 *
 *  The template folder: the one of Templater, or the one of the core plugin "Templates".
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
  plugins?:         { plugins?: Record<string, { settings?: { templates_folder?: unknown } } | undefined> } | null;
  internalPlugins?: { getEnabledPluginById?: (id: string) => { options?: { folder?: unknown } } | null } | null;
}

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
