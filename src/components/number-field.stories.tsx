import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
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

export const BorderWidth: Story = {
  globals: { uiTheme: "brutalista" },
  play: async ({ canvas }) => {
    const root = document.documentElement;
    const initial = root.dataset.theme;
    const input = canvas.getByRole("textbox", { name: "Quantity" });
    try {
      for (const theme of ["brutalista", "neon", "carta"]) {
        root.dataset.theme = theme;
        const style = getComputedStyle(input);
        const width = style.getPropertyValue("--ui-border-width").trim();
        await expect(style.borderTopWidth, theme).toBe(width);
        await expect(style.borderBottomWidth, theme).toBe(width);
      }
    } finally {
      root.dataset.theme = initial;
    }
  },
};

export const MinMax: Story = { args: { min: 0, max: 10, defaultValue: 10 } };

export const Disabled: Story = { args: { disabled: true } };
