/**
 *  src/lib/utils/rollup.ts: ts-notes-daily-note-structure
 *
 *  Access to the values that Rollup puts into the code.
 *
 *  @module ts-notes-daily-note-structure/utils/rollup
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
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
/**
 *  Returns a value that Rollup puts into the code, or a fallback if it is missing.
 *
 *  @param v - The value.
 *  @param fallback - What is used if the value is no text or has only spaces.
 *
 *  @returns The value or the fallback.
 *
 *  @issues none (initial implementation)
 */
export function rollupReplace(v: unknown, fallback: string): string {
  return typeof v === "string" && v.trim().length > 0 ? v : fallback;
}
