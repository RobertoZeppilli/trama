import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
// Only the story composes the two Blocks: the files of typography do not import app-shell.
import { AppShell } from "../app-shell/app-shell";
import { Typography } from "./typography";

const meta = {
  title: "Blocks/typography",
  component: Typography,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <AppShell>
      <Typography {...args} />
    </AppShell>
  ),
} satisfies Meta<typeof Typography>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the page as it opens.
export const Default: Story = {};

export const Styles: Story = {
  play: async ({ canvasElement }) => {
    // The Block's own article: the shell around it has lists too.
    const article = within(canvasElement).getByRole("article");
    const canvas = within(article);
    const headings = [1, 2, 3].map((level) => canvas.getAllByRole("heading", { level })[0]!);
    const paragraph = article.querySelector("p")!;
    const sizes = [...headings, paragraph].map((element) => parseFloat(getComputedStyle(element).fontSize));
    // Each level is larger than the next one, down to the running text.
    await expect(sizes).toEqual([...new Set(sizes)].sort((a, b) => b - a));
    const lists = canvas.getAllByRole("list");
    await expect(lists.map((list) => getComputedStyle(list).listStyleType)).toEqual(["disc", "decimal"]);
    for (const list of lists) await expect(parseFloat(getComputedStyle(list).paddingInlineStart)).toBeGreaterThan(0);
    const quote = getComputedStyle(canvas.getByRole("blockquote"));
    await expect(parseFloat(quote.borderInlineStartWidth)).toBeGreaterThan(0);
    await expect(parseFloat(quote.paddingInlineStart)).toBeGreaterThan(0);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};
