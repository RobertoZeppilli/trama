import type { Meta, StoryObj } from "@storybook/react-vite";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "./meter";

const meta = {
  title: "Meter",
  component: Meter,
  args: { value: 60 },
  render: (args) => (
    <Meter {...args} className="w-72 p-4">
      <MeterLabel>Storage</MeterLabel>
      <MeterValue />
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  ),
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = { args: { value: 0 } };

export const Full: Story = { args: { value: 100 } };
