import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { AppShellInset } from "./app-shell-inset";

const meta = {
  title: "Blocks/app-shell-inset",
  component: AppShellInset,
  // The mobile sheet lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof AppShellInset>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the shell as it opens.
export const Default: Story = {};

export const Landmarks: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const main = canvas.getByRole("main");
    await expect(within(canvas.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Dashboard" })).toBeVisible();
    // Inset: the page is a bordered frame, detached from the edges. The radius is the theme's, and may be zero.
    const style = getComputedStyle(main);
    await expect(style.marginTop).toBe("8px");
    await expect(style.marginRight).toBe("8px");
    await expect(style.borderTopStyle).toBe("solid");
    await expect(style.borderTopWidth).not.toBe("0px");
  },
};
