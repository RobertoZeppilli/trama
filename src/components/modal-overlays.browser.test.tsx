import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import * as alertDialogStories from "./alert-dialog.stories";
import * as sheetStories from "./sheet.stories";

const { Default: SheetDefault } = composeStories(sheetStories);
const { Default: AlertDefault, Destructive } = composeStories(alertDialogStories);

it("alert dialog: action and cancel take the variant and size of Button", async () => {
  await Destructive.run();
  const dialog = await waitFor(() => within(document.body).getByRole("alertdialog"));
  const action = within(dialog).getByRole("button", { name: "Delete" });
  const cancel = within(dialog).getByRole("button", { name: "Cancel" });
  const probe = dialog.appendChild(document.createElement("div"));
  probe.style.backgroundColor = "var(--ui-destructive)";
  const destructive = getComputedStyle(probe).backgroundColor;
  probe.remove();
  expect(getComputedStyle(action).backgroundColor).toBe(destructive);
  // ghost has no background of its own; lg is h-9
  expect(getComputedStyle(cancel).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  expect(getComputedStyle(action).height).toBe("36px");
  expect(getComputedStyle(cancel).height).toBe("36px");
});

it("sheet: repeated Tab keeps focus inside it, Escape closes it and focus returns to the trigger", async () => {
  await SheetDefault.run();
  const trigger = within(document.body).getByRole("button", { name: "Open sheet" });
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  const sheet = await waitFor(() => within(document.body).getByRole("dialog"));
  for (let i = 0; i < 6; i++) {
    await userEvent.tab();
    await waitFor(() => expect(sheet.contains(document.activeElement), String(document.activeElement?.outerHTML.slice(0, 200))).toBe(true));
  }
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("alert dialog: has role alertdialog with its title as name and its text as description", async () => {
  await AlertDefault.run();
  await userEvent.click(within(document.body).getByRole("button", { name: "Delete account" }));
  const dialog = await waitFor(() => within(document.body).getByRole("alertdialog", { name: "Delete your account?" }));
  expect(dialog).toHaveAccessibleDescription("This removes your data for good and can't be undone.");
});
