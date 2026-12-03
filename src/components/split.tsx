"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";
import type { Container } from "../lib/container";
import { classes, type Responsive } from "../lib/responsive";
import { align, gap } from "./stack";

// Literal strings so Tailwind finds them (see lib/responsive.ts). `basis-<name>` reads `--container-<name>`.
const start: Record<Container, string> = {
  "3xs": "[&>:first-child]:basis-3xs",
  "2xs": "[&>:first-child]:basis-2xs",
  xs: "[&>:first-child]:basis-xs",
  sm: "[&>:first-child]:basis-sm",
  md: "[&>:first-child]:basis-md",
  lg: "[&>:first-child]:basis-lg",
  xl: "[&>:first-child]:basis-xl",
  "2xl": "[&>:first-child]:basis-2xl",
  "3xl": "[&>:first-child]:basis-3xl",
  "4xl": "[&>:first-child]:basis-4xl",
  "5xl": "[&>:first-child]:basis-5xl",
  "6xl": "[&>:first-child]:basis-6xl",
  "7xl": "[&>:first-child]:basis-7xl",
};

const end: Record<Container, string> = {
  "3xs": "[&>:last-child]:basis-3xs",
  "2xs": "[&>:last-child]:basis-2xs",
  xs: "[&>:last-child]:basis-xs",
  sm: "[&>:last-child]:basis-sm",
  md: "[&>:last-child]:basis-md",
  lg: "[&>:last-child]:basis-lg",
  xl: "[&>:last-child]:basis-xl",
  "2xl": "[&>:last-child]:basis-2xl",
  "3xl": "[&>:last-child]:basis-3xl",
  "4xl": "[&>:last-child]:basis-4xl",
  "5xl": "[&>:last-child]:basis-5xl",
  "6xl": "[&>:last-child]:basis-6xl",
  "7xl": "[&>:last-child]:basis-7xl",
};

// The wide child must keep at least half the container, otherwise it wraps under the narrow one.
const wide = {
  start: "[&>:last-child]:grow-999 [&>:last-child]:basis-0 [&>:last-child]:min-w-1/2 [&>:first-child]:grow",
  end: "[&>:first-child]:grow-999 [&>:first-child]:basis-0 [&>:first-child]:min-w-1/2 [&>:last-child]:grow",
} as const;

export interface SplitProps extends useRender.ComponentProps<"div"> {
  /** Which of the two children is the narrow column. @default "start" */
  side?: "start" | "end";
  /** Width of the narrow column, a name of the `--container-*` scale. @default "3xs" */
  sideWidth?: Container;
  /** Space between the children, on the `--spacing` scale. Accepts a responsive object. @default "4" */
  gap?: Responsive<keyof typeof gap>;
  /** Cross-axis alignment of the children. Accepts a responsive object. */
  align?: Responsive<keyof typeof align>;
}

/** Two children side by side, one narrow column of `sideWidth` and one that takes the rest. They stack when the wide one would get under half the container. Takes exactly two children. */
export function Split({ side = "start", sideWidth = "3xs", gap: g, align: a, className, render, ...props }: SplitProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "split",
      ...props,
      className: cn("flex flex-wrap", wide[side], (side === "start" ? start : end)[sideWidth], classes(gap, g, "4"), classes(align, a), className),
    },
  });
}
