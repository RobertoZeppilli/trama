import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const cli = resolve("src/cli.ts");
const docsLine = "@node_modules/@robzepdev/trama/dist/AGENTS.md";
const stylesImport = '@import "@robzepdev/trama/styles.css";';
const themeImport = (name: string) => `@import "@robzepdev/trama/themes/${name}.css";`;
const appCss = '@import "tailwindcss";\n\nbody { margin: 0; }\n';

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function consumer(files: Record<string, string> = { "app.css": appCss }): string {
  const dir = mkdtempSync(join(tmpdir(), "trama-cli-"));
  dirs.push(dir);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

// Every file of the consumer with its content, to compare the project before and after a command.
function snapshot(dir: string): Record<string, string> {
  return Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .map((path) => [path.slice(dir.length + 1).replaceAll("\\", "/"), readFileSync(path, "utf8")]),
  );
}

function trama(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", timeout: 30_000 });
  return { status, stdout, stderr };
}

const init = (dir: string, ...args: string[]) => trama("init", "--cwd", dir, ...args);

describe("trama init", () => {
  it("adds the stylesheet and the default theme after Tailwind, once even when run twice", () => {
    const dir = consumer();
    const first = init(dir);
    expect(first.stderr).toBe("");
    expect(first.status).toBe(0);
    expect(first.stdout).toContain("brutalista");
    const afterOne = snapshot(dir);
    expect(afterOne["app.css"]).toBe(`@import "tailwindcss";\n${stylesImport}\n${themeImport("brutalista")}\n\nbody { margin: 0; }\n`);

    expect(init(dir).status).toBe(0);
    expect(snapshot(dir)).toEqual(afterOne);
  });

  it("finds the stylesheet in a subfolder, keeps its CRLF line endings and ignores node_modules and comments", () => {
    const other = '@import "tailwindcss";\n';
    const commented = '/* @import "tailwindcss"; */\n';
    const dir = consumer({ "src/app/globals.css": "@import 'tailwindcss' source(\"../\");\r\n", "node_modules/pkg/index.css": other, "src/old.css": commented });
    expect(init(dir).status).toBe(0);
    const files = snapshot(dir);
    expect(files["src/app/globals.css"]).toBe(`@import 'tailwindcss' source("../");\r\n${stylesImport}\r\n${themeImport("brutalista")}\r\n`);
    expect(files["node_modules/pkg/index.css"]).toBe(other);
    expect(files["src/old.css"]).toBe(commented);
  });

  it("fails and writes nothing when no stylesheet imports Tailwind", () => {
    const dir = consumer({ "app.css": "body { margin: 0; }\n" });
    const before = snapshot(dir);
    const result = init(dir);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('@import "tailwindcss"');
    expect(snapshot(dir)).toEqual(before);
  });

  it("fails and writes nothing when more than one stylesheet imports Tailwind", () => {
    const dir = consumer({ "a.css": appCss, "b.css": appCss });
    const before = snapshot(dir);
    const result = init(dir);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("a.css");
    expect(result.stderr).toContain("b.css");
    expect(snapshot(dir)).toEqual(before);
  });

  it("writes the agent docs line into CLAUDE.md when it is the only agent file", () => {
    const dir = consumer({ "app.css": appCss, "CLAUDE.md": "# App" });
    expect(init(dir).status).toBe(0);
    expect(init(dir).status).toBe(0);
    const files = snapshot(dir);
    expect(files["CLAUDE.md"]).toBe(`# App\n${docsLine}\n`);
    expect(files).not.toHaveProperty(["AGENTS.md"]);
  });

  it("writes the agent docs line into AGENTS.md when both agent files exist", () => {
    const dir = consumer({ "app.css": appCss, "AGENTS.md": "# App\n", "CLAUDE.md": "@AGENTS.md\n" });
    expect(init(dir).status).toBe(0);
    const files = snapshot(dir);
    expect(files["AGENTS.md"]).toBe(`# App\n${docsLine}\n`);
    expect(files["CLAUDE.md"]).toBe("@AGENTS.md\n");
  });

  it("creates AGENTS.md when there is no agent file", () => {
    const dir = consumer();
    expect(init(dir).status).toBe(0);
    expect(snapshot(dir)["AGENTS.md"]).toBe(`${docsLine}\n`);
  });

  it("imports the theme chosen with --theme and prints how to set it on <html>", () => {
    const dir = consumer();
    const result = init(dir, "--theme", "neon");
    expect(result.status).toBe(0);
    expect(snapshot(dir)["app.css"]).toContain(themeImport("neon"));
    expect(snapshot(dir)["app.css"]).not.toContain("brutalista");
    expect(result.stdout).toContain('<html data-theme="neon"');
    expect(result.stdout).toContain('data-scheme="dark"');
  });

  it("keeps the theme already imported when run again without --theme", () => {
    const dir = consumer();
    expect(init(dir, "--theme", "carta").status).toBe(0);
    const afterOne = snapshot(dir);
    const second = init(dir);
    expect(second.status).toBe(0);
    expect(second.stdout).toContain('<html data-theme="carta"');
    expect(snapshot(dir)).toEqual(afterOne);
  });

  it("rejects an unknown theme, names the available ones and writes nothing", () => {
    const dir = consumer();
    const before = snapshot(dir);
    const result = init(dir, "--theme", "inesistente");
    expect(result.status).not.toBe(0);
    for (const name of ["brutalista", "carta", "neon"]) expect(result.stderr).toContain(name);
    expect(snapshot(dir)).toEqual(before);
  });

  it("with --dry-run prints the files it would change and changes none", () => {
    const dir = consumer();
    const before = snapshot(dir);
    const result = init(dir, "--dry-run");
    expect(result.status).toBe(0);
    for (const text of ["app.css", "AGENTS.md", stylesImport, themeImport("brutalista"), docsLine]) expect(result.stdout).toContain(text);
    expect(snapshot(dir)).toEqual(before);
  });

  it("accepts --force, the flag shared by the commands that write", () => {
    expect(init(consumer(), "--force").status).toBe(0);
  });
});

describe("trama", () => {
  it("lists the commands with --help", () => {
    const result = trama("--help");
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/^\s+init\s/m);
  });

  it("fails on an unknown command or flag", () => {
    expect(trama("nope").status).not.toBe(0);
    const result = init(consumer(), "--nope");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("--nope");
  });
});
