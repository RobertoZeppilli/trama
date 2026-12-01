"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";

export interface AspectRatioProps extends useRender.ComponentProps<"div"> {
  /** Width divided by height, e.g. `16 / 9`. @default 1 */
  ratio?: number;
}

/** Box that keeps a width to height ratio, e.g. for an image or a video. Same API as shadcn/ui. */
export function AspectRatio({ className, render, ratio = 1, style, ...props }: AspectRatioProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "aspect-ratio", ...props, style: { aspectRatio: ratio, ...style }, className: cn("relative w-full", className) },
  });
}
