import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

function Example({ side = "right", ...props }: Omit<React.ComponentProps<typeof Sheet>, "children"> & { side?: "top" | "right" | "bottom" | "left" }) {
  return (
    <Sheet {...props}>
      <SheetTrigger>Open sheet</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>Change how your name appears to others.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose>Cancel</SheetClose>
          <SheetClose>Save</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

const meta = {
  title: "Sheet",
  component: Sheet,
  render: (args) => (
    <div className="p-4">
      <Example {...args} />
    </div>
  ),
  // The popup lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

function side(s: "top" | "right" | "bottom" | "left"): Story {
  return {
    args: { defaultOpen: true },
    render: (args) => (
      <div className="p-4">
        <Example {...args} side={s} />
      </div>
    ),
  };
}

export const Top: Story = side("top");
export const Right: Story = side("right");
export const Bottom: Story = side("bottom");
export const Left: Story = side("left");
