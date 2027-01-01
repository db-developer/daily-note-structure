/**
 *  src/lib/plugin/EntryModal.ts: ts-notes-daily-note-structure
 *
 *  Dialog for one entry of the structure.
 *
 *  The dialog shows and changes only a copy of the entry. Closing it checks the copy
 *  (`checkEntry`) and hands it over if it is valid. Escape discards it, and on mobile
 *  devices, which have no such key, a button.
 *
 *  @module ts-notes-daily-note-structure/plugin/EntryModal
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *  - #44 Select the language for the names of folders and notes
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
import      { App,
              ExtraButtonComponent,
              Modal,
              Platform,
              Setting,
              TextComponent,
              normalizePath,
              setIcon         } from "obsidian";
import      { Log,
              NoticeLevels    } from "ts-obsidian-log";
import      { I18N            } from "../bootstrap";
import      { checkEntry      } from "../structure/check";
import type { EntryProblems   } from "../structure/check";
import      { now,
              OBSIDIAN        } from "../structure/language";
import      { addExtension,
              addSlash,
              removeExtension } from "../structure/names";
import      { findTemplates,
              fittingPart,
              isNote,
              notesIn         } from "../structure/templates";
import type { TemplateFolder  } from "../structure/templates";
import      { todaysName      } from "../structure/today";
import      { FILE,
              FOLDER,
              FolderStructure } from "../types";
import      { TemplateSuggest } from "./TemplateSuggest";

// The fields that can have a problem.
type CheckedField = keyof EntryProblems;

// The elements of a field that show a problem.
interface FieldElements { inputEl: HTMLInputElement; problemEl: HTMLElement }

// The placeholders that can be inserted with a click, with the key of their text.
const PLACEHOLDERS = [
  ["YYYY", "placeholder.year"],
  ["MM",   "placeholder.month"],
  ["MMMM", "placeholder.month.name"],
  ["WW",   "placeholder.week"],
  ["DD",   "placeholder.day"],
  ["dddd", "placeholder.day.name"]
] as const;

/**
 *  Edits a copy of the entry; the entry itself changes only when it is saved.
 */
export class EntryModal extends Modal {
  // The copy of the entry that the dialog changes.
  private readonly draft: FolderStructure;
  // Whether the entry has to stay a folder, because it contains others.
  private readonly isLocked: boolean;
  // The fields with a text, to show their problems.
  private readonly fields = new Map<CheckedField, FieldElements>();
  // Removes the listener at the window, which outlives the dialog.
  private readonly listeners = new AbortController();

  // Adapt what depends on the type or on the name.
  private readonly updates: (() => void)[] = [];
  // Whether the entry was saved or the changes were discarded already.
  private isDone          = false;
  // Whether the dialog closes because its window does.
  private isWindowClosing = false;

  /**
   *  Creates the dialog with a copy of the entry.
   *
   *  @param app - The app of Obsidian.
   *  @param entry - The entry to edit; it is not changed.
   *  @param onSave - Gets the changed copy of the entry.
   *  @param language - The language of the names, as it is stored in the settings.
   *
   *  @issues #15, #44 (language)
   */
  constructor(app: App, entry: FolderStructure, private readonly onSave: (result: FolderStructure) => void, private readonly language: string = OBSIDIAN) {
    super(app);
    this.isLocked = (entry.type === FOLDER) && !!entry.children?.length;
    this.draft    = { ...entry, namepattern: entry.type === FILE ? removeExtension(entry.namepattern) : entry.namepattern };

    // the second click of a double click on "Edit" would land next to the new dialog and close it
    this.containerEl.addEventListener("click", event => {
      if ((event.detail > 1) && (!event.composedPath().includes(this.modalEl))) event.stopPropagation();
    }, { capture: true });
  }

  /**
   *  Shows the dialog with the focus in the field for the name. Obsidian moves it to the
   *  first button after `onOpen`, so it can be set only afterwards.
   *
   *  @issues #15
   */
  override open(): void {
    super.open();
    this.fields.get("namepattern")?.inputEl.focus();
  }

  /**
   *  Builds the fields of the dialog. Obsidian calls this when the dialog opens.
   *
   *  @issues #15
   */
  override onOpen(): void {
    this.setTitle(I18N("modal.title"));
    this.contentEl.createEl("p", { cls: "setting-item-description", text: I18N(Platform.isMobile ? "modal.hint.mobile" : "modal.hint") });

    this.addType();
    this.addName();
    this.addTemplate();
    this.update();

    if (Platform.isMobile) {
      new Setting(this.contentEl).addButton(button => { button.setButtonText(I18N("button.discard")).onClick(() => { this.finish(); }); });
    }

    // Obsidian closes the dialog together with its window; it must not stay open then
    this.containerEl.win.addEventListener("pagehide", () => { this.isWindowClosing = true; }, { signal: this.listeners.signal });
  }

  /**
   *  Removes the fields and the listener at the window. Obsidian calls this when the
   *  dialog was closed.
   *
   *  @issues #15
   */
  override onClose(): void {
    this.listeners.abort();
    this.contentEl.empty();
  }

  /**
   *  Saves the entry and closes the dialog. With a problem, the dialog shows it and
   *  stays open. Obsidian calls this for the close button and for a click next to the
   *  dialog.
   *
   *  @issues #15
   */
  override close(): void {
    if (this.isDone) return;

    const canSave = this.isValid();

    if ((!canSave) && (!this.isWindowClosing)) {
      this.showProblems();
      return;
    }

    this.finish();
    if (canSave) this.onSave({ ...this.draft, namepattern: this.draft.type === FILE ? removeExtension(this.draft.namepattern) : this.draft.namepattern });
  }

  /**
   *  Tells whether a swipe may close the dialog; with a problem, the dialog shows it.
   *  Obsidian calls this method on phones before it moves the dialog out of the screen,
   *  but does not document it: without the call, the dialog would stay open there, where
   *  nobody can see it.
   *
   *  @returns `true` if the entry can be saved.
   *
   *  @issues #15
   */
  canDismiss(): boolean {
    if (this.isValid()) return true;

    this.showProblems();
    return false;
  }

  /**
   *  Discards the changes. Obsidian calls this method for Escape, but does not document
   *  it: without the call, Escape would work like the close button.
   *
   *  @param event - The key press; it is ignored if something else handled it.
   *
   *  @issues #15
   */
  onEscapeKey(event: KeyboardEvent): void {
    if (event.defaultPrevented) return;

    event.preventDefault();
    this.finish();
  }

  /**
   *  Closes the dialog without a check.
   *
   *  @issues #15
   */
  private finish(): void {
    this.isDone = true;
    super.close();
  }

  /**
   *  Returns the problems of the entry.
   *
   *  @returns The problems by field.
   *
   *  @issues #15
   */
  private problems(): EntryProblems {
    return checkEntry(this.draft, path => isNote(this.app, path), now(this.language));
  }

  /**
   *  Tells whether the entry can be saved.
   *
   *  @returns `true` if no field has a problem.
   *
   *  @issues #15
   */
  private isValid(): boolean { return Object.keys(this.problems()).length === 0; }

  /**
   *  Adapts everything that depends on the type or on the name.
   *
   *  @issues #15
   */
  private update(): void { this.updates.forEach(update => { update(); }); }

  /**
   *  Adds the choice between a folder and a file.
   *
   *  @issues #15
   */
  private addType(): void {
    const setting = new Setting(this.contentEl).setName(I18N("field.type.name")).setDesc(I18N(this.isLocked ? "field.type.locked" : "field.type.desc"));
    const group   = setting.controlEl.createDiv({ cls: "dns-types" });
    setting.settingEl.addClass("dns-field");

    for (const [type, icon, text] of [[FOLDER, "folder", "field.type.folder"], [FILE, "file-text", "field.type.file"]] as const) {
      const button = group.createEl("button");

      setIcon(button.createSpan({ cls: "dns-icon" }), icon);
      button.createSpan({ text: I18N(text) });
      button.disabled = this.isLocked && (type === FILE);
      button.addEventListener("click", () => { this.draft.type = type; this.update(); });

      this.updates.push(() => {
        const isActive = this.draft.type === type;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
    }
  }

  /**
   *  Adds the field for the name, with the extension behind it, the placeholders that can
   *  be inserted, and the name of today.
   *
   *  @issues #15
   */
  private addName(): void {
    const setting     = new Setting(this.contentEl).setName(I18N("field.name.name")).setDesc(I18N("field.name.desc"));
    const column      = setting.controlEl.createDiv({ cls: "dns-column" });
    const line        = column.createDiv({ cls: "dns-input" });
    const { inputEl } = new TextComponent(line).setValue(this.draft.namepattern).onChange(value => { this.changeName(value); });
    const extensionEl = line.createSpan({ cls: "dns-extension", text: ".md" });
    const chips       = column.createDiv({ cls: "dns-placeholders" });
    const todayEl     = column.createDiv({ cls: "dns-preview" });

    for (const [format, text] of PLACEHOLDERS) {
      const chip = chips.createEl("button", { text: `+ ${I18N(text)}` });

      chip.title = `{{${format}}}: ${now(this.language).format(format)}`;
      chip.addEventListener("click", () => {
        inputEl.setRangeText(`{{${format}}}`, Number(inputEl.selectionStart), Number(inputEl.selectionEnd), "end");
        inputEl.focus();
        this.changeName(inputEl.value);
      });
    }

    this.updates.push(() => {
      const isFile = this.draft.type === FILE;

      extensionEl.toggle(isFile);
      // the extension is removed when the entry is saved, so typing it is not an error
      inputEl.classList.toggle("dns-warning", isFile && (removeExtension(this.draft.namepattern) !== this.draft.namepattern));
      todayEl.setText(this.draft.namepattern ? `${I18N("structure.today")}: ${todaysName(this.draft, now(this.language))}` : "");
    });
    this.addProblem("namepattern", setting, inputEl);
  }

  /**
   *  Adds the field for the template. It suggests the notes of the template folder. Without
   *  such notes, no template can be selected. The text is red until the note exists, and a
   *  line below the field shows which part of it fits.
   *
   *  @issues #15, #61 (template folder), #63 (line below the field)
   */
  private addTemplate(): void {
    const setting   = new Setting(this.contentEl).setName(I18N("field.template.name"));
    const column    = setting.controlEl.createDiv({ cls: "dns-column" });
    const line      = column.createDiv({ cls: "dns-input" });
    const text      = new TextComponent(line).setValue(removeExtension(this.draft.template)).onChange(value => { this.changeTemplate(value); });
    const pathEl    = column.createDiv({ cls: "dns-path" });
    const templates = findTemplates(this.app);
    const notes     = notesIn(templates?.folder);
    const suggest   = notes.length ? new TemplateSuggest(this.app, text.inputEl, notes, path => { this.changeTemplate(path); }) : null;

    if (suggest) text.setPlaceholder(I18N("field.template.placeholder"));
    else         this.lockTemplate(line, text, templates);

    this.updates.push(() => {
      const typed   = text.inputEl.value.trim();
      const isWrong = !!this.draft.template && !isNote(this.app, this.draft.template);

      setting.setDesc(I18N(this.draft.type === FILE ? "field.template.desc.file" : "field.template.desc.folder"));
      text.inputEl.classList.toggle("dns-wrong", isWrong);
      pathEl.empty();
      if (!isWrong) return;

      // a text that the list can complete is not wrong, also if no path begins with it
      const fits = suggest?.hasMatch(typed) ? typed : fittingPart(this.app, typed);
      for (const [cls, part] of [["dns-fits", fits], ["dns-unfit", typed.slice(fits.length)]] as const) {
        if (part) pathEl.createSpan({ cls, text: part });
      }
    });
    this.addProblem("template", setting, text.inputEl);
  }

  /**
   *  Makes the field for the template read-only, because there is nothing to select. A click
   *  on it shows a notice with the reason. The template that the entry has already can be
   *  kept, or removed with a button.
   *
   *  @param line - The element that holds the field.
   *  @param text - The field.
   *  @param templates - The template folder, or `null` if there is none.
   *
   *  @issues #61
   */
  private lockTemplate(line: HTMLElement, text: TextComponent, templates: TemplateFolder | null): void {
    text.setPlaceholder(I18N("field.template.placeholder.none"));
    text.inputEl.readOnly = true;
    text.inputEl.addEventListener("click", () => {
      const message = templates
        ? `${I18N(templates.folder ? "templates.problem.empty" : "templates.problem.missing")} '${addSlash(templates.path)}'`
        : I18N("templates.problem.none");
      Log.init().notice(message, NoticeLevels.ERROR);
    });

    if (!this.draft.template) return;

    const button = new ExtraButtonComponent(line).setIcon("x").setTooltip(I18N("field.template.remove"));
    button.onClick(() => {
      text.setValue("");
      this.changeTemplate("");
      button.extraSettingsEl.remove();
    });
  }

  /**
   *  Adds the line below a field that shows its problem.
   *
   *  @param field - The field of the entry.
   *  @param setting - The setting that holds the field.
   *  @param inputEl - The element that gets the focus if there is a problem.
   *
   *  @issues #15
   */
  private addProblem(field: CheckedField, setting: Setting, inputEl: HTMLInputElement): void {
    setting.settingEl.addClass("dns-field");
    this.fields.set(field, { inputEl, problemEl: setting.settingEl.createDiv({ cls: "dns-problem" }) });
  }

  /**
   *  Changes the name in the copy of the entry.
   *
   *  @param value - The text in the field.
   *
   *  @issues #15
   */
  private changeName(value: string): void {
    this.draft.namepattern = value.trim();
    this.clearProblem("namepattern");
    this.update();
  }

  /**
   *  Changes the template in the copy of the entry; an empty text removes it.
   *
   *  @param value - The path, with or without the extension.
   *
   *  @issues #15
   */
  private changeTemplate(value: string): void {
    const path = value.trim();

    this.draft.template = path ? normalizePath(addExtension(path)) : undefined;
    this.clearProblem("template");
    this.update();
  }

  /**
   *  Removes the message at a field, because it no longer applies.
   *
   *  @param field - The field of the entry.
   *
   *  @issues #15
   */
  private clearProblem(field: CheckedField): void { this.fields.get(field)?.problemEl.empty(); }

  /**
   *  Shows every problem at its field and moves the focus to the first one.
   *
   *  @issues #15
   */
  private showProblems(): void {
    const problems = this.problems();

    // from the last field to the first one, so that the first one keeps the focus
    Array.from(this.fields).reverse().forEach(([field, { inputEl, problemEl }]) => {
      const problem = problems[field];
      problemEl.setText(problem ? I18N(problem) : "");
      if (problem) inputEl.focus();
    });
  }
}
