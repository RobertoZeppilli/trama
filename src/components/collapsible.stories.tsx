import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

const meta = {
  title: "Collapsible",
  component: Collapsible,
  render: (args) => (
    <div className="max-w-md p-4">
      <Collapsible {...args}>
        <CollapsibleTrigger render={<Button variant="outline" />}>Show details</CollapsibleTrigger>
        <CollapsibleContent className="pt-3 text-sm">Shipped on Tuesday.</CollapsibleContent>
      </Collapsible>
    </div>
  ),
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

export const Disabled: Story = { args: { disabled: true } };
