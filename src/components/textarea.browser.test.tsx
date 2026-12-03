import { composeStories } from "@storybook/react-vite";
import { within } from "storybook/test";
import { expect, it } from "vitest";
import * as stories from "./textarea.stories";

const { InField } = composeStories(stories);

it("Textarea inside a Field with a label: getByLabelText finds it", async () => {
  await InField.run();
  const textarea = within(document.body).getByLabelText("Message");
  expect(textarea.tagName).toBe("TEXTAREA");
});
