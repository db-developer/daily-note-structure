/**
 *  .config/rollup/markdown.mjs: ts-notes-daily-note-structure
 *
 *  Prepares Markdown files for the bundle.
 *
 *//*
 *  Issues:
 *  - #6 Build with Grunt and add scripts to clean and deploy
 *  - #18 Add file headers and doc comments to all source files
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */

// An image, e.g. ![text](address).
const IMAGE  = /!\[[^\]]*\]\([^)]*\)/.source;
// The same image with a link around it.
const LINKED = `\\[${ IMAGE }\\]\\([^)]*\\)`;

/*
 *  Either a code block, which stays as it is, or lines that consist only of images,
 *  together with the empty lines behind them.
 */
const PARTS  = new RegExp( `^\`\`\`[^]*?^\`\`\`|(?:^(?:(?:${ LINKED }|${ IMAGE })[ \\t]*)+(?:\\r?\\n|$))+(?:\\r?\\n)*`, "gm" );

/**
 *  Removes the lines that consist only of images, e.g. the badges of a README.
 *
 *  The settings of the plugin show the README. Obsidian would load the badges from the
 *  internet there, and would not find the pictures of the repository.
 *
 *  @param {string} markdown The content of a Markdown file.
 *
 *  @returns {string} The content without these lines.
 *
 *  @throws {TypeError} If `markdown` is not a string.
 *
 *  @issues #6
 */
export function withoutImages( markdown ) {
  if ( typeof markdown !== "string" ) throw new TypeError( `markdown must be a string, got ${ markdown }` );
  return markdown.replace( PARTS, part => part.startsWith( "```" ) ? part : "" );
}
