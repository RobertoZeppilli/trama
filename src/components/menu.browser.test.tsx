import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./menu.stories";

const { Default, InThemedSubtree, WithSubmenu, WithCheckboxItem } = composeStories(stories);

it("SubTrigger: ArrowRight opens the SubContent with focus on its first item, ArrowLeft closes it", async () => {
  await WithSubmenu.run();
  const screen = within(document.body);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  // The accessible name includes the shortcut hint.
  // Opening the menu and moving focus into it can take more than the default 1000 ms on a headless CI runner.
  await waitFor(() => expect(screen.getByRole("menuitem", { name: /^Rename/ })).toHaveFocus(), { timeout: 5000 });
  await userEvent.keyboard("{ArrowDown}");
  const subTrigger = screen.getByRole("menuitem", { name: "Share" });
  await waitFor(() => expect(subTrigger).toHaveFocus());
  await userEvent.keyboard("{ArrowRight}");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: "Email" })).toHaveFocus());
  await userEvent.keyboard("{ArrowLeft}");
  await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Email" })).toBeNull());
  await waitFor(() => expect(subTrigger).toHaveFocus());
});

it("CheckboxItem: Enter flips aria-checked to true", async () => {
  await WithCheckboxItem.run();
  const screen = within(document.body);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  const item = await waitFor(() => screen.getByRole("menuitemcheckbox", { name: "Show grid" }));
  expect(item).toHaveAttribute("aria-checked", "false");
  await waitFor(() => expect(item).toHaveFocus());
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(item).toHaveAttribute("aria-checked", "true"));
});

it("menu opened from the keyboard: ArrowDown then Enter activates the item and closes the menu, focus returns to the trigger", async () => {
  await Default.run();
  const trigger = within(document.body).getByRole("button", { name: "Actions" });
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(within(document.body).getByRole("menuitem", { name: "Rename" })).toHaveFocus());
  await userEvent.keyboard("{ArrowDown}");
  await waitFor(() => expect(within(document.body).getByRole("menuitem", { name: "Duplicate" })).toHaveFocus());
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(within(document.body).queryByRole("menu")).toBeNull());
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("the portaled popup takes the theme of the subtree it opens from", async () => {
  document.documentElement.dataset.theme = "brutalista";
  try {
    await InThemedSubtree.run();
    const popup = await waitFor(() => within(document.body).getByRole("menu"));
    // neon radius is 0.625rem, brutalista is 0rem
    expect(getComputedStyle(popup).getPropertyValue("--ui-radius").trim()).toBe("0.625rem");
  } finally {
    delete document.documentElement.dataset.theme;
  }
});
