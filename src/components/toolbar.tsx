"use client";

import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import { cn } from "../lib/cn";

const focusRing =
  "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export interface ToolbarProps extends ToolbarPrimitive.Root.Props {}

/** Row of controls that share one tab stop and move focus with the arrow keys. Not in shadcn/ui: these are Base UI's Toolbar parts in flat form. */
export function Toolbar({ className, ...props }: ToolbarProps) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      {...props}
      className={(state) =>
        cn(
          "flex items-center gap-1 rounded-md border-ui border-border bg-background p-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export interface ToolbarGroupProps extends ToolbarPrimitive.Group.Props {}

/** Subset of the toolbar controls, e.g. the items of a `ToggleGroup`-like cluster. */
export function ToolbarGroup({ className, ...props }: ToolbarGroupProps) {
  return (
    <ToolbarPrimitive.Group
      data-slot="toolbar-group"
      {...props}
      className={(state) => cn("flex items-center gap-1", typeof className === "function" ? className(state) : className)}
    />
  );
}

const control = cn(
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-foreground select-none hover:bg-muted data-pressed:bg-muted data-disabled:cursor-not-allowed data-disabled:opacity-50",
  focusRing,
);

export interface ToolbarButtonProps extends ToolbarPrimitive.Button.Props {}

/** Button of the toolbar. Use `render={<Toggle />}` to make it a toggle that keeps the toolbar's arrow-key navigation. */
export function ToolbarButton({ className, ...props }: ToolbarButtonProps) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      {...props}
      className={(state) => cn(control, typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface ToolbarLinkProps extends ToolbarPrimitive.Link.Props {}

/** Link of the toolbar, part of its arrow-key navigation. */
export function ToolbarLink({ className, ...props }: ToolbarLinkProps) {
  return (
    <ToolbarPrimitive.Link
      data-slot="toolbar-link"
      {...props}
      className={(state) => cn(control, "underline-offset-4 hover:underline", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface ToolbarInputProps extends ToolbarPrimitive.Input.Props {}

/** Text input of the toolbar. */
export function ToolbarInput({ className, ...props }: ToolbarInputProps) {
  return (
    <ToolbarPrimitive.Input
      data-slot="toolbar-input"
      {...props}
      className={(state) =>
        cn(
          "h-8 w-40 rounded-md border-ui border-input bg-background px-2.5 text-sm text-foreground placeholder:text-muted-foreground",
          focusRing,
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export interface ToolbarSeparatorProps extends ToolbarPrimitive.Separator.Props {}

/** Line between two groups of the toolbar. */
export function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      {...props}
      className={(state) =>
        cn(
          "shrink-0 bg-border data-[orientation=horizontal]:h-(--ui-border-width) data-[orientation=horizontal]:self-stretch data-[orientation=vertical]:w-(--ui-border-width) data-[orientation=vertical]:self-stretch",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
