import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const meta = {
  title: "ToggleGroup",
  component: ToggleGroup,
  args: { "aria-label": "Text style", defaultValue: ["bold"] },
  render: (args) => (
    <ToggleGroup className="p-4" {...args}>
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
    </ToggleGroup>
  ),
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Outline: Story = { args: { variant: "outline" } };

export const Multiple: Story = { args: { variant: "outline", multiple: true, defaultValue: ["bold", "italic"] } };

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4 p-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <ToggleGroup key={size} aria-label={size} size={size} variant="outline" defaultValue={["a"]}>
          <ToggleGroupItem value="a">A</ToggleGroupItem>
          <ToggleGroupItem value="b">B</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  ),
};

export const Spacing: Story = { args: { variant: "outline", spacing: 2 } };

export const FunctionStyle: Story = {
  args: { variant: "outline", spacing: 2, style: () => ({ minHeight: "10rem" }) },
};

export const Vertical: Story = { args: { variant: "outline", orientation: "vertical" } };

export const Disabled: Story = { args: { disabled: true } };
