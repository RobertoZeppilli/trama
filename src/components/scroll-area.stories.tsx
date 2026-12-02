import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea, ScrollBar } from "./scroll-area";

const releases = Array.from({ length: 30 }, (_, i) => `v1.${30 - i}.0`);

const meta = {
  title: "ScrollArea",
  component: ScrollArea,
  decorators: [(Story) => <div className="p-4"><Story /></div>],
  render: (args) => (
    <ScrollArea {...args} className="h-48 w-48 rounded-md border-ui border-border">
      <ul className="p-3 text-sm">
        {releases.map((release) => (
          <li key={release} className="py-1">
            {release}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Horizontal: Story = {
  render: () => (
    <ScrollArea className="w-64 rounded-md border-ui border-border">
      <ul className="flex w-max gap-4 p-3 pb-4 text-sm">
        {releases.map((release) => (
          <li key={release}>{release}</li>
        ))}
      </ul>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};

export const NoOverflow: Story = {
  render: () => (
    <ScrollArea className="h-48 w-48 rounded-md border-ui border-border">
      <p className="p-3 text-sm">Short content.</p>
    </ScrollArea>
  ),
};
