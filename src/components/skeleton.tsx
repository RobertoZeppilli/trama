"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";

export interface SkeletonProps extends useRender.ComponentProps<"div"> {}

/** Placeholder shown while content loads. Give it the size of the content with `className`. Hidden from screen readers. */
export function Skeleton({ className, render, ...props }: SkeletonProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "skeleton", "aria-hidden": true, ...props, className: cn("animate-pulse rounded-md bg-muted", className) },
  });
}
