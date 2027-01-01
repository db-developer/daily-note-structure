/**
 *  src/test/helpers.ts: ts-notes-daily-note-structure
 *
 *  Helpers for the tests; never imported by production code.
 *
 *//*
 *  Issues:
 *  - #8 Add ESLint and a type check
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
