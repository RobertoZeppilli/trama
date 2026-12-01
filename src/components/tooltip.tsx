"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { useContext, useState } from "react";
import { Button } from "./button";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface TooltipProviderProps extends TooltipPrimitive.Provider.Props {}

/** Shares the open delay between tooltips, so moving from one to the next shows it at once. Optional. */
export function TooltipProvider(props: TooltipProviderProps) {
  return <TooltipPrimitive.Provider {...props} />;
}

export interface TooltipProps extends TooltipPrimitive.Root.Props {}

/** Groups all parts of the tooltip. Doesn't render an element. */
export function Tooltip(props: TooltipProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <TooltipPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface TooltipTriggerProps extends TooltipPrimitive.Trigger.Props {}

/** Button the tooltip describes. Shows on hover and on keyboard focus. */
export function TooltipTrigger({ ref, ...props }: TooltipTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" render={<Button variant="outline" />} {...props} ref={triggerRef(setTrigger, ref)} />;
}

export interface TooltipContentProps
  extends TooltipPrimitive.Popup.Props,
    Pick<TooltipPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> {}

/** Popup in a portal. It takes the theme and scheme of the subtree the trigger is in. Keep it to a short text: it can't hold interactive content. */
export function TooltipContent({ className, side, align, sideOffset = 4, ...props }: TooltipContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner ref={themeRef(trigger)} side={side} align={align} sideOffset={sideOffset} className="z-50">
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          // Base UI doesn't set a role on the popup; the trigger points at it, and assistive tech needs it to be a tooltip.
          role="tooltip"
          {...props}
          className={merge("w-fit rounded-md bg-foreground px-3 py-1.5 font-sans text-xs text-background", className)}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}
