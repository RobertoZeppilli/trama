import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./radio-group.stories";

const { Default } = composeStories(stories);

it("RadioGroup: focus on the first radio, arrow down selects the second and moves focus to it", async () => {
  await Default.run();
  const [first, second] = within(document.body).getAllByRole("radio");
  first!.focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(second).toBeChecked();
  expect(second).toHaveFocus();
});
