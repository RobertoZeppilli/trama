"use client";

import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

// Each part resolves className the same way: Base UI allows a string or a function of its state.
function merge<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return (state: S) => cn(base, typeof className === "function" ? className(state) : className);
}

export interface FieldProps extends FieldPrimitive.Root.Props {
  // Redeclared: Base UI documents these only on its state types, so they would reach the agent docs without a description.
  /** Whether the field is invalid. Marks the input `aria-invalid`. It does not show or hide `FieldError`: pass the same condition to `<FieldError match={invalid}>`. */
  invalid?: boolean | undefined;
  /** Whether the field and its input should ignore user interaction. */
  disabled?: boolean | undefined;
}

/** Groups a label, an input, a description and an error, and links them for assistive technology. */
export function Field({ className, ...props }: FieldProps) {
  return <FieldPrimitive.Root data-slot="field" {...props} className={merge("flex flex-col gap-2", className)} />;
}

export interface FieldGroupProps extends ComponentProps<"div"> {}

/** Stacks several `Field`s with the spacing of a form. */
export function FieldGroup({ className, ...props }: FieldGroupProps) {
  return <div data-slot="field-group" {...props} className={cn("flex flex-col gap-5", className)} />;
}

export interface FieldSetProps extends FieldsetPrimitive.Root.Props {}

/** Groups related fields in a `fieldset`. Name it with a `FieldLegend`. Base UI's Fieldset; shadcn uses a plain `fieldset`. */
export function FieldSet({ className, ...props }: FieldSetProps) {
  return <FieldsetPrimitive.Root data-slot="field-set" {...props} className={merge("flex flex-col gap-4", className)} />;
}

export interface FieldLegendProps extends FieldsetPrimitive.Legend.Props {}

/** Accessible name of the `FieldSet`. Renders a `legend`. */
export function FieldLegend({ className, ...props }: FieldLegendProps) {
  return <FieldsetPrimitive.Legend data-slot="field-legend" {...props} className={merge("text-base font-semibold text-foreground", className)} />;
}

export interface FieldSeparatorProps extends ComponentProps<"div"> {}

/** Line between fields. With `children` the text is shown in the middle of it. */
export function FieldSeparator({ className, children, ...props }: FieldSeparatorProps) {
  return (
    <div
      data-slot="field-separator"
      role="separator"
      {...props}
      className={cn("relative flex h-5 items-center text-sm text-muted-foreground", className)}
    >
      <div className="absolute inset-x-0 top-1/2 h-(--ui-border-width) bg-border" />
      {children ? <span className="relative mx-auto bg-background px-2">{children}</span> : null}
    </div>
  );
}

export interface FieldLabelProps extends FieldPrimitive.Label.Props {}

/** Accessible name of the input in the same `Field`. */
export function FieldLabel({ className, ...props }: FieldLabelProps) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      {...props}
      className={merge("text-sm font-semibold text-foreground data-disabled:opacity-50", className)}
    />
  );
}

export interface FieldDescriptionProps extends FieldPrimitive.Description.Props {}

/** Helper text, announced through `aria-describedby` on the input. */
export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      {...props}
      className={merge("text-sm text-muted-foreground", className)}
    />
  );
}

export interface FieldErrorProps extends FieldPrimitive.Error.Props {}

/** Error message, announced through `aria-describedby` on the input. `match` set to `true` always shows it, so for a controlled field pass the condition: `<FieldError match={invalid}>`. */
export function FieldError({ className, ...props }: FieldErrorProps) {
  return <FieldPrimitive.Error data-slot="field-error" {...props} className={merge("text-sm font-semibold text-destructive", className)} />;
}
