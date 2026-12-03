import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, spyOn, userEvent, waitFor, within } from "storybook/test";
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle, useHighlightedCode } from "./code-block";

const code = `// Greets a user by name.
function greet(name: string) {
  const times = 2;
  return \`Hello, \${name}\`.repeat(times);
}

greet("Ada");
`;

const meta = {
  title: "CodeBlock",
  component: CodeBlock,
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

// Waits for the tokens, so that axe checks the colors of the highlighted code.
const highlighted: NonNullable<Story["play"]> = async ({ canvasElement }) => {
  await waitFor(() => expect(canvasElement.querySelector('[data-slot="code-block-line-content"] span[style*="--shiki"]')).not.toBeNull(), { timeout: 10_000 });
};

export const Default: Story = {
  render: () => (
    <div className="p-4">
      <CodeBlock language="ts">
        <CodeBlockHeader>
          <CodeBlockTitle>greet.ts</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent>{code}</CodeBlockContent>
      </CodeBlock>
    </div>
  ),
  play: highlighted,
};

export const LineNumbers: Story = {
  render: () => (
    <CodeBlock language="ts">
      <CodeBlockContent lineNumbers startLine={12}>
        {code}
      </CodeBlockContent>
    </CodeBlock>
  ),
  play: async (context) => {
    await highlighted(context);
    const content = context.canvasElement.querySelector('[data-slot="code-block-content"]')!;
    await expect(getComputedStyle(content).counterReset).toBe("line 11");
    await expect(getComputedStyle(content.querySelector('[data-slot="code-block-line"]')!, "::before").content).toContain("counter(line)");
  },
};

export const MarkedLines: Story = {
  render: function Marked() {
    const lines = useHighlightedCode('const theme = "brutalista";\nconst theme = "carta";\napply(theme);', "ts");
    return (
      <CodeBlock>
        <CodeBlockContent lineNumbers>
          <CodeBlockLine variant="removed">{lines[0]}</CodeBlockLine>
          <CodeBlockLine variant="added">{lines[1]}</CodeBlockLine>
          <CodeBlockLine variant="highlighted">{lines[2]}</CodeBlockLine>
        </CodeBlockContent>
        <CodeBlockFooter>One line replaced.</CodeBlockFooter>
      </CodeBlock>
    );
  },
  play: async (context) => {
    await highlighted(context);
    const line = (variant: string) => context.canvasElement.querySelector(`[data-variant="${variant}"]`)!;
    await expect(getComputedStyle(line("added"), "::after").content).toBe('"+"');
    await expect(getComputedStyle(line("removed"), "::after").content).toBe('"−"');
    await expect(getComputedStyle(line("highlighted")).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  },
};

export const Small: Story = {
  render: () => (
    <CodeBlock size="sm" language="bash">
      <CodeBlockContent>pnpm add shiki@^4</CodeBlockContent>
      <CodeBlockActions>
        <CodeBlockCopyButton value="pnpm add shiki@^4" />
      </CodeBlockActions>
    </CodeBlock>
  ),
  play: async (context) => {
    await highlighted(context);
    await expect(getComputedStyle(context.canvasElement.querySelector('[data-slot="code-block"]')!).fontSize).toBe("12px");
  },
};

export const Destructive: Story = {
  render: () => (
    <CodeBlock variant="destructive">
      <CodeBlockHeader>
        <CodeBlockTitle>Build failed</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>Error: Cannot find module "shiki"</CodeBlockContent>
    </CodeBlock>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="code-block"]')!;
    const style = getComputedStyle(root);
    await expect(getComputedStyle(within(canvasElement).getByText(/Cannot find module/)).color).toBe(style.color);
    await expect(style.borderTopColor).toBe(style.color);
  },
};

export const Wrap: Story = {
  render: () => (
    <CodeBlock language="json">
      <CodeBlockContent wrap>{`{ "description": "${"A long value that goes on. ".repeat(12)}" }`}</CodeBlockContent>
    </CodeBlock>
  ),
  play: async (context) => {
    await highlighted(context);
    const content = context.canvasElement.querySelector('[data-slot="code-block-content"]')!;
    await expect(content.scrollWidth).toBe(content.clientWidth);
  },
};

export const Copy: Story = {
  ...Default,
  play: async ({ canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await expect(write).toHaveBeenCalledWith(code);
    await expect(await canvas.findByRole("button", { name: "Copied" })).toBeVisible();
    write.mockRestore();
  },
};
