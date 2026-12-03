"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";
import type { Container } from "../lib/container";
import { classes, type Responsive } from "../lib/responsive";
import { align, gap } from "./stack";

// Literal strings so Tailwind finds them (see lib/responsive.ts). Above the threshold the basis calc is
// negative and clamps to 0, so children share the row; below it the basis is huge and each child wraps.
const threshold: Record<Container, string> = {
  "3xs": "[&>*]:basis-[calc((var(--container-3xs)-100%)*999)]",
  "2xs": "[&>*]:basis-[calc((var(--container-2xs)-100%)*999)]",
  xs: "[&>*]:basis-[calc((var(--container-xs)-100%)*999)]",
  sm: "[&>*]:basis-[calc((var(--container-sm)-100%)*999)]",
  md: "[&>*]:basis-[calc((var(--container-md)-100%)*999)]",
  lg: "[&>*]:basis-[calc((var(--container-lg)-100%)*999)]",
  xl: "[&>*]:basis-[calc((var(--container-xl)-100%)*999)]",
  "2xl": "[&>*]:basis-[calc((var(--container-2xl)-100%)*999)]",
  "3xl": "[&>*]:basis-[calc((var(--container-3xl)-100%)*999)]",
  "4xl": "[&>*]:basis-[calc((var(--container-4xl)-100%)*999)]",
  "5xl": "[&>*]:basis-[calc((var(--container-5xl)-100%)*999)]",
  "6xl": "[&>*]:basis-[calc((var(--container-6xl)-100%)*999)]",
  "7xl": "[&>*]:basis-[calc((var(--container-7xl)-100%)*999)]",
};

// With more than N children, every child is the Nth-from-last or earlier, so all of them go full width.
const limit = {
  2: "[&>:nth-last-child(n+3)]:basis-full [&>:nth-last-child(n+3)~*]:basis-full",
  3: "[&>:nth-last-child(n+4)]:basis-full [&>:nth-last-child(n+4)~*]:basis-full",
  4: "[&>:nth-last-child(n+5)]:basis-full [&>:nth-last-child(n+5)~*]:basis-full",
  5: "[&>:nth-last-child(n+6)]:basis-full [&>:nth-last-child(n+6)~*]:basis-full",
} as const;

export interface SwitcherProps extends useRender.ComponentProps<"div"> {
  /** Container width at which children switch between a row (above) and a column (below), a name of the `--container-*` scale. @default "xl" */
  threshold?: Container;
  /** With more children than this, they are always a column. Without it there is no limit. */
  limit?: keyof typeof limit;
  /** Space between children, on the `--spacing` scale. Accepts a responsive object. @default "4" */
  gap?: Responsive<keyof typeof gap>;
  /** Cross-axis alignment of children. Accepts a responsive object. */
  align?: Responsive<keyof typeof align>;
}

/** Row of children that becomes a column when its own width falls below `threshold`. It reacts to its container, not the viewport. */
export function Switcher({ threshold: t = "xl", limit: l, gap: g, align: a, className, render, ...props }: SwitcherProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "switcher",
      ...props,
      className: cn("flex flex-wrap [&>*]:grow", threshold[t], l && limit[l], classes(gap, g, "4"), classes(align, a), className),
    },
  });
}
