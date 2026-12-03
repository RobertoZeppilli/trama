"use client";

import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { cn } from "../lib/cn";

export interface NumberFieldProps extends NumberFieldPrimitive.Root.Props {}

/** Numeric input with increment and decrement buttons. Not in shadcn/ui: these are Base UI's parts in flat form, without `ScrubArea`. Inside `Field` it is linked to the label, description and error. */
export function NumberField({ className, ...props }: NumberFieldProps) {
  return (
    <NumberFieldPrimitive.Root
      data-slot="number-field"
      {...props}
      className={(state) => cn("flex flex-col gap-1", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface NumberFieldGroupProps extends NumberFieldPrimitive.Group.Props {}

/** Row that holds the decrement button, the input and the increment button. */
export function NumberFieldGroup({ className, ...props }: NumberFieldGroupProps) {
  return (
    <NumberFieldPrimitive.Group
      data-slot="number-field-group"
      {...props}
      className={(state) => cn("flex items-stretch", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface NumberFieldInputProps extends NumberFieldPrimitive.Input.Props {}

/** The text input of the number field. */
export function NumberFieldInput({ className, ...props }: NumberFieldInputProps) {
  return (
    <NumberFieldPrimitive.Input
      data-slot="number-field-input"
      {...props}
      className={(state) =>
        cn(
          "w-24 min-w-0 border-y-ui border-input bg-background px-3 py-2 text-center text-base text-foreground",
          // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
          "outline-hidden focus-visible:z-10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

const stepper =
  "inline-flex w-9 shrink-0 items-center justify-center border-ui border-input bg-muted text-foreground outline-hidden select-none focus-visible:z-10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export interface NumberFieldDecrementProps extends NumberFieldPrimitive.Decrement.Props {}

/** Button that lowers the value by `step`. Renders a minus sign unless you pass children. */
export function NumberFieldDecrement({ className, children, ...props }: NumberFieldDecrementProps) {
  return (
    <NumberFieldPrimitive.Decrement
      data-slot="number-field-decrement"
      aria-label="Decrease"
      {...props}
      className={(state) => cn(stepper, "rounded-l-md", typeof className === "function" ? className(state) : className)}
    >
      {children ?? "−"}
    </NumberFieldPrimitive.Decrement>
  );
}

export interface NumberFieldIncrementProps extends NumberFieldPrimitive.Increment.Props {}

/** Button that raises the value by `step`. Renders a plus sign unless you pass children. */
export function NumberFieldIncrement({ className, children, ...props }: NumberFieldIncrementProps) {
  return (
    <NumberFieldPrimitive.Increment
      data-slot="number-field-increment"
      aria-label="Increase"
      {...props}
      className={(state) => cn(stepper, "rounded-r-md", typeof className === "function" ? className(state) : className)}
    >
      {children ?? "+"}
    </NumberFieldPrimitive.Increment>
  );
}
