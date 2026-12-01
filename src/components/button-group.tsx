"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";
import { Separator, type SeparatorProps } from "./separator";

export interface ButtonGroupProps extends useRender.ComponentProps<"div"> {
  /** Direction of the group. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
}

/** Joins buttons into one block, with the markup of shadcn/ui: `role="group"` and `data-orientation`. Put `Button`s, `ButtonGroupSeparator` and `ButtonGroupText` inside. */
export function ButtonGroup({ className, render, orientation = "horizontal", ...props }: ButtonGroupProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      role: "group",
      "data-slot": "button-group",
      "data-orientation": orientation,
      ...props,
      className: cn(
        "flex w-fit items-stretch *:focus-visible:z-10",
        orientation === "horizontal"
          ? "*:not-first:rounded-s-none *:not-first:-ms-(--ui-border-width) *:not-last:rounded-e-none"
          : "flex-col *:not-first:rounded-t-none *:not-first:-mt-(--ui-border-width) *:not-last:rounded-b-none",
        className,
      ),
    },
  });
}

export interface ButtonGroupTextProps extends useRender.ComponentProps<"div"> {}

/** Static text inside the group, styled like a button without being one. */
export function ButtonGroupText({ className, render, ...props }: ButtonGroupTextProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "button-group-text",
      ...props,
      className: cn("inline-flex items-center gap-1.5 rounded-md border-ui border-border bg-muted px-2.5 text-sm font-medium text-foreground", className),
    },
  });
}

export interface ButtonGroupSeparatorProps extends SeparatorProps {}

/** Line between two buttons of the group. */
export function ButtonGroupSeparator({ className, orientation = "vertical", ...props }: ButtonGroupSeparatorProps) {
  return <Separator data-slot="button-group-separator" orientation={orientation} className={className} {...props} />;
}
