import type { Meta, StoryObj } from "@storybook/react-vite";
import { Split } from "./split";
import { box, Widths } from "./story-widths.fixture";

const meta = { title: "Split", component: Split } satisfies Meta<typeof Split>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Widths widths={[400, 1000]}>
      <Split>
        <div className={box}>Side</div>
        <div className={box}>Main</div>
      </Split>
    </Widths>
  ),
};

export const End: Story = {
  render: () => (
    <Widths widths={[1000]}>
      <Split side="end">
        <div className={box}>Main</div>
        <div className={box}>Side</div>
      </Split>
    </Widths>
  ),
};
