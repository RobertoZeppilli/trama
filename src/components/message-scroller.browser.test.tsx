import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./message-scroller.stories";

const { Default } = composeStories(stories);

it("MessageScroller: scrolled to the end, it stays at the end when a message arrives", async () => {
  await Default.run();
  const canvas = within(document.body);
  const viewport = document.querySelector<HTMLElement>('[data-slot="message-scroller-viewport"]')!;
  const fromEnd = () => viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
  // The conversation overflows and opens on its last message.
  expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight + 100);
  await expect.poll(fromEnd).toBeLessThan(2);
  const height = viewport.scrollHeight;

  await userEvent.click(canvas.getByRole("button", { name: "Add message" }));

  const added = await canvas.findByText("New message 1");
  expect(viewport.scrollHeight).toBeGreaterThan(height);
  await expect.poll(fromEnd, { timeout: 5000 }).toBeLessThan(2);
  expect(added.getBoundingClientRect().bottom).toBeLessThanOrEqual(viewport.getBoundingClientRect().bottom + 1);
});
