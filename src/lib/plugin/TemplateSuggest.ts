/**
 *  src/lib/plugin/TemplateSuggest.ts: ts-notes-daily-note-structure
 *
 *  Suggests the notes of the template folder while the user types.
 *
 *  @module ts-notes-daily-note-structure/plugin/TemplateSuggest
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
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
import { AbstractInputSuggest,
         App,
         TFile           } from "obsidian";
import { removeExtension } from "../structure/names";

/**
 *  The list of suggestions at the field for the template.
 */
export class TemplateSuggest extends AbstractInputSuggest<TFile> {
  /**
   *  Adds the list to a field.
   *
   *  @param app - The app of Obsidian.
   *  @param inputEl - The field.
   *  @param notes - The notes to suggest.
   *  @param onPick - Gets the path of the selected note, without its extension.
   *
   *  @issues #15, #61 (notes)
   */
  constructor(app: App, inputEl: HTMLInputElement, private readonly notes: TFile[], private readonly onPick: (path: string) => void) { super(app, inputEl); }

  /**
   *  Returns the notes whose path contains the text, first those whose name begins with
   *  it. Obsidian calls this for every change of the field.
   *
   *  @param query - The text in the field.
   *
   *  @returns The notes in their order.
   *
   *  @issues #15
   */
  protected override getSuggestions(query: string): TFile[] {
    const text = query.trim().toLowerCase();

    /**
     *  Tells whether the name of a note begins with the text.
     *
     *  @param file - The note.
     *
     *  @returns `0` if it does, otherwise `1`, so that it can be used for sorting.
     *
     *  @issues #15
     */
    const rank = (file: TFile): number => (file.basename.toLowerCase().startsWith(text) ? 0 : 1);

    return this.notes
      .filter(file => removeExtension(file.path).toLowerCase().includes(text))
      .sort((a, b) => (rank(a) - rank(b)) || removeExtension(a.path).localeCompare(removeExtension(b.path)));
  }

  /**
   *  Tells whether the list has a note for the text.
   *
   *  @param query - The text in the field.
   *
   *  @returns `true` if there is at least one.
   *
   *  @issues #63
   */
  hasMatch(query: string): boolean { return this.getSuggestions(query).length > 0; }

  /**
   *  Shows a note as its name and its folder. Obsidian calls this for every suggestion.
   *
   *  @param file - The note.
   *  @param el - The element of the suggestion.
   *
   *  @issues #15
   */
  override renderSuggestion(file: TFile, el: HTMLElement): void {
    el.createSpan({ text: file.basename });
    el.createSpan({ cls: "dns-suggestion-folder", text: file.path.slice(0, -file.name.length) });
  }

  /**
   *  Takes a note over into the field. Obsidian calls this for a click and for Enter.
   *
   *  @param file - The note.
   *
   *  @issues #15
   */
  override selectSuggestion(file: TFile): void {
    const path = removeExtension(file.path);

    this.setValue(path);
    this.onPick(path);
    this.close();
  }
}
