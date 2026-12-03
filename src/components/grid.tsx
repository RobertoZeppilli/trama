"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";
import type { Container } from "../lib/container";
import { classes, type Responsive } from "../lib/responsive";
import { align, gap } from "./stack";

// Literal strings so Tailwind finds them (see lib/responsive.ts).
const min: Record<Container, string> = {
  "3xs": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-3xs)),1fr))]",
  "2xs": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-2xs)),1fr))]",
  xs: "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-xs)),1fr))]",
  sm: "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-sm)),1fr))]",
  md: "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-md)),1fr))]",
  lg: "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-lg)),1fr))]",
  xl: "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-xl)),1fr))]",
  "2xl": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-2xl)),1fr))]",
  "3xl": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-3xl)),1fr))]",
  "4xl": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-4xl)),1fr))]",
  "5xl": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-5xl)),1fr))]",
  "6xl": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-6xl)),1fr))]",
  "7xl": "grid-cols-[repeat(auto-fit,minmax(min(100%,var(--container-7xl)),1fr))]",
};

export interface GridProps extends useRender.ComponentProps<"div"> {
  /** Minimum column width, a name of the `--container-*` scale (`"3xs"` is 16rem). As many columns as fit are created. @default "3xs" */
  min?: Container;
  /** Space between cells, on the `--spacing` scale. Accepts a responsive object. @default "4" */
  gap?: Responsive<keyof typeof gap>;
  /** Cross-axis alignment of cells. Accepts a responsive object. */
  align?: Responsive<keyof typeof align>;
}

/** Grid with as many columns as fit the container, none narrower than `min`. It reacts to its own width, not the viewport's. */
export function Grid({ min: m = "3xs", gap: g, align: a, className, render, ...props }: GridProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "grid",
      ...props,
      className: cn("grid", min[m], classes(gap, g, "4"), classes(align, a), className),
    },
  });
}
