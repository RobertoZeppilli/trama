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
    await userEvent.click(canvas.getByRole("button", { name: "Verify" }));
    const first = canvas.getByLabelText("Verification code");
    await waitFor(() => expect(first).toHaveAttribute("aria-invalid", "true"));
    const error = canvasElement.querySelector<HTMLElement>('[data-slot="field-error"]')!;
    await expect(error).toBeVisible();
    await expect(error).not.toBeEmptyDOMElement();
    await expect(first).toHaveAccessibleDescription(expect.stringContaining(error.textContent));
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

export const Submit: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByLabelText("Verification code"));
    await userEvent.keyboard("123456");
    await userEvent.click(canvas.getByRole("button", { name: "Verify" }));
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce());
  },
};
