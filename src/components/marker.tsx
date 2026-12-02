"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

const variants = {
  default: "",
  separator:
    "before:me-1 before:h-(--ui-border-width) before:min-w-0 before:flex-1 before:bg-border after:ms-1 after:h-(--ui-border-width) after:min-w-0 after:flex-1 after:bg-border",
  border: "border-b-(length:--ui-border-width) border-border pb-2",
} as const;

export interface MarkerProps extends useRender.ComponentProps<"div"> {
  /** `separator` draws a line on both sides, `border` one underneath. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof variants;
}

/**
 * Quiet line inside a conversation: a status, a date or an event, with the parts of shadcn/ui.
 * Announce a live status with `role="status"`; make it a link or a button with `render`.
 * Differs from shadcn/ui: the `markerVariants` class helper is not exported.
 */
export function Marker({ className, render, variant = "default", ...props }: MarkerProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "marker",
      "data-variant": variant,
      ...props,
      className: cn(
        "group/marker relative flex min-h-4 w-full items-center gap-2 rounded-sm text-start text-sm text-muted-foreground [a]:underline [a]:underline-offset-3 [a,button]:cursor-pointer [a,button]:hover:text-foreground",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        variants[variant],
        className,
      ),
    },
  });
}

export interface MarkerIconProps extends ComponentProps<"span"> {}

/** Icon or `Spinner` before the text, hidden from assistive technology. */
export function MarkerIcon({ className, ...props }: MarkerIconProps) {
  return <span data-slot="marker-icon" aria-hidden="true" {...props} className={cn("flex size-4 shrink-0 items-center justify-center *:[svg]:size-4", className)} />;
}

export interface MarkerContentProps extends ComponentProps<"span"> {}

/** Text of the marker. */
export function MarkerContent({ className, ...props }: MarkerContentProps) {
  return (
    <span
      data-slot="marker-content"
      {...props}
      className={cn(
        "min-w-0 wrap-break-word group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className,
      )}
    />
  );
}
