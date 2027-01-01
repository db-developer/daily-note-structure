/**
 *  src/lib/plugin/save.ts: ts-notes-daily-note-structure
 *
 *  Saves the settings from the settings page.
 *
 *  @module ts-notes-daily-note-structure/plugin/save
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { Log  } from "ts-obsidian-log";
import { I18N } from "../bootstrap";

/**
 *  Saves the settings and shows a notice if that fails. The function does not wait for
 *  the result and throws no exception for a failed save.
 *
 *  @param saveSettings - Saves the settings, e.g. of the plugin.
 *
 *  @issues #15
 */
export function save(saveSettings: () => Promise<void>): void {
  saveSettings().catch((error: unknown) => { Log.init().notice(I18N("error.save"), error); });
}
