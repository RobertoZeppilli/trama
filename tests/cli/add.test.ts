import { execSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function temp(): string {
  const dir = mkdtempSync(join(tmpdir(), "trama-cli-add-"));
  dirs.push(dir);
  return dir;
}

function write(dir: string, path: string, content = "") {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), content);
}

// A copy of the package whose only Block is the fixture, so the repo's blocks/ is never touched.
function packageWithFixture(): string {
  const dir = temp();
  cpSync(resolve("package.json"), join(dir, "package.json"));
  cpSync(resolve("src/cli.ts"), join(dir, "src/cli.ts"));
  cpSync(resolve("tests/fixtures/blocks"), join(dir, "blocks"), { recursive: true });
  return dir;
}

function consumer(...present: string[]): string {
  const dir = temp();
  // The lockfile lookup stops at the repository root.
  mkdirSync(join(dir, ".git"));
  for (const path of present) write(dir, path);
  return dir;
}

function add(dir: string, ...args: string[]) {
  const cli = join(packageWithFixture(), "src/cli.ts");
  const { status, stdout, stderr } = spawnSync(process.execPath, [cli, "add", ...args, "--cwd", dir], { encoding: "utf8", timeout: 30_000 });
  return { status, stdout, stderr };
}

const files = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1).replaceAll("\\", "/"))
    .sort();
const read = (dir: string, path: string) => readFileSync(join(dir, path), "utf8");

describe("trama add", () => {
  it("copies the Block under src/components/blocks, without block.json and stories, and prints pnpm add", () => {
    const dir = consumer("pnpm-lock.yaml", "src/index.ts");
    const result = add(dir, "fixture");
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(files(dir)).toEqual(["pnpm-lock.yaml", "src/components/blocks/fixture/fixture.tsx", "src/components/blocks/fixture/parts/label.ts", "src/index.ts"]);
    expect(read(dir, "src/components/blocks/fixture/fixture.tsx")).toBe(read(resolve("tests/fixtures/blocks/fixture"), "fixture.tsx"));
    expect(result.stdout).toContain("pnpm add react-day-picker@^10");
  });

  it.each([
    [["package-lock.json"], "npm install"],
    [["yarn.lock"], "yarn add"],
    [["bun.lock"], "bun add"],
    [["bun.lockb"], "bun add"],
    [[], "npm install"],
  ])("with the lockfiles %j prints %s", (lockfiles, command) => {
    const result = add(consumer(...lockfiles), "fixture");
    expect(result.stderr).toBe("");
    expect(result.stdout).toContain(`${command} react-day-picker@^10`);
  });

  it("finds the lockfile of a workspace in a parent folder", () => {
    const root = consumer("pnpm-lock.yaml", "apps/web/package.json");
    expect(add(join(root, "apps/web"), "fixture").stdout).toContain("pnpm add react-day-picker@^10");
  });

  it("writes under components/blocks without src/, or in --path", () => {
    const flat = consumer();
    expect(add(flat, "fixture").status).toBe(0);
    expect(files(flat)).toEqual(["components/blocks/fixture/fixture.tsx", "components/blocks/fixture/parts/label.ts"]);
    const custom = consumer("src/index.ts");
    expect(add(custom, "fixture", "--path", "app/ui").status).toBe(0);
    expect(files(custom)).toEqual(["app/ui/fixture/fixture.tsx", "app/ui/fixture/parts/label.ts", "src/index.ts"]);
  });

  it("does not overwrite a present file without --force, says which one and writes nothing", () => {
    const path = "components/blocks/fixture/parts/label.ts";
    const dir = consumer();
    write(dir, path, "// mine\n");
    for (const args of [["fixture"], ["fixture", "--dry-run"]]) {
      const result = add(dir, ...args);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(join(dir, path));
      expect(files(dir)).toEqual([path]);
      expect(read(dir, path)).toBe("// mine\n");
    }
    expect(add(dir, "fixture", "--force").status).toBe(0);
    expect(read(dir, path)).toContain("export const label");
  });

  it("writes nothing with --dry-run and prints the paths and the install command", () => {
    const dir = consumer();
    const result = add(dir, "fixture", "--dry-run");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(join(dir, "components", "blocks", "fixture", "fixture.tsx"));
    expect(result.stdout).toContain("npm install react-day-picker@^10");
    expect(files(dir)).toEqual([]);
  });

  it("fails on an unknown Block with the closest names, and writes nothing", () => {
    const dir = consumer();
    for (const name of ["fixtur", "../blocks/fixture"]) {
      const result = add(dir, name);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toMatch(/Unknown block "[^"]+"\. Did you mean: fixture\?/);
    }
    expect(files(dir)).toEqual([]);
  });

  it("ships blocks/ in the tarball without the stories", () => {
    const dir = packageWithFixture();
    const [packed] = JSON.parse(execSync("npm pack --dry-run --json --ignore-scripts", { cwd: dir, encoding: "utf8", timeout: 60_000 }));
    const paths: string[] = packed.files.map((file: { path: string }) => file.path);
    expect(paths.filter((path) => path.startsWith("blocks/")).sort()).toEqual(["blocks/fixture/block.json", "blocks/fixture/fixture.tsx", "blocks/fixture/parts/label.ts"]);
  }, 90_000);
});
