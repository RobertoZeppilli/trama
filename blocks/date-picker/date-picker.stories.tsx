import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
// Only the story composes the two Blocks: the files of date-picker do not import app-shell.
import { AppShell } from "../app-shell/app-shell";
import { DatePicker } from "./date-picker";

const meta = {
  title: "Blocks/date-picker",
  component: DatePicker,
  parameters: { layout: "fullscreen" },
  args: { selected: undefined, onSelect: fn() },
  // The date belongs to the consumer: the story holds it.
  render: function Controlled(args) {
    const [date, setDate] = useState(args.selected);
    return (
      <AppShell>
        <DatePicker
          {...args}
          selected={date}
          onSelect={(next) => {
            args.onSelect(next);
            setDate(next);
          }}
        />
      </AppShell>
    );
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the page as it opens.
export const Default: Story = {};

export const Pick: Story = {
  // A fixed date keeps the story, and its axe run on the open calendar, on the same month.
  args: { selected: new Date(2026, 5, 10) },
  play: async ({ args, canvasElement }) => {
    const main = within(within(canvasElement).getByRole("main"));
    await expect(main.getByRole("heading", { level: 1, name: "Date picker" })).toBeVisible();
    await userEvent.click(main.getByRole("button", { name: "June 10, 2026" }));
    // The popup is in a portal, outside the canvas.
    const popup = within(await within(document.body).findByRole("dialog", { name: "Choose a date" }));
    await expect(popup.getByRole("grid", { name: "June 2026" })).toBeVisible();
    await userEvent.click(popup.getByRole("button", { name: /June 17, 2026/ }));
    await expect(args.onSelect).toHaveBeenLastCalledWith(new Date(2026, 5, 17));
    await waitFor(() => expect(main.getByRole("button", { name: "June 17, 2026" })).toBeVisible());
  },
};

export const Empty: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", { name: "Pick a date" });
    await userEvent.click(trigger);
    const popup = within(await within(document.body).findByRole("dialog", { name: "Choose a date" }));
    await expect(popup.getByRole("grid")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    await expect(trigger).toHaveTextContent("Pick a date");
  },
};
