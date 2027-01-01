/**
 *  src/test/__setup__/globals.ts: ts-notes-daily-note-structure
 *
 *  Runs before the tests: gives the names their values that Rollup replaces in the plugin.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #8 Add ESLint and a type check
 *  - #16 Cover the settings page and the plugin class
 *  - #17 Remove unused code and translate the German comments
 *  - #18 Add file headers and doc comments to all source files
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
// Rollup replaces these names in the bundle; the tests get them from here.
Object.assign(globalThis, {
  __PLUGIN_NAME__:                           "Plugin Name",
  __PLUGIN_DESCRIPTION__:                    "Plugin Description",
  __PLUGIN_VERSION__:                        "1.2.3",
  __PLUGIN_AUTHOR__:                         "Plugin Author",
  __PLUGIN_AUTHOR_URL__:                     "https://author.example/",
  __PLUGIN_README_MD__:                      "# Plugin README",

  __PLUGIN_SETTINGS_COMPATIBILITY_EN__:      "Compatibility EN",
  __PLUGIN_SETTINGS_NAMEPATTERN_CTXHLP_EN__: "Name Pattern EN",
  __PLUGIN_SETTINGS_TEMPLATE_CTXHLP_EN__:    "Template EN",
  __PLUGIN_SETTINGS_TYPE_CTXHLP_EN__:        "Type EN",

  __PLUGIN_SETTINGS_COMPATIBILITY_DE__:      "Compatibility DE",
  __PLUGIN_SETTINGS_NAMEPATTERN_CTXHLP_DE__: "Name Pattern DE",
  __PLUGIN_SETTINGS_TEMPLATE_CTXHLP_DE__:    "Template DE",
  __PLUGIN_SETTINGS_TYPE_CTXHLP_DE__:        "Type DE",
});
