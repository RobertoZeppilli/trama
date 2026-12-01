"use client";

import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { cn } from "../lib/cn";

export interface CheckboxGroupProps extends CheckboxGroupPrimitive.Props {
  // Redeclared: Base UI documents these only on its state types, so they would reach the agent docs without a description.
  /** Names of the checked checkboxes (controlled). Each `Checkbox` needs a `name` that matches. */
  value?: string[] | undefined;
  /** Names of the checkboxes that start checked (uncontrolled). */
  defaultValue?: string[] | undefined;
  /** Called with the array of checked names. */
  onValueChange?: CheckboxGroupPrimitive.Props["onValueChange"];
}

/** Shares one array value between several `Checkbox`es. shadcn/ui has no such component: this is Base UI's CheckboxGroup, flat. Give each `Checkbox` a `name`. */
export function CheckboxGroup({ className, ...props }: CheckboxGroupProps) {
  return (
    <CheckboxGroupPrimitive
      data-slot="checkbox-group"
      {...props}
      className={(state) => cn("flex flex-col gap-2", typeof className === "function" ? className(state) : className)}
    />
  );
}
