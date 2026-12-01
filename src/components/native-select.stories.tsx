import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldLabel } from "./field";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "./native-select";

const meta = {
  title: "NativeSelect",
  component: NativeSelect,
  args: { "aria-label": "Fruit" },
  render: (args) => (
    <div className="w-56 p-4">
      <NativeSelect {...args}>
        <NativeSelectOption value="apple">Apple</NativeSelectOption>
        <NativeSelectOption value="pear">Pear</NativeSelectOption>
        <NativeSelectOptGroup label="Citrus">
          <NativeSelectOption value="lemon">Lemon</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </div>
  ),
} satisfies Meta<typeof NativeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: "sm" } };

export const Disabled: Story = { args: { disabled: true } };

export const InField: Story = {
  render: () => (
    <Field className="w-56 p-4">
      <FieldLabel>Fruit</FieldLabel>
      <NativeSelect>
        <NativeSelectOption value="apple">Apple</NativeSelectOption>
        <NativeSelectOption value="pear">Pear</NativeSelectOption>
      </NativeSelect>
    </Field>
  ),
};
