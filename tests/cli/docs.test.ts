import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { generateAgentDocs } from "../../scripts/agent-docs";
import { generateLlmsTxt } from "../../scripts/llms-txt";

// An installed package in small: the CLI next to the docs generated from this repo, so no build is needed.
const pkg = mkdtempSync(join(tmpdir(), "trama-cli-docs-"));
const docs = join(pkg, "dist", "docs");

beforeAll(() => {
  mkdirSync(join(pkg, "src"));
  copyFileSync("src/cli.ts", join(pkg, "src", "cli.ts"));
  writeFileSync(join(pkg, "package.json"), '{ "type": "module" }');
  generateAgentDocs({ root: process.cwd(), outDir: join(pkg, "dist") });
}, 60_000);

afterAll(() => rmSync(pkg, { recursive: true, force: true }));

function trama(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(pkg, "src", "cli.ts"), ...args], { encoding: "utf8", timeout: 30_000 });
  return { status, stdout, stderr };
}

const page = (file: string) => readFileSync(join(docs, file), "utf8");
const lines = (text: string) => text.split("\n").map((line) => line.trim());

describe("trama docs", () => {
  it("lists the components, also those of the subpaths", () => {
    const result = trama("docs");
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
    for (const name of ["Button", "Grid", "Calendar", "CodeBlock", "InputOTP"]) expect(lines(result.stdout)).toContain(name);
    expect(lines(result.stdout)).not.toContain("trama components");
  });

  it("prints the page of a component, whatever the casing of its name", () => {
    for (const name of ["button", "Button"]) expect(trama("docs", name).stdout).toBe(page("button.md"));
    for (const name of ["input-otp", "InputOTP"]) expect(trama("docs", name).stdout).toBe(page("input-otp.md"));
  });

  it("prints name, type and page as JSON with --json", () => {
    const result = trama("docs", "button", "--json");
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual({ name: "Button", type: "component", content: page("button.md") });
  });

  it("prints every entry as JSON with --json and no name", () => {
    const result = trama("docs", "--json");
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toContainEqual({ name: "Grid", type: "component", content: page("grid.md") });
  });

  it("fails on an unknown name and suggests the closest ones", () => {
    const result = trama("docs", "bottone");
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toMatch(/Did you mean: .*\bbutton\b/);
  });

  it("lists and prints the Blocks of the package", () => {
    expect(trama("docs").stdout.split(/^Blocks:\r?$/m)[1]).toMatch(/^\s+Login\r?$/m);
    const content = page("blocks/login.md");
    expect(trama("docs", "login").stdout).toBe(content);
    expect(JSON.parse(trama("docs", "login", "--json").stdout)).toEqual({ name: "Login", type: "block", content });
  });

  it("prints exactly the pages that llms.txt links", () => {
    const site = join(pkg, "site");
    generateLlmsTxt({ root: process.cwd(), outDir: site });
    const linked = [...readFileSync(join(site, "llms.txt"), "utf8").matchAll(/\]\(([^)]+)\)/g)].map((match) => readFileSync(join(site, match[1]!), "utf8"));
    const printed: { content: string }[] = JSON.parse(trama("docs", "--json").stdout);
    expect(linked.sort()).toEqual(printed.map((entry) => entry.content).sort());
    // By name too: a Block and a component sharing one would hide a page.
    expect(trama("docs", "date-picker").stdout).toBe(readFileSync(join(site, "docs/blocks/date-picker.md"), "utf8"));
  }, 60_000);
});
