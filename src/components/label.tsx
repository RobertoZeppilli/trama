"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";

export interface LabelProps extends useRender.ComponentProps<"label"> {}

/** Text label for a control: link it with `htmlFor`. Inside a `Field` use `FieldLabel`, which links itself. */
export function Label({ className, render, ...props }: LabelProps) {
  return useRender({
    render,
    defaultTagName: "label",
    props: { "data-slot": "label", ...props, className: cn("text-sm font-semibold text-foreground select-none", className) },
  });
}
