/**
 *  src/test/plugin/03.03.GeneralSettingsSubTab.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the first page of the settings: the details of the plugin and its README.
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
import { App                   } from "obsidian";
import { afterEach,
         vi                    } from "vitest";
import { I18N                  } from "../../lib/bootstrap";
import { GeneralSettingsSubTab } from "../../lib/plugin/tabs";
import { pageContext           } from "../helpers";

/**
 *  Opens the page.
 *
 *  @returns The element of the page.
 *
 *  @issues #16
 */
function open(): HTMLElement {
  const context = pageContext();
  const page    = new GeneralSettingsSubTab();

  page.app = new App();
  page.render(context);
  return context.containerEl;
}

describe("Running plugin/03.03.GeneralSettingsSubTab.test.ts", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  test("has a header (#16)", () => {
    expect(new GeneralSettingsSubTab().header).toBe(I18N("settings.tab.general"));
  });

  test("shows the details of the plugin and its README (#16)", () => {
    const page = open();

    expect(page.querySelector("h2")?.textContent).toBe("Plugin Name");
    expect(page.querySelector("p")?.textContent).toBe("Plugin Description");
    expect(page.querySelector("li")?.textContent).toBe("Version: 1.2.3");
    expect(Array.from(page.querySelectorAll("a")).map(link => [link.textContent, link.href])).toEqual([
      ["Plugin Author", "https://author.example/"],
      ["https://repository.example/", "https://repository.example/"]
    ]);
    expect(page.querySelector(".dns-general-readme-container")?.textContent).toBe("# Plugin README");
  });

  test("leaves out what is missing (#16)", () => {
    for (const name of ["NAME", "DESCRIPTION", "VERSION", "AUTHOR", "AUTHOR_URL", "REPOSITORY", "README_MD"]) {
      vi.stubGlobal(`__PLUGIN_${name}__`, undefined);
    }
    const page = open();

    expect(page.querySelector("h2")?.textContent).toBe("Plugin");
    expect(page.querySelector("li")?.textContent).toBe("Version: unknown");
    expect(page.querySelectorAll("li")).toHaveLength(2);
    expect(page.querySelectorAll("li")[1]?.textContent).toContain("unknown");
    expect(page.querySelectorAll("p, a, .dns-general-readme-container")).toHaveLength(0);
  });
});
