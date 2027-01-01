/**
 *  src/test/i18n/01.02.resources.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the texts: every language has every text.
 *
 *//*
 *  Issues:
 *  - #16 Cover the settings page and the plugin class with tests
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { RESOURCES } from "../../lib/i18n";
import { I18NKeys  } from "../../lib/i18n/types";

// There is no help text as long as the mouse pointer is on none of the fields.
const EMPTY = ["settings.tab.structure.ctxhlp.default"];

describe("Running i18n/01.02.resources.test.ts", () => {
  test.each(Object.entries(RESOURCES))("the language %s has every text (#16)", (_language, texts) => {
    expect(Object.keys(texts).sort()).toEqual(Object.keys(I18NKeys).sort());
    expect(Object.entries(texts).filter(([, text]) => !text).map(([key]) => key)).toEqual(EMPTY);
  });
});
