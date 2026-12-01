import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./switch.stories";

const { Default } = composeStories(stories);

it("Switch: Space turns aria-checked to true", async () => {
  await Default.run();
  const toggle = within(document.body).getByRole("switch");
  expect(toggle).toHaveAttribute("aria-checked", "false");
  await userEvent.tab();
  expect(toggle).toHaveFocus();
  await userEvent.keyboard(" ");
  expect(toggle).toHaveAttribute("aria-checked", "true");
});
