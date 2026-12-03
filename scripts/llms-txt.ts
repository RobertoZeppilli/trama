import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { generateAgentDocs } from "./agent-docs.ts";

// Writes llms.txt (llmstxt.org) and, next to it, the same Markdown pages the package ships in dist/docs.
export function generateLlmsTxt({ root, outDir }: { root: string; outDir: string }): void {
  const agentDocs = mkdtempSync(join(tmpdir(), "trama-llms-docs-"));
  try {
    generateAgentDocs({ root, outDir: agentDocs });
    cpSync(join(agentDocs, "docs"), join(outDir, "docs"), { recursive: true });
  } finally {
    rmSync(agentDocs, { recursive: true, force: true });
  }

  const links = (folder: string) =>
    readdirSync(join(outDir, folder))
      .filter((file) => file.endsWith(".md") && file !== "index.md")
      .sort()
      .map((file) => {
        // Every page starts with `# Name`, a blank line and the description.
        const [title, description = ""] = readFileSync(join(outDir, folder, file), "utf8").split("\n\n");
        const summary = description.replace(/\s+/g, " ").split(/(?<=\.)\s/)[0];
        return `- [${title!.slice(2)}](${folder}/${file}): ${summary}`;
      });
  // The second paragraph of dist/AGENTS.md says what the library is.
  const about = readFileSync(join(root, "docs/agents/consumer.md"), "utf8").split(/\r?\n\r?\n/)[1]!;
  writeFileSync(join(outDir, "llms.txt"), ["# trama", "", `> ${about}`, "", "## Components", "", ...links("docs"), "", "## Blocks", "", ...links("docs/blocks"), ""].join("\n"));
}

// CLI: node scripts/llms-txt.ts, run after storybook build has written storybook-static/.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateLlmsTxt({ root: process.cwd(), outDir: join(process.cwd(), "storybook-static") });
}
