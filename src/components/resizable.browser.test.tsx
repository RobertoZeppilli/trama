import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./resizable.stories";

const { Default } = composeStories(stories);

it("ResizableHandle: with the focus on it, right arrow widens the first panel", async () => {
  await Default.run();
  const handle = within(document.body).getByRole("separator", { name: "Resize panels" });
  const first = document.querySelector('[data-slot="resizable-panel"]')!;
  const width = () => first.getBoundingClientRect().width;
  const before = width();
  handle.focus();
  expect(handle).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(width).toBeGreaterThan(before + 1);
});
