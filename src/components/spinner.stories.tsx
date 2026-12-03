import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./spinner";

const meta = {
  title: "Spinner",
  component: Spinner,
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="p-4">
      <Spinner />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4 p-4">
      <Spinner className="size-4" aria-label="Loading small" />
      <Spinner className="size-6" aria-label="Loading medium" />
      <Spinner className="size-8" aria-label="Loading large" />
    </div>
  ),
};
