"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { createContext, useContext } from "react";
import { cn } from "../lib/cn";
import { toggleBase, toggleSizes, toggleVariants } from "./toggle";

interface GroupContext {
  variant: keyof typeof toggleVariants;
  size: keyof typeof toggleSizes;
  joined: boolean;
  vertical: boolean;
}

const Context = createContext<GroupContext>({ variant: "default", size: "default", joined: false, vertical: false });

export interface ToggleGroupProps extends ToggleGroupPrimitive.Props {
  // Redeclared: Base UI documents these only on its state type, so they would reach the agent docs without a description.
  /** Whether the group should ignore user interaction. */
  disabled?: boolean | undefined;
  /** Whether several items can be pressed at once. */
  multiple?: boolean | undefined;
  /** Visual style of every item. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof toggleVariants;
  /** Height and padding of every item. Same values as shadcn/ui. @default "default" */
  size?: keyof typeof toggleSizes;
  /** Gap between items on the spacing scale. With `0` the items are joined into one block. @default 0 */
  spacing?: number;
}

/**
 * Group of toggles that moves focus with the arrow keys. Base UI's ToggleGroup with the shadcn/ui name, `variant`, `size` and `spacing`.
 * Differs from shadcn/ui: there is no `type="single" | "multiple"`; Base UI's `multiple` prop and array `value` are used, so `value` is always an array.
 */
export function ToggleGroup({ className, variant = "default", size = "default", spacing = 0, orientation, style, ...props }: ToggleGroupProps) {
  const vertical = orientation === "vertical";
  return (
    <Context.Provider value={{ variant, size, joined: spacing === 0, vertical }}>
      <ToggleGroupPrimitive
        data-slot="toggle-group"
        orientation={orientation}
        {...props}
        style={(state) => ({ gap: `calc(var(--spacing) * ${spacing})`, ...(typeof style === "function" ? style(state) : style) })}
        className={(state) =>
          cn("flex items-center", vertical && "flex-col items-stretch", typeof className === "function" ? className(state) : className)
        }
      />
    </Context.Provider>
  );
}

export interface ToggleGroupItemProps extends TogglePrimitive.Props {
  /** Whether the item should ignore user interaction. */
  disabled?: boolean | undefined;
}

/** One toggle of the `ToggleGroup`. `value` is required; it takes `variant` and `size` from the group. */
export function ToggleGroupItem({ className, ...props }: ToggleGroupItemProps) {
  const { variant, size, joined, vertical } = useContext(Context);
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      {...props}
      className={(state) =>
        cn(
          toggleBase,
          toggleVariants[variant],
          toggleSizes[size],
          joined && "rounded-none",
          joined && !vertical && "first:rounded-s-md last:rounded-e-md not-first:-ms-(--ui-border-width)",
          joined && vertical && "first:rounded-t-md last:rounded-b-md not-first:-mt-(--ui-border-width)",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
