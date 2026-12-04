import { composeStories } from "@storybook/react-vite";
import { expect, it } from "vitest";
import * as stories from "./code-block.stories";

const { Default } = composeStories(stories);

// Highlights the Default story under a theme in light, and reads the computed colors of its tokens and of any CSS color.
async function renderIn(theme: string) {
  await Default.run();
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.scheme = "light";
  const content = document.querySelector<HTMLElement>('[data-slot="code-block-content"]')!;
  const token = (text: string) => [...content.querySelectorAll<HTMLElement>("span")].find((s) => s.childElementCount === 0 && s.textContent?.trim() === text);
  await expect.poll(() => token("const"), { timeout: 10_000 }).toBeDefined();
  const colors = () => [token("const")!, token('"Ada"')!, token("// Greets a user by name.")!].map((s) => getComputedStyle(s).color);
  const resolved = (color: string) => {
    const probe = content.appendChild(document.createElement("i"));
    probe.style.color = color;
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  };
  return { colors, resolved };
}

function rgb(color: string) {
  const context = document.createElement("canvas").getContext("2d")!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
}

it("CodeBlock: in Brutalista light keywords, strings and comments have three different hues", async () => {
  const { colors } = await renderIn("brutalista");
  const [keyword, string, comment] = colors().map(rgb) as [number[], number[], number[]];
  // Ink and greys have almost no spread between channels, so three shades of them do not count.
  for (const channels of [keyword, string, comment]) expect(Math.max(...channels) - Math.min(...channels)).toBeGreaterThan(60);
  for (const [a, b] of [[keyword, string], [keyword, comment], [string, comment]] as const) {
    expect(Math.hypot(...a.map((channel, i) => channel - b[i]!))).toBeGreaterThan(60);
  }
});

// `acme` stands for a third-party theme. Brutalista is imported too, so its component tokens must not reach the others.
it.each(["neon", "carta", "acme"])("CodeBlock: in %s, without --ui-code-* tokens, the colors come from the semantic tokens", async (theme) => {
  const { colors, resolved } = await renderIn(theme);
  const mixed = "color-mix(in oklab, var(--ui-primary) 50%, var(--ui-muted-foreground))";
  expect(colors()).toEqual([resolved("var(--ui-primary)"), resolved(mixed), resolved("var(--ui-muted-foreground)")]);
});

it("CodeBlock: a theme without --ui-code-* tokens on a subtree of a Brutalista page keeps its semantic colors", async () => {
  const { colors, resolved } = await renderIn("brutalista");
  document.querySelector<HTMLElement>('[data-slot="code-block"]')!.parentElement!.dataset.theme = "acme";
  expect(colors()[0]).toBe(resolved("var(--ui-primary)"));
});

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
