import { composeStories } from "@storybook/react-vite";
import { within } from "storybook/test";
import { expect, it } from "vitest";
import * as breadcrumbStories from "./breadcrumb.stories";
import * as emptyStories from "./empty.stories";
import * as itemStories from "./item.stories";
import * as paginationStories from "./pagination.stories";
import * as tableStories from "./table.stories";

const { Default: BreadcrumbDefault, CustomLink } = composeStories(breadcrumbStories);
const { Default: EmptyDefault } = composeStories(emptyStories);
const { Group } = composeStories(itemStories);
const { Default: PaginationDefault } = composeStories(paginationStories);
const { Default: TableDefault } = composeStories(tableStories);

const body = () => within(document.body);
const bySlot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);

it("breadcrumb: a named navigation whose last entry is the current page", async () => {
  await BreadcrumbDefault.run();
  const nav = body().getByRole("navigation", { name: "breadcrumb" });
  const entries = within(nav).getAllByRole("listitem");
  const last = entries.at(-1)!;
  expect(last).toHaveTextContent("Breadcrumb");
  expect(last.querySelector("[aria-current]")).toHaveAttribute("aria-current", "page");
  expect(nav.querySelectorAll("[aria-current]")).toHaveLength(1);
});

it("breadcrumb: render swaps the link element and keeps slot and classes", async () => {
  await CustomLink.run();
  const link = body().getByRole("link", { name: "Home" });
  expect(link).toHaveAttribute("data-slot", "breadcrumb-link");
  expect(link).toHaveAttribute("data-router", "yes");
});

it("pagination: a named navigation whose active link is the current page", async () => {
  await PaginationDefault.run();
  const nav = body().getByRole("navigation", { name: "pagination" });
  expect(within(nav).getByRole("link", { name: "2" })).toHaveAttribute("aria-current", "page");
  expect(nav.querySelectorAll("[aria-current]")).toHaveLength(1);
  expect(within(nav).getByRole("link", { name: "Go to previous page" })).toBeVisible();
  expect(within(nav).getByRole("link", { name: "Go to next page" })).toBeVisible();
  expect(within(nav).getByText("More pages")).toBeInTheDocument();
});

it("table: a table with column headers and a caption as its name", async () => {
  await TableDefault.run();
  const table = body().getByRole("table", { name: "Recent invoices" });
  expect(within(table).getAllByRole("columnheader").map((th) => th.textContent)).toEqual(["Invoice", "Status", "Method", "Amount"]);
  expect(within(table).getByRole("cell", { name: "INV-001" })).toBeVisible();
});

it("empty: shows title, description and actions", async () => {
  await EmptyDefault.run();
  expect(bySlot("empty-title")).toHaveTextContent("No projects yet");
  expect(bySlot("empty-description")).toBeVisible();
  expect(body().getByRole("button", { name: "Create project" })).toBeVisible();
});

it("item: a group renders every item with its separator, and a link item is a link", async () => {
  await Group.run();
  expect(document.querySelectorAll('[data-slot="item"]')).toHaveLength(2);
  expect(bySlot("item-separator")).toHaveAttribute("role", "separator");
  expect(body().getByRole("link", { name: /Grace Hopper/ })).toHaveAttribute("data-slot", "item");
});
