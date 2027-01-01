/**
 *  .config/rollup/markdown.mjs: ts-notes-daily-note-structure
 *
 *  Prepares Markdown files of the repository for the settings of the plugin.
 *
 *  GitHub and the settings show the same files. Comments mark what only one of them shows:
 *
 *  - Only on GitHub: what is between `<!-- rollup:hide -->` and `<!-- rollup:end -->`.
 *  - Only in the settings: the text in a comment that begins with a line
 *    `<!-- rollup:show` and ends with a line `-->`.
 *
 *//*
 *  Issues:
 *  - #6 Build with Grunt and add scripts to clean and deploy
 *  - #18 Add file headers and doc comments to all source files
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

// A part that only GitHub shows, together with the empty lines behind it.
const HIDE   = /<!-- rollup:hide -->[^]*?<!-- rollup:end -->\n*/g;
// A text that only the settings show.
const SHOW   = /<!-- rollup:show\n([^]*?)\n-->/g;
// A mark that is left: it has no counterpart, or it is misspelled.
const MARK   = /<!-- rollup:.*/;
// A code block or code in a line; both stay as they are.
const CODE   = /^```[^]*?^```|`[^`\n]+`/.source;
// An image, e.g. ![text](address).
const IMAGE  = /!\[[^\]]*\]\([^)]*\)/.source;
// The same image with a link around it.
const LINKED = `\\[${ IMAGE }\\]\\([^)]*\\)`;
// Lines that consist only of images, together with the empty lines behind them.
const LINES  = `(?:^(?:(?:${ LINKED }|${ IMAGE })[ \\t]*)+(?:\\n|$))+\\n*`;
// A link with its text and its address.
const LINK   = /\[((?:\\.|[^\]\\])+)\]\(([^)\s]+)\)/.source;
// A line break within a paragraph or an entry of a list, unless two spaces make it one on purpose.
const WRAP   = /(?<=\S)\n *(?=[^\s#|>])(?!```|<!--|[-*+] |\d+\. )/.source;
// What is looked at; the first one that matches counts.
const PARTS  = new RegExp( `${ CODE }|${ LINES }|${ LINKED }|${ IMAGE }|${ LINK }|${ WRAP }`, "gm" );

/**
 *  Returns a Markdown file as the settings of the plugin show it.
 *
 *  Marked parts are hidden or shown. Images are removed: Obsidian would load them from the
 *  internet, or would not find them. A link to a file of the repository leads to GitHub, and
 *  a link to a heading of the same file becomes text, because Obsidian does not find it. The
 *  lines of a paragraph are joined, because Obsidian shows every line break.
 *
 *  @param {string} markdown The content of the file.
 *  @param {string} url The address of the file on GitHub.
 *
 *  @returns {string} The content for the settings, with `\n` at the end of every line.
 *
 *  @throws {TypeError} If a parameter is not a string.
 *  @throws {Error} If a mark has no counterpart or is unknown.
 *
 *  @issues #6 (images), #40
 */
export function forSettings( markdown, url ) {
  if ( typeof markdown !== "string" ) throw new TypeError( `markdown must be a string, got ${ markdown }` );
  if ( typeof url !== "string" )      throw new TypeError( `url must be a string, got ${ url }` );

  const text = markdown.replaceAll( "\r\n", "\n" ).replace( HIDE, "" ).replace( SHOW, "$1" );
  const mark = MARK.exec( text );
  if ( mark ) throw new Error( `${ url }: this mark has no counterpart or is unknown: ${ mark[ 0 ]}` );

  return text.replace( PARTS, ( part, label, address ) => {
    if ( part.startsWith( "`" ))    return part;
    if ( part.startsWith( "\n" ))   return " ";
    if ( !address )                 return "";

    const name = label.replace( /\n */g, " " );
    if ( address.startsWith( "#" )) return name;
    return `[${ name }](${ URL.canParse( address ) ? address : new URL( address, url ).href })`;
  });
}
