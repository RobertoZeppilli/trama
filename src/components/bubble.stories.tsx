import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "./bubble";

const variants = ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const;

const meta = {
  title: "Bubble",
  component: Bubble,
  decorators: [(Story) => <div className="flex max-w-md flex-col gap-6 p-4"><Story /></div>],
  render: (args) => (
    <Bubble {...args}>
      <BubbleContent>I checked the output and removed the stale route.</BubbleContent>
    </Bubble>
  ),
} satisfies Meta<typeof Bubble>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <>
      {variants.map((variant) => (
        <Bubble key={variant} variant={variant}>
          <BubbleContent>This is the {variant} bubble.</BubbleContent>
        </Bubble>
      ))}
    </>
  ),
};

export const Interactive: Story = {
  render: () => (
    <>
      {variants.map((variant) => (
        <Bubble key={variant} variant={variant}>
          <BubbleContent render={<button type="button" />}>Retry as {variant}</BubbleContent>
        </Bubble>
      ))}
    </>
  ),
};

export const Group: Story = {
  render: () => (
    <BubbleGroup>
      <Bubble variant="muted">
        <BubbleContent>Can you check the build?</BubbleContent>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>It passes now.</BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
};

export const Reactions: Story = {
  render: () => (
    <>
      {(["top", "bottom"] as const).map((side) =>
        (["start", "end"] as const).map((align) => (
          <Bubble key={`${side}-${align}`} variant="muted" className="my-2">
            <BubbleContent>
              Reactions on the {side}, at the {align}.
            </BubbleContent>
            <BubbleReactions side={side} align={align}>
              <span role="img" aria-label="Thumbs up">👍</span>
            </BubbleReactions>
          </Bubble>
        )),
      )}
    </>
  ),
};

export const CustomClasses: Story = {
  render: () => (
    <Bubble>
      <BubbleContent className="bg-secondary text-secondary-foreground">Overridden surface.</BubbleContent>
    </Bubble>
  ),
};
