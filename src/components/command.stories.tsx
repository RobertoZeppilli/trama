import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { Button } from "./button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./command";

const onSelect = fn();

function Palette(props: Omit<React.ComponentProps<typeof Command>, "children">) {
  return (
    <Command label="Command menu" {...props}>
      <CommandInput placeholder="Type a command or search" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem onSelect={onSelect}>Calendar</CommandItem>
          <CommandItem onSelect={onSelect} keywords={["smile"]}>
            Search emoji
          </CommandItem>
          <CommandItem disabled onSelect={onSelect}>
            Calculator
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem value="profile" onSelect={onSelect}>
            Your account
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={onSelect}>Billing</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

const options = (root: { queryAllByRole: (role: string) => HTMLElement[] }) => root.queryAllByRole("option").map((o) => o.textContent);

const meta = {
  title: "Command",
  component: Command,
  parameters: { a11y: { context: "body" } },
  decorators: [
    (Story) => (
      <div className="max-w-md p-4">
        <Story />
      </div>
    ),
  ],
  beforeEach: () => {
    onSelect.mockClear();
  },
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Palette className="border-ui border-border shadow-md" />,
};

export const Filtering: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Command menu" });
    await userEvent.type(input, "bill");
    await waitFor(() => expect(options(canvas)).toEqual(["Billing"]));
    // A group with nothing left is hidden with its heading, and so is the separator.
    await expect(canvas.getByText("Suggestions")).not.toBeVisible();
    await expect(canvas.getByText("Settings")).toBeVisible();
    await expect(canvas.queryByRole("separator", { hidden: true })).toBeNull();
    await userEvent.clear(input);
    await userEvent.type(input, "smile");
    await waitFor(() => expect(options(canvas)).toEqual(["Search emoji"]));
    // `value` replaces the text of the item as what the query matches.
    await userEvent.clear(input);
    await userEvent.type(input, "profile");
    await waitFor(() => expect(options(canvas)).toEqual(["Your account⌘P"]));
  },
};

export const NoResults: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Command menu" });
    await expect(canvas.queryByText("No results found.")).toBeNull();
    await userEvent.type(input, "zzz");
    await waitFor(() => expect(canvas.getByText("No results found.")).toBeVisible());
    await expect(options(canvas)).toEqual([]);
    await userEvent.clear(input);
    await waitFor(() => expect(canvas.queryByText("No results found.")).toBeNull());
  },
};

export const KeyboardSelection: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Command menu" });
    await userEvent.click(input);
    // The first item is highlighted without touching the arrows, as in cmdk.
    await waitFor(() => expect(canvas.getByRole("option", { name: "Calendar" })).toHaveAttribute("data-highlighted"));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(onSelect).toHaveBeenLastCalledWith("Search emoji");
    // Selecting runs the command: it does not write into the input.
    await expect(input).toHaveValue("");
    await userEvent.click(canvas.getByRole("option", { name: /Your account/ }));
    await expect(onSelect).toHaveBeenLastCalledWith("profile");
    await expect(input).toHaveValue("");
    onSelect.mockClear();
    await userEvent.click(canvas.getByRole("option", { name: "Calculator" }), { pointerEventsCheck: 0 });
    await expect(onSelect).not.toHaveBeenCalled();
  },
};

function Controlled() {
  const [search, setSearch] = useState("cal");
  return (
    <Command label="Files" shouldFilter={false}>
      <CommandInput value={search} onValueChange={(value) => setSearch(value.toUpperCase())} />
      <CommandList>
        <CommandItem>Query: {search}</CommandItem>
        <CommandItem>Unrelated</CommandItem>
      </CommandList>
    </Command>
  );
}

export const ControlledWithoutFiltering: Story = {
  render: () => <Controlled />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Files" });
    await expect(input).toHaveValue("cal");
    await userEvent.type(input, "x");
    await waitFor(() => expect(input).toHaveValue("CALX"));
    await expect(options(canvas)).toEqual(["Query: CALX", "Unrelated"]);
  },
};

function InDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open palette</Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Palette />
      </CommandDialog>
    </>
  );
}

export const Dialog: Story = {
  render: () => <InDialog />,
};

export const DialogOpen: Story = {
  ...Dialog,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open palette" }));
    const dialog = await waitFor(() => screen.getByRole("dialog", { name: "Command Palette" }));
    await expect(dialog).toHaveAccessibleDescription("Search for a command to run...");
    const input = screen.getByRole("combobox", { name: "Command menu" });
    await expect(dialog).toContainElement(input);
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, "bill");
    await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(1));
  },
};
