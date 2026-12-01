"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "../lib/cn";

export interface SliderProps extends SliderPrimitive.Root.Props {
  /** Accessible name of every thumb. Use `getAriaLabel` on the thumbs of a range slider that needs a different name for each. */
  "aria-label"?: string | undefined;
  /** Current value (controlled). An array renders one thumb per item. */
  value?: number | readonly number[] | undefined;
  /** Initial value (uncontrolled). An array renders one thumb per item. */
  defaultValue?: number | readonly number[] | undefined;
}

/** Slider with the shadcn/ui API on top of Base UI. Control, track, range and thumbs are rendered inside, one thumb per item of `value` or `defaultValue`; there are no separate parts. */
export function Slider({ className, value, defaultValue, "aria-label": ariaLabel, ...props }: SliderProps) {
  const current = value ?? defaultValue ?? 0;
  const thumbs = Array.isArray(current) ? current.length : 1;
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      {...props}
      className={(state) => cn("w-full data-disabled:cursor-not-allowed data-disabled:opacity-50", typeof className === "function" ? className(state) : className)}
    >
      <SliderPrimitive.Control data-slot="slider-control" className="flex h-5 w-full touch-none items-center select-none">
        <SliderPrimitive.Track data-slot="slider-track" className="h-1.5 w-full rounded-full bg-muted">
          <SliderPrimitive.Indicator data-slot="slider-range" className="rounded-full bg-primary" />
          {Array.from({ length: thumbs }, (_, index) => (
            <SliderPrimitive.Thumb
              key={index}
              index={index}
              data-slot="slider-thumb"
              getAriaLabel={ariaLabel ? () => ariaLabel : undefined}
              className="size-4 rounded-full border-ui border-primary bg-background outline-hidden has-focus-visible:outline-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}
