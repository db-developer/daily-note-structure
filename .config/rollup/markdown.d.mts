/**
 *  .config/rollup/markdown.d.mts: ts-notes-daily-note-structure
 *
 *  Types of `markdown.mjs`, for its tests.
 *
 *//*
 *  Issues:
 *  - #6 Build with Grunt and add scripts to clean and deploy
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
 *  Removes the lines that consist only of images, e.g. the badges of a README.
 *
 *  @param markdown - The content of a Markdown file.
 *
 *  @returns The content without these lines.
 *
 *  @issues #6
 */
export function withoutImages( markdown: string ): string;
