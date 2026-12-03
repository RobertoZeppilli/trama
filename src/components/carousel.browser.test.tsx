import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./carousel.stories";

const { Default } = composeStories(stories);

it("Carousel: a click on CarouselNext makes the second slide the active one", async () => {
  await Default.run();
  const canvas = within(document.body);
  const viewport = document.querySelector('[data-slot="carousel-content"]')!;
  const second = canvas.getByRole("group", { name: "2 of 5" });
  // The active slide is the one that fills the visible window of the carousel.
  const offset = () => Math.abs(second.getBoundingClientRect().right - viewport.getBoundingClientRect().right);
  expect(offset()).toBeGreaterThan(100);
  const next = canvas.getByRole("button", { name: "Next slide" });
  // Enabled once Embla has measured the slides.
  await expect.poll(() => next.getAttribute("aria-disabled")).not.toBe("true");
  await userEvent.click(next);
  await expect.poll(offset, { timeout: 5000 }).toBeLessThan(2);
});
