"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export interface NativeSelectProps extends Omit<ComponentProps<"select">, "className" | "size"> {
  /** Extra classes, merged after the base ones. A function receives the Base UI state. */
  className?: InputPrimitive.Props["className"];
  /** Height and text size of the select. */
  size?: "default" | "sm" | undefined;
}

/** Browser `select` styled like `Input`, with the shadcn/ui API. Built on Base UI's input rendered as a `select`, so inside `Field` it is linked to the label, description and error. */
export function NativeSelect({ className, size = "default", ...props }: NativeSelectProps) {
  return (
    <InputPrimitive
      data-slot="native-select"
      data-size={size}
      render={<select />}
      {...(props as InputPrimitive.Props)}
      className={(state) =>
        cn(
          "w-full rounded-md border-ui border-input bg-background px-3 text-foreground data-[size=default]:h-9 data-[size=default]:text-base data-[size=sm]:h-8 data-[size=sm]:text-sm",
          // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
          "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export interface NativeSelectOptionProps extends ComponentProps<"option"> {}

/** An option of `NativeSelect`. */
export function NativeSelectOption(props: NativeSelectOptionProps) {
  return <option data-slot="native-select-option" {...props} />;
}

export interface NativeSelectOptGroupProps extends ComponentProps<"optgroup"> {}

/** Labelled group of `NativeSelectOption`s. */
export function NativeSelectOptGroup(props: NativeSelectOptGroupProps) {
  return <optgroup data-slot="native-select-optgroup" {...props} />;
}
