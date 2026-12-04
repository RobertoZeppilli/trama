import { expect, it } from "vitest";
import { cn } from "../src/lib/cn";

it("keeps border-ui (width) next to a border color", () => {
  expect(cn("border-ui border-border")).toBe("border-ui border-border");
});

it("keeps border-y-ui (width) next to a border color, and lets a later width win", () => {
  expect(cn("border-y-ui border-input")).toBe("border-y-ui border-input");
  expect(cn("border-y-ui", "border-y-0")).toBe("border-y-0");
});

it("lets the last class win on a real conflict", () => {
  expect(cn("px-2", "px-4")).toBe("px-4");
});
