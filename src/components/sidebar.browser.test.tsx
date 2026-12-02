import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import { page, userEvent as realUser } from "vitest/browser";
import * as stories from "./sidebar.stories";

const { Default, Icon, Labelled, LabelledNotCollapsible } = composeStories(stories);

const body = () => within(document.body);
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

it("click on SidebarTrigger collapses the sidebar and Ctrl+B / Cmd+B bring it back", async () => {
  await page.viewport(1280, 900);
  await Default.run();
  const trigger = body().getByRole("button", { name: "Toggle Sidebar" });
  const link = body().getByRole("link", { name: "Home" });
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(link).toBeVisible();

  await userEvent.click(trigger);
  expect(slot("sidebar")).toHaveAttribute("data-state", "collapsed");
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await waitFor(() => expect(link).not.toBeVisible());
  await waitFor(() => expect(slot("sidebar-inset").getBoundingClientRect().left).toBe(0));

  await userEvent.keyboard("{Control>}b{/Control}");
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await waitFor(() => expect(link).toBeVisible());
  await userEvent.keyboard("{Meta>}b{/Meta}");
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

it("the rail toggles the sidebar, also when it is off screen", async () => {
  await page.viewport(1280, 900);
  await Default.run();
  await realUser.click(slot("sidebar-rail"));
  expect(slot("sidebar")).toHaveAttribute("data-state", "collapsed");
  await realUser.click(slot("sidebar-rail"));
  expect(slot("sidebar")).toHaveAttribute("data-state", "expanded");
});

// axe only reports `aria-prohibited-attr` as incomplete on an element with text, so the stories alone don't catch this.
it("on desktop aria-label is not put on an element without a role", async () => {
  await page.viewport(1280, 900);
  for (const story of [Labelled, LabelledNotCollapsible]) {
    await story.run();
    expect(body().getByRole("link", { name: "Home" })).toBeVisible();
    expect(document.querySelector('[aria-label="Main navigation"]')).toBeNull();
  }
});

it("below the mobile breakpoint SidebarTrigger opens the sidebar in a sheet", async () => {
  await page.viewport(375, 800);
  await Default.run();
  const trigger = body().getByRole("button", { name: "Toggle Sidebar" });
  expect(body().queryByRole("dialog")).toBeNull();
  expect(trigger).toHaveAttribute("aria-expanded", "false");

  await userEvent.click(trigger);
  const dialog = await waitFor(() => body().getByRole("dialog", { name: "Sidebar" }));
  expect(within(dialog).getByRole("link", { name: "Home" })).toBeVisible();
  expect(trigger).toHaveAttribute("aria-expanded", "true");

  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

it("collapsed to icons, an item shows a tooltip with its name; expanded it does not", async () => {
  await page.viewport(1280, 900);
  await Icon.run();
  expect(slot("sidebar-container").getBoundingClientRect().width).toBe(48);
  const link = body().getByRole("link", { name: "Home" });
  await realUser.hover(link);
  await waitFor(() => {
    const tip = body().getByRole("tooltip");
    expect(tip).toBeVisible();
    expect(tip.textContent).toBe("Home");
  });
  await realUser.unhover(link);
  await waitFor(() => expect(body().queryByRole("tooltip")).toBeNull());

  await userEvent.click(body().getByRole("button", { name: "Toggle Sidebar" }));
  await waitFor(() => expect(slot("sidebar-container").getBoundingClientRect().width).toBe(256));
  await realUser.hover(link);
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(body().queryByRole("tooltip")).toBeNull();
});
