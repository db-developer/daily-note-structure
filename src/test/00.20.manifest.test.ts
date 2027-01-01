/**
 *  src/test/00.20.manifest.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the manifest: the version is the same in all files, and the lowest supported
 *  version of Obsidian has everything that the plugin uses.
 *
 *//*
 *  Issues:
 *  - #2 Raise minAppVersion to 1.8.7
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import   manifest      from "../../manifest.json";
import   packageJson   from "../../package.json";
import   versions      from "../../versions.json";

describe("Running 00.20.manifest.test.ts", () => {
  test("the manifest has the version of package.json (#2)", () => {
    expect(manifest.version).toBe(packageJson.version);
  });

  test("versions.json has the version and the lowest version of Obsidian (#2)", () => {
    expect(new Map(Object.entries(versions)).get(manifest.version)).toBe(manifest.minAppVersion);
  });

  // ts-obsidian-log uses "Notice.messageEl", which Obsidian provides since 1.8.7
  test("the lowest version of Obsidian is at least 1.8.7 (#2)", () => {
    const [major = 0, minor = 0, patch = 0] = manifest.minAppVersion.split(".").map(Number);
    expect(major * 1e6 + minor * 1e3 + patch).toBeGreaterThanOrEqual(1_008_007);
  });
});
