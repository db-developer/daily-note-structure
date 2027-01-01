/**
 *  src/lib/plugin/tabs/StructureSettingsSubTab.ts: ts-notes-daily-note-structure
 *
 *  Tab with the structure: every entry is a row of a tree.
 *
 *  @module ts-notes-daily-note-structure/plugin/tabs/StructureSettingsSubTab
 *
 *//*
 *  Issues:
 *  - #12 A changed template is lost if nothing else is changed
 *  - #15 Rework the settings page
 *  - #44 Select the language for the names of folders and notes
 *  - #57 Select the daily note of the structure
 *  - #59 Reset the daily note and select a folder note as the daily note
 *  - #61 Use the template folder of Templater or Obsidian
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
import      { ExtraButtonComponent,
              Setting,
              moment,
              setIcon,
              setTooltip                       } from "obsidian";
import type { PluginSettingsRenderContext,
              PluginSettingsSubTab             } from "ts-obsidian-ui-settings";
import      { I18N                             } from "../../bootstrap";
import type { DailyNoteStructurePluginSettings } from "../../settings";
import      { canBeDaily,
              findDaily,
              selectDaily                      } from "../../structure/daily";
import      { languageName,
              languageOf,
              languages,
              now,
              OBSIDIAN                         } from "../../structure/language";
import      { addSlash,
              removeExtension,
              shortenPath                      } from "../../structure/names";
import      { readStructure                    } from "../../structure/read";
import      { findTemplates,
              ignoresNewNotes,
              isNote                           } from "../../structure/templates";
import type { TemplateFolder                   } from "../../structure/templates";
import      { todaysName                       } from "../../structure/today";
import      { FILE,
              FOLDER,
              FolderStructure                  } from "../../types";
import      { EntryModal                       } from "../EntryModal";
import      { save                             } from "../save";

// What the tab gets to show itself: its element, the settings and how to save them.
type Context = PluginSettingsRenderContext<DailyNoteStructurePluginSettings>;

/*
 *  What the rows need: the context of the tab, the whole structure, the template folder, the
 *  element for the daily note and the one of the tree.
 */
interface View { context: Context; structure: FolderStructure[]; templates: TemplateFolder | null; dailyEl: HTMLElement; treeEl: HTMLElement }

// Splits a name at its placeholders; they have the odd positions.
const PLACEHOLDER = /({{\w+}})/;

/**
 *  The tree: type, name and template of every entry, and the name it has today.
 */
export class StructureSettingsSubTab implements PluginSettingsSubTab<DailyNoteStructurePluginSettings> {
  // The folders whose entries are hidden; this is not stored.
  private readonly collapsed = new WeakSet<FolderStructure>();

  /**
   *  The title of the tab.
   *
   *  @returns The title in the language of Obsidian.
   *
   *  @issues #15
   */
  get header(): string { return I18N("settings.tab.structure"); }

  /**
   *  Shows the stored structure. What the tab showed before is replaced.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *
   *  @issues #15
   */
  render(context: Context): void {
    const structure = readStructure(context.settings.structure);

    if (structure) this.renderStructure(context, structure);
    else           this.renderDamaged(context);
  }

  /**
   *  Shows a damaged structure as text, and a button to start again.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *
   *  @issues #15
   */
  private renderDamaged(context: Context): void {
    const { containerEl, settings } = context;

    containerEl.empty();
    containerEl.createEl("p",   { cls: "dns-problem", text: I18N("structure.damaged") });
    containerEl.createEl("pre", { cls: "dns-damaged", text: settings.structure });

    new Setting(containerEl).addButton(button => {
      button.setButtonText(I18N("button.reset")).onClick(() => { this.change(context, []); });
    });
  }

  /**
   *  Shows the language of the names, the template folder, the daily note, the tree and the
   *  buttons for new entries.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *  @param structure - The entries.
   *
   *  @issues #15, #44 (language), #57 (daily note), #61 (template folder)
   */
  private renderStructure(context: Context, structure: FolderStructure[]): void {
    const { containerEl } = context;

    containerEl.empty();
    containerEl.createEl("p", { cls: "setting-item-description", text: I18N("structure.intro") });

    const languageEl = containerEl.createDiv();
    const templates  = findTemplates(context.plugin.app);
    this.renderTemplates(containerEl, templates, ignoresNewNotes(context.plugin.app));

    const view = { context, structure, templates, dailyEl: containerEl.createDiv(), treeEl: containerEl.createDiv({ cls: "dns-tree" }) };
    this.renderLanguage(view, languageEl);
    this.renderTree(view);

    new Setting(containerEl)
      .addButton(button => { button.setButtonText(I18N("button.add.file")).onClick(() => { this.add(view, structure, FILE); }); })
      .addButton(button => { button.setButtonText(I18N("button.add.folder")).setCta().onClick(() => { this.add(view, structure, FOLDER); }); });
  }

  /**
   *  Shows the list with the languages for the names. A selected language is saved at once.
   *  Then only the tree is shown again, so that the list keeps the focus.
   *
   *  @param view - What the rows need.
   *  @param languageEl - The element for the list.
   *
   *  @issues #44
   */
  private renderLanguage(view: View, languageEl: HTMLElement): void {
    const { context } = view;
    const setting  = new Setting(languageEl).setName(I18N("language.name"));
    const selected = languageOf(context.settings.language);
    const options  = languages();

    // a stored language without a name can only be shown by its code
    if ((selected !== OBSIDIAN) && !options.some(({ code }) => code === selected)) options.push({ code: selected, name: selected });

    /**
     *  Says what the language is used for, and when new folders get other names.
     *
     *  @param language - The selected language.
     *
     *  @issues #44
     */
    const describe = (language: string): void => {
      setting.setDesc(`${I18N("language.desc")} ${I18N(language === OBSIDIAN ? "language.hint.obsidian" : "language.hint.selected")}`);
    };

    setting.addDropdown(dropdown => {
      dropdown.addOption(OBSIDIAN, `${I18N("language.obsidian")} (${languageName(moment.locale()) ?? moment.locale()})`);
      for (const { code, name } of options) dropdown.addOption(code, name);

      dropdown.setValue(selected).onChange(language => {
        context.settings.language = language;
        save(() => context.saveSettings());
        describe(language);
        this.renderTree(view);
      });
    });
    describe(selected);
  }

  /**
   *  Shows the template folder and whose it is, or says that it is missing. Another line says if
   *  Templater does not carry out the commands in new notes.
   *
   *  @param containerEl - The element of the tab.
   *  @param templates - The template folder, or `null` if there is none.
   *  @param isTemplaterOff - Whether Templater ignores new notes.
   *
   *  @issues #61, #65 (Templater)
   */
  private renderTemplates(containerEl: HTMLElement, templates: TemplateFolder | null, isTemplaterOff: boolean): void {
    const texts   = templates ? [`${templates.name}: ${addSlash(templates.path)}`] : [];
    const setting = new Setting(containerEl.createDiv()).setName(I18N("templates.name"));

    if (!templates?.folder) {
      texts.push(I18N("templates.missing"));
      setting.settingEl.addClass("dns-templates-missing");
    }
    setting.setDesc(texts.join(" "));
    if (isTemplaterOff) setting.descEl.createDiv({ cls: "dns-templater-off", text: I18N("templates.templater.off") });
  }

  /**
   *  Shows the daily note with the path that it has today and a button to reset it, or says
   *  that none is selected.
   *
   *  @param view - What the rows need.
   *
   *  @issues #57, #59 (button, folder notes)
   */
  private renderDaily(view: View): void {
    const { context, structure, dailyEl } = view;
    const amoment = now(context.settings.language);
    const entries = findDaily(structure);
    const names   = entries.map(entry => todaysName(entry, amoment));

    // the note of a folder is in the folder and has its name
    if (entries.at(-1)?.type === FOLDER) names.push(`${String(names.at(-1))}.md`);

    dailyEl.empty();
    const setting = new Setting(dailyEl).setName(I18N("daily.name")).setDesc(names.join(" / ") || I18N("daily.missing"));
    setting.settingEl.addClass(names.length ? "dns-daily-path" : "dns-daily-missing");

    if (names.length) {
      new ExtraButtonComponent(setting.descEl).setIcon("x").setTooltip(I18N("daily.reset")).onClick(() => { this.select(view, null); });
    }
  }

  /**
   *  Shows the daily note and the entries with the names that they have today. What was
   *  shown before is replaced.
   *
   *  @param view - What the rows need.
   *
   *  @issues #15, #44 (a method of its own), #57 (daily note)
   */
  private renderTree(view: View): void {
    const { structure, treeEl } = view;

    this.renderDaily(view);

    treeEl.empty();
    const head = treeEl.createDiv({ cls: "dns-row dns-head" });
    head.createDiv({ text: I18N("settings.tab.structure") });
    head.createDiv({ cls: "dns-today", text: I18N("structure.today") });
    head.createDiv({ cls: "dns-select", text: I18N("daily.name") });

    this.renderEntries(view, structure, 0);
    if (!structure.length) treeEl.createDiv({ cls: "dns-row dns-empty", text: I18N("structure.empty") });
  }

  /**
   *  Adds a row for every entry, and below a folder the rows of its entries.
   *
   *  @param view - What the rows need.
   *  @param siblings - The entries that are next to each other.
   *  @param depth - How many folders the entries are in.
   *
   *  @issues #15, #57 (daily note)
   */
  private renderEntries(view: View, siblings: FolderStructure[], depth: number): void {
    for (const entry of siblings) {
      const row     = view.treeEl.createDiv({ cls: `dns-row dns-${entry.type}${entry.daily ? " dns-daily" : ""}` });
      const entries = (entry.type === FOLDER) ? (entry.children ?? []) : [];

      this.renderName(view, row, entry, depth, entries.length > 0);
      row.createDiv({ cls: "dns-today", text: todaysName(entry, now(view.context.settings.language)) });
      this.renderSelect(view, row, entry);
      this.renderButtons(view, row, entry, siblings, entries.length > 0);

      if (!this.collapsed.has(entry)) this.renderEntries(view, entries, depth + 1);
    }
  }

  /**
   *  Shows the name of an entry with its icon, and its template below.
   *
   *  @param view - What the rows need.
   *  @param row - The row of the entry.
   *  @param entry - The entry.
   *  @param depth - How many folders the entry is in.
   *  @param hasEntries - Whether the entry is a folder with entries.
   *
   *  @issues #15, #61 (template without a label)
   */
  private renderName(view: View, row: HTMLElement, entry: FolderStructure, depth: number, hasEntries: boolean): void {
    const isFile = entry.type === FILE;
    const nameEl = row.createDiv({ cls: "dns-name" });

    for (let level = 0; level < depth; level++) nameEl.createSpan({ cls: "dns-indent" });

    const toggleEl = nameEl.createSpan({ cls: "dns-toggle" });
    if (hasEntries) {
      const isCollapsed = this.collapsed.has(entry);
      new ExtraButtonComponent(toggleEl).setIcon(isCollapsed ? "chevron-right" : "chevron-down").setTooltip(I18N(isCollapsed ? "entry.expand" : "entry.collapse"))
        .onClick(() => { this.toggle(view, entry); });
    }
    setIcon(nameEl.createSpan({ cls: "dns-icon" }), isFile ? "file-text" : "folder");

    const textEl    = nameEl.createDiv({ cls: "dns-text" });
    const patternEl = textEl.createDiv({ cls: "dns-pattern" });
    (isFile ? removeExtension(entry.namepattern) : entry.namepattern).split(PLACEHOLDER).forEach((part, index) => {
      patternEl.createSpan({ cls: index % 2 ? "dns-placeholder" : "", text: part });
    });
    if (isFile) patternEl.createSpan({ cls: "dns-extension", text: ".md" });

    if (entry.template) {
      const path       = removeExtension(entry.template);
      const exists     = isNote(view.context.plugin.app, entry.template);
      const templateEl = textEl.createDiv({ cls: `dns-template${exists ? "" : " dns-missing"}`, text: shortenPath(entry.template, view.templates?.path) });

      setTooltip(templateEl, exists ? path : `${I18N("entry.template.missing")} ${path}`);
    }
  }

  /**
   *  Adds the radio button that makes a file or a folder note the daily note; for a folder
   *  without a note, its place stays empty.
   *
   *  @param view - What the rows need.
   *  @param row - The row of the entry.
   *  @param entry - The entry.
   *
   *  @issues #57, #59 (folder notes)
   */
  private renderSelect(view: View, row: HTMLElement, entry: FolderStructure): void {
    const selectEl = row.createDiv({ cls: "dns-select" });
    if (!canBeDaily(entry)) return;

    const radioEl = selectEl.createEl("input", { type: "radio" });
    radioEl.name    = "dns-daily";
    radioEl.checked = !!entry.daily;
    radioEl.setAttribute("aria-label", I18N("daily.select"));

    radioEl.addEventListener("change", () => {
      this.select(view, entry);
      // the tree has new elements now; without this line, the arrow keys would stop working
      view.treeEl.querySelector<HTMLElement>(".dns-daily input")?.focus();
    });
  }

  /**
   *  Changes the daily note, saves this at once and shows it.
   *
   *  @param view - What the rows need.
   *  @param entry - The new daily note, or `null` to reset the selection.
   *
   *  @issues #59
   */
  private select(view: View, entry: FolderStructure | null): void {
    selectDaily(view.structure, entry);
    this.store(view.context, view.structure);
    this.renderTree(view);
  }

  /**
   *  Adds the buttons of a row.
   *
   *  @param view - What the rows need.
   *  @param row - The row of the entry.
   *  @param entry - The entry.
   *  @param siblings - The entries that are next to each other, with this one.
   *  @param hasEntries - Whether the entry is a folder with entries.
   *
   *  @issues #15, #57 (daily note)
   */
  private renderButtons(view: View, row: HTMLElement, entry: FolderStructure, siblings: FolderStructure[], hasEntries: boolean): void {
    const { context, structure } = view;
    const buttonsEl = row.createDiv({ cls: "dns-buttons" });
    const index     = siblings.indexOf(entry);

    /**
     *  Adds a button.
     *
     *  @param icon - The name of its icon.
     *  @param text - What the button does.
     *  @param onClick - Called for a click.
     *  @param isDisabled - Whether the button cannot be used.
     *
     *  @issues #15
     */
    const add = (icon: string, text: string, onClick: () => void, isDisabled = false): void => {
      new ExtraButtonComponent(buttonsEl).setIcon(icon).setTooltip(text).setDisabled(isDisabled).onClick(onClick);
    };

    /**
     *  Moves the entry.
     *
     *  @param target - Its new position.
     *
     *  @issues #15
     */
    const move = (target: number): void => {
      siblings.splice(target, 0, ...siblings.splice(index, 1));
      this.change(context, structure);
    };

    if (entry.type === FOLDER) {
      add("plus", I18N("entry.add"), () => {
        this.collapsed.delete(entry);
        this.add(view, entry.children ??= [], FILE);
      });
    }
    add("arrow-up",   I18N("entry.up"),   () => { move(index - 1); }, index === 0);
    add("arrow-down", I18N("entry.down"), () => { move(index + 1); }, index === siblings.length - 1);
    add("pencil",     I18N("entry.edit"), () => {
      new EntryModal(context.plugin.app, entry, result => {
        Object.assign(entry, result);
        if (!canBeDaily(entry)) delete entry.daily;
        this.change(context, structure);
      }, context.settings.language).open();
    });
    add("trash-2", I18N(hasEntries ? "entry.remove.blocked" : "entry.remove"), () => {
      siblings.splice(index, 1);
      this.change(context, structure);
    }, hasEntries);
  }

  /**
   *  Hides or shows the entries of a folder.
   *
   *  @param view - What the rows need.
   *  @param folder - The folder.
   *
   *  @issues #15
   */
  private toggle({ context, structure }: View, folder: FolderStructure): void {
    if (!this.collapsed.delete(folder)) this.collapsed.add(folder);
    this.renderStructure(context, structure);
  }

  /**
   *  Opens the dialog for a new entry. It is added at the end when the dialog saves it.
   *
   *  @param view - What the rows need.
   *  @param siblings - The entries that get the new one.
   *  @param type - The type that is selected first.
   *
   *  @issues #15
   */
  private add({ context, structure }: View, siblings: FolderStructure[], type: FolderStructure["type"]): void {
    new EntryModal(context.plugin.app, { type, namepattern: "" }, result => {
      siblings.push(result);
      this.change(context, structure);
    }, context.settings.language).open();
  }

  /**
   *  Saves the structure and shows it again.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *  @param structure - The entries.
   *
   *  @issues #12, #15
   */
  private change(context: Context, structure: FolderStructure[]): void {
    this.store(context, structure);
    this.renderStructure(context, structure);
  }

  /**
   *  Saves the structure.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *  @param structure - The entries.
   *
   *  @issues #57 (a method of its own)
   */
  private store(context: Context, structure: FolderStructure[]): void {
    context.settings.structure = JSON.stringify(structure);
    save(() => context.saveSettings());
  }
}
