"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "../lib/cn";

export interface RadioGroupProps extends RadioGroupPrimitive.Props {}

/** Group of radios that moves selection with the arrow keys. Base UI's RadioGroup with the shadcn/ui name. */
export function RadioGroup({ className, ...props }: RadioGroupProps) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      {...props}
      className={(state) => cn("flex flex-col gap-2", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface RadioGroupItemProps extends RadioPrimitive.Root.Props {}

/** One radio of the `RadioGroup`. `value` is required. The indicator is rendered inside; there is no separate part. */
export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      {...props}
      className={(state) =>
        cn(
          "inline-flex size-4.5 shrink-0 items-center justify-center rounded-full border-ui border-input bg-background",
          // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
          "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "data-checked:border-primary",
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      <RadioPrimitive.Indicator data-slot="radio-group-indicator" className="block size-2 rounded-full bg-primary" />
    </RadioPrimitive.Root>
  );
}
