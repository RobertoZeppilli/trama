import type { Meta, StoryObj } from "@storybook/react-vite";
import { DirectionProvider } from "./direction-provider";
import { Slider } from "./slider";

const meta = {
  title: "DirectionProvider",
  component: DirectionProvider,
  args: { direction: "ltr" },
  render: (args) => (
    // The provider only informs Base UI behaviour; `dir` mirrors the layout.
    <div dir={args.direction} className="w-72 p-4">
      <DirectionProvider {...args}>
        <Slider aria-label="Volume" defaultValue={50} />
      </DirectionProvider>
    </div>
  ),
} satisfies Meta<typeof DirectionProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const RightToLeft: Story = { args: { direction: "rtl" } };
