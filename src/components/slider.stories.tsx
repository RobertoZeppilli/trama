import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slider } from "./slider";

const meta = {
  title: "Slider",
  component: Slider,
  args: { "aria-label": "Volume", defaultValue: 50 },
  decorators: [(Story) => <div className="w-72 p-4"><Story /></div>],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Step: Story = { args: { step: 5 } };

export const Range: Story = { args: { "aria-label": "Price", defaultValue: [20, 80] } };

export const Vertical: Story = {
  args: { orientation: "vertical" },
  decorators: [(Story) => <div className="h-48"><Story /></div>],
};

export const Disabled: Story = { args: { disabled: true } };
