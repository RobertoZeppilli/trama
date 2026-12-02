"use client";

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { merge } from "./overlay";

export interface ScrollAreaProps extends ScrollAreaPrimitive.Root.Props {}

/**
 * Scrollable box with themed scrollbars, with the parts of shadcn/ui on top of Base UI. Give it a size; it scrolls vertically, and
 * horizontally too when you add `<ScrollBar orientation="horizontal" />` among its children. Differences from shadcn/ui: none in names or parts.
 */
export function ScrollArea({ className, children, ...props }: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" {...props} className={merge("relative", className)}>
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
        className="size-full outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </ScrollAreaPrimitive.Root>
  );
}

export interface ScrollBarProps extends ScrollAreaPrimitive.Scrollbar.Props {}

/** Scrollbar of a `ScrollArea`, shown only when that axis overflows. The vertical one is already included. */
export function ScrollBar({ className, orientation = "vertical", ...props }: ScrollBarProps) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      {...props}
      className={merge("flex touch-none p-px select-none data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2.5", className)}
    >
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className="relative flex-1 rounded-full bg-border" />
    </ScrollAreaPrimitive.Scrollbar>
  );
}
