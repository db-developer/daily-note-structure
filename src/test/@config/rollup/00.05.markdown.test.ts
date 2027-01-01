/**
 *  src/test/@config/rollup/00.05.markdown.test.ts: ts-notes-daily-note-structure
 *
 *  The README in the settings of the plugin has no badges and no pictures.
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
import { readFileSync  } from "node:fs";
import { withoutImages } from "../../../../.config/rollup/markdown.mjs";
import { invalid       } from "../../helpers";

// A badge with a link.
const BADGE = "[![codecov](https://codecov.io/badge.svg)](https://codecov.io/gh/a/b)";
// A badge without a link.
const PLAIN = "![Build & Test](https://github.com/a/b/badge.svg)";

describe("Running @config/rollup/00.05.markdown.test.ts", () => {
  describe("Testing function withoutImages", () => {
    test.each([
      ["a badge with a link", `# Title\n\n${BADGE}\n\nText\n`, "# Title\n\nText\n"],
      ["several badges, one per line", `# Title\n\n${BADGE}\n${PLAIN}\n${BADGE}\n\nText\n`, "# Title\n\nText\n"],
      ["several badges in one line", `# Title\n\n${BADGE} ${PLAIN}\n\nText\n`, "# Title\n\nText\n"],
      ["a picture of the repository", "Text\n\n![Settings](docs/images/settings.png)\n\nMore\n", "Text\n\nMore\n"],
      ["Windows line endings", `# Title\r\n\r\n${BADGE}\r\n\r\nText\r\n`, "# Title\r\n\r\nText\r\n"],
      ["a badge in the last line", `Text\n\n${BADGE}`, "Text\n\n"]
    ])("removes %s", (_name, markdown, expected) => {
      expect(withoutImages(markdown)).toBe(expected);
    });

    test.each([
      ["an empty text", ""],
      ["a text without images", "# Title\n\n\nText with a [link](https://a.b) and [brackets]\n"],
      ["a code block with an image", `\`\`\`markdown\n${BADGE}\n\n\n${PLAIN}\n\`\`\`\n`]
    ])("does not change %s", (_name, markdown) => {
      expect(withoutImages(markdown)).toBe(markdown);
    });

    test.each([null, undefined, 1])("throws for %s", value => {
      expect(() => withoutImages(invalid<string>(value))).toThrow(TypeError);
    });

    test("leaves no image in the README of the plugin", () => {
      const readme = withoutImages(readFileSync("README.md", "utf8"));

      expect(readme).toContain("# Daily Note Structure");
      expect(readme).not.toContain("![");
    });
  });
});
