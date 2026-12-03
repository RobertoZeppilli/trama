"use client";

import type { Ref } from "react";
import { Group, Panel, Separator, type GroupProps, type PanelProps, type SeparatorProps } from "react-resizable-panels";
import { cn } from "../lib/cn";

export interface ResizablePanelGroupProps extends Omit<GroupProps, "elementRef"> {
  /** Ref to the root `div` of the group. */
  ref?: Ref<HTMLDivElement> | undefined;
}

/**
 * Row (or column, with `orientation="vertical"`) of resizable panels, with the parts of shadcn/ui's Resizable, on top of react-resizable-panels: import it from `@robzepdev/trama/resizable` and install the `react-resizable-panels` peer dependency.
 * It fills its parent, so give the parent a size.
 *
 * Differences from shadcn/ui:
 * - `ref` points to the `div` of each part (the library calls it `elementRef`);
 * - the focus on the handle shows the outline of the theme.
 */
export function ResizablePanelGroup({ className, ref, ...props }: ResizablePanelGroupProps) {
  return <Group data-slot="resizable-panel-group" {...props} elementRef={ref} className={cn("flex h-full w-full", className)} />;
}

export interface ResizablePanelProps extends Omit<PanelProps, "elementRef"> {
  /** Ref to the outer `div` of the panel. */
  ref?: Ref<HTMLDivElement> | undefined;
}

/** One panel of a `ResizablePanelGroup`. Sizes as strings are percentages (`defaultSize="30"`), numbers are pixels. `className` goes to the inner `div`, around the content; the other props go to the outer one. */
export function ResizablePanel({ className, ref, ...props }: ResizablePanelProps) {
  return <Panel data-slot="resizable-panel" {...props} elementRef={ref} className={cn(className)} />;
}

export interface ResizableHandleProps extends Omit<SeparatorProps, "elementRef"> {
  /** Shows a grip in the middle of the line. @default false */
  withHandle?: boolean;
  /** Ref to the `div` of the handle. */
  ref?: Ref<HTMLDivElement> | undefined;
}

/** Line between two panels, moved by dragging it or with the arrow keys. Give it an accessible name with `aria-label`. */
export function ResizableHandle({ className, withHandle = false, children, ref, ...props }: ResizableHandleProps) {
  return (
    <Separator
      data-slot="resizable-handle"
      {...props}
      {...(ref ? { elementRef: ref } : {})}
      className={cn(
        "relative flex w-(--ui-border-width) items-center justify-center bg-border",
        "aria-[orientation=horizontal]:h-(--ui-border-width) aria-[orientation=horizontal]:w-full [&[aria-orientation=horizontal]>[data-grip]]:rotate-90",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      {withHandle && <span data-grip aria-hidden className="z-10 h-4 w-1.5 shrink-0 rounded-sm border-ui border-border bg-muted" />}
      {children}
    </Separator>
  );
}
