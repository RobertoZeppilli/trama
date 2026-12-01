import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./toolbar.stories";

const { Default } = composeStories(stories);

it("Toolbar: right arrow moves focus to the next button", async () => {
  await Default.run();
  const [first, second] = within(document.body).getAllByRole("button");
  await userEvent.tab();
  expect(first).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  expect(second).toHaveFocus();
});
