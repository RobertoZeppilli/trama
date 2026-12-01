import { composeStories } from "@storybook/react-vite";
import { userEvent, waitFor, within } from "storybook/test";
import { expect, it } from "vitest";
import * as popoverStories from "./popover.stories";
import * as tooltipStories from "./tooltip.stories";

const { Default: PopoverDefault } = composeStories(popoverStories);
const { Default: TooltipDefault } = composeStories(tooltipStories);

it("popover: click on the trigger shows the content, Escape closes it and focus returns to the trigger", async () => {
  await PopoverDefault.run();
  const body = within(document.body);
  const trigger = body.getByRole("button", { name: "Open popover" });
  await userEvent.click(trigger);
  const content = await waitFor(() => {
    const el = document.body.querySelector<HTMLElement>("[data-slot=popover-content]");
    expect(el).not.toBeNull();
    expect(el).toBeVisible();
    return el!;
  });
  expect(content.textContent).toContain("Dimensions");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(document.body.querySelector("[data-slot=popover-content]")).toBeNull());
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("tooltip: focus on the trigger shows a tooltip", async () => {
  await TooltipDefault.run();
  await userEvent.tab();
  const tip = await waitFor(() => {
    const el = within(document.body).getByRole("tooltip");
    expect(el).toBeVisible();
    return el;
  });
  expect(tip.textContent).toBe("Add to library");
});
