import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import * as contextMenuStories from "./context-menu.stories";
import * as menubarStories from "./menubar.stories";
import * as navigationMenuStories from "./navigation-menu.stories";

const { Default: ContextMenuDefault, InThemedSubtree: ContextMenuThemed } = composeStories(contextMenuStories);
const { Default: MenubarDefault } = composeStories(menubarStories);
const { Default: NavigationDefault, InThemedSubtree: NavigationThemed } = composeStories(navigationMenuStories);

const body = () => within(document.body);

const rightClick = () => userEvent.pointer({ keys: "[MouseRight]", target: body().getByText("Right click here") });

it("context menu: right click on the trigger shows the menu", async () => {
  await ContextMenuDefault.run();
  expect(body().queryByRole("menu")).toBeNull();
  await rightClick();
  await waitFor(() => expect(body().getByRole("menu")).toBeVisible());
});

it("menubar: ArrowRight moves focus from the first menu to the second", async () => {
  await MenubarDefault.run();
  await userEvent.tab();
  expect(body().getByRole("menuitem", { name: "File" })).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  await waitFor(() => expect(body().getByRole("menuitem", { name: "Edit" })).toHaveFocus());
});

it("menubar: with a menu open, ArrowRight opens the next one", async () => {
  await MenubarDefault.run();
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await waitFor(() => expect(body().getByRole("menuitem", { name: /^New/ })).toHaveFocus());
  await userEvent.keyboard("{ArrowRight}");
  await waitFor(() => expect(body().getByRole("menuitem", { name: "Undo" })).toBeVisible());
});

it("navigation menu: Enter on a trigger shows its content, and Tab reaches the first link", async () => {
  await NavigationDefault.run();
  expect(body().queryByRole("link", { name: "Editor" })).toBeNull();
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  const link = await waitFor(() => body().getByRole("link", { name: "Editor" }));
  await waitFor(() => expect(link).toBeVisible());
  expect(link.getBoundingClientRect().height).toBeGreaterThan(0);
  await userEvent.tab();
  await waitFor(() => expect(link).toHaveFocus());
});

// neon radius is 0.625rem, brutalista is 0rem
it.each([
  ["context menu", ContextMenuThemed, rightClick, "menu"],
  ["navigation menu", NavigationThemed, async () => {}, "link"],
] as const)("%s: the portaled popup takes the theme of the subtree it opens from", async (_, Story, open, role) => {
  document.documentElement.dataset.theme = "brutalista";
  try {
    await Story.run();
    await open();
    const popup = await waitFor(() => body().getByRole(role));
    await waitFor(() => expect(getComputedStyle(popup).getPropertyValue("--ui-radius").trim()).toBe("0.625rem"));
  } finally {
    delete document.documentElement.dataset.theme;
  }
});
