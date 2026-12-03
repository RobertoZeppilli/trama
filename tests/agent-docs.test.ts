import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { componentExports, generateAgentDocs, pageName } from "../scripts/agent-docs";

const root = process.cwd();
const outDir = mkdtempSync(join(tmpdir(), "trama-docs-"));

beforeAll(() => {
  generateAgentDocs({ root, outDir });
}, 60_000);

const read = (file: string) => readFileSync(join(outDir, file), "utf8");

describe("agent docs", () => {
  it("has a page for every component exported from src/index.ts, plus an index", () => {
    const components = componentExports(readFileSync(join(root, "src/index.ts"), "utf8"));
    expect(components.length).toBeGreaterThan(0);
    for (const { name } of components) {
      expect(existsSync(join(outDir, "docs", `${pageName(name)}.md`)), `${name} has no page`).toBe(true);
    }
    expect(existsSync(join(outDir, "docs", "index.md"))).toBe(true);
  });

  it("documents the Base UI and own props of Button with their TSDoc description", () => {
    const page = read("docs/button.md");
    for (const prop of ["render", "className", "disabled", "style", "variant", "size"]) {
      const section = page.split("\n### ").find((s) => s.startsWith(`\`${prop}\``));
      expect(section, `button.md has no section for ${prop}`).toBeDefined();
      // Section layout: heading, "Type:" line, blank line, then the description.
      const description = section!.split("\n\n").slice(1).join("\n\n").trim();
      // "No description." is the placeholder the generator writes when a prop has no TSDoc.
      expect(description, `${prop} has no TSDoc description`).not.toBe("No description.");
      expect(description.length, `${prop} has no description`).toBeGreaterThan(0);
    }
  });

  it("documents the components of a subpath, with its import path, its peer and the props of every selection mode", () => {
    const page = read("docs/calendar.md");
    expect(page).toContain('import { Calendar } from "@robzepdev/trama/calendar";');
    expect(page).toContain("pnpm add react-day-picker@^10");
    for (const prop of ["mode", "selected", "onSelect", "buttonVariant", "ref"]) expect(page).toContain(`### \`${prop}\``);
    expect(page).not.toContain("No description.");
    expect(read("docs/calendar-day-button.md")).toContain('import { CalendarDayButton } from "@robzepdev/trama/calendar";');
    expect(read("docs/index.md")).toContain("[Calendar](./calendar.md) (`@robzepdev/trama/calendar`)");
    expect(read("docs/button.md")).toContain('import { Button } from "@robzepdev/trama";');
  });

  it("documents every Chart component on its subpath, with its peer and no undocumented prop", () => {
    for (const name of ["ChartContainer", "ChartTooltip", "ChartTooltipContent", "ChartLegend", "ChartLegendContent"]) {
      const page = read(`docs/${pageName(name)}.md`);
      expect(page).toContain(`import { ${name} } from "@robzepdev/trama/chart";`);
      expect(page).toContain("pnpm add recharts@^3");
      expect(page, name).not.toContain("No description.");
    }
  });

  it("documents every Carousel, Resizable, MessageScroller and Questionnaire component on its subpath, with its peer and no undocumented prop", () => {
    const subpaths = [
      { subpath: "carousel", peer: "embla-carousel-react@^8", names: ["Carousel", "CarouselContent", "CarouselItem", "CarouselPrevious", "CarouselNext"] },
      { subpath: "resizable", peer: "react-resizable-panels@^4", names: ["ResizablePanelGroup", "ResizablePanel", "ResizableHandle"] },
      { subpath: "message-scroller", peer: "@shadcn/react@^0.3", names: ["MessageScroller", "MessageScrollerProvider", "MessageScrollerViewport", "MessageScrollerContent", "MessageScrollerItem", "MessageScrollerButton"] },
      {
        subpath: "questionnaire",
        peer: "@shadcn/react@^0.3",
        names: ["Questionnaire", "QuestionnaireProgress", "QuestionnaireItem", "QuestionnaireTitle", "QuestionnaireDescription", "QuestionnaireChoices", "QuestionnaireChoice", "QuestionnaireChoiceDescription", "QuestionnaireInput", "QuestionnaireError", "QuestionnaireActions", "QuestionnairePrevious", "QuestionnaireSkip", "QuestionnaireNext", "QuestionnaireSubmit"],
      },
    ];
    for (const { subpath, peer, names } of subpaths) {
      for (const name of names) {
        const page = read(`docs/${pageName(name)}.md`);
        expect(page).toContain(`import { ${name} } from "@robzepdev/trama/${subpath}";`);
        expect(page).toContain(`pnpm add ${peer}`);
        expect(page, name).not.toContain("No description.");
      }
    }
  });

  it("documents every CodeBlock component on its subpath, with its peer and no undocumented prop", () => {
    for (const name of ["CodeBlock", "CodeBlockHeader", "CodeBlockTitle", "CodeBlockActions", "CodeBlockCopyButton", "CodeBlockContent", "CodeBlockLine", "CodeBlockFooter"]) {
      const page = read(`docs/${pageName(name)}.md`);
      expect(page).toContain(`import { ${name} } from "@robzepdev/trama/code-block";`);
      expect(page).toContain("pnpm add shiki@^4");
      expect(page, name).not.toContain("No description.");
    }
    expect(readFileSync(join(root, "src/index.ts"), "utf8")).not.toContain("code-block");
  });

  it("names the pages of acronym components word by word", () => {
    expect(["InputOTP", "InputOTPSlot", "ScrollArea"].map(pageName)).toEqual(["input-otp", "input-otp-slot", "scroll-area"]);
  });

  it("documents toast() in the index, with signature and example", () => {
    const index = read("docs/index.md");
    expect(index).toContain("toast(options)");
    expect(index).toContain('toast({ title: "Changes saved"');
  });

  it("shows only self-contained examples on the Select page", () => {
    expect(read("docs/select.md")).not.toContain("Fruits");
  });

  it("states in dist/AGENTS.md what needs a major release and how something is deprecated", () => {
    const section = read("AGENTS.md").split(/^## /m).find((s) => s.startsWith("Stability"));
    expect(section, "dist/AGENTS.md has no Stability section").toBeDefined();
    for (const point of ["incompatible change", "`cn`", "`Responsive`", "subpath", "commands and flags", "`block.json`", "content of the Blocks", "visual change", "`@deprecated`", "minor", "next major"]) {
      expect(section).toContain(point);
    }
  });

  it("writes a consumer-only dist/AGENTS.md that points at the index and the changelog", () => {
    const agents = read("AGENTS.md");
    expect(agents).toContain("docs/index.md");
    expect(agents).toContain("CHANGELOG.md");
    expect(agents).not.toMatch(/changeset|\bissues?\b|\btai\b/i);
  });
});
