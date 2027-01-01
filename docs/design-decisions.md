# Design decisions

[\[BOTTOM\]](#feedback) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

## One developer, many projects

This project is developed and maintained by one developer, together
with a number of other projects. Many conventions and best practices
assume a team: a second person who reviews, a division of roles,
process steps that coordinate several people.

One person can keep many projects maintainable only if they all work
the same way. Where a common practice only coordinates people, or costs
a single maintainer more than it brings, the projects deviate from it on
purpose, and they all deviate in the same way.

- The decisions below apply to all projects. This file comes from a
  shared template and is the same in every project, except for the
  section
  [Addendum: decisions of this project](#addendum-decisions-of-this-project).

## Decisions for all projects

### This file is not part of the published package

**Context:** These decisions explain the project to reviewers of the
repository. Users of the package do not benefit from the explanations.

**Decision:** `docs/design-decisions.md` is not part of the published
package (e.g. not listed in `files` in `package.json`).

**Consequences:** This file resides in the repository only.

### The CHANGELOG section [Unreleased] is a template

**Context:** `CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). There,
upcoming changes are collected in the section `[Unreleased]`, which is
renamed to the new version on release.

**Decision:** `[Unreleased]` is never filled. It always holds one
placeholder entry for each of the categories Added, Changed, Deprecated,
Removed, Fixed and Security. As soon as work on the next version starts,
a section `## [<next version>] - \<date\>` is created directly below it,
and every change is recorded there. On release, `\<date\>` becomes the
release date and subsections without real entries are dropped.

**Reason:** The block at the top is a template for quick manual copy and
paste: copy it, set the next version, fill in the entries. The version
in progress is visible in its heading at all times, and the version of
the next release is chosen from its entries.

**Consequences:** Reviewers always see `[Unreleased]` with placeholders
only; this is intended.

### No pull request template

**Context:** GitHub offers a pull request template
(`.github/pull_request_template.md`) that asks every pull request for the
same checkpoints, e.g. the SemVer level, a CHANGELOG entry and updated
documentation.

**Decision:** The projects have no pull request template (see
[One developer, many projects](#one-developer-many-projects)).

**Reason:** One developer opens, reviews and merges every pull request;
the checks are part of that work and need no form.

**Consequences:** A pull request from someone else gets these checks in
the review.

### Grunt packages: the build bundles the entry module

**Context:** A Grunt plugin could be published from its sources as they
are. Bundling the entry module with Rollup looks like more build effort
than such a package needs.

**Decision:** All Grunt packages are built and packed by the same
process, which bundles the entry module. A package deviates from it only
for a reason.

**Reason:** One process for all packages is easier to maintain than a
simpler process per package. The process and its steps:
[docs/grunt.md](grunt.md#the-build-bundles-the-entry-module-with-rollup).

### Grunt packages: tests fail on outdated dependencies

**Context:** The Grunt task `test` starts with `check_outdated`. It fails
as soon as one dependency is behind its latest version, before any test
runs, also without a change to the code.

**Decision:** `check_outdated` is a gate of the test run, and therefore
of CI and of the release workflow.

**Reason:** A test run fails for every reason that makes a release
questionable, outdated tools and libraries included. Details and how to
resolve it:
[docs/grunt.md](grunt.md#outdated-dependencies).

### Grunt packages: functions of a module call each other through `module.exports`

**Context:** Inside a module in `src/lib/`, a function calls another
function of the same module as `module.exports.<name>(...)`, not by its
local name.

**Decision:** Every function of a module in `src/lib/` is exported, and
functions of the same module call each other through `module.exports`.
The only exception are names that start with `_` (e.g. `_init_STRINGS`
and `_STRINGS`): such a function or constant is module-private. It is
never exported, and only its own module uses it, by its local name.

**Reason:** A test can replace a single function and check the caller in
isolation, without a file system or a child process behind it. A
replacement that throws reaches the error branches of the caller, so
100 % coverage needs no `istanbul ignore`. The prefix `_` shows at a
glance what is never exported; it is meant for parts that no test needs
to replace, such as the initializer of a string table.

**Consequences:** Functions that only serve their own module are exported
as well. They are not reachable from outside the package: the bundled
entry module exports only what the package offers. A helper function that
other functions or modules use, or that a test checks on its own, gets no
`_`; it is exported, e.g. from `src/lib/utils.js`. A test that replaces a
function on the module it got from `require` restores the original
afterwards, or the replacement leaks into later tests. A project that has
proxyquire may load its own copy of the module instead. A function that
another module copied at load time is not affected by a replacement.

### Grunt packages: tests rule out `undefined` and `null` explicitly

**Context:** Tests check the exports of a module and the values it
returns with a chain of assertions, e.g.
`expect( x ).not.to.be( undefined )`, `expect( x ).not.to.be( null )`,
`expect( x ).to.be.a( "function" )`. The type check alone fails for
`undefined` and `null` as well, so the first two look redundant.

**Decision:** Where a test checks the contract of a module (an export,
the type of a returned value), it rules out `undefined` and `null` in
assertions of their own before it checks the type.

**Reason:** The test states which values the contract excludes, not only
which type it expects. A missing or nulled export reads as a broken
contract at first sight, and the exclusions still hold if the type check
is changed later.

**Consequences:** The assertions overlap on purpose. They are not merged
into the type check.

### Grunt packages: asynchronous tests use explicit Promise chains

**Decision:** Tests of asynchronous functions use Promise chains with
mocha's `done` callback, not `async`/`await`, in all projects (see
[One developer, many projects](#one-developer-many-projects)).

**Reason:** The maintainer reads them more easily: each outcome has a
visible branch, and an expected rejection fails on the success branch
with `Should be rejected!` instead of passing by accident.

**Consequences:** Every chain ends with
`.catch(( error ) => { done( error ); })`, otherwise a failed assertion
shows up as a timeout. Hooks may use `async`.

### Grunt packages: no helper where the natural flow decides

**Context:** A Grunt plugin passes its options on to a library, e.g.
Rollup, npm or check-outdated. A Grunt configuration is data, and none of
these libraries can take a function.

**Decision:** The plugins have no helpers that check, convert or reject a
value that the normal flow already decides (see
[One developer, many projects](#one-developer-many-projects)). How a
plugin copies its options, and what then happens to a function or to an
option it does not know, differs between the plugins; each describes it in
its [addendum](#addendum-decisions-of-this-project).

**Reason:** Less code means less to test. Every helper needs its own
tests for every kind of value, and a second check of the same thing can
disagree with the first.

**Consequences:** The behavior follows Node.js: a message of Node.js does
not name the option, and if Node.js changes its behavior, the plugins
change with it. Values that only the documentation defines (a required
option, `true` or `false` for a switch) are still checked, because no flow
decides them.

### Grunt packages: a plugin does not run itself in its own build

**Context:** The grunt plugins use each other in their builds, e.g.
`jsdoc2md` for `docs`, `nyc_mocha` for `test`, `jsonfile` for `build`,
`call_npm` for `dist` and `check_outdated` for `test`.

**Decision:** A plugin is not a devDependency of itself and does not run
itself as a Grunt task in its own repository. Where the other plugins
use it, its repository takes another route: its own tests, a shell call
or a task in `Gruntfile.js`.

**Reason:** A plugin that builds itself with a published version of
itself depends on its own previous release; a broken release could no
longer build its fix.

**Consequences:** The task chains of these plugins differ from those of
the others at that point. In grunt-jsdoc2md, `grunt docs` only runs
ESLint; the API documentation is written by the tests.

### The repository contains `.obsidian/`

**Context:** The repository contains the folder `.obsidian/`, with the
vault configuration and the code of its community plugins. It is not
needed to build or to use the package.

**Decision:** The folder stays in the repository. It is not part of the
npm package.

**Reason:** The repository is an Obsidian vault, the common interface
for people and coding agents (see
[docs/obsidian.md](obsidian.md#why-obsidian)). `.obsidian/` makes it
work the same for all contributors.

### Complete doc comments come at the cost of long modules

**Context:** Every module, function and constant has a doc comment
(JSDoc or TSDoc), internal ones included. The comments may take more
lines than the code.

**Decision:** The doc comments stay complete: parameters, return values,
errors, edge cases and the issue behind a behavior.

**Reason:** There is no second developer to ask. Whoever maintains the
code, the developer months later or a coding agent in a new session,
has only what the code says. The API documentation is generated from
the same comments.

**Consequences:** Line counts may overstate the size of the code.
Modules are not split because of long comments.

### "Public" has two meanings

**Context:** The projects are open source. Statements such as "not
part of the public interface" or "available for 3rd party access" can
read as if parts of the package were hidden, or as if they contradicted
each other.

**Decision:** "Public" is used in two meanings:

- **Published:** everything in the package is public. Every change to a
  file of the package that affects its users is recorded in
  `CHANGELOG.md`, whether or not the file offers a public interface.
- **Public interface:** the interfaces that developers are recommended
  to use. A source file that offers a public interface says so in its
  header. A file whose interfaces are not public may say so. A file
  without such a statement does not offer a public interface.

**Reason:** Any interface may change, as long as the change is
documented. The statement tells developers which interfaces are meant
for them; it is needed only in the few files that offer them, not in
every internal module.

**Consequences:** A header without a statement is no defect. Using an
interface that is not public works, but it is not recommended.

### The code formatting is the author's own

**Context:** The code is not formatted like the output of common
formatters. Among other things, imports, declarations and constants are
aligned like tables, conditions have more parentheses than the language
needs, and comments of several lines are always blocks.

**Decision:** This formatting is the personal choice of the author and
intended.

**Reason:** The author maintains all projects alone and reads code
faster in this form.

**Consequences:** The formatting is no defect and no subject of reviews.
Formatters such as Prettier are not used, because they would remove the
alignment. A changed name can move the lines around it, so diffs may be
larger than the change itself; this is accepted.

## Addendum: decisions of this project

<!-- addendum begin -->

### The plugin only creates what is missing

**Context:** When the icon is clicked, some of the folders and notes of the day
usually exist already, and the user may have written into the notes.

**Decision:** The plugin never changes, overwrites, moves or deletes a file or
folder that exists.

**Reason:** The notes belong to the user. A click must not be able to destroy
anything, no matter how often it is repeated.

**Consequences:** A change of the structure or of a template only affects what is
created afterwards. If something else creates a note first, e.g. another plugin,
the note stays as it is, and its template from the structure is not used.

### Every file is a note

**Context:** Up to version 1.4.0, the user typed the extension. A name without
`.md` led to a file that Obsidian does not show as a note, and other extensions
were possible.

**Decision:** The plugin adds `.md` to the name of every file. A name that already
ends in `.md` stays as it is.

**Reason:** The structure is meant for notes, and the missing extension was an easy
mistake. Structures of older versions contain the extension and keep working.

**Consequences:** Files of another kind, e.g. `.canvas`, cannot be created. This is
a breaking change of version 2.0.0. In the dialog, an extension that is typed anyway
is marked, but it is no error: it is removed when the entry is saved. The note of a
folder always gets `.md`, because the name of a folder may end in it.

### A week in two months has a folder in each of them

**Context:** A week can begin in one month and end in the next. Its days could all
go into one folder, or be divided.

**Decision:** With the structure in the [README](../README.md#weeks-in-two-months),
such a week has a folder in both months, each with the days of its own month.

**Reason:** The folder of a month then contains exactly the days of this month.

**Consequences:** Two folders can stand for the same week. This is intended. The
placeholders for the month in which the week begins, e.g. `{{MMOW}}`, are not needed
for it.

### Templates are copied unchanged

**Context:** Templates often contain commands for dates or other values.

**Decision:** A new note gets the text of its template as it is. The plugin does not
replace anything in it.

**Reason:** The plugin Templater does this already, and can do much more. A second
syntax for the same purpose would get in its way.

**Consequences:** The placeholders of the plugin work in names only. For commands in
a template, the user needs Templater; the page on
[compatibility](compatibility.md#tested) describes the option for it.

### Templates come from the template folder of the user

**Context:** The dialog of an entry suggests templates. Obsidian and Templater both have a
setting for the folder that contains them.

**Decision:** The dialog suggests only the notes of this folder: the one of Templater if it is
enabled and has one, otherwise the one of the core plugin Templates. The plugin has no such
setting of its own. Without a folder, the settings say so, and no template can be selected.

**Reason:** The user has already said where the templates are. A list of all notes is long, and
the plugin would have to read every path of the vault for it.

**Consequences:** Neither of the two documents how to read its folder, so the plugin checks
every step and treats whatever it does not find as "no folder". Templates from an older version
stay and are used, also outside the folder.

### Names are checked in the dialog, not corrected

**Context:** A name can contain characters that are not allowed in a file name, or a
placeholder that does not exist.

**Decision:** The dialog checks a name as it would be created today, and refuses
it with a message at the field. It replaces no characters.

**Reason:** A name that the plugin changes by itself would surprise the user later,
in the vault. The name of today is checked because a placeholder can add a
character that is not allowed, e.g. a colon in a time zone.

**Consequences:** A structure from an older version is not checked until the entry is
edited. If such a name cannot be created, a notice says so.

### The names follow the language of Obsidian by default

**Context:** The names of months and days depend on a language. If the language of Obsidian
changes, a click creates new folders next to the existing ones.

**Decision:** A setting selects the language of the names. Its default is the language of
Obsidian, stored as the word `obsidian`. A missing or unknown value counts as the default.

**Reason:** The default keeps the names that existing users have. A word of its own says in
`data.json` what applies, which an empty value does not.

**Consequences:** With the default, a change of the language still leads to new folders; the
settings say so. The list offers every language that Moment.js knows and that has a name.
The plugin sets the language for its own dates only, because Obsidian and other plugins
share Moment.js. Some languages write numbers with digits of their own, also the year; the
column "Today" shows this.

### The user selects the daily note

**Context:** The plugin speaks of "the daily note", but a structure can contain several files,
or none for the day.

**Decision:** The user selects one file or folder note as the daily note, with a radio button in
the settings, and can reset the selection. The entry itself stores it. The plugin never selects
a note by itself.

**Reason:** A guess, e.g. by the placeholders in the name, would be wrong for some structures.
Stored at the entry, the selection follows it when it is moved or gets another name.

**Consequences:** After an update, nothing is selected, and the settings say so. A click on the
icon creates the whole structure, with or without a selection, and then opens the selected
note. Without a selection, it opens nothing. The daily note of the core plugin is not read or
changed. If a damaged structure contains several selections, the first one counts.

### An entry that fails does not stop the others

**Context:** A folder or note may not be created, e.g. because its name is not valid.

**Decision:** A notice names the folder or note, and the plugin goes on with the next
entry. Only what belongs into a missing folder is skipped.

**Reason:** One wrong entry should not cost the user the note of the day.

**Consequences:** A structure can be created in part. After the problem is solved,
another click adds what is missing.

### The dialog of an entry has no save button

**Context:** Dialogs commonly have the buttons "Save" and "Cancel".

**Decision:** Closing the dialog checks the entry and saves it. If a value is not
valid, the dialog stays open and shows the problem at its field. Escape discards the
changes. Phones and tablets usually have no Escape key, so the dialog has a button
"Discard" there, and only there.

**Reason:** The settings of Obsidian have no save button either.

**Consequences:** Obsidian offers no documented way to tell Escape from the close
button. The dialog uses the methods `onEscapeKey` and `canDismiss`, which Obsidian
calls, but does not document. If a future version no longer calls them, Escape works
like the close button, and a swipe on a phone moves the open dialog out of the
screen.

### The settings show files of the repository

**Context:** The settings page explains the plugin. The same explanations are in the
README and in `docs/`.

**Decision:** The build puts `README.md`, `docs/compatibility.md` and the help texts
into the plugin, and the settings show them. Comments in the files mark what only
GitHub or only the settings show; [Grunt tasks](grunt.md#texts-of-the-settings)
describes them.

**Reason:** A text that exists only once cannot contradict itself, and it is
available without a network connection.

**Consequences:** A change of these files changes the plugin. The German file
`docs/compatibility.de.md` is made for the settings only. The documents link to the
English file, so that readers on GitHub find one version and not several.

### The contributing guide is in the root folder

**Context:** The template of the projects puts the contributing guide into
`docs/contributing.md`.

**Decision:** The guide of this project is `CONTRIBUTING.md` in the root folder.

**Reason:** The community directory of Obsidian shows a scorecard for every
plugin. It finds the guide only in the root folder, see the
[design decisions of `ts-notes-tasks-status-display`](https://github.com/db-developer/ts-notes-tasks-status-display/blob/master/docs/design-decisions.md#the-contributing-guide-is-in-the-root-folder).

**Consequences:** The place differs from the other projects on purpose. Do not
move the guide to `docs/` when the template is applied again.

<!-- addendum end -->

## Feedback

Do you feel this page is missing essential information? Found a typo?
Please file an issue in the repository of this project.

[\[TOP\]](#design-decisions) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- template version: 2026-12-30 18:35 -->
