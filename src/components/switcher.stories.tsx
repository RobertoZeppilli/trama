import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switcher } from "./switcher";
import { box, Widths } from "./story-widths.fixture";

const meta = { title: "Switcher", component: Switcher } satisfies Meta<typeof Switcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Widths widths={[400, 700]}>
      <Switcher threshold="xl">
        <div className={box}>One</div>
        <div className={box}>Two</div>
        <div className={box}>Three</div>
      </Switcher>
    </Widths>
  ),
};

export const Limit: Story = {
  render: () => (
    <Widths widths={[700]}>
      <Switcher threshold="xl" limit={2}>
        <div className={box}>One</div>
        <div className={box}>Two</div>
        <div className={box}>Three</div>
      </Switcher>
    </Widths>
  ),
};
