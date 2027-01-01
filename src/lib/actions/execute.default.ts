/**
 *  src/lib/actions/execute.default.ts: ts-notes-daily-note-structure
 *
 *  Creates the files and folders of the structure in the settings, and opens the daily note.
 *  Only what is missing is created; existing files and folders are never changed.
 *
 *  @module ts-notes-daily-note-structure/actions/execute.default
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #3 Upgrade ts-obsidian-log to ^2.0.0 and remove error casts
 *  - #4 Add CSS rules for the notice-* classes
 *  - #5 Enforce 100 % coverage thresholds in the Vitest configuration
 *  - #8 Add ESLint and a type check
 *  - #13 The first click after the installation shows an error
 *  - #15 Rework the settings page
 *  - #18 Add file headers and doc comments to all source files
 *  - #34 Show a notice if a file or a folder cannot be created
 *  - #44 Select the language for the names of folders and notes
 *  - #57 Select the daily note of the structure
 *  - #59 Reset the daily note and select a folder note as the daily note
 *  - #66 Open the daily note after a click on the icon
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
         TFile,
         moment,
         normalizePath                    } from "obsidian";
import { Log,
         NoticeLevels                     } from "ts-obsidian-log";
import { I18N,
         I18NService                      } from "../bootstrap";
import { STRINGS,
         FORMATKEYS,
         SPECIALWEEKKEYS,
         SpecialWeekKey,
         SPECIALWEEKMAP                   } from "./constants";
import { DailyNoteStructurePluginSettings } from "../settings";
import { findDaily                        } from "../structure/daily";
import { now                              } from "../structure/language";
import { addExtension                     } from "../structure/names";
import { FILE,
         FOLDER,
         FolderStructure                  } from "../types";

/*
 *  The names of months and days appear in the language of Obsidian. It is missing only
 *  before "../bootstrap" is loaded, so "undefined" cannot be reached.
 */
/* v8 ignore next -- @preserve */
moment.locale(I18NService.language || undefined);

// The log of the plugin; it shows the notices.
const log = Log.init();

// A pattern in a name, e.g. {{YYYY}}.
const reg = new RegExp( "{{(\\w+)}}", "gm" );

/**
 *  A pattern of a name, e.g. `{{YYYY}}`.
 *
 *  @issues #8
 */
export interface NamePattern {
  // The pattern with its braces.
  key: string;
  // The pattern without its braces.
  format: string;
  // The text that replaces the pattern; missing as long as it is not resolved or unknown.
  resolved?: string;
}

/**
 *  Returns whether a text is a pattern for the month in which the week begins. TypeScript
 *  then knows it as a key of {@link SPECIALWEEKMAP}.
 *
 *  @param key - The pattern without its braces.
 *
 *  @returns Whether it is such a pattern.
 *
 *  @issues none (initial implementation)
 */
export function isSpecialWeekKey(key: string): key is SpecialWeekKey {
  const keys: readonly string[] = SPECIALWEEKKEYS;
  return keys.includes(key);
}

/**
 *  Adds the text for a date to every pattern.
 *
 *  A format of Moment.js gives the text of the date itself. A pattern such as `MOW` gives
 *  the month of the Monday of the same week, which can be the month before. An unknown
 *  pattern stays as it is, without a text.
 *
 *  @param amoment - The date.
 *  @param patterns - The patterns; they are changed in place.
 *
 *  @issues none (initial implementation)
 */
export function resolved(
  amoment: moment.Moment,
  patterns: NamePattern[]
): void {
  patterns.forEach((pattern) => {
    if (FORMATKEYS.includes(pattern.format)) {
      pattern.resolved = amoment.format(pattern.format);
    } else if ( isSpecialWeekKey(pattern.format)) {
      const cday = amoment.day();
      const delta = cday < 1 ? 6 : cday - 1;
      const frstday = moment(amoment).add(-delta, "days");
      const format = SPECIALWEEKMAP[pattern.format];
      pattern.resolved = frstday.format(format);
    }
  });
}

/**
 *  Returns all patterns in a name, in their order. A pattern that occurs several times is
 *  returned as often. Unknown patterns are included; {@link resolved} adds the texts.
 *
 *  @param namepattern - The name, e.g. `{{YYYY}}-{{MM}}`.
 *
 *  @returns The patterns; an empty list if there are none.
 *
 *  @issues none (initial implementation)
 */
export function patterns(namepattern: string): NamePattern[] {
  reg.lastIndex = 0;
  let match: RegExpExecArray | null;
  const retval: NamePattern[] = [];

  while ((match = reg.exec(namepattern)) !== null) {
    const key = match[0];
    retval.push({ key, format: key.slice(2, -2) });
  }
  return retval;
}

/**
 *  Replaces all patterns in a name by the text for a date. An unknown pattern stays in the
 *  name.
 *
 *  @example
 *  ```ts
 *  // 2026-01-17 is a Saturday, and the Monday of its week is in January, too
 *  resolve("{{YYYY}}-{{MOW}} {{UNKNOWN}}", moment("2026-01-17"));   // "2026-1 {{UNKNOWN}}"
 *  ```
 *
 *  @param namepattern - The name with its patterns.
 *  @param amoment - The date; the current time by default.
 *
 *  @returns The name for this date.
 *
 *  @issues none (initial implementation)
 */
export function resolve(
  namepattern: string,
  amoment: moment.Moment = moment()
): string {
  const pttrns = patterns(namepattern);
  resolved(amoment, pttrns);

  pttrns.forEach((pattern) => {
    const rplce = pattern.resolved ?? pattern.key;
    namepattern = namepattern.replace(pattern.key, rplce);
  });

  return namepattern;
}

/**
 *  Creates a folder, unless it exists.
 *
 *  @param app - The app of Obsidian.
 *  @param parents - The names of the folders around it, beginning at the root of the vault.
 *  @param foldername - The name of the folder.
 *
 *  @returns The names of all folders down to this one, for the entries in it.
 *
 *  @throws What Obsidian throws if the folder cannot be created.
 *
 *  @issues none (initial implementation)
 */
export async function createFolderImpl(
  app: App,
  parents: readonly string[],
  foldername: string
): Promise<string[]> {
  const returnvalue = [...parents, foldername];
  const folderpath = normalizePath(returnvalue.join(STRINGS.FSLASH));
  const folder = app.vault.getFolderByPath(folderpath);

  if (folder) {
    return returnvalue;
  }

  await app.vault.createFolder(folderpath);
  return returnvalue;
}

/**
 *  Creates a file, unless it exists. An existing file is never changed.
 *
 *  @param app - The app of Obsidian.
 *  @param parents - The names of the folders around it, beginning at the root of the vault.
 *  @param filename - The name of the file with its extension.
 *  @param filedata - The content of a new file; empty by default.
 *
 *  @returns The new or the existing file.
 *
 *  @throws What Obsidian throws if the file cannot be created.
 *
 *  @issues none (initial implementation)
 */
export async function createFileImpl(
  app: App,
  parents: readonly string[],
  filename: string,
  filedata = ""
): Promise<TFile> {
  const filepath = normalizePath([...parents, filename].join(STRINGS.FSLASH));
  const file = app.vault.getFileByPath(filepath);
  if (file) {
    return file;
  }
  return app.vault.create(filepath, filedata);
}

/**
 *  Returns the entry for the note of a folder: a file with the name of the folder and its
 *  template. The extension is always added, because a folder can have a name that ends in
 *  `.md`.
 *
 *  @param node - The entry of the folder.
 *
 *  @returns The entry of its note.
 *
 *  @issues none (initial implementation)
 */
export function createFolderStructure(
  node: FolderStructure
): FolderStructure {
  return {
    type: FILE,
    namepattern: node.namepattern + STRINGS.MDSUFFIX,
    template: node.template,
  };
}

/**
 *  Returns the content for a new file: the text of its template. If the template is
 *  missing in the vault, a notice says so.
 *
 *  @param app - The app of Obsidian.
 *  @param node - The entry of the file.
 *
 *  @returns The content; `undefined` if the entry has no template or the template is missing.
 *
 *  @issues none (initial implementation)
 */
export async function createFileData(
  app: App,
  node: FolderStructure
): Promise<string | undefined> {
  if (!node.template) {
    return undefined;
  }

  const file = app.vault.getAbstractFileByPath(node.template);
  if (!(file instanceof TFile)) {
    const error = new Error(
      `${I18N("error.missing.template.file")} '${node.template}'`
    );
    log.notice(I18N("error.fail.create.file.content"), error);
    return undefined;
  }
  return app.vault.read(file);
}

/**
 *  Creates the file of an entry with the content of its template, unless it exists. The
 *  extension `.md` is added to the name; a name that already ends in it stays as it is, so
 *  that structures of older versions keep working. If the file cannot be created, a notice
 *  says so.
 *
 *  @param app - The app of Obsidian.
 *  @param parents - The names of the folders around it, beginning at the root of the vault.
 *  @param node - The entry of the file.
 *  @param amoment - The date for the name, in its language; the current time by default.
 *
 *  @returns The new or the existing file; `undefined` if it cannot be created.
 *
 *  @issues initial implementation, #15 (extension), #34 (notice), #44 (date)
 */
export async function createFile(
  app: App,
  parents: readonly string[],
  node: FolderStructure,
  amoment: moment.Moment = moment()
): Promise<TFile | undefined> {
  const filename = addExtension(resolve(node.namepattern, amoment));
  const template = await createFileData(app, node);

  try {
    return await createFileImpl(app, parents, filename, template);
  } catch (error) {
    log.notice(`${I18N("error.fail.create.file")} '${filename}'`, error ?? NoticeLevels.ERROR);
    return undefined;
  }
}

/**
 *  Creates the folder of an entry, unless it exists, then its note, if the entry has a
 *  template, and everything inside. If the folder cannot be created, a notice says so, and
 *  its content is skipped.
 *
 *  @param app - The app of Obsidian.
 *  @param parents - The names of the folders around it, beginning at the root of the vault.
 *  @param node - The entry of the folder.
 *  @param amoment - The date for the names, in their language; the current time by default.
 *
 *  @returns A promise that is fulfilled when everything is created.
 *
 *  @issues initial implementation, #34 (notice), #44 (date)
 */
export async function createFolder(
  app: App,
  parents: readonly string[],
  node: FolderStructure,
  amoment: moment.Moment = moment()
): Promise<void> {
  const foldername = resolve(node.namepattern, amoment);

  let newparents: string[];
  try {
    newparents = await createFolderImpl(app, parents, foldername);
  } catch (error) {
    log.notice(`${I18N("error.fail.create.folder")} '${foldername}'`, error ?? NoticeLevels.ERROR);
    return;
  }

  if (node.template) {
    await createFile(app, newparents, createFolderStructure(node), amoment);
  }

  if (node.children) {
    await build(app, newparents, node.children, amoment);
  }
}

/**
 *  Creates the files and folders of a structure one after another, in their order. An entry
 *  of an unknown type is skipped, and a notice says so.
 *
 *  @param app - The app of Obsidian.
 *  @param parents - The names of the folders around it, beginning at the root of the vault.
 *  @param structure - The entries.
 *  @param amoment - The date for the names, in their language; the current time by default.
 *
 *  @returns A promise that is fulfilled when everything is created.
 *
 *  @issues initial implementation, #4 (level of the notice), #44 (date)
 */
export async function build(
  app: App,
  parents: readonly string[],
  structure: FolderStructure[],
  amoment: moment.Moment = moment()
): Promise<void> {
  for (const node of structure) {
    if (node.type === FILE) {
      await createFile(app, parents, node, amoment);
    } else if (node.type === FOLDER) {
      await createFolder(app, parents, node, amoment);
    } else {
      log.notice(
        `${I18N("error.settings.structure.unknown.type")} '${String(node.type)}'`,
        NoticeLevels.ERROR
      );
    }
  }
}

/**
 *  Reads the structure from the text in the settings. A notice says if there is no
 *  structure yet, or if the text cannot be read. The entries themselves are not checked;
 *  {@link build} reports those of an unknown type.
 *
 *  @param structure - The entries as JSON.
 *
 *  @returns The entries; an empty list if there are none or the text cannot be read.
 *
 *  @issues initial implementation, #4 (level of the notice), #13 (missing structure)
 */
export function parseStructure(
  structure: string
): FolderStructure[] {
  let obj: unknown;

  // no structure yet, e.g. right after the installation
  if (!structure?.trim()) {
    log.notice(I18N("info.settings.structure.missing"));
    return [];
  }

  try {
    obj = JSON.parse(structure);
  } catch (error) {
    log.notice(I18N("error.fail.parse.settings.structure"), error);
    return [];
  }

  if (!Array.isArray(obj)) {
    log.notice(I18N("error.settings.structure.must.be.array"), NoticeLevels.ERROR);
    return [];
  }

  // all entries were deleted in the settings
  if (!obj.length) {
    log.notice(I18N("info.settings.structure.missing"));
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- build() reports nodes of an unknown type
  return obj as FolderStructure[];
}

/**
 *  Returns the path that the daily note has today, as the names of its folders and its own.
 *
 *  @param structure - The entries.
 *  @param amoment - The date for the names, in their language; the current time by default.
 *
 *  @returns The names from the outside to the inside, the one of the note with its
 *    extension; an empty list if no daily note is selected.
 *  @throws TypeError if the structure is missing.
 *
 *  @issues #57, #59 (folder notes), #66 (a function of its own)
 */
export function dailyPath(
  structure: FolderStructure[],
  amoment: moment.Moment = moment()
): string[] {
  const entries = findDaily(structure);
  const names = entries.map(({ type, namepattern }) => {
    const name = resolve(namepattern, amoment);
    return type === FILE ? addExtension(name) : name;
  });

  // the note of a folder is in the folder and has its name
  if (entries.at(-1)?.type === FOLDER) {
    names.push(String(names.at(-1)) + STRINGS.MDSUFFIX);
  }
  return names;
}

/**
 *  Opens a note and gives it the focus. If it is open already, its tab becomes active,
 *  otherwise it opens in the current tab, or in a new one if that one is pinned. If the note
 *  cannot be opened, a notice says so.
 *
 *  @param app - The app of Obsidian.
 *  @param file - The note.
 *
 *  @returns A promise that is fulfilled when the note is open.
 *
 *  @issues #66
 */
async function openNote(
  app: App,
  file: TFile
): Promise<void> {
  const { workspace } = app;

  try {
    // a tab in the background may not be loaded yet, so only its state names the file
    let leaf = workspace.getLeavesOfType("markdown").find(tab => tab.getViewState().state?.["file"] === file.path);

    if (!leaf) {
      leaf = workspace.getLeaf(false);
      await leaf.openFile(file);
    }
    await workspace.revealLeaf(leaf);
    workspace.setActiveLeaf(leaf, { focus: true });
  } catch (error) {
    log.notice(`${I18N("error.fail.open.file")} '${file.path}'`, error ?? NoticeLevels.ERROR);
  }
}

/**
 *  Creates all files and folders of the structure in the settings that do not exist yet,
 *  with names for today in the selected language, and then opens the daily note, if one is
 *  selected. This is what a click on the icon in the ribbon does. All names get the same
 *  time, even if the day ends meanwhile.
 *
 *  @param app - The app of Obsidian.
 *  @param settings - The settings of the plugin.
 *
 *  @returns A promise that is fulfilled when everything is created and the note is open.
 *
 *  @issues initial implementation, #44 (language), #66 (daily note)
 */
export async function executeDefault(
  app: App,
  settings: DailyNoteStructurePluginSettings
): Promise<void> {
  const structure = parseStructure(settings.structure);
  if (!structure.length) {
    return;
  }

  const amoment = now(settings.language);
  await build(app, [], structure, amoment);

  // without a selection, or if the note could not be created, there is nothing to open
  const file = app.vault.getFileByPath(normalizePath(dailyPath(structure, amoment).join(STRINGS.FSLASH)));
  if (file) {
    await openNote(app, file);
  }
}
