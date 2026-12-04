import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import config from "../vitest.config.ts";

const root = join(import.meta.dirname, "..");

const specifiers = new Set(
  globSync("src/**/*.{ts,tsx}", { cwd: root }).flatMap((file) =>
    [...readFileSync(join(root, file), "utf8").matchAll(/from\s+["'](@base-ui\/react\/[^"']+)["']/g)].map((match) => match[1]),
  ),
);

test.each(["browser", "storybook"])("the %s project pre-bundles every Base UI part imported in src/", (name) => {
  const project = (config.test?.projects as { test?: { name?: string }; optimizeDeps?: { include?: string[] } }[]).find((p) => p.test?.name === name);
  expect(specifiers.size).toBeGreaterThan(0);
  expect(project?.optimizeDeps?.include).toEqual(expect.arrayContaining([...specifiers]));
});
