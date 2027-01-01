/**
 *  src/test/00.20.manifest.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the manifest: version and author are the same in all files, and the lowest
 *  supported version of Obsidian has everything that the plugin uses.
 *
 *//*
 *  Issues:
 *  - #2 Raise minAppVersion to 1.8.7
 *  - #14 Update ts-obsidian-i18n, ts-obsidian-plugin and ts-obsidian-ui-settings
 *  - #37 Follow the recommendations of the review of the Obsidian directory
 *  - #25 Restructure the README
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { readFileSync } from "node:fs";
import   manifest       from "../../manifest.json";
import   packageJson    from "../../package.json";
import   versions       from "../../versions.json";
import { invalid      } from "./helpers";

/**
 *  Returns a version as a number, so that versions can be compared.
 *
 *  @param version - The version, e.g. `1.8.7` or `>=1.8.7`.
 *
 *  @returns The number; a later version has a higher one.
 *
 *  @issues #14
 */
function toNumber(version: string): number {
  const [major = 0, minor = 0, patch = 0] = version.replace(">=", "").split(".").map(Number);
  return major * 1e6 + minor * 1e3 + patch;
}

// The packages that become part of the plugin.
const PACKAGES = Object.keys(packageJson.devDependencies).filter(name => name.startsWith("ts-obsidian-"));

describe("Running 00.20.manifest.test.ts", () => {
  test("the manifest has the version of package.json (#2)", () => {
    expect(manifest.version).toBe(packageJson.version);
  });

  test("the author is the same as in package.json, with the address of the profile on GitHub (#37)", () => {
    expect(manifest.author).toBe(packageJson.author);
    expect(manifest.authorUrl).toBe(`https://github.com/${manifest.author}`);
  });

  /*
   *  Between two releases the manifest can require a later version of Obsidian than
   *  the published version of the plugin, but never an earlier one.
   */
  test("versions.json has the version, and the manifest requires no earlier version of Obsidian (#2, #14)", () => {
    const published = new Map(Object.entries(versions)).get(manifest.version);

    expect(published).toMatch(/^\d+\.\d+\.\d+$/);
    expect(toNumber(manifest.minAppVersion)).toBeGreaterThanOrEqual(toNumber(String(published)));
  });

  test("the README and its badge name the lowest version of Obsidian (#25)", () => {
    expect(readFileSync("README.md", "utf8")).toContain(`- Obsidian ${manifest.minAppVersion} or later`);
    expect(readFileSync("README.md", "utf8")).toContain(`[![Obsidian>=${manifest.minAppVersion}](docs/images/obsidian-version.svg)]`);
    expect(readFileSync("docs/images/obsidian-version.svg", "utf8").match(/\d+\.\d+\.\d+/g)).toEqual(Array(5).fill(manifest.minAppVersion));
  });

  test.each(PACKAGES)("the lowest version of Obsidian is enough for %s (#2, #14)", name => {
    const { peerDependencies } = invalid<{ peerDependencies: { obsidian: string } }>(JSON.parse(readFileSync(`node_modules/${name}/package.json`, "utf8")));
    expect(toNumber(manifest.minAppVersion)).toBeGreaterThanOrEqual(toNumber(peerDependencies.obsidian));
  });
});
