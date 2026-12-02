import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu";

const area = "flex h-32 w-72 items-center justify-center rounded-lg border-ui border-border text-sm";

function Actions(props: Omit<React.ComponentProps<typeof ContextMenu>, "children">) {
  return (
    <ContextMenu {...props}>
      <ContextMenuTrigger tabIndex={0} className={area}>
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel>Document</ContextMenuLabel>
          <ContextMenuItem>
            Rename
            <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled>Archive</ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

const meta = {
  title: "ContextMenu",
  component: ContextMenu,
  // The popup lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" }, layout: "fullscreen" },
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="p-4">
      <Actions {...args} />
    </div>
  ),
};

export const Open: Story = {
  ...Default,
  play: async ({ canvas }) => {
    await userEvent.pointer({ keys: "[MouseRight]", target: canvas.getByText("Right click here") });
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible());
  },
};

export const DestructiveHighlighted: Story = {
  ...Default,
  play: async ({ canvas }) => {
    await userEvent.pointer({ keys: "[MouseRight]", target: canvas.getByText("Right click here") });
    const item = await waitFor(() => screen.getByRole("menuitem", { name: "Delete" }));
    const resting = getComputedStyle(item).color;
    await expect(resting).not.toBe(getComputedStyle(screen.getByRole("menuitem", { name: /^Rename/ })).color);
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(item).toHaveFocus());
    await expect(getComputedStyle(item).backgroundColor).toBe(resting);
  },
};

export const WithSubmenuAndChoices: Story = {
  render: () => (
    <div className="p-4">
      <ContextMenu>
        <ContextMenuTrigger tabIndex={0} className={area}>
          Right click here
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuCheckboxItem defaultChecked>Show grid</ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup defaultValue="name">
            <ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
            <ContextMenuRadioItem value="date">Date</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSub>
            <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Email</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  ),
};

export const ChoicesOpen: Story = {
  ...WithSubmenuAndChoices,
  play: async ({ canvas }) => {
    await userEvent.pointer({ keys: "[MouseRight]", target: canvas.getByText("Right click here") });
    await waitFor(() => expect(screen.getByRole("menuitemcheckbox", { name: "Show grid" })).toHaveAttribute("aria-checked", "true"));
    await userEvent.keyboard("{End}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Share" })).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Email" })).toBeVisible());
  },
};

export const InThemedSubtree: Story = {
  render: () => (
    <div className="p-4" data-theme="neon" data-scheme="dark">
      <div className="bg-background p-4 text-foreground">
        <Actions />
      </div>
    </div>
  ),
};

export const FocusRing: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const trigger = canvas.getByText("Right click here");
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(getComputedStyle(trigger).outlineStyle).toBe("solid");
  },
};
