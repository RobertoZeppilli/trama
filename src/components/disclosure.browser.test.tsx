import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import * as accordionStories from "./accordion.stories";
import * as collapsibleStories from "./collapsible.stories";
import * as tabsStories from "./tabs.stories";

const { Default: AccordionDefault } = composeStories(accordionStories);
const { Default: CollapsibleDefault } = composeStories(collapsibleStories);
const { Default: TabsDefault, Line, Vertical } = composeStories(tabsStories);

const body = () => within(document.body);

it("accordion: clicking a trigger sets aria-expanded and shows its panel", async () => {
  await AccordionDefault.run();
  const trigger = body().getByRole("button", { name: "Is it accessible?" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(body().queryByText("Yes. It follows the WAI-ARIA pattern.")).toBeNull();
  await userEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  const panel = body().getByRole("region", { name: "Is it accessible?" });
  await waitFor(() => expect(panel.getBoundingClientRect().height).toBeGreaterThan(0));
  expect(within(panel).getByText("Yes. It follows the WAI-ARIA pattern.")).toBeVisible();
});

it("collapsible: clicking the trigger sets aria-expanded and shows the content", async () => {
  await CollapsibleDefault.run();
  const trigger = body().getByRole("button", { name: "Show details" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(body().queryByText("Shipped on Tuesday.")).toBeNull();
  await userEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(body().getByText("Shipped on Tuesday.")).toBeVisible();
});

it("tabs: arrow right from the first tab selects the second and shows its panel", async () => {
  await TabsDefault.run();
  const first = body().getByRole("tab", { name: "Account" });
  const second = body().getByRole("tab", { name: "Password" });
  await userEvent.tab();
  expect(first).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  await waitFor(() => expect(second).toHaveAttribute("aria-selected", "true"));
  expect(second).toHaveFocus();
  expect(first).toHaveAttribute("aria-selected", "false");
  await waitFor(() => expect(body().getByRole("tabpanel", { name: "Password" })).toBeVisible());
  // The old panel leaves the DOM a moment after the new one shows.
  await waitFor(() => expect(body().queryByRole("tabpanel", { name: "Account" })).toBeNull());
});

it("tabs: the line variant marks the active tab with an underline instead of a filled list", async () => {
  await Line.run();
  const list = body().getByRole("tablist");
  expect(getComputedStyle(list).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  expect(getComputedStyle(body().getByRole("tab", { name: "Account" }), "::after").opacity).toBe("1");
  expect(getComputedStyle(body().getByRole("tab", { name: "Password" }), "::after").opacity).toBe("0");
});

it("tabs: vertical orientation stacks the tabs beside the panel and moves with arrow down", async () => {
  await Vertical.run();
  const first = body().getByRole("tab", { name: "Account" });
  const second = body().getByRole("tab", { name: "Password" });
  expect(second.getBoundingClientRect().top).toBeGreaterThanOrEqual(first.getBoundingClientRect().bottom);
  const panel = body().getByRole("tabpanel");
  expect(panel.getBoundingClientRect().left).toBeGreaterThanOrEqual(body().getByRole("tablist").getBoundingClientRect().right);
  await userEvent.tab();
  await userEvent.keyboard("{ArrowDown}");
  await waitFor(() => expect(second).toHaveAttribute("aria-selected", "true"));
});
