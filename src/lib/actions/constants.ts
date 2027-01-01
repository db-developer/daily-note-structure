/**
 *  src/lib/actions/constants.ts: ts-notes-daily-note-structure
 *
 *  The patterns that can be used in names, and texts for paths.
 *
 *  @module ts-notes-daily-note-structure/actions/constants
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #18 Add file headers and doc comments to all source files
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
// Texts for paths: the separator, and the extension of a note.
export const STRINGS: {[ key: string ]: string } = {
  FSLASH:   "/",
  MDSUFFIX: ".md"
} as const;

/*
 *  The formats of Moment.js that can be used as a pattern, e.g. `YYYY` as `{{YYYY}}`.
 *  Related formats stand in one line.
 */
export const FORMATKEYS = [
  "M", "Mo", "MM", "MMM",         "MMMM",
  "Q", "Qo",
  "D", "Do", "DD", "DDD", "DDDo", "DDDD",
  "d", "do", "dd", "ddd", "dddd",
  "e", "E",
  "w", "wo", "ww",
  "W", "Wo", "WW",
  "Y",       "YY",                "YYYY",          "YYYYYY",
  "y",
  "N",       "NN", "NNN",         "NNNN", "NNNNN",
             "gg",                "gggg",
             "GG",                "GGGG",
  "A",
  "a",
  "H",       "HH",
  "h",       "hh",
  "k",       "kk",
  "m",       "mm",
  "s",       "ss",
  "S",       "SS", "SSS",         "SSSS", "SSSSS", "SSSSSS",
  "z",       "zz",
  "Z",       "ZZ",
  "x",
  "X"
];

/*
 *  The patterns for the month in which the week begins, e.g. `{{MMOW}}`, and the format of
 *  Moment.js for each of them. Type and list of these patterns are derived from here, so a
 *  new one is added only here. `as const` keeps the keys for the type.
 */
export const SPECIALWEEKMAP = {
  MOW:    "M",
  MoW:    "Mo",
  MMOW:   "MM",
  MMMOW:  "MMM",
  MMMMOW: "MMMM"
} as const;

// A pattern for the month in which the week begins, without its braces.
export type SpecialWeekKey = keyof typeof SPECIALWEEKMAP;

// All patterns for the month in which the week begins, without their braces.
// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Object.keys() returns string[]
export const SPECIALWEEKKEYS = Object.keys( SPECIALWEEKMAP ) as SpecialWeekKey[];
