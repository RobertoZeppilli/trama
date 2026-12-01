"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";

const variants = {
  default: "bg-card text-card-foreground",
  destructive: "bg-card text-destructive",
} as const;

export interface AlertProps extends useRender.ComponentProps<"div"> {
  /** Tone of the message. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof variants;
}

/** Callout that draws attention to a message. Has `role="alert"`. Holds an `AlertTitle` and an `AlertDescription`. */
export function Alert({ className, render, variant = "default", ...props }: AlertProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "alert",
      role: "alert",
      ...props,
      className: cn("relative grid gap-0.5 rounded-lg border-ui border-border px-4 py-3 text-sm", variants[variant], className),
    },
  });
}

export interface AlertTitleProps extends useRender.ComponentProps<"div"> {}

/** Short heading of the `Alert`. */
export function AlertTitle({ className, render, ...props }: AlertTitleProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "alert-title", ...props, className: cn("font-medium", className) },
  });
}

export interface AlertDescriptionProps extends useRender.ComponentProps<"div"> {}

/** Body text of the `Alert`. */
export function AlertDescription({ className, render, ...props }: AlertDescriptionProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "alert-description", ...props, className: cn("text-sm opacity-90", className) },
  });
}
