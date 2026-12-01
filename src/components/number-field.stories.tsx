import type { Meta, StoryObj } from "@storybook/react-vite";
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from "./number-field";

const meta = {
  title: "NumberField",
  component: NumberField,
  args: { defaultValue: 1 },
  render: (args) => (
    <NumberField {...args} className="p-4">
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput aria-label="Quantity" />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  ),
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MinMax: Story = { args: { min: 0, max: 10, defaultValue: 10 } };

export const Disabled: Story = { args: { disabled: true } };
