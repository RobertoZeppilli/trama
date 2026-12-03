import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
// Only the story composes the two Blocks: the files of chat do not import app-shell.
import { AppShell } from "../app-shell/app-shell";
import { Chat } from "./chat";

const meta = {
  title: "Blocks/chat",
  component: Chat,
  parameters: { layout: "fullscreen" },
  // Sending is the consumer's job: here it only keeps the story on the page.
  args: { onSubmit: fn((event) => event.preventDefault()) },
  render: (args) => (
    <AppShell>
      <Chat {...args} />
    </AppShell>
  ),
} satisfies Meta<typeof Chat>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the page as it opens.
export const Default: Story = {};

export const Conversation: Story = {
  play: async ({ canvasElement }) => {
    // One `main`, the SidebarInset of the shell: the Block brings none.
    const main = within(within(canvasElement).getByRole("main"));
    await expect(main.getByRole("heading", { level: 1, name: "Chat" })).toBeVisible();
    const log = main.getByRole("log");
    await expect(within(log).getByText("Thanks, I will read it this afternoon.")).toBeVisible();
    await expect(within(log).getByText("quarterly-report.pdf")).toBeInTheDocument();
    await expect(within(log).getByText("PDF, 1.2 MB")).toBeInTheDocument();
    // The messages scroll inside the Block, which opens at the end: the page does not grow.
    const viewport = main.getByRole("region", { name: "Messages" });
    await expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight);
    await waitFor(() => expect(viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight).toBeLessThan(2));
    await expect(document.documentElement.scrollHeight).toBeLessThanOrEqual(window.innerHeight);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await expect(main.getByRole("textbox", { name: "Message" })).toBeVisible();
  },
};

export const Send: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const send = canvas.getByRole("button", { name: "Send" });
    // An empty message is not sent.
    await userEvent.click(send);
    await expect(args.onSubmit).not.toHaveBeenCalled();
    await userEvent.type(canvas.getByRole("textbox", { name: "Message" }), "See you there.{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
};
