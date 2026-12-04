import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const cli = resolve("src/cli.ts");

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function consumer({ src = true, parent = tmpdir() } = {}): string {
  mkdirSync(parent, { recursive: true });
  const dir = mkdtempSync(join(parent, "trama-cli-swizzle-"));
  dirs.push(dir);
  if (src) mkdirSync(join(dir, "src"));
  return dir;
}

function trama(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", timeout: 30_000 });
  return { status, stdout, stderr };
}

const swizzle = (dir: string, ...args: string[]) => trama("swizzle", ...args, "--cwd", dir);
const files = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1).replaceAll("\\", "/"));
const read = (dir: string, path: string) => readFileSync(join(dir, path), "utf8");

describe("trama swizzle", () => {
  it("copies the source under src/components/trama with the internal imports pointing to the package", () => {
    const dir = consumer();
    const result = swizzle(dir, "stack");
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    expect(files(dir)).toEqual(["src/components/trama/stack.tsx"]);
    const copied = read(dir, "src/components/trama/stack.tsx");
    expect(copied).toContain('import { cn } from "@robzepdev/trama";');
    expect(copied).toContain('import { classes, type Responsive } from "@robzepdev/trama";');
    expect(copied).not.toMatch(/from "\.\.?\//);
    expect(copied).toContain("export function Stack");
    // The packages the file needs that the consumer may not have installed.
    expect(result.stdout).toContain("@base-ui/react@^");
  });

  it.each(["grid", "split", "switcher"])("gives %s its own align and gap instead of importing them from the package", (name) => {
    const dir = consumer();
    expect(swizzle(dir, name).stderr).toBe("");
    const copied = read(dir, `src/components/trama/${name}.tsx`);
    const imported = [...copied.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"@robzepdev\/trama"/g)].flatMap((match) => match[1]!.split(",").map((specifier) => specifier.trim()));
    // Neither align nor gap, and the other imports as before.
    expect(imported).toEqual(["cn", "Container", "classes", "type Responsive"]);
    for (const table of ["align", "gap"]) expect(copied).toMatch(new RegExp(`^const ${table} = \\{$[\\s\\S]*?^\\} as const;$`, "m"));
    expect(copied).toContain('"2xl:items-baseline"');
    expect(copied).toContain('"2xl:gap-8"');
  });

  it("does not overwrite a present file without --force, and says which one", () => {
    const dir = consumer();
    expect(swizzle(dir, "stack").status).toBe(0);
    const path = "src/components/trama/stack.tsx";
    writeFileSync(join(dir, path), "// mine\n");
    for (const args of [["stack"], ["stack", "--dry-run"]]) {
      const second = swizzle(dir, ...args);
      expect(second.status).not.toBe(0);
      expect(second.stderr).toContain(join(dir, path));
      expect(read(dir, path)).toBe("// mine\n");
    }
    expect(swizzle(dir, "stack", "--force").status).toBe(0);
    expect(read(dir, path)).toContain("export function Stack");
  });

  it("writes nothing with --dry-run and prints the path", () => {
    const dir = consumer();
    const result = swizzle(dir, "stack", "--dry-run");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(join(dir, "src", "components", "trama", "stack.tsx"));
    expect(files(dir)).toEqual([]);
  });

  it("writes under components/trama without src/, or in --path", () => {
    const flat = consumer({ src: false });
    expect(swizzle(flat, "InputOTP").status).toBe(0);
    expect(files(flat)).toEqual(["components/trama/input-otp.tsx"]);
    const custom = consumer();
    expect(swizzle(custom, "stack", "--path", "app/ui").status).toBe(0);
    expect(files(custom)).toEqual(["app/ui/stack.tsx"]);
  });

  it("fails on an unknown component with the closest names, and writes nothing", () => {
    const dir = consumer();
    // overlay is an internal helper, not a component.
    for (const [name, closest] of [["stak", "stack"], ["overlay", "[a-z-]+"], ["story-widths", "[a-z-]+"],["../lib/cn", "[a-z-]+"]] as const) {
      const result = swizzle(dir, name);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toMatch(new RegExp(`Unknown component "[^"]+"\\. Did you mean: .*\\b${closest}\\b`));
    }
    expect(files(dir)).toEqual([]);
  });

  it("copies every component into a file that type-checks against the package", () => {
    // Inside the repo, so that react and the other packages resolve from its node_modules.
    const dir = consumer({ parent: resolve(".vitest") });
    const components = readdirSync("src/components").filter((file) => /^[a-z-]+\.tsx$/.test(file) && file !== "overlay.tsx");
    for (const file of components) expect(swizzle(dir, file.slice(0, -".tsx".length)).stderr).toBe("");
    for (const path of files(dir)) expect(read(dir, path), path).not.toMatch(/(from|import)\s*\(?\s*["']\.\.?\//);
    const paths = { "@robzepdev/trama": [resolve("src/index.ts")] };
    writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ extends: resolve("tsconfig.json"), compilerOptions: { paths }, include: ["src"] }));
    const tsc = spawnSync(process.execPath, [resolve("node_modules/typescript/bin/tsc"), "-p", dir], { encoding: "utf8", timeout: 120_000 });
    expect(tsc.stdout + tsc.stderr).toBe("");
    expect(tsc.status).toBe(0);
    expect(existsSync(join(dir, "src/components/trama/sidebar.tsx"))).toBe(true);
  }, 180_000);
});
