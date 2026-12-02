import { composeStories } from "@storybook/react-vite";
import { within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./chart.stories";

const { Default } = composeStories(stories);

it("Chart: the legend shows the label of each of the two series in the config", async () => {
  await Default.run();
  const canvas = within(document.body);
  // The data keys are lowercase, so the capitalized text can only come from the `ChartConfig`.
  await expect.element(await canvas.findByText("Desktop")).toBeVisible();
  await expect.element(await canvas.findByText("Mobile")).toBeVisible();
});
