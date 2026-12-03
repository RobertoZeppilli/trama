"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cn } from "../lib/cn";

export const toggleVariants = {
  default: "bg-transparent text-foreground hover:bg-muted data-pressed:bg-muted",
  outline: "border-ui border-input bg-transparent text-foreground hover:bg-muted data-pressed:bg-muted",
} as const;

export const toggleSizes = {
  default: "h-8 min-w-8 gap-1.5 px-2.5",
  sm: "h-7 min-w-7 gap-1 px-2.5 text-xs",
  lg: "h-9 min-w-9 gap-1.5 px-3",
} as const;

export const toggleBase =
  "inline-flex shrink-0 items-center justify-center rounded-md text-sm font-medium whitespace-nowrap select-none outline-hidden focus-visible:z-10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50";

export interface ToggleProps extends TogglePrimitive.Props {
  // Redeclared: Base UI documents these only on its state type, so they would reach the agent docs without a description.
  /** Whether the toggle should ignore user interaction. */
  disabled?: boolean | undefined;
  /** Visual style. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof toggleVariants;
  /** Height and padding. Same values as shadcn/ui. @default "default" */
  size?: keyof typeof toggleSizes;
}

/** Two-state button that exposes `aria-pressed`, with the shadcn/ui API on top of Base UI. Inside `ToggleGroup` use `ToggleGroupItem`. Polymorphism goes through `render`. */
export function Toggle({ className, variant = "default", size = "default", ...props }: ToggleProps) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      {...props}
      className={(state) =>
        cn(toggleBase, toggleVariants[variant], toggleSizes[size], typeof className === "function" ? className(state) : className)
      }
    />
  );
}
