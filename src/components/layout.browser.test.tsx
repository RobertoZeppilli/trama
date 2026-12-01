import { composeStories } from "@storybook/react-vite";
import { expect, it } from "vitest";
import * as grid from "./grid.stories";
import * as split from "./split.stories";
import * as switcher from "./switcher.stories";

// 1rem is 16px in the test browser: `--container-3xs` is 256px and `--container-xl` is 576px.
const layout = (width: number) => document.querySelector(`[data-width="${width}"] > *`)!;
const rects = (width: number) => [...layout(width).children].map((c) => c.getBoundingClientRect());
const rows = (width: number) => new Set(rects(width).map((r) => r.top)).size;

it("Grid fits as many columns as the minimum width allows", async () => {
  await composeStories(grid).Default.run();
  expect(getComputedStyle(layout(1100)).gridTemplateColumns.split(" ")).toHaveLength(4);
  expect(getComputedStyle(layout(540)).gridTemplateColumns.split(" ")).toHaveLength(2);
});

it("Switcher is a row above the threshold and a column below", async () => {
  await composeStories(switcher).Default.run();
  expect(rows(700)).toBe(1);
  expect(rows(400)).toBe(3);
});

it("Switcher with `limit` stays a column above the threshold when there are more children than the limit", async () => {
  await composeStories(switcher).Limit.run();
  expect(rows(700)).toBe(3);
});

it("Split stacks its children when narrow and puts the side column at sideWidth when wide", async () => {
  await composeStories(split).Default.run();
  expect(rows(400)).toBe(2);
  expect(rows(1000)).toBe(1);
  const [side, main] = rects(1000);
  expect(Math.abs(side!.width - 256)).toBeLessThan(2);
  expect(main!.width).toBeGreaterThanOrEqual(500);
});

it("Split with side=end puts the narrow column on the right", async () => {
  await composeStories(split).End.run();
  const [first, last] = rects(1000);
  expect(Math.abs(last!.width - 256)).toBeLessThan(2);
  expect(first!.width).toBeGreaterThanOrEqual(500);
});
