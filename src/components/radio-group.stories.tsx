import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldLabel, FieldLegend, FieldSet } from "./field";
import { RadioGroup, RadioGroupItem } from "./radio-group";

const meta = {
  title: "RadioGroup",
  component: RadioGroup,
  args: { "aria-label": "Plan", defaultValue: "free" },
  render: (args) => (
    <RadioGroup {...args} className="p-4">
      <RadioGroupItem value="free" aria-label="Free" />
      <RadioGroupItem value="pro" aria-label="Pro" />
      <RadioGroupItem value="team" aria-label="Team" />
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };

export const InField: Story = {
  render: () => (
    <FieldSet className="p-4">
      <FieldLegend>Plan</FieldLegend>
      <RadioGroup defaultValue="free">
        <Field>
          <FieldLabel className="flex items-center gap-2">
            <RadioGroupItem value="free" /> Free
          </FieldLabel>
        </Field>
        <Field>
          <FieldLabel className="flex items-center gap-2">
            <RadioGroupItem value="pro" /> Pro
          </FieldLabel>
        </Field>
      </RadioGroup>
    </FieldSet>
  ),
};
