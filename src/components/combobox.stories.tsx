import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "./combobox";

const fruits = ["Apple", "Apricot", "Banana", "Cherry", "Grape", "Mango", "Papaya"];

const options = () => screen.queryAllByRole("option").map((o) => o.textContent);

function List() {
  return (
    <>
      <ComboboxEmpty>No fruit found.</ComboboxEmpty>
      <ComboboxList>
        {(fruit: string) => (
          <ComboboxItem key={fruit} value={fruit}>
            {fruit}
          </ComboboxItem>
        )}
      </ComboboxList>
    </>
  );
}

function Fruits({
  input,
  ...props
}: Omit<React.ComponentProps<typeof Combobox<string>>, "children" | "items"> & { input?: React.ComponentProps<typeof ComboboxInput> }) {
  return (
    <Combobox items={fruits} {...props}>
      <ComboboxInput aria-label="Fruit" placeholder="Search a fruit" {...input} />
      <ComboboxContent>
        <List />
      </ComboboxContent>
    </Combobox>
  );
}

const meta = {
  title: "Combobox",
  component: Combobox,
  // The popup lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" } },
  decorators: [
    (Story) => (
      <div className="w-72 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Fruits />,
};

export const Filtered: Story = {
  ...Default,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Fruit" }), "ch");
    await waitFor(() => expect(options()).toEqual(["Cherry"]));
  },
};

export const NoResults: Story = {
  ...Default,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Fruit" }), "zzz");
    await waitFor(() => expect(screen.getByText("No fruit found.")).toBeVisible());
    await expect(options()).toEqual([]);
  },
};

export const SelectedWithClear: Story = {
  render: () => <Fruits defaultValue="Banana" input={{ showClear: true }} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(input).toHaveValue("Banana");
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(input).toHaveValue(""));
  },
};

export const OpenWithSelection: Story = {
  render: () => <Fruits defaultValue="Banana" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show options" }));
    const selected = await waitFor(() => screen.getByRole("option", { name: "Banana" }));
    await expect(selected).toHaveAttribute("aria-selected", "true");
  },
};

export const Disabled: Story = {
  render: () => <Fruits disabled />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Fruit" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Show options" })).toBeDisabled();
  },
};

export const Invalid: Story = {
  render: () => <Fruits input={{ "aria-invalid": true }} />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("combobox", { name: "Fruit" }).parentElement!;
    const probe = document.createElement("div");
    probe.className = "border-ui border-destructive";
    group.append(probe);
    const destructive = getComputedStyle(probe).borderTopColor;
    probe.remove();
    await expect(getComputedStyle(group).borderTopColor).toBe(destructive);
  },
};

const groups = [
  { value: "Fruit", items: ["Apple", "Banana"] },
  { value: "Vegetable", items: ["Carrot", "Leek"] },
];

export const Grouped: Story = {
  render: () => (
    <Combobox items={groups}>
      <ComboboxInput aria-label="Food" />
      <ComboboxContent>
        <ComboboxEmpty>Nothing found.</ComboboxEmpty>
        <ComboboxList>
          {(group: (typeof groups)[number], index: number) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(food: string) => (
                  <ComboboxItem key={food} value={food}>
                    {food}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
              {index < groups.length - 1 && <ComboboxSeparator />}
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
};

export const GroupedOpen: Story = {
  ...Grouped,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("combobox", { name: "Food" }), "a");
    await waitFor(() => expect(screen.getByRole("group", { name: "Vegetable" })).toBeVisible());
    await expect(options()).toEqual(["Apple", "Banana", "Carrot"]);
  },
};

function ChipsExample() {
  const anchor = useComboboxAnchor();
  return (
    <Combobox items={fruits} multiple defaultValue={["Apple", "Mango"]}>
      <ComboboxChips ref={anchor}>
        <ComboboxValue>
          {(selected: string[]) => selected.map((fruit) => <ComboboxChip key={fruit}>{fruit}</ComboboxChip>)}
        </ComboboxValue>
        <ComboboxChipsInput aria-label="Fruits" />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <List />
      </ComboboxContent>
    </Combobox>
  );
}

export const Multiple: Story = {
  render: () => <ChipsExample />,
};

export const MultipleRemoveAndAdd: Story = {
  ...Multiple,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getAllByRole("button", { name: "Remove" })[0]!);
    await waitFor(() => expect(canvas.queryByText("Apple")).toBeNull());
    await userEvent.type(canvas.getByRole("combobox", { name: "Fruits" }), "ban");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(canvas.getByText("Banana", { selector: "[data-slot=combobox-chip]" })).toBeVisible());
  },
};

export const PopupWithSearch: Story = {
  render: () => (
    <Combobox items={fruits} defaultValue="Cherry">
      <ComboboxTrigger aria-label="Fruit">
        <ComboboxValue />
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" showTrigger={false} className="m-1 w-auto" />
        <List />
      </ComboboxContent>
    </Combobox>
  ),
};

export const PopupWithSearchOpen: Story = {
  ...PopupWithSearch,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Fruit" }));
    const search = await waitFor(() => screen.getByRole("combobox", { name: "Search" }));
    await userEvent.type(search, "man");
    await waitFor(() => expect(options()).toEqual(["Mango"]));
  },
};

export const InThemedSubtree: Story = {
  render: () => (
    <div data-theme="neon" data-scheme="dark">
      <div className="bg-background p-4 text-foreground">
        <Fruits />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Show options" }));
    const list = await waitFor(() => screen.getByRole("listbox"));
    // neon radius is 0.625rem, the default theme of the stories is not neon
    await waitFor(() => expect(getComputedStyle(list).getPropertyValue("--ui-radius").trim()).toBe("0.625rem"));
  },
};

const inputRef = createRef<HTMLInputElement>();

export const FocusRingAndClassName: Story = {
  render: () => <Fruits input={{ ref: inputRef, className: "w-40" }} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await expect(inputRef.current).toBe(input);
    const group = input.parentElement!;
    await expect(group.getBoundingClientRect().width).toBe(160);
    await expect(getComputedStyle(group).outlineStyle).toBe("none");
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(group).outlineStyle).toBe("solid");
  },
};
