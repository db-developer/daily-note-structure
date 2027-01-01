/**
 *  .config/eslint/align-imports.mjs: ts-notes-daily-note-structure
 *
 *  ESLint rule `align-imports`: aligns blocks of import statements like a
 *  table, so they can be read at a glance. A block is a run of top-level
 *  import statements on consecutive lines. Within a block, the `from`
 *  column is aligned after the longest line; default imports are padded by
 *  two spaces, so their names line up with named imports; several names
 *  get one line each, indented under the first name. If a block contains
 *  `import type`, the other imports leave the space of `type` empty, so
 *  that all braces and names stand in one column. Side-effect imports
 *  (`import "./x"`) end a block. A block that contains a form the rule does
 *  not support (namespace import, default and named import, alias, inline
 *  `type`, empty braces, import attributes, comments, a missing semicolon,
 *  other code on the same line) is left unchanged and not reported.
 *
 *//*
 *  Issues:
 *  - #8 Add ESLint and a type check
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */

// Line endings the aligned text may use.
const LINE_ENDINGS = [ "\n", "\r\n" ];
// The word that `import type` has in addition, with the space behind it.
const TYPE         = "type ";

/**
 *  Returns the lines of a statement without the closing part (the padding, `}` or two
 *  spaces, and the `from` clause).
 *
 *  @param {import("./align-imports.d.mts").ImportSpec} spec The statement.
 *  @param {boolean} withtype Whether the block contains `import type`.
 *
 *  @returns {string[]} The lines of the statement.
 *
 *  @issues #8
 */
function statementLines( spec, withtype ) {
  const head = "import " + ( spec.typeOnly ? TYPE : ( withtype ? " ".repeat( TYPE.length ) : "" ));
  if ( spec.kind === "default" ) return [ `${ head }  ${ spec.names[ 0 ] }` ];

  const indent = " ".repeat( head.length + 2 );
  return spec.names.map(( name, i ) =>
    (( i === 0 ) ? `${ head }{ ` : indent ) + name + (( i < ( spec.names.length - 1 )) ? "," : "" ));
}

/**
 *  Returns the aligned text of a block of import statements.
 *
 *  @param {import("./align-imports.d.mts").ImportSpec[]} specs The statements of the
 *    block.
 *  @param {"\n" | "\r\n"} eol The line ending.
 *
 *  @returns {string} The aligned text, without a line ending after the last statement.
 *
 *  @throws {TypeError | Error} A `TypeError` if `specs` is no array or `eol` is no
 *          supported line ending, and an `Error` if `specs` is empty.
 *
 *  @issues #8
 */
export function alignBlock( specs, eol ) {
  if ( !Array.isArray( specs )) {
    throw new TypeError( `alignBlock: specs must be an array, got ${ ( specs === null ) ? "null" : typeof specs }` );
  }
  if ( !LINE_ENDINGS.includes( eol )) {
    throw new TypeError( `alignBlock: eol must be "\\n" or "\\r\\n", got ${ JSON.stringify( eol ) ?? "undefined" }` );
  }
  if ( specs.length === 0 ) throw new Error( "alignBlock: a block needs at least one import" );

  const withtype = specs.some( spec => spec.typeOnly );
  const bodies   = specs.map( spec => statementLines( spec, withtype ));
  const column   = Math.max( ...bodies.map( body => body[ body.length - 1 ].length ));

  return bodies.map(( body, i ) => {
    const closing = ( specs[ i ].kind === "default" ) ? "  " : " }";
    const last    = body[ body.length - 1 ].padEnd( column ) + closing + " from " + specs[ i ].source + ";";
    return [ ...body.slice( 0, -1 ), last ].join( eol );
  }).join( eol );
}

/**
 *  Splits statements into blocks of statements on consecutive lines.
 *
 *  @template {import("./align-imports.d.mts").Statement} T
 *
 *  @param {T[]} statements The statements, in source order.
 *
 *  @returns {T[][]} The blocks.
 *
 *  @throws {TypeError} If `statements` is no array.
 *
 *  @issues #8
 */
export function splitBlocks( statements ) {
  if ( !Array.isArray( statements )) {
    throw new TypeError( `splitBlocks: statements must be an array, got ${ ( statements === null ) ? "null" : typeof statements }` );
  }

  const blocks = [];
  for ( const statement of statements ) {
    const block = blocks[ blocks.length - 1 ];
    if ( block && (( block[ block.length - 1 ].endLine + 1 ) === statement.startLine )) block.push( statement );
    else blocks.push([ statement ]);
  }

  return blocks;
}

/**
 *  Returns the spec of an import declaration, or `null` if the rule does not support
 *  its form.
 *
 *  @param {import("eslint").SourceCode} sourceCode The source code.
 *  @param {any} node The `ImportDeclaration`.
 *
 *  @returns {import("./align-imports.d.mts").ImportSpec | null} The spec, or `null`.
 *
 *  @issues #8
 */
function importSpec( sourceCode, node ) {
  const text       = sourceCode.getText( node );
  const before     = sourceCode.getTokenBefore( node, { includeComments: true });
  const after      = sourceCode.getTokenAfter( node, { includeComments: true });
  const alone      = (( !before ) || ( before.loc.end.line < node.loc.start.line )) &&
                     (( !after )  || ( after.loc.start.line > node.loc.end.line ));
  const specifiers = node.specifiers;

  if (( !alone ) || ( !text.endsWith( ";" )) || ( sourceCode.getCommentsInside( node ).length > 0 ) ||
      ( node.attributes.length > 0 ) || ( specifiers.length === 0 )) return null;

  const source   = sourceCode.getText( node.source );
  const typeOnly = node.importKind === "type";
  if (( specifiers.length === 1 ) && ( specifiers[ 0 ].type === "ImportDefaultSpecifier" )) {
    return { kind: "default", names: [ specifiers[ 0 ].local.name ], source, typeOnly };
  }

  const named = specifiers.every( s => ( s.type === "ImportSpecifier" ) && ( s.importKind !== "type" ) &&
                                       ( s.imported.type === "Identifier" ) && ( s.imported.name === s.local.name ));
  return named ? { kind: "named", names: specifiers.map( s => s.local.name ), source, typeOnly } : null;
}

/**
 *  The rule `align-imports`.
 *
 *  @type {import("eslint").Rule.RuleModule}
 *
 *  @issues #8
 */
export const alignImportsRule = {
  meta: {
    type: "layout",
    docs: { description: "Align blocks of import statements like a table" },
    fixable: "whitespace",
    schema: [],
    messages: { notAligned: "Import block is not aligned like a table." },
  },

  /**
   *  Checks the import statements of a file.
   *
   *  @param {import("eslint").Rule.RuleContext} context The file, and how to report a
   *    problem.
   *
   *  @returns {import("eslint").Rule.RuleListener} The functions that ESLint calls for
   *           the nodes.
   *
   *  @issues #8
   */
  create( context ) {
    const sourceCode = context.sourceCode;

    return {
      /**
       *  Reports every block of imports that is not aligned. A block with a form that
       *  is not supported is left alone.
       *
       *  @param {import("estree").Program} program The root of the syntax tree.
       *
       *  @issues #8
       */
      Program( program ) {
        const eol        = sourceCode.text.includes( "\r\n" ) ? "\r\n" : "\n";
        // side-effect imports are no part of a block: they end it
        const statements = program.body
          .filter( node => ( node.type === "ImportDeclaration" ) && ( !/^import\s*["']/.test( sourceCode.getText( node ))))
          .map( node => ({ node, spec: importSpec( sourceCode, node ), startLine: node.loc.start.line, endLine: node.loc.end.line }));

        for ( const block of splitBlocks( statements )) {
          if ( block.some( statement => statement.spec === null )) continue;

          const range    = [ block[ 0 ].node.range[ 0 ], block[ block.length - 1 ].node.range[ 1 ] ];
          const expected = alignBlock( block.map( statement => statement.spec ), eol );
          if ( sourceCode.text.slice( range[ 0 ], range[ 1 ] ) === expected ) continue;

          context.report({
            node: block[ 0 ].node,
            messageId: "notAligned",
            fix: fixer => fixer.replaceTextRange( range, expected ),
          });
        }
      },
    };
  },
};

// The plugin with the rule `align-imports`.
export default { rules: { "align-imports": alignImportsRule } };
