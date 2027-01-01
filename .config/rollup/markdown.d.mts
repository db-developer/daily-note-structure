/**
 *  .config/rollup/markdown.d.mts: ts-notes-daily-note-structure
 *
 *  Types of `markdown.mjs`, for its tests.
 *
 *//*
 *  Issues:
 *  - #6 Build with Grunt and add scripts to clean and deploy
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

/**
 *  Returns a Markdown file as the settings of the plugin show it.
 *
 *  @param markdown - The content of the file.
 *  @param url - The address of the file on GitHub.
 *
 *  @returns The content for the settings.
 *
 *  @throws An error if a parameter is not a string, or if a mark has no counterpart.
 *
 *  @issues #6, #40
 */
export function forSettings( markdown: string, url: string ): string;
