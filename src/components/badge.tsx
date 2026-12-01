"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";

const variants = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  outline: "border-ui border-border text-foreground",
  ghost: "text-foreground",
  link: "text-primary underline-offset-4 hover:underline",
} as const;

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  /** Visual emphasis. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof variants;
}

/** Short label for a status or a count. Make it a link with `render={<a href="..." />}`. */
export function Badge({ className, render, variant = "default", ...props }: BadgeProps) {
  return useRender({
    render,
    defaultTagName: "span",
    props: {
      "data-slot": "badge",
      ...props,
      className: cn(
        "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        variants[variant],
        className,
      ),
    },
  });
}
