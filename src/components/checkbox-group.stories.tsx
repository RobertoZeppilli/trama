import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import { Checkbox } from "./checkbox";
import { CheckboxGroup } from "./checkbox-group";

const meta = {
  title: "CheckboxGroup",
  component: CheckboxGroup,
  args: { "aria-label": "Toppings", defaultValue: ["cheese"] },
  render: (args) => (
    <CheckboxGroup {...args} className="p-4">
      <Checkbox name="cheese" aria-label="Cheese" />
      <Checkbox name="olives" aria-label="Olives" />
    </CheckboxGroup>
  ),
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };

export const ArrayValue: Story = {
  render: () => {
    const [value, setValue] = useState<string[]>([]);
    return (
      <CheckboxGroup aria-label="Toppings" value={value} onValueChange={setValue} className="p-4">
        <Checkbox name="cheese" aria-label="Cheese" />
        <Checkbox name="olives" aria-label="Olives" />
        <output>{JSON.stringify(value)}</output>
      </CheckboxGroup>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Cheese" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Olives" }));
    await expect(canvas.getByRole("status")).toHaveTextContent('["cheese","olives"]');
  },
};
