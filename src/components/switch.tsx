"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "../lib/cn";

export interface SwitchProps extends SwitchPrimitive.Root.Props {
  /** Size of the track and thumb. */
  size?: "default" | "sm" | undefined;
  // Redeclared: Base UI documents these only on its state types, so they would reach the agent docs without a description.
  /** Whether the switch is on (controlled). */
  checked?: boolean | undefined;
  /** Whether the switch is initially on (uncontrolled). */
  defaultChecked?: boolean | undefined;
  /** Whether the switch should ignore user interaction. */
  disabled?: boolean | undefined;
}

/** Switch with the shadcn/ui API on top of Base UI. The thumb is rendered inside; there is no separate `SwitchThumb`. Inside `Field` it is linked to the label. */
export function Switch({ className, size = "default", ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      {...props}
      className={(state) =>
        cn(
          "inline-flex shrink-0 items-center rounded-full border-ui border-input bg-muted p-0.5 data-[size=default]:h-6 data-[size=default]:w-11 data-[size=sm]:h-5 data-[size=sm]:w-9",
          // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
          "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "data-checked:border-primary data-checked:bg-primary",
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="block rounded-full bg-foreground transition-transform data-checked:bg-primary-foreground in-data-[size=default]:size-4 in-data-[size=sm]:size-3 data-checked:in-data-[size=default]:translate-x-5 data-checked:in-data-[size=sm]:translate-x-4"
      />
    </SwitchPrimitive.Root>
  );
}
