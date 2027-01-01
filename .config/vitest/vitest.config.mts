import   path           from "node:path";
import { defineConfig } from "vitest/config";

const projectRoot = path.resolve(import.meta.dirname, "../..");

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,

    // the root of the project; all paths start there
    root: projectRoot,

    sequence: {
      shuffle: false,     // no random order
      concurrent: false,  // run tests one after another, not in parallel
    },
    setupFiles: [ path.resolve(projectRoot, "src/test/__setup__/globals.ts") ],
    include: ["src/test/**/00.00.sequence.of.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: path.resolve(projectRoot, "build/coverage"),
      exclude: [
        "**/test/**",
        "**/*.test.ts",
        "**/*.spec.ts"
      ]
    }
  },
  resolve: {
    alias: {
      obsidian:           path.resolve(projectRoot, "src/test/__mocks__/obsidian.ts"),
      "ts-obsidian-log":  path.resolve(projectRoot, "src/test/__mocks__/ts-obsidian-log.ts")
    },
  },
});