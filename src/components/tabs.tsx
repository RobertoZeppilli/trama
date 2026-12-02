"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { createContext, useContext } from "react";
import { cn } from "../lib/cn";

const listVariants = {
  default: "rounded-lg bg-muted p-1",
  line: "gap-1 bg-transparent",
} as const;

const VariantContext = createContext<keyof typeof listVariants>("default");

// outline-hidden sets outline-style: none, so focus-visible must set it back to solid
const focusRing = "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export interface TabsProps extends TabsPrimitive.Root.Props {}

/**
 * Panels of which one is shown at a time, picked from a list of tabs. The shadcn/ui parts on top of Base UI's Tabs.
 * Differs from shadcn/ui: the arrow keys activate the tab they move to (`activateOnFocus` on `TabsList` defaults to `true`), and `tabsListVariants` is not exported.
 */
export function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      {...props}
      className={(state) =>
        cn("flex gap-2", state.orientation === "horizontal" && "flex-col", typeof className === "function" ? className(state) : className)
      }
    />
  );
}

export interface TabsListProps extends TabsPrimitive.List.Props {
  /** Visual style of the list and its triggers. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof listVariants;
  /** Whether moving to a tab with the arrow keys also activates it. With `false` it takes Enter or Space. @default true */
  activateOnFocus?: boolean | undefined;
}

/** Row, or column when `Tabs` is vertical, of the tab triggers. */
export function TabsList({ className, variant = "default", activateOnFocus = true, ...props }: TabsListProps) {
  return (
    <VariantContext value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        activateOnFocus={activateOnFocus}
        {...props}
        className={(state) =>
          cn(
            "inline-flex w-fit items-center",
            state.orientation === "vertical" && "flex-col items-stretch self-start",
            listVariants[variant],
            typeof className === "function" ? className(state) : className,
          )
        }
      />
    </VariantContext>
  );
}

export interface TabsTriggerProps extends TabsPrimitive.Tab.Props {}

/** Tab that activates the `TabsContent` with the same `value`. */
export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  const variant = useContext(VariantContext);
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      {...props}
      className={(state) =>
        cn(
          "relative inline-flex h-7 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground select-none hover:text-foreground data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
          focusRing,
          state.orientation === "vertical" && "justify-start",
          variant === "default" && "data-active:bg-background data-active:shadow-sm",
          variant === "line" && "after:absolute after:bg-foreground after:opacity-0 data-active:after:opacity-100",
          variant === "line" && (state.orientation === "vertical" ? "after:inset-y-0 after:end-0 after:w-0.5" : "after:inset-x-0 after:bottom-0 after:h-0.5"),
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export interface TabsContentProps extends TabsPrimitive.Panel.Props {}

/** Panel shown while the `TabsTrigger` with the same `value` is active. */
export function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      {...props}
      className={(state) => cn("flex-1 rounded-md text-sm text-foreground", focusRing, typeof className === "function" ? className(state) : className)}
    />
  );
}
