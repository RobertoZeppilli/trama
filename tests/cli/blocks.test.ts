import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function consumer(): string {
  const dir = mkdtempSync(join(tmpdir(), "trama-cli-blocks-"));
  dirs.push(dir);
  // The lockfile lookup stops at the repository root.
  mkdirSync(join(dir, ".git"));
  return dir;
}

const files = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1).replaceAll("\\", "/"))
    .sort();

describe("trama add, shipped Blocks", () => {
  it.each(["app-shell", "app-shell-icon", "app-shell-inset", "app-shell-floating", "login", "signup", "otp", "not-found", "settings", "typography"])("copies %s, which needs only trama", (block) => {
    const dir = consumer();
    const result = spawnSync(process.execPath, [resolve("src/cli.ts"), "add", block, "--cwd", dir], { encoding: "utf8", timeout: 30_000 });
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(files(dir)).toEqual([`components/blocks/${block}/${block}.tsx`]);
    const copy = readFileSync(join(dir, `components/blocks/${block}/${block}.tsx`), "utf8");
    expect(copy).toBe(readFileSync(resolve(`blocks/${block}/${block}.tsx`), "utf8"));
    // No other Block and no external package: only the package and its subpaths.
    const imports = [...copy.matchAll(/\b(?:from|import)\s*\(?\s*"([^"]+)"/g)].map((match) => match[1]!);
    expect(imports.length).toBeGreaterThan(0);
    expect(imports.filter((specifier) => !/^@robzepdev\/trama(\/|$)/.test(specifier))).toEqual([]);
    expect(result.stdout).not.toContain("Install the dependencies");
  });

  it.each([
    ["dashboard", "@robzepdev/trama/chart", "recharts"],
    ["chat", "@robzepdev/trama/message-scroller", "@shadcn/react"],
    ["date-picker", "@robzepdev/trama/calendar", "react-day-picker"],
  ])("copies %s, which imports %s, and prints %s with the range of its peer", (block, subpath, peer) => {
    const dir = consumer();
    const result = spawnSync(process.execPath, [resolve("src/cli.ts"), "add", block, "--cwd", dir], { encoding: "utf8", timeout: 30_000 });
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(files(dir)).toEqual([`components/blocks/${block}/${block}.tsx`]);
    const copy = readFileSync(join(dir, `components/blocks/${block}/${block}.tsx`), "utf8");
    expect(copy).toBe(readFileSync(resolve(`blocks/${block}/${block}.tsx`), "utf8"));
    // No other Block: only the package, its subpaths and the declared dependency.
    const imports = [...copy.matchAll(/\b(?:from|import)\s*\(?\s*"([^"]+)"/g)].map((match) => match[1]!);
    expect(imports).toContain(subpath);
    expect(imports.filter((specifier) => specifier !== peer && !/^@robzepdev\/trama(\/|$)/.test(specifier))).toEqual([]);
    const { peerDependencies } = JSON.parse(readFileSync(resolve("package.json"), "utf8"));
    expect(result.stdout).toContain(`npm install ${peer}@${peerDependencies[peer]}`);
  });

  it("copies data-table and prints @tanstack/react-table, which is not a peer of the package", () => {
    const dir = consumer();
    const result = spawnSync(process.execPath, [resolve("src/cli.ts"), "add", "data-table", "--cwd", dir], { encoding: "utf8", timeout: 30_000 });
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(files(dir)).toEqual(["components/blocks/data-table/data-table.tsx"]);
    const copy = readFileSync(join(dir, "components/blocks/data-table/data-table.tsx"), "utf8");
    expect(copy).toBe(readFileSync(resolve("blocks/data-table/data-table.tsx"), "utf8"));
    const imports = [...copy.matchAll(/\b(?:from|import)\s*\(?\s*"([^"]+)"/g)].map((match) => match[1]!);
    expect(imports).toContain("@tanstack/react-table");
    expect(imports.filter((specifier) => specifier !== "@tanstack/react-table" && !/^@robzepdev\/trama(\/|$)/.test(specifier))).toEqual([]);
    expect(result.stdout).toContain("npm install @tanstack/react-table@^9");
    const { peerDependencies } = JSON.parse(readFileSync(resolve("package.json"), "utf8"));
    expect(peerDependencies).not.toHaveProperty("@tanstack/react-table");
  });
});
