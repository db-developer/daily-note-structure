/**
 *  src/test/plugin/03.03.InfoSettingsSubTab.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the page with the details of the plugin, the help and the README.
 *
 *//*
 *  Issues:
 *  - #15 Rework the settings page
 *  - #16 Cover the settings page and the plugin class with tests
 *  - #25 Restructure the README
 *  - #40 Add a tab for compatibility and show the README offline
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { afterEach,
         vi                 } from "vitest";
import { I18N               } from "../../lib/bootstrap";
import { InfoSettingsSubTab } from "../../lib/plugin/tabs";
import { pageContext        } from "../helpers";

/**
 *  Opens the page.
 *
 *  @returns The element of the page.
 *
 *  @issues #16
 */
function open(): HTMLElement {
  const context = pageContext();

  new InfoSettingsSubTab().render(context);
  return context.containerEl;
}

/**
 *  Returns the texts of all elements that match.
 *
 *  @param page - The element of the page.
 *  @param name - The CSS selector.
 *
 *  @returns The texts in their order.
 *
 *  @issues #15
 */
const texts = (page: HTMLElement, name: string): (string | null)[] => Array.from(page.querySelectorAll(name)).map(el => el.textContent);

// The address of the README.
const README = "https://github.com/db-developer/ts-notes-daily-note-structure#readme";
// The help texts in their order.
const HELP = ["help.namepattern", "help.type", "help.template"] as const;

describe("Running plugin/03.03.InfoSettingsSubTab.test.ts", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  test("has a header (#16)", () => {
    expect(new InfoSettingsSubTab().header).toBe(I18N("settings.tab.info"));
  });

  test("shows the details of the plugin, the help and the README (#15, #16, #25, #40)", () => {
    const page = open();

    expect(texts(page, "h2, p")).toEqual(["Plugin Name", "Plugin Description"]);
    expect(texts(page, "li")).toEqual(["Version: 1.2.3", "By: Plugin Author", "Documentation: README on GitHub"]);
    expect(Array.from(page.querySelectorAll("a")).map(link => link.href)).toEqual(["https://author.example/", README]);
    expect(texts(page, ".dns-help > summary")).toEqual([...HELP.map(key => I18N(`${key}.title`)), I18N("help.readme.title")]);
    expect(texts(page, ".dns-help > div")).toEqual([...HELP.map(key => I18N(key)), "# Plugin README"]);
  });

  test("the help and the README are collapsed at first (#40)", () => {
    expect(Array.from(open().querySelectorAll<HTMLDetailsElement>("details.dns-help")).map(el => el.open)).toEqual([false, false, false, false]);
  });

  test("shows an author without an address as text (#15)", () => {
    vi.stubGlobal("__PLUGIN_AUTHOR_URL__", undefined);
    const page = open();

    expect(texts(page, "li")[1]).toBe("By: Plugin Author");
    expect(texts(page, "a")).toEqual(["README on GitHub"]);
  });

  test("leaves out what is missing (#16)", () => {
    for (const name of ["NAME", "DESCRIPTION", "VERSION", "AUTHOR", "AUTHOR_URL", "README_MD"]) {
      vi.stubGlobal(`__PLUGIN_${name}__`, undefined);
    }
    const page = open();

    expect(texts(page, "h2, p, li, a")).toEqual(["Plugin", "Version: ?", "Documentation: README on GitHub", "README on GitHub"]);
    expect(texts(page, ".dns-help")).toHaveLength(HELP.length);
  });
});
