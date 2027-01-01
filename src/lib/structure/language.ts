/**
 *  src/lib/structure/language.ts: ts-notes-daily-note-structure
 *
 *  The language for the names of folders and notes: the names of months and days, and the
 *  way in which weeks are counted.
 *
 *  @module ts-notes-daily-note-structure/structure/language
 *
 *//*
 *  Issues:
 *  - #44 Select the language for the names of folders and notes
 *  - #70 Call compare on its collator
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { moment } from "obsidian";

// The stored value if the names follow the language of Obsidian.
export const OBSIDIAN = "obsidian";

/**
 *  A language that can be selected: its code in Moment.js, and its name for the user.
 */
export interface Language { code: string; name: string }

/**
 *  Returns the language that a stored value stands for.
 *
 *  Moment.js does not report an unknown language, it takes the current one instead. So a
 *  language is known if a date takes it over.
 *
 *  @param value - The value in the settings; it can be missing or damaged.
 *
 *  @returns The code of the language, or {@link OBSIDIAN} if the value is no language.
 *
 *  @issues #44
 */
export function languageOf(value: unknown): string {
  if ((typeof value !== "string") || !value || (value === OBSIDIAN)) return OBSIDIAN;
  return moment().locale(value).locale() === value ? value : OBSIDIAN;
}

/**
 *  Returns the current time in the language for the names. The language of Obsidian and of
 *  other plugins does not change.
 *
 *  @param value - The value in the settings, see {@link languageOf}.
 *
 *  @returns The current time.
 *
 *  @issues #44
 */
export function now(value: unknown): moment.Moment {
  const language = languageOf(value);
  return language === OBSIDIAN ? moment() : moment().locale(language);
}

/**
 *  Returns the name of a language in the language of Obsidian.
 *
 *  @param code - The code of the language.
 *
 *  @returns The name; `undefined` if the system knows none.
 *
 *  @issues #44
 */
export function languageName(code: string): string | undefined {
  try {
    return new Intl.DisplayNames([moment.locale()], { type: "language", fallback: "none" }).of(code);
  } catch {
    // not a code by the standard, e.g. the language that Moment.js uses for its own tests
    return undefined;
  }
}

/**
 *  Returns the languages that can be selected: all that Moment.js knows and that have a name.
 *
 *  @returns The languages, sorted by their names.
 *
 *  @issues #44, #70 (collator)
 */
export function languages(): Language[] {
  /*
   *  Do not shorten this to `const { compare } = …`: it would work, but the review of the
   *  Obsidian directory warns about a method that is taken out of its object.
   */
  const collator = new Intl.Collator(moment.locale());

  return moment.locales()
    .filter(code => languageOf(code) === code)
    .flatMap(code => {
      const name = languageName(code);
      return name ? [{ code, name }] : [];
    })
    .sort((a, b) => collator.compare(a.name, b.name));
}
