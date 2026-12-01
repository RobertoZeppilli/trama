"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "../lib/cn";

export interface ProgressProps extends ProgressPrimitive.Root.Props {}

/** Progress bar with the shadcn/ui name on top of Base UI, in flat parts: compose `ProgressLabel`, `ProgressValue` and `ProgressTrack` (with `ProgressIndicator` inside) in it. With `value={null}` it is indeterminate. */
export function Progress({ className, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      {...props}
      className={(state) => cn("grid w-full grid-cols-2 gap-y-2", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface ProgressLabelProps extends ProgressPrimitive.Label.Props {}

/** Accessible name of the progress bar. */
export function ProgressLabel({ className, ...props }: ProgressLabelProps) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      {...props}
      className={(state) => cn("text-sm font-medium text-foreground", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface ProgressValueProps extends ProgressPrimitive.Value.Props {}

/** Formatted value, shown as text. */
export function ProgressValue({ className, ...props }: ProgressValueProps) {
  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      {...props}
      className={(state) => cn("text-end text-sm text-muted-foreground", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface ProgressTrackProps extends ProgressPrimitive.Track.Props {}

/** Full-width bar that holds the indicator. */
export function ProgressTrack({ className, ...props }: ProgressTrackProps) {
  return (
    <ProgressPrimitive.Track
      data-slot="progress-track"
      {...props}
      className={(state) => cn("col-span-2 h-2 overflow-hidden rounded-full bg-muted", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface ProgressIndicatorProps extends ProgressPrimitive.Indicator.Props {}

/** Filled part of the track; its width follows the value. */
export function ProgressIndicator({ className, ...props }: ProgressIndicatorProps) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      {...props}
      className={(state) => cn("h-full bg-primary", typeof className === "function" ? className(state) : className)}
    />
  );
}
