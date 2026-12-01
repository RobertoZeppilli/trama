import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./toggle.stories";

const { Default } = composeStories(stories);

it("Toggle: click turns aria-pressed to true", async () => {
  await Default.run();
  const toggle = within(document.body).getByRole("button");
  expect(toggle).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-pressed", "true");
});
