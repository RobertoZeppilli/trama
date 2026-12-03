"use client";

import { Meter as MeterPrimitive } from "@base-ui/react/meter";
import { cn } from "../lib/cn";

export interface MeterProps extends MeterPrimitive.Root.Props {}

/** Gauge for a value within a known range. Not in shadcn/ui: these are Base UI's parts in flat form. Compose `MeterLabel`, `MeterValue` and `MeterTrack` (with `MeterIndicator` inside) in it. */
export function Meter({ className, ...props }: MeterProps) {
  return (
    <MeterPrimitive.Root
      data-slot="meter"
      {...props}
      className={(state) => cn("grid w-full grid-cols-2 gap-y-2", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface MeterLabelProps extends MeterPrimitive.Label.Props {}

/** Accessible name of the meter. */
export function MeterLabel({ className, ...props }: MeterLabelProps) {
  return (
    <MeterPrimitive.Label
      data-slot="meter-label"
      {...props}
      className={(state) => cn("text-sm font-medium text-foreground", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface MeterValueProps extends MeterPrimitive.Value.Props {}

/** Formatted value, shown as text. */
export function MeterValue({ className, ...props }: MeterValueProps) {
  return (
    <MeterPrimitive.Value
      data-slot="meter-value"
      {...props}
      className={(state) => cn("text-end text-sm text-muted-foreground", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface MeterTrackProps extends MeterPrimitive.Track.Props {}

/** Full-width bar that holds the indicator. */
export function MeterTrack({ className, ...props }: MeterTrackProps) {
  return (
    <MeterPrimitive.Track
      data-slot="meter-track"
      {...props}
      className={(state) => cn("col-span-2 h-2 overflow-hidden rounded-full bg-muted", typeof className === "function" ? className(state) : className)}
    />
  );
}

export interface MeterIndicatorProps extends MeterPrimitive.Indicator.Props {}

/** Filled part of the track; its width follows the value. */
export function MeterIndicator({ className, ...props }: MeterIndicatorProps) {
  return (
    <MeterPrimitive.Indicator
      data-slot="meter-indicator"
      {...props}
      className={(state) => cn("h-full bg-primary", typeof className === "function" ? className(state) : className)}
    />
  );
}
