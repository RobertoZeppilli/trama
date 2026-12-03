import { composeStories } from "@storybook/react-vite";
import { expect, it } from "vitest";
import * as stories from "./code-block.stories";

const { Default } = composeStories(stories);

it("CodeBlock: with language ts the code is rendered with highlighted tokens that follow theme and scheme", async () => {
  await Default.run();
  const root = document.documentElement;
  root.dataset.theme = "brutalista";
  root.dataset.scheme = "light";
  const content = document.querySelector<HTMLElement>('[data-slot="code-block-content"]')!;
  const token = (text: string) => [...content.querySelectorAll<HTMLElement>("span")].find((s) => s.childElementCount === 0 && s.textContent?.trim() === text);
  const color = (text: string) => getComputedStyle(token(text)!).color;

  await expect.poll(() => token("const"), { timeout: 10_000 }).toBeDefined();
  // Brutalista in light has ink as its primary: weight and slant still set keywords and comments apart.
  expect(Number(getComputedStyle(token("const")!).fontWeight)).toBeGreaterThan(Number(getComputedStyle(token("greet")!).fontWeight));
  expect(getComputedStyle(token("// Greets a user by name.")!).fontStyle).toBe("italic");
  root.dataset.theme = "carta";
  // Keyword, string, comment and plain identifier are four different colors.
  const light = [color("const"), color('"Ada"'), color("// Greets a user by name."), color("greet")];
  expect(new Set(light).size).toBe(4);
  // The text is the source, untouched, line by line.
  const lines = [...content.querySelectorAll('[data-slot="code-block-line"]')].map((l) => l.textContent);
  expect(lines[0]).toBe("// Greets a user by name.");
  expect(lines[1]).toBe("function greet(name: string) {");

  root.dataset.scheme = "dark";
  expect(color("const")).not.toBe(light[0]);
  root.dataset.scheme = "light";
  root.dataset.theme = "neon";
  expect(color("const")).not.toBe(light[0]);
});
