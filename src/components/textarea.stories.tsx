import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import { Textarea } from "./textarea";

const meta = {
  title: "Textarea",
  component: Textarea,
  args: { "aria-label": "Message", placeholder: "Write a message" },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };

export const InField: Story = {
  render: () => (
    <Field className="w-72 p-4">
      <FieldLabel>Message</FieldLabel>
      <Textarea />
      <FieldDescription>Up to a few lines.</FieldDescription>
    </Field>
  ),
};

export const WithError: Story = {
  render: () => (
    <Field invalid className="w-72 p-4">
      <FieldLabel>Message</FieldLabel>
      <Textarea defaultValue="Hi" />
      <FieldError match>Write at least 10 characters.</FieldError>
    </Field>
  ),
};
