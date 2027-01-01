/**
 *  src/test/__mocks__/ts-obsidian-log.ts: ts-notes-daily-note-structure
 *
 *  Hand-written replacement for the package `ts-obsidian-log`: it shows and writes nothing.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #4 Add CSS rules for the notice-* classes
 *  - #13 The first click after the installation shows an error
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
import { vi } from "vitest";

// As in the package, there is only one log; a test can watch it.
const log = {
  notice: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
};

// The plugin gets the log from here.
export const Log = { init: () => log };

// The levels of a notice that the plugin uses.
export const NoticeLevels = { ERROR: "error" } as const;
