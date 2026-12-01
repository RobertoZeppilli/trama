import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldLabel } from "./field";
import { Switch } from "./switch";

const meta = {
  title: "Switch",
  component: Switch,
  args: { "aria-label": "Notifications" },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex items-center gap-4 p-4">
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
      <Switch aria-label="Disabled" disabled />
      <Switch aria-label="Disabled on" disabled defaultChecked />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4 p-4">
      <Switch aria-label="Default" size="default" defaultChecked />
      <Switch aria-label="Small" size="sm" defaultChecked />
    </div>
  ),
};

export const InField: Story = {
  render: () => (
    <Field className="p-4">
      <FieldLabel className="flex items-center gap-2">
        <Switch aria-label={undefined} /> Notifications
      </FieldLabel>
    </Field>
  ),
};
