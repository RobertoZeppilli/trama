import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
// Only the story composes the two Blocks: the files of settings do not import app-shell.
import { AppShell } from "../app-shell/app-shell";
import { Settings } from "./settings";

const meta = {
  title: "Blocks/settings",
  component: Settings,
  parameters: { layout: "fullscreen" },
  // Sending is the consumer's job: here it only keeps the story on the page.
  args: { onSubmit: fn((event) => event.preventDefault()) },
  render: (args) => (
    <AppShell>
      <Settings {...args} />
    </AppShell>
  ),
} satisfies Meta<typeof Settings>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the page as it opens.
export const Default: Story = {};

export const Layout: Story = {
  play: async ({ canvasElement }) => {
    // One `main`, the SidebarInset of the shell: the Block brings none.
    const main = within(within(canvasElement).getByRole("main"));
    await expect(main.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
    const nav = main.getByRole("navigation", { name: "Settings sections" });
    await expect(within(nav).getAllByRole("link").map((link) => link.textContent)).toEqual(["Profile", "Account", "Notifications"]);
    await expect(within(nav).getByRole("link", { current: "page" })).toHaveTextContent("Profile");
    const form = main.getByRole("form", { name: "Profile" });
    const split = nav.parentElement!;
    // Wide: the navigation is a column beside the form. Narrow: the form goes under it.
    split.style.width = "60rem";
    await expect(form.getBoundingClientRect().left).toBeGreaterThan(nav.getBoundingClientRect().right);
    await expect(form.getBoundingClientRect().top).toBe(nav.getBoundingClientRect().top);
    await expect(nav.getBoundingClientRect().width).toBeLessThan(form.getBoundingClientRect().width);
    split.style.width = "20rem";
    await expect(form.getBoundingClientRect().top).toBeGreaterThan(nav.getBoundingClientRect().bottom);
    await expect(form.getBoundingClientRect().width).toBe(split.getBoundingClientRect().width);
    split.style.width = "";
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const EmptySubmit: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    for (const label of ["Name", "Email"]) {
      const input = canvas.getByLabelText<HTMLInputElement>(label);
      await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
      await expect(input).toHaveAccessibleDescription(input.validationMessage);
      await expect(canvas.getAllByText(input.validationMessage)[0]).toBeVisible();
    }
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

export const Submit: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Bio")).toHaveAccessibleDescription("A few words about you.");
    await userEvent.type(canvas.getByLabelText("Name"), "Ada Lovelace");
    await userEvent.type(canvas.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(canvas.getByLabelText("Bio"), "Writes programs.");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce());
  },
};
