import { composeStories } from "@storybook/react-vite";
import { waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import * as stories from "./chart.stories";

const { Default } = composeStories(stories);

it("Chart: the legend shows the label of each of the two series in the config, also with the tooltip open", async () => {
  await Default.run();
  // The real pointer over a bar opens the tooltip, which repeats both labels.
  const bar = await waitFor(() => {
    const element = document.querySelector(".recharts-bar-rectangle");
    expect(element).not.toBeNull();
    return element!;
  });
  await userEvent.hover(bar);
  await waitFor(() => expect(document.querySelector('[data-slot="chart-tooltip-content"]')).not.toBeNull());
  // The data keys are lowercase, so the capitalized text can only come from the `ChartConfig`.
  const legend = within(document.querySelector<HTMLElement>('[data-slot="chart-legend-content"]')!);
  await expect.element(legend.getByText("Desktop")).toBeVisible();
  await expect.element(legend.getByText("Mobile")).toBeVisible();
});
