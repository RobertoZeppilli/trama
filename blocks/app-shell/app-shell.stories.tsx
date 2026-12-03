import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AppShell } from "./app-shell";

const meta = {
  title: "Blocks/app-shell",
  component: AppShell,
  // The mobile sheet lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the shell as it opens.
export const Default: Story = {};

export const Landmarks: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const main = canvas.getByRole("main");
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await expect(nav).toBeVisible();
    await expect(within(nav).getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(within(main).getByRole("button", { name: "Toggle Sidebar" })).toBeVisible();
    await expect(within(main).getByRole("navigation", { name: "breadcrumb" })).toHaveTextContent("Dashboard");
  },
};

export const Closed: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Main" });
    await userEvent.click(canvas.getByRole("button", { name: "Toggle Sidebar" }));
    // Off canvas: gone from view and from the page's left edge.
    await waitFor(() => expect(nav).not.toBeVisible());
    await waitFor(() => expect(canvas.getByRole("main").getBoundingClientRect().left).toBe(0));
  },
};
