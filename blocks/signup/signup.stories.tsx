import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Signup } from "./signup";

const meta = {
  title: "Blocks/signup",
  component: Signup,
  parameters: { layout: "fullscreen" },
  // Sending is the consumer's job: here it only keeps the story on the page.
  args: { onSubmit: fn((event) => event.preventDefault()) },
} satisfies Meta<typeof Signup>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the form as it opens.
export const Default: Story = {};

export const EmptySubmit: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Sign up" }));
    for (const label of ["Name", "Email", "Password"]) {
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
    await userEvent.type(canvas.getByLabelText("Name"), "Ada Lovelace");
    await userEvent.type(canvas.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(canvas.getByLabelText("Password"), "correct horse");
    await userEvent.click(canvas.getByRole("button", { name: "Sign up" }));
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce());
  },
};
