import type { Meta, StoryObj } from "@storybook/react-vite";
import { Grid } from "./grid";
import { box, Widths } from "./story-widths.fixture";

const meta = { title: "Grid", component: Grid } satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Widths widths={[540, 1100]}>
      <Grid min="3xs">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={box}>
            {i + 1}
          </div>
        ))}
      </Grid>
    </Widths>
  ),
};
