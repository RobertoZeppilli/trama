import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { componentExports, pageName } from "../scripts/agent-docs";
import { generateLlmsTxt } from "../scripts/llms-txt";

const root = process.cwd();
const outDir = mkdtempSync(join(tmpdir(), "trama-llms-"));
let llms = "";

beforeAll(() => {
  generateLlmsTxt({ root, outDir });
  llms = readFileSync(join(outDir, "llms.txt"), "utf8");
}, 60_000);

afterAll(() => rmSync(outDir, { recursive: true, force: true }));

const section = (title: string) => llms.split("\n## ").find((s) => s.startsWith(`${title}\n`)) ?? "";

describe("llms.txt", () => {
  it("follows the llmstxt.org layout: H1, blockquote, then the Components and Blocks sections", () => {
    expect(llms).toMatch(/^# trama\n\n> \S.*\n\n## Components\n/);
    expect(llms).toContain("\n## Blocks\n");
  });

  it("links every component exported by every entry point of the package", () => {
    const { exports }: { exports: Record<string, string | { default: string }> } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const sources = Object.values(exports).flatMap((target) => (typeof target === "string" ? [] : [target.default.replace("./dist/", "src/").replace(/\.mjs$/, ".ts")]));
    const components = sources.flatMap((source) => componentExports(readFileSync(join(root, source), "utf8")));
    expect(components.map((c) => c.name)).toEqual(expect.arrayContaining(["Button", "Calendar", "CodeBlock"]));
    for (const { name } of components) expect(section("Components"), name).toContain(`\n- [${name}](docs/${pageName(name)}.md)`);
  });

  it("links every folder of blocks/", () => {
    const folders = readdirSync(join(root, "blocks"), { withFileTypes: true }).filter((entry) => entry.isDirectory());
    expect(folders.length).toBeGreaterThan(0);
    for (const { name } of folders) expect(section("Blocks"), name).toContain(`](docs/blocks/${name}.md): `);
  });

  it("only links .md files present in the output", () => {
    const links = [...llms.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]!);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toMatch(/\.md$/);
      expect(existsSync(join(outDir, link)), `${link} is missing`).toBe(true);
    }
  });

  it("links a page that documents toast()", () => {
    const pages = [...llms.matchAll(/\]\(([^)]+)\)/g)].map((match) => readFileSync(join(outDir, match[1]!), "utf8"));
    // The heading, not just `toast(`: the story examples of a page call it without documenting it.
    expect(pages.filter((page) => page.includes("\n## toast()\n") && page.includes("toast(options)"))).toHaveLength(1);
  });

  it("describes a Block with its add command, components and dependencies", () => {
    const page = readFileSync(join(outDir, "docs/blocks/date-picker.md"), "utf8");
    const manifest: { description: string; components: string[]; dependencies: Record<string, string> } = JSON.parse(readFileSync(join(root, "blocks/date-picker/block.json"), "utf8"));
    expect(page.startsWith(`# DatePicker\n\n${manifest.description}\n`)).toBe(true);
    expect(page).toContain("pnpm exec trama add date-picker");
    for (const component of manifest.components) expect(page).toContain(`- \`${component}\``);
    for (const [name, range] of Object.entries(manifest.dependencies)) expect(page).toContain(`- \`${name}@${range}\``);
  });
});
