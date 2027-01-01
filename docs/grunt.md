# Grunt tasks

[\[BOTTOM\]](#feedback) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

This guide describes how to test and build `ts-notes-daily-note-structure`
from its sources. It assumes that you are familiar with
[git](https://git-scm.com/), [npm](https://www.npmjs.com/) and
[Grunt](https://gruntjs.com/).

## Getting started

1. Fork or clone the repository
   <https://github.com/db-developer/ts-notes-daily-note-structure>.
2. Open a shell in the project root.
3. Make sure that a Node.js version that satisfies `engines.node` in
   `package.json` is on the `PATH`.
4. Run `npm install`. It installs the versions locked in
   `package-lock.json`.

Grunt is a devDependency of this project. Run its tasks with
`npx grunt <task>`. The npm scripts `build`, `deploy` and `clean` call the
Grunt tasks of the same name.

## Tasks

| Task | Steps | Result |
| --- | --- | --- |
| `build` | `call_rollup:build`, `copy:build` | The complete plugin in `build/lib/`: `main.js`, `manifest.json` and `styles.css` |
| `deploy` | `build`, `mkdir:deploy`, `copy:deploy` | The same three files in the plugin folder of a vault (see [Deploying to a vault](#deploying-to-a-vault)) |
| `clean` | `clean:build` | Removes the whole folder `build/`, including the coverage report |

There is no default task: `npx grunt` without a task name fails. `Gruntfile.js`
registers `build` and `deploy`; the configuration of the single steps is in
`.config/grunt/`, one file per plugin of Grunt.

These npm scripts run without Grunt (see [Deviations](#deviations)):

| Script | Tool | Result |
| --- | --- | --- |
| `npm test` | Vitest | Runs all tests |
| `npm run test:watch` | Vitest | Runs the tests again after every change of a file |
| `npm run test:ui` | Vitest | Shows the tests and their results in the browser |
| `npm run coverage` | Vitest | Runs all tests and fails if the coverage is below 100 %; report in `build/coverage/` |
| `npm run lint` | ESLint | Fails on every error and every warning |
| `npm run lint:fix` | ESLint | Corrects what ESLint can correct by itself |
| `npm run typecheck` | TypeScript | Checks the types of the sources and the tests, writes no files |

## Deploying to a vault

`npx grunt deploy` builds the plugin and copies the three files that Obsidian
installs into a vault, so that you can try a change in the running app. Use a
vault for tests: the plugin creates folders and notes in it.

The environment variable `DAILY_NOTE_STRUCTURE_DEPLOY_DIR` names the target, the
plugin folder in the vault, as an absolute path:

```text
<vault>/.obsidian/plugins/daily-note-structure
```

- Without the variable, or with a relative path, the task stops before it builds
  anything.
- The folder is created if it does not exist.
- The saved settings of the plugin in that vault (`data.json`) are not touched.
- Reload the plugin or restart Obsidian afterwards.

## Testing

The code is tested with [Vitest](https://vitest.dev/), in the simulated browser
environment of [jsdom](https://github.com/jsdom/jsdom). The package `obsidian`
contains only types, so a hand-written replacement of its API in
`src/test/__mocks__/` takes its place. The coverage thresholds are 100 % for
lines, statements, functions and branches.

The simulated environment does not show how Obsidian builds its pages. A change of
the settings page is therefore also tried in the running app.

The tests run in a fixed order, from the most basic checks to the behavior. A
failing test thus shows whether a precondition is missing or the code under test
is wrong. Vitest finds only one file, `src/test/00.00.sequence.of.test.ts`. It
imports all other test files in their order. The first number in the name of a
file is its stage, the second one its place in it:

| Stage | Folder in `src/test/` | Content |
| --- | --- | --- |
| `00` | `@config/`, `src/test/` itself | Preconditions: tools of the project, Moment.js, `manifest.json` |
| `01` | `utils/`, `i18n/`, `structure/` | Helpers, texts, names and reading of the stored structure |
| `02` | `actions/`, `structure/` | Creating folders and notes, checks of an entry, the names of today |
| `03` | `plugin/` | The settings page, its dialog and the plugin itself |

A new test file gets the number of its place in this order and is imported in
`00.00.sequence.of.test.ts`. A file that is not imported there never runs.

## The build bundles the entry module with Rollup

`npx grunt build` compiles and bundles the entry module `src/lib/main.ts` with
Rollup into `build/lib/main.js` (CommonJS). The `ts-obsidian` packages that the
plugin uses are part of the bundle. `obsidian` is not: the app provides it.

The bundle contains no comments, but the code stays readable: it is neither
minified nor are its names shortened, because Obsidian does not accept obfuscated
code.

### Texts of the settings

The tabs "Compatibility" and "Info" of the settings show Markdown files of this
repository: `README.md`, `docs/compatibility.md` and the help texts in `docs/`,
with their German versions `docs/*.de.md`. Rollup puts them into the bundle, so
they are available offline.

Comments in these files mark what only GitHub or only the plugin shows:

```markdown
<!-- rollup:hide -->
only on GitHub, e.g. the navigation and the installation
<!-- rollup:end -->

<!-- rollup:show
only in the plugin, e.g. a tree of folders instead of a picture
-->
```

- Without a mark, images are removed, links to files of the repository lead to
  GitHub, links to a heading of the same file become text, and the lines of a
  paragraph are joined.
- A mark without a counterpart or with a wrong name stops the build.
- The function for this is `forSettings` in `.config/rollup/markdown.mjs`.

### The common process

All Grunt packages of db-developer are built and packed by the same process:
lint, prepare an empty `build/`, copy the files of the package, write a reduced
`package.json`, bundle the entry module with Rollup, and pack `build/` with
`npm pack`. The guide of `grunt-call-rollup` describes
[the steps and their reasons](https://github.com/db-developer/grunt-call-rollup/blob/master/docs/grunt.md#the-build-bundles-the-entry-module-with-rollup).

### Deviations

This project is a plugin for Obsidian, not an npm package. Therefore it takes
over only the steps that bundle and copy:

- **`build/lib/` contains only what Obsidian installs:** `main.js`,
  `manifest.json` and `styles.css`. The release workflow takes the files from
  there.
- **Nothing is packed.** There is no task `dist` and no reduced `package.json`,
  because the plugin is not published on npm. The three files are attached to a
  GitHub release.
- **The tests run with Vitest, and npm starts them without Grunt.** Vitest
  runs TypeScript directly and measures the coverage itself. A Grunt task would
  only pass on the call.
- **Lint, type check, tests and build are separate commands.** No task runs them
  all. A change is done when `npm run coverage`, `npm run lint`,
  `npm run typecheck` and `npm run build` pass. The CI and the release workflow
  run all four.

## Outdated dependencies

In the Grunt packages of db-developer, the test run
[fails on outdated dependencies](https://github.com/db-developer/grunt-call-rollup/blob/master/docs/grunt.md#tests-fail-on-outdated-dependencies).
This project has no such check: neither the tests nor the CI compare the
installed versions with the latest ones.

- `npm outdated` lists the outdated packages.
- `obsidian`, `@codemirror/state` and `@codemirror/view` have fixed versions in
  `package.json`. The package `obsidian` requires exactly these two versions of
  CodeMirror, so the three are updated together.

## Tested platforms

The plugin is developed on Windows, and the CI runs the tests again on Linux.
The CI uses Node.js 24, the lowest version that `engines.node` in
`package.json` allows. Newer versions are allowed, but the CI does not test
them.

## Feedback

Do you feel this guide is missing essential information? Found a typo?
Please file an issue on
[GitHub](https://github.com/db-developer/ts-notes-daily-note-structure/issues).

[\[TOP\]](#grunt-tasks) • [\[AI\]](../AI.md) • [\[CHANGELOG\]](../CHANGELOG.md) • [\[LICENSE\]](../LICENSE) • [\[README\]](../README.md)

<!-- markdownlint-configure-file { "MD024": { "siblings_only": true }, "template-version": "2026-12-30 05:53" } -->
