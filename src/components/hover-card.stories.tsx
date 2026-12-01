import type { Meta, StoryObj } from "@storybook/react-vite";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

function Example(props: Omit<React.ComponentProps<typeof HoverCard>, "children">) {
  return (
    <HoverCard {...props}>
      <HoverCardTrigger href="#trama">@trama</HoverCardTrigger>
      <HoverCardContent>
        <p className="font-medium">@trama</p>
        <p className="text-muted-foreground">Themeable React components on Base UI.</p>
      </HoverCardContent>
    </HoverCard>
  );
}

const meta = {
  title: "HoverCard",
  component: HoverCard,
  render: (args) => (
    <div className="p-4">
      <Example {...args} />
    </div>
  ),
  // The popup lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof HoverCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

export const InThemedSubtree: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div className="p-4" data-theme="neon" data-scheme="dark">
      <div className="bg-background p-4 text-foreground">
        <Example {...args} />
      </div>
    </div>
  ),
};
