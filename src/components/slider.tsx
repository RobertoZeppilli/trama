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
      className={(state) => cn("w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-disabled:cursor-not-allowed data-disabled:opacity-50", typeof className === "function" ? className(state) : className)}
    >
      <SliderPrimitive.Control data-slot="slider-control" className="flex touch-none items-center select-none data-[orientation=horizontal]:h-5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-5 data-[orientation=vertical]:flex-col">
        <SliderPrimitive.Track data-slot="slider-track" className="rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5">
          <SliderPrimitive.Indicator data-slot="slider-range" className="rounded-full bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full" />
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
