import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
// Only the story composes the two Blocks: the files of data-table do not import app-shell.
import { AppShell } from "../app-shell/app-shell";
import { DataTable } from "./data-table";

const meta = {
  title: "Blocks/data-table",
  component: DataTable,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <AppShell>
      <DataTable {...args} />
    </AppShell>
  ),
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj<typeof meta>;

// The text of one column of the rows on screen, top to bottom.
const column = (canvasElement: HTMLElement, index: number) =>
  within(canvasElement)
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[index]!.textContent!);

// No play: this is the page as it opens.
export const Default: Story = {};

export const Sorting: Story = {
  play: async ({ canvasElement }) => {
    const main = within(within(canvasElement).getByRole("main"));
    await expect(main.getByRole("heading", { level: 1, name: "Payments" })).toBeVisible();
    const email = main.getByRole("columnheader", { name: "Email" });
    const amount = main.getByRole("columnheader", { name: "Amount" });
    await expect(email).not.toHaveAttribute("aria-sort");
    const unsorted = column(canvasElement, 0);

    await userEvent.click(within(email).getByRole("button", { name: "Email" }));
    await expect(email).toHaveAttribute("aria-sort", "ascending");
    const ascending = column(canvasElement, 0);
    await expect(ascending).toEqual([...ascending].sort());
    await expect(ascending).not.toEqual(unsorted);

    await userEvent.click(within(email).getByRole("button", { name: "Email" }));
    await expect(email).toHaveAttribute("aria-sort", "descending");
    const descending = column(canvasElement, 0);
    await expect(descending).toEqual([...descending].sort().reverse());

    // Numbers start ascending too, and only one column is sorted.
    await userEvent.click(within(amount).getByRole("button", { name: "Amount" }));
    await expect(amount).toHaveAttribute("aria-sort", "ascending");
    await expect(email).not.toHaveAttribute("aria-sort");
    const amounts = column(canvasElement, 2).map((text) => Number(text.replace(/[$,]/g, "")));
    await expect(amounts).toEqual([...amounts].sort((a, b) => a - b));

    const status = main.getByRole("columnheader", { name: "Status" });
    await userEvent.click(within(status).getByRole("button", { name: "Status" }));
    await expect(status).toHaveAttribute("aria-sort", "ascending");
    const statuses = column(canvasElement, 1);
    await expect(statuses).toEqual([...statuses].sort());
  },
};

export const FilterAndPages: Story = {
  play: async ({ canvasElement }) => {
    const main = within(within(canvasElement).getByRole("main"));
    const previous = main.getByRole("button", { name: "Previous" });
    const next = main.getByRole("button", { name: "Next" });
    await expect(main.getByText("Page 1 of 3")).toBeVisible();
    await expect(previous).toBeDisabled();
    const first = column(canvasElement, 0);
    await expect(first).toHaveLength(5);

    await userEvent.click(next);
    await expect(main.getByText("Page 2 of 3")).toBeVisible();
    await expect(column(canvasElement, 0)).not.toEqual(first);
    await userEvent.click(next);
    await expect(next).toBeDisabled();
    await userEvent.click(previous);
    await expect(main.getByText("Page 2 of 3")).toBeVisible();

    // The filter looks at every page and goes back to the first one.
    const filter = main.getByRole("textbox", { name: "Filter by email" });
    await userEvent.type(filter, "GRACE");
    await expect(column(canvasElement, 0)).toEqual(["grace@example.com"]);
    await expect(main.getByText("Page 1 of 1")).toBeVisible();
    await expect(previous).toBeDisabled();
    await expect(next).toBeDisabled();

    await userEvent.clear(filter);
    await userEvent.type(filter, "nobody");
    await expect(main.getByRole("cell", { name: "No results." })).toBeVisible();
    await expect(main.getByText("Page 1 of 1")).toBeVisible();
    await userEvent.clear(filter);
    await expect(column(canvasElement, 0)).toEqual(first);
    // A wide table scrolls inside its container, not the page.
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};
