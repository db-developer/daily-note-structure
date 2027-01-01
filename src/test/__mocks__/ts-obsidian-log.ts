// minimal mock for ts-obsidian-log
import { vi } from "vitest";

// like in the package, there is only one log; a test can watch it
const log = {
  notice: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
};

export const Log = { init: () => log };

// the levels of a notice that the plugin uses
export const NoticeLevels = { ERROR: "error" } as const;