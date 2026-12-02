import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteTrigger,
  AutocompleteValue,
} from "./autocomplete";

const tags = ["bug", "docs", "feature", "internal"];

function Tags({
  input,
  ...props
}: Omit<React.ComponentProps<typeof Autocomplete<string>>, "children" | "items"> & {
  input?: React.ComponentProps<typeof AutocompleteInput>;
}) {
  return (
    <Autocomplete items={tags} {...props}>
      <AutocompleteInput aria-label="Tag" placeholder="Type a tag" {...input} />
      <AutocompleteContent>
        <AutocompleteEmpty>No suggestion.</AutocompleteEmpty>
        <AutocompleteList>
          {(tag: string) => (
            <AutocompleteItem key={tag} value={tag}>
              {tag}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  );
}

const meta = {
  title: "Autocomplete",
  component: Autocomplete,
  // The popup lives in a portal outside the story root, so axe has to look at the whole body.
  parameters: { a11y: { context: "body" } },
  decorators: [
    (Story) => (
      <div className="w-72 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Autocomplete>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Tags />,
};

export const FilterAndPick: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Tag" });
    await userEvent.type(input, "do");
    await waitFor(() => expect(screen.queryAllByRole("option").map((o) => o.textContent)).toEqual(["docs"]));
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(input).toHaveValue("docs"));
  },
};

export const FreeText: Story = {
  ...Default,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Tag" });
    await userEvent.type(input, "zzz");
    await waitFor(() => expect(screen.getByText("No suggestion.")).toBeVisible());
    await userEvent.tab();
    await expect(input).toHaveValue("zzz");
  },
};

export const ClearAndTrigger: Story = {
  render: () => <Tags defaultValue="bug" input={{ showClear: true, showTrigger: true }} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Tag" });
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
    await waitFor(() => expect(input).toHaveValue(""));
    await userEvent.click(canvas.getByRole("button", { name: "Show suggestions" }));
    await waitFor(() => expect(screen.getByRole("option", { name: "feature" })).toBeVisible());
  },
};

export const StandaloneParts: Story = {
  render: () => (
    <Autocomplete items={tags} defaultValue="bug">
      <AutocompleteTrigger aria-label="Pick a tag">
        <AutocompleteValue />
      </AutocompleteTrigger>
      <AutocompleteClear aria-label="Reset">Reset</AutocompleteClear>
      <AutocompleteContent>
        <AutocompleteInput aria-label="Search tags" className="m-1 w-auto" />
        <AutocompleteList>
          {(tag: string) => (
            <AutocompleteItem key={tag} value={tag}>
              {tag}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  ),
};

export const Disabled: Story = {
  render: () => <Tags disabled input={{ showTrigger: true }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Tag" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Show suggestions" })).toBeDisabled();
  },
};

const groups = [
  { value: "Type", items: ["bug", "feature"] },
  { value: "Area", items: ["docs", "internal"] },
];

export const GroupedWithStatus: Story = {
  render: () => (
    <Autocomplete items={groups}>
      <AutocompleteInput aria-label="Label" />
      <AutocompleteContent>
        <AutocompleteStatus>4 labels</AutocompleteStatus>
        <AutocompleteList>
          {(group: (typeof groups)[number], index: number) => (
            <AutocompleteGroup key={group.value} items={group.items}>
              <AutocompleteLabel>{group.value}</AutocompleteLabel>
              <AutocompleteCollection>
                {(label: string) => (
                  <AutocompleteItem key={label} value={label}>
                    {label}
                  </AutocompleteItem>
                )}
              </AutocompleteCollection>
              {index < groups.length - 1 && <AutocompleteSeparator />}
            </AutocompleteGroup>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  ),
};

export const GroupedOpen: Story = {
  ...GroupedWithStatus,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Label" }));
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("group", { name: "Area" })).toBeVisible());
    // Base UI writes the status a moment after the popup opens, so that it is announced.
    await waitFor(() => expect(screen.getByText("4 labels")).toBeVisible(), { timeout: 3000 });
  },
};
