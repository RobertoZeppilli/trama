import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { AppShellFloating } from "./app-shell-floating";

const meta = {
  title: "Blocks/app-shell-floating",
  component: AppShellFloating,
  // The mobile sheet lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof AppShellFloating>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the shell as it opens.
export const Default: Story = {};

export const Landmarks: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toBeVisible();
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(within(nav).getByRole("link", { name: "Dashboard" })).toBeVisible();
    // Floating: the column is a card with a border on every side, away from the page edge.
    const card = nav.closest('[data-slot="sidebar-inner"]')!;
    const style = getComputedStyle(card);
    await expect(style.borderLeftStyle).toBe("solid");
    await expect(style.borderLeftWidth).not.toBe("0px");
    await expect(card.getBoundingClientRect().left).toBe(8);
    await expect(card.getBoundingClientRect().top).toBe(8);
  },
};
