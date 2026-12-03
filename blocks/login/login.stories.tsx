import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Login } from "./login";

const meta = {
  title: "Blocks/login",
  component: Login,
  parameters: { layout: "fullscreen" },
  // Sending is the consumer's job: here it only keeps the story on the page.
  args: { onSubmit: fn((event) => event.preventDefault()) },
} satisfies Meta<typeof Login>;

export default meta;
type Story = StoryObj<typeof meta>;

// No play: this is the form as it opens.
export const Default: Story = {};

export const TabOrder: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByLabelText("Email");
    await userEvent.tab();
    await expect(email).toHaveFocus();
    await expect(getComputedStyle(email).outlineStyle).not.toBe("none");
    await userEvent.tab();
    await expect(canvas.getByLabelText("Password")).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Log in" })).toHaveFocus();
  },
};

export const EmptySubmit: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
    for (const label of ["Email", "Password"]) {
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
    const email = canvas.getByLabelText<HTMLInputElement>("Email");
    await userEvent.type(email, "ada");
    await userEvent.tab();
    await waitFor(() => expect(email).toHaveAccessibleDescription(email.validationMessage));
    await userEvent.type(email, "@example.com");
    await userEvent.type(canvas.getByLabelText("Password"), "correct horse");
    await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledOnce());
    await expect(email).not.toHaveAttribute("aria-invalid");
  },
};
