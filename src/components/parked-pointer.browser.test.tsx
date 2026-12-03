import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { userEvent as realUser } from "vitest/browser";
import { expect, it } from "vitest";
import * as stories from "./menu.stories";

const { WithSubmenu } = composeStories(stories);

it("a real hover parks the cursor over the Share SubTrigger", async () => {
  await WithSubmenu.run();
  const screen = within(document.body);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await realUser.hover(await screen.findByRole("menuitem", { name: "Share" }));
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Share" })).toBeNull());
});

it("the next test opens the menu from the keyboard and Rename gets the focus, not the item under the cursor", async () => {
  await WithSubmenu.run();
  const screen = within(document.body);
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(screen.getByRole("menuitem", { name: /^Rename/ })).toHaveFocus(), { timeout: 5000 });
});
