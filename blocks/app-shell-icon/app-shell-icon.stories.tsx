import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AppShellIcon } from "./app-shell-icon";

const meta = {
  title: "Blocks/app-shell-icon",
  component: AppShellIcon,
  // The tooltips and the mobile sheet live in portals outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof AppShellIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the shell as it opens.
export const Default: Story = {};

export const Landmarks: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toBeVisible();
    await expect(within(canvas.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Dashboard" })).toBeVisible();
  },
};

export const Collapsed: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await userEvent.click(canvas.getByRole("button", { name: "Toggle Sidebar" }));
    for (const name of ["Dashboard", "Projects", "Team", "Settings"]) {
      const link = within(nav).getByRole("link", { name });
      // Only the icon is left, and the entry stays on screen.
      await waitFor(() => expect(link.getBoundingClientRect().width).toBe(32));
      await expect(link).toBeVisible();
      await userEvent.tab();
      link.focus();
      await waitFor(() => expect(within(document.body).getByRole("tooltip")).toHaveTextContent(name));
    }
  },
};
