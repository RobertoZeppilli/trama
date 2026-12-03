import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import * as comboboxStories from "./combobox.stories";
import * as commandStories from "./command.stories";

const { Default: ComboboxDefault } = composeStories(comboboxStories);
const { Default: CommandDefault, Dialog: CommandInDialog } = composeStories(commandStories);

const body = () => within(document.body);
const options = () => body().queryAllByRole("option").map((o) => o.textContent);

it("combobox: typing filters the options, ArrowDown and Enter choose one", async () => {
  await ComboboxDefault.run();
  const input = body().getByRole("combobox", { name: "Fruit" });
  await userEvent.type(input, "ap");
  await waitFor(() => expect(options()).toEqual(["Apple", "Apricot", "Grape", "Papaya"]));
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await waitFor(() => expect(body().queryByRole("listbox")).toBeNull());
  expect(input).toHaveValue("Apple");
});

it("command: CommandEmpty shows only when no item matches the typed text", async () => {
  await CommandDefault.run();
  const input = body().getByRole("combobox", { name: "Command menu" });
  expect(body().queryByText("No results found.")).toBeNull();
  await userEvent.type(input, "cal");
  await waitFor(() => expect(options()).toEqual(["Calendar", "Calculator"]));
  expect(body().queryByText("No results found.")).toBeNull();
  await userEvent.type(input, "zzz");
  await waitFor(() => expect(body().getByText("No results found.")).toBeVisible());
  expect(options()).toEqual([]);
});

it("command dialog: opens in a dialog and Escape closes it", async () => {
  await CommandInDialog.run();
  await userEvent.click(body().getByRole("button", { name: "Open palette" }));
  const dialog = await waitFor(() => body().getByRole("dialog", { name: "Command Palette" }));
  expect(dialog).toHaveAttribute("data-slot", "command-dialog");
  await waitFor(() => expect(body().getByRole("combobox", { name: "Command menu" })).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
});
