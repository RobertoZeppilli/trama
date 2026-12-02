import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./calendar.stories";

const { Default } = composeStories(stories);

it("Calendar: right arrow moves focus from the focused day to the next one", async () => {
  await Default.run();
  const canvas = within(document.body);
  const day = canvas.getByRole("button", { name: /June 10th, 2026/ });
  await userEvent.click(day);
  expect(day).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  expect(canvas.getByRole("button", { name: /June 11th, 2026/ })).toHaveFocus();
});
