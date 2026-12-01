import type { Meta, StoryObj } from "@storybook/react-vite";
import { Toggle } from "./toggle";

const meta = {
  title: "Toggle",
  component: Toggle,
  args: { "aria-label": "Bold", children: "B" },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex items-center gap-4 p-4">
      <Toggle aria-label="Default">Default</Toggle>
      <Toggle aria-label="Outline" variant="outline">
        Outline
      </Toggle>
      <Toggle aria-label="Outline pressed" variant="outline" defaultPressed>
        Pressed
      </Toggle>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4 p-4">
      <Toggle aria-label="Small" size="sm" variant="outline">
        Small
      </Toggle>
      <Toggle aria-label="Default" variant="outline">
        Default
      </Toggle>
      <Toggle aria-label="Large" size="lg" variant="outline">
        Large
      </Toggle>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="flex items-center gap-4 p-4">
      <Toggle aria-label="Disabled" disabled>
        Disabled
      </Toggle>
      <Toggle aria-label="Disabled pressed" disabled defaultPressed>
        Pressed
      </Toggle>
    </div>
  ),
};
