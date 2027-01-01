/**
 *  src/test/utils/01.01.utils.test.ts: ts-notes-daily-note-structure
 *
 *  Tests of the small helpers: values that Rollup puts into the bundle, and the
 *  attributes of the icon.
 *
 *//*
 *  Issues:
 *  - #16 Cover the settings page and the plugin class with tests
 *
 *  © 2024 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { rollupReplace,
         setDefaultSVGAttributes } from "../../lib/utils";

describe("Running utils/01.01.utils.test.ts", () => {
  describe("Testing rollupReplace", () => {
    test("returns a text (#16)", () => {
      expect(rollupReplace("value", "fallback")).toBe("value");
    });

    test.each([undefined, null, "", "  ", 1])("returns the fallback for %j (#16)", value => {
      expect(rollupReplace(value, "fallback")).toBe("fallback");
    });
  });

  describe("Testing setDefaultSVGAttributes", () => {
    test("sets the attributes of the icons of Obsidian (#16)", () => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", "100");

      expect(setDefaultSVGAttributes(svg)).toBe(svg);
      expect(svg.getAttribute("width")).toBe("24");
      expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
      expect(svg.getAttribute("stroke")).toBe("currentColor");
      expect(svg.getAttribute("fill")).toBe("none");
    });
  });
});
