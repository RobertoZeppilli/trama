import { composeStories } from "@storybook/react-vite";
import { within } from "storybook/test";
import { expect, it } from "vitest";
import * as separatorStories from "./separator.stories";
import * as skeletonStories from "./skeleton.stories";
import * as spinnerStories from "./spinner.stories";

const { Vertical } = composeStories(separatorStories);
const { Default: SkeletonDefault } = composeStories(skeletonStories);
const { Default: SpinnerDefault } = composeStories(spinnerStories);

it("Separator orientation=vertical: role separator with aria-orientation vertical", async () => {
  await Vertical.run();
  const el = document.body.querySelector('[data-slot="separator"]')!;
  expect(el.getAttribute("role")).toBe("separator");
  expect(el.getAttribute("aria-orientation")).toBe("vertical");
});

it("Spinner: the status role has an accessible name", async () => {
  await SpinnerDefault.run();
  expect(within(document.body).getByRole("status", { name: "Loading" })).toBeTruthy();
});

it("Skeleton: hidden from screen readers", async () => {
  await SkeletonDefault.run();
  expect(document.body.querySelector('[data-slot="skeleton"]')!.getAttribute("aria-hidden")).toBe("true");
});
