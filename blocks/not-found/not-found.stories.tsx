import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { NotFound } from "./not-found";

const meta = {
  title: "Blocks/not-found",
  component: NotFound,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NotFound>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the page as it opens.
export const Default: Story = {};

export const Centered: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const main = canvas.getByRole("main").getBoundingClientRect();
    const title = canvas.getByRole("heading", { level: 1, name: "Page not found" });
    const description = canvas.getByText("The page you are looking for does not exist or has moved.");
    const back = canvas.getByRole("link", { name: "Back to home" });
    await expect(description).toBeVisible();
    await expect(back).toHaveAttribute("href", "/");
    // Painted as a button, not as a bare link.
    await expect(getComputedStyle(back).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    // The page fills the screen and the content sits in its middle.
    await expect(main.height).toBeGreaterThanOrEqual(window.innerHeight);
    const top = title.getBoundingClientRect().top;
    const bottom = back.getBoundingClientRect().bottom;
    await expect(Math.abs((top + bottom) / 2 - (main.top + main.bottom) / 2)).toBeLessThan(2);
    for (const element of [title, description, back]) {
      const box = element.getBoundingClientRect();
      await expect(Math.abs((box.left + box.right) / 2 - (main.left + main.right) / 2)).toBeLessThan(2);
    }
  },
};
