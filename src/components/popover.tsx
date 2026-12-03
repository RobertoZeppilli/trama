"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useContext, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface PopoverProps extends PopoverPrimitive.Root.Props {}

/** Groups all parts of the popover. Doesn't render an element. */
export function Popover(props: PopoverProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <PopoverPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface PopoverTriggerProps extends PopoverPrimitive.Trigger.Props {}

/** Button that opens the popover. */
export function PopoverTrigger({ ref, ...props }: PopoverTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" render={<Button variant="outline" />} {...props} ref={triggerRef(setTrigger, ref)} />;
}

export interface PopoverContentProps
  extends PopoverPrimitive.Popup.Props,
    Pick<PopoverPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> {}

/**
 * Popup in a portal. It takes the theme and scheme of the subtree the trigger is in.
 * Differs from shadcn/ui: there is no `PopoverAnchor`; to anchor elsewhere, use Base UI's `anchor` on a positioner, which isn't exposed here.
 */
export function PopoverContent({ className, side, align, sideOffset = 4, ...props }: PopoverContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner ref={themeRef(trigger)} side={side} align={align} sideOffset={sideOffset} className="z-50">
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          {...props}
          className={merge(
            "w-72 rounded-lg border-ui border-border bg-popover p-4 font-sans text-popover-foreground shadow-md outline-hidden",
            className,
          )}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export interface PopoverHeaderProps extends React.ComponentProps<"div"> {}

/** Groups the title and description. */
export function PopoverHeader({ className, ...props }: PopoverHeaderProps) {
  return <div data-slot="popover-header" {...props} className={cn("flex flex-col gap-1", className)} />;
}

export interface PopoverTitleProps extends PopoverPrimitive.Title.Props {}

/** Accessible name of the popover. */
export function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return <PopoverPrimitive.Title data-slot="popover-title" {...props} className={merge("font-heading font-medium", className)} />;
}

export interface PopoverDescriptionProps extends PopoverPrimitive.Description.Props {}

/** Accessible description of the popover. */
export function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return <PopoverPrimitive.Description data-slot="popover-description" {...props} className={merge("text-sm text-muted-foreground", className)} />;
}
