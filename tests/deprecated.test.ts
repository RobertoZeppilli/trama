import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Inside the repo, so that the build resolves the packages from its node_modules. Never the real dist.
mkdirSync(".vitest", { recursive: true });
const dist = mkdtempSync(resolve(".vitest", "trama-deprecated-"));

beforeAll(() => {
  const build = spawnSync(process.execPath, [resolve("node_modules/tsdown/dist/run.mjs"), "--out-dir", dist], { encoding: "utf8", timeout: 120_000 });
  expect(build.status, build.stdout + build.stderr).toBe(0);
}, 150_000);

afterAll(() => rmSync(dist, { recursive: true, force: true }));

describe("deprecated exports in the built declarations", () => {
  it.each(["align", "gap"])("keeps %s exported from the package, tagged @deprecated", (name) => {
    expect(readFileSync(join(dist, "index.d.mts"), "utf8")).toMatch(new RegExp(`import \\{[^}]*\\b${name}\\b[^}]*\\} from "\\./components/stack\\.mjs"`));
    const declarations = readFileSync(join(dist, "components", "stack.d.mts"), "utf8");
    // The doc comment right above the declaration, with no other comment in between.
    expect(declarations).toMatch(new RegExp(`/\\*\\*(?:(?!\\*/)[\\s\\S])*@deprecated(?:(?!\\*/)[\\s\\S])*\\*/\\s*(?:export )?declare const ${name}\\b`));
  });
});
