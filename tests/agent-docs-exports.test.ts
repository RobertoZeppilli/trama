import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { generateAgentDocs } from "../scripts/agent-docs";

const roots: string[] = [];
afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));

// A package with one entry point exporting `names` from one component file.
function generate(names: string[], component: string) {
  const root = mkdtempSync(join(tmpdir(), "trama-exports-"));
  roots.push(root);
  const files = {
    "package.json": JSON.stringify({ name: "fixture", exports: { ".": { default: "./dist/index.mjs" } }, peerDependencies: {} }),
    "tsconfig.json": JSON.stringify({ compilerOptions: { strict: true, jsx: "preserve", noEmit: true }, include: ["src"] }),
    "src/index.ts": `export { ${names.join(", ")} } from "./components/card";\n`,
    "src/components/card.tsx": component,
    "docs/agents/consumer.md": "# Consumer\n",
    "blocks/.gitkeep": "",
  };
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  const outDir = join(root, "dist");
  generateAgentDocs({ root, outDir });
  return { page: (file: string) => readFileSync(join(outDir, "docs", file), "utf8"), exists: (file: string) => existsSync(join(outDir, "docs", file)) };
}

const CARD = `export interface CardProps {
  /** Heading of the card. */
  title: string;
}

/** A card. */
export function Card({ title }: CardProps) {
  return title;
}
`;

describe("agent docs exports", () => {
  it("names the page after the component when a helper function comes first", () => {
    const docs = generate(["Card"], `// Only used by function Card.\nfunction helper() {\n  return null;\n}\n\n${CARD}`);
    expect(docs.page("card.md").startsWith("# Card\n\nA card.\n")).toBe(true);
    expect(docs.exists("helper.md")).toBe(false);
  }, 60_000);

  it("asks no page for an uppercase export that is not a component", () => {
    const docs = generate(["Card", "Sizes"], `${CARD}\nexport const Sizes = { small: 1, large: 2 };\n`);
    expect(docs.page("card.md")).toContain("# Card");
    expect(docs.exists("sizes.md")).toBe(false);
    expect(docs.page("index.md")).not.toContain("Sizes");
  }, 60_000);
});
