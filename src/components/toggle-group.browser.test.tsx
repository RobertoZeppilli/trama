import { composeStories } from "@storybook/react-vite";
import { within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./toggle-group.stories";

const { FunctionStyle } = composeStories(stories);

it("ToggleGroup: a style function keeps both the consumer style and the spacing gap", async () => {
  await FunctionStyle.run();
  const group = within(document.body).getByRole("group");
  const style = getComputedStyle(group);
  expect(style.minHeight).toBe("160px");
  expect(style.columnGap).toBe("8px");
});
