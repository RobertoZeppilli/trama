import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
// Only the story composes the two Blocks: the files of dashboard do not import app-shell.
import { AppShell } from "../app-shell/app-shell";
import { Dashboard } from "./dashboard";

const meta = {
  title: "Blocks/dashboard",
  component: Dashboard,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <AppShell>
      <Dashboard {...args} />
    </AppShell>
  ),
} satisfies Meta<typeof Dashboard>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the page as it opens.
export const Default: Story = {};

export const Content: Story = {
  play: async ({ canvasElement }) => {
    // One `main`, the SidebarInset of the shell: the Block brings none.
    const main = within(within(canvasElement).getByRole("main"));
    await expect(main.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
    for (const text of ["$45,231", "1,210", "573"]) await expect(main.getByText(text)).toBeVisible();
    const bars = await waitFor(() => {
      const found = canvasElement.querySelectorAll(".recharts-bar-rectangle path");
      if (found.length !== 6) throw new Error(`expected 6 bars, found ${found.length}`);
      return [...found];
    });
    for (const bar of bars) {
      await expect(bar.getBoundingClientRect().height).toBeGreaterThan(0);
      await expect(getComputedStyle(bar).fill).not.toBe("rgb(0, 0, 0)");
    }
    const table = main.getByRole("table", { name: "Recent orders" });
    await expect(within(table).getAllByRole("row")).toHaveLength(5);
    await expect(within(table).getByRole("row", { name: "Ada Rossi Paid $250.00" })).toBeVisible();
    // Nothing pushes the page sideways.
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};
