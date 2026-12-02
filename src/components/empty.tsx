"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";

export interface EmptyProps extends useRender.ComponentProps<"div"> {}

/**
 * Placeholder for a place with no content yet, with the parts of shadcn/ui. Add `className="border-ui border-border"` for a dashed outline.
 * Differences from shadcn/ui: none in names, parts or `variant` values.
 */
export function Empty({ className, render, ...props }: EmptyProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "empty", ...props, className: cn("flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-lg border-dashed p-6 text-center text-balance", className) },
  });
}

export interface EmptyHeaderProps extends useRender.ComponentProps<"div"> {}

/** Holds `EmptyMedia`, `EmptyTitle` and `EmptyDescription`. */
export function EmptyHeader({ className, render, ...props }: EmptyHeaderProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "empty-header", ...props, className: cn("flex max-w-sm flex-col items-center gap-2", className) },
  });
}

const mediaVariants = {
  default: "bg-transparent",
  icon: "size-8 rounded-md bg-muted text-foreground *:size-4",
} as const;

export interface EmptyMediaProps extends useRender.ComponentProps<"div"> {
  /** `icon` puts an icon in a muted box. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof mediaVariants;
}

/** Icon, avatar or image above the title. */
export function EmptyMedia({ className, render, variant = "default", ...props }: EmptyMediaProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "empty-icon", "data-variant": variant, ...props, className: cn("mb-2 flex shrink-0 items-center justify-center", mediaVariants[variant], className) },
  });
}

export interface EmptyTitleProps extends useRender.ComponentProps<"div"> {}

/** What is missing. Make it a heading with `render={<h2 />}`. */
export function EmptyTitle({ className, render, ...props }: EmptyTitleProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "empty-title", ...props, className: cn("font-heading text-sm font-medium", className) },
  });
}

export interface EmptyDescriptionProps extends useRender.ComponentProps<"p"> {}

/** Why it is empty or what to do next. */
export function EmptyDescription({ className, render, ...props }: EmptyDescriptionProps) {
  return useRender({
    render,
    defaultTagName: "p",
    props: { "data-slot": "empty-description", ...props, className: cn("text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", className) },
  });
}

export interface EmptyContentProps extends useRender.ComponentProps<"div"> {}

/** Actions or a form under the header. */
export function EmptyContent({ className, render, ...props }: EmptyContentProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "empty-content", ...props, className: cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance", className) },
  });
}
