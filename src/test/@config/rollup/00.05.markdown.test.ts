/**
 *  src/test/@config/rollup/00.05.markdown.test.ts: ts-notes-daily-note-structure
 *
 *  The Markdown files of the repository in the settings of the plugin: marked parts are
 *  hidden or shown there, images are removed, and links lead to GitHub.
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
import { existsSync,
         readFileSync } from "node:fs";
import { forSettings  } from "../../../../.config/rollup/markdown.mjs";
import { invalid      } from "../../helpers";

// The address of a Markdown file on GitHub.
const URL_  = "https://github.com/a/b/blob/master/docs/file.md";
// A badge with a link.
const BADGE = "[![codecov](https://codecov.io/badge.svg)](https://codecov.io/gh/a/b)";
// A badge without a link.
const PLAIN = "![Build & Test](https://github.com/a/b/badge.svg)";
// The files that the settings show.
const FILES = [
  "README.md",
  ...["namepattern", "type", "template", "compatibility"].flatMap(name => [`docs/${name}.de.md`, `docs/${name}.en.md`])
].map(file => existsSync(file) ? file : file.replace(".en.md", ".md"));

describe("Running @config/rollup/00.05.markdown.test.ts", () => {
  describe("Testing function forSettings", () => {
    test.each([
      ["a badge with a link", `# Title\n\n${BADGE}\n\nText\n`, "# Title\n\nText\n"],
      ["several badges, one per line", `# Title\n\n${BADGE}\n${PLAIN}\n${BADGE}\n\nText\n`, "# Title\n\nText\n"],
      ["several badges in one line", `# Title\n\n${BADGE} ${PLAIN}\n\nText\n`, "# Title\n\nText\n"],
      ["a picture of the repository", "Text\n\n![Settings](docs/images/settings.png)\n\nMore\n", "Text\n\nMore\n"],
      ["a picture within a text", "Text ![Icon](icon.png) more\n", "Text  more\n"],
      ["Windows line endings", `# Title\r\n\r\n${BADGE}\r\n\r\nText\r\n`, "# Title\n\nText\n"],
      ["a badge in the last line", `Text\n\n${BADGE}`, "Text\n\n"]
    ])("removes images: %s (#6)", (_name, markdown, expected) => {
      expect(forSettings(markdown, URL_)).toBe(expected);
    });

    test.each([
      ["an empty text", ""],
      ["a text without images", "# Title\n\n\nText with a [link](https://a.b) and [brackets]\n"],
      ["a code block", `\`\`\`markdown\n${BADGE}\n\n\n${PLAIN}\n[a](b.md)\n\`\`\`\n`],
      ["code in a line", "Type `[a](b.md)` or `![a](b.png)`.\n"],
      ["another comment", "Text\n\n<!-- template version: 1 -->\n"]
    ])("does not change %s (#6, #40)", (_name, markdown) => {
      expect(forSettings(markdown, URL_)).toBe(markdown);
    });

    test.each([
      ["hides a part", "A\n\n<!-- rollup:hide -->\n\nB\n\n```text\nC\n```\n\n<!-- rollup:end -->\n\nD\n", "A\n\nD\n"],
      ["hides several parts", "<!-- rollup:hide -->\nA\n<!-- rollup:end -->\nB\n\n<!-- rollup:hide -->\nC\n<!-- rollup:end -->\n", "B\n\n"],
      ["shows a text that GitHub hides", "A\n\n<!-- rollup:show\nB\n-->\n\nC\n", "A\n\nB\n\nC\n"],
      ["shows a code block that GitHub hides", "A\n\n<!-- rollup:show\n```text\n└─ B\n```\n-->\n", "A\n\n```text\n└─ B\n```\n"],
      ["finds marks with Windows line endings", "A\r\n\r\n<!-- rollup:show\r\nB\r\n-->\r\n", "A\n\nB\n"]
    ])("%s (#40)", (_name, markdown, expected) => {
      expect(forSettings(markdown, URL_)).toBe(expected);
    });

    test.each([
      ["a paragraph", "A b,\nc `d`\n`e` **f**\n**g**\n\nH\n", "A b, c `d` `e` **f** **g**\n\nH\n"],
      ["a list", "- A\n  b\n  - C\n    d\n- E\n\n1. F\n   g\n2. H\n", "- A b\n  - C d\n- E\n\n1. F g\n2. H\n"],
      ["a link in two lines", "See [a\nb](https://c.d)\ne\n", "See [a b](https://c.d) e\n"]
    ])("joins the lines of %s, because Obsidian keeps every line break (#40)", (_name, markdown, expected) => {
      expect(forSettings(markdown, URL_)).toBe(expected);
    });

    test.each([
      ["a line break on purpose", "A  \nB\n"],
      ["a table", "| A |\n| --- |\n| B |\n"],
      ["a code block", "A:\n\n```text\nB\nC\n```\n"],
      ["a quote", "> A\n> B\n"]
    ])("keeps the lines of %s (#40)", (_name, markdown) => {
      expect(forSettings(markdown, URL_)).toBe(markdown);
    });

    test.each([
      ["a file in the same folder", "[a](b.md)", "[a](https://github.com/a/b/blob/master/docs/b.md)"],
      ["a file in another folder", "[a](../LICENSE)", "[a](https://github.com/a/b/blob/master/LICENSE)"],
      ["a heading in another file", "[a](b.md#c)", "[a](https://github.com/a/b/blob/master/docs/b.md#c)"],
      ["a text with brackets", "[\\[A\\]](b.md)", "[\\[A\\]](https://github.com/a/b/blob/master/docs/b.md)"],
      ["a heading in the same file, which Obsidian does not find", "see [a `b`](#c).", "see a `b`."]
    ])("changes a link to %s (#40)", (_name, markdown, expected) => {
      expect(forSettings(markdown, URL_)).toBe(expected);
    });

    test.each([
      ["a part without an end", "<!-- rollup:hide -->\nA\n"],
      ["an end without a beginning", "A\n<!-- rollup:end -->\n"],
      ["an unknown mark", "<!-- rollup:hidden -->\nA\n<!-- rollup:end -->\n"]
    ])("throws for %s (#40)", (_name, markdown) => {
      expect(() => forSettings(markdown, URL_)).toThrow(/docs\/file\.md.*rollup:/);
    });

    test.each([null, undefined, 1])("throws for %s (#6, #40)", value => {
      expect(() => forSettings(invalid<string>(value), URL_)).toThrow(TypeError);
      expect(() => forSettings("A", invalid<string>(value))).toThrow(TypeError);
    });
  });

  describe("Testing the files that the settings show", () => {
    test.each(FILES)("%s has only what fits into the settings (#40)", file => {
      const text  = forSettings(readFileSync(file, "utf8"), `https://github.com/a/b/blob/master/${file}`);
      const links = [...text.matchAll(/\]\(([^)]*)\)/g)].map(([, link]) => link);

      expect(text.trim()).not.toBe("");
      expect(text).not.toMatch(/!\[|<!-- rollup:|\[\\\[(TOP|BOTTOM)|^# |^### Installation/m);
      expect(links.filter(link => !link?.startsWith("https://"))).toEqual([]);
    });

    test("the files for GitHub link to no German text (#40)", () => {
      for (const file of ["README.md", "CHANGELOG.md", ...FILES.filter(name => name.startsWith("docs/") && !name.endsWith(".de.md"))]) {
        expect(readFileSync(file, "utf8")).not.toMatch(/\]\([^)]*\.de\.md/);
      }
    });

    test("the README shows the created folders as a text instead of a picture (#40)", () => {
      expect(readFileSync("README.md", "utf8")).toContain("docs/images/explorer.png");
      expect(forSettings(readFileSync("README.md", "utf8"), URL_)).toContain("└─ Week 32 (Aug 2026)");
    });

    test.each(["namepattern", "type", "template", "compatibility"])("docs/%s has the same parts in German and in English (#40)", name => {
      // The headings, list items, table rows and marks of a file, without their text.
      const parts = (file: string) => Array.from(readFileSync(file, "utf8").matchAll(/^(#+) |^(\d+\.|[-|])|<!-- (rollup:\w+)/gm)).map(([, heading, item, mark]) => heading ?? item ?? mark);
      const [de, en] = FILES.filter(file => file.startsWith(`docs/${name}.`));

      expect(parts(String(de))).toEqual(parts(String(en)));
    });
  });
});
