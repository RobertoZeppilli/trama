import type { Meta, StoryObj } from "@storybook/react-vite";
import { AspectRatio } from "./aspect-ratio";

const meta = {
  title: "AspectRatio",
  component: AspectRatio,
} satisfies Meta<typeof AspectRatio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="max-w-sm p-4">
      <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">
        16:9
      </AspectRatio>
    </div>
  ),
};

export const Square: Story = {
  render: () => (
    <div className="max-w-40 p-4">
      <AspectRatio className="flex items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">1:1</AspectRatio>
    </div>
  ),
};
