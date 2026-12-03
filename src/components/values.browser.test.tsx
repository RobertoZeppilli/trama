import { composeStories } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { expect, it } from "vitest";
import * as meterStories from "./meter.stories";
import * as numberFieldStories from "./number-field.stories";
import * as progressStories from "./progress.stories";
import * as sliderStories from "./slider.stories";

const { Step } = composeStories(sliderStories);
const { Default: NumberDefault } = composeStories(numberFieldStories);
const { Default: ProgressDefault } = composeStories(progressStories);
const { Default: MeterDefault } = composeStories(meterStories);

it("Slider step=5 at 50: right arrow moves aria-valuenow to 55", async () => {
  await Step.run();
  const thumb = within(document.body).getByRole("slider");
  expect(thumb).toHaveAttribute("aria-valuenow", "50");
  await userEvent.tab();
  expect(thumb).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  expect(thumb).toHaveAttribute("aria-valuenow", "55");
});

it("NumberField at 1: arrow up shows 2, the increment button shows 3", async () => {
  await NumberDefault.run();
  const input = within(document.body).getByRole("textbox", { name: "Quantity" });
  expect(input).toHaveValue("1");
  await userEvent.click(input);
  await userEvent.keyboard("{ArrowUp}");
  expect(input).toHaveValue("2");
  await userEvent.click(within(document.body).getByRole("button", { name: "Increase" }));
  expect(input).toHaveValue("3");
});

it("Progress value=30: progressbar with aria-valuenow 30", async () => {
  await ProgressDefault.run();
  expect(within(document.body).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "30");
});

it("Meter value=60: meter with aria-valuenow 60", async () => {
  await MeterDefault.run();
  expect(within(document.body).getByRole("meter")).toHaveAttribute("aria-valuenow", "60");
});
