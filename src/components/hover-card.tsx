"use client";

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import { useContext, useState } from "react";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface HoverCardProps extends PreviewCardPrimitive.Root.Props {}

/** Groups all parts of the hover card. Doesn't render an element. Built on Base UI's PreviewCard. */
export function HoverCard(props: HoverCardProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <PreviewCardPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface HoverCardTriggerProps extends PreviewCardPrimitive.Trigger.Props {}

/** Link that shows the card on hover and on keyboard focus. Renders an `<a>`: give it an `href`. */
export function HoverCardTrigger({ className, ref, ...props }: HoverCardTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return (
    <PreviewCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      {...props}
      ref={triggerRef(setTrigger, ref)}
      className={merge(
        "rounded-sm underline underline-offset-4 outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    />
  );
}

export interface HoverCardContentProps
  extends PreviewCardPrimitive.Popup.Props,
    Pick<PreviewCardPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> {}

/** Popup in a portal. It takes the theme and scheme of the subtree the trigger is in. It is a preview: don't put the only way to do something in it. */
export function HoverCardContent({ className, side, align, sideOffset = 4, ...props }: HoverCardContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <PreviewCardPrimitive.Portal>
      <PreviewCardPrimitive.Positioner ref={themeRef(trigger)} side={side} align={align} sideOffset={sideOffset} className="z-50">
        <PreviewCardPrimitive.Popup
          data-slot="hover-card-content"
          {...props}
          className={merge(
            "w-64 rounded-lg border-ui border-border bg-popover p-4 font-sans text-sm text-popover-foreground shadow-md outline-hidden",
            className,
          )}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  );
}
