"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";

export interface KbdProps extends useRender.ComponentProps<"kbd"> {}

/** A key or a shortcut, e.g. `<Kbd>Ctrl</Kbd>`. */
export function Kbd({ className, render, ...props }: KbdProps) {
  return useRender({
    render,
    defaultTagName: "kbd",
    props: {
      "data-slot": "kbd",
      ...props,
      className: cn("inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-muted px-1 font-mono text-xs font-medium text-muted-foreground select-none", className),
    },
  });
}

export interface KbdGroupProps extends useRender.ComponentProps<"kbd"> {}

/** Groups several `Kbd` of one shortcut, e.g. Ctrl + K. */
export function KbdGroup({ className, render, ...props }: KbdGroupProps) {
  return useRender({
    render,
    defaultTagName: "kbd",
    props: { "data-slot": "kbd-group", ...props, className: cn("inline-flex items-center gap-1", className) },
  });
}
