import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Otp } from "./otp";

const meta = {
  title: "Blocks/otp",
  component: Otp,
  parameters: { layout: "fullscreen" },
  // Sending is the consumer's job: here it only keeps the story on the page.
  args: { onSubmit: fn((event) => event.preventDefault()) },
} satisfies Meta<typeof Otp>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the form as it opens.
export const Default: Story = {};

export const EmptySubmit: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getAllByRole("textbox", { name: "Verification code" })[0]!;
    const border = getComputedStyle(first).borderTopColor;
    await userEvent.click(canvas.getByRole("button", { name: "Verify" }));
    const error = await waitFor(() => {
      const element = canvasElement.querySelector<HTMLElement>('[data-slot="field-error"]');
      if (!element?.textContent) throw new Error("no error shown");
      return element;
    });
    await expect(error).toBeVisible();
    await expect(canvas.getByRole("group", { name: "Verification code" })).toHaveAccessibleDescription(error.textContent!);
    // Base UI marks the slots with data-invalid, not aria-invalid: check what is painted.
    await waitFor(() => expect(getComputedStyle(first).borderTopColor).not.toBe(border));
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

export const Submit: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole("textbox", { name: "Verification code" })[0]!);
    await userEvent.keyboard("123456");
    await userEvent.click(canvas.getByRole("button", { name: "Verify" }));
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce());
  },
};
