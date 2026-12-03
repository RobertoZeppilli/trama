"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useContext, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface SheetProps extends DialogPrimitive.Root.Props {}

/** Groups all parts of the sheet. Doesn't render an element. */
export function Sheet(props: SheetProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <DialogPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface SheetTriggerProps extends DialogPrimitive.Trigger.Props {}

/** Button that opens the sheet. */
export function SheetTrigger({ ref, ...props }: SheetTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" render={<Button />} {...props} ref={triggerRef(setTrigger, ref)} />;
}

export interface SheetContentProps extends DialogPrimitive.Popup.Props {
  /** Edge of the screen the sheet slides in from. @default "right" */
  side?: "top" | "right" | "bottom" | "left";
}

const sides = {
  top: "inset-x-0 top-0 max-h-[80dvh]",
  right: "inset-y-0 right-0 w-3/4 max-w-sm",
  bottom: "inset-x-0 bottom-0 max-h-[80dvh]",
  left: "inset-y-0 left-0 w-3/4 max-w-sm",
};

/**
 * Popup with its backdrop, in a portal. It takes the theme and scheme of the trigger's subtree.
 * Differs from shadcn/ui: there is no built-in close button (add a `SheetClose`) and no slide animation.
 */
export function SheetContent({ className, side = "right", ...props }: SheetContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <DialogPrimitive.Portal ref={themeRef(trigger)}>
      <DialogPrimitive.Backdrop data-slot="sheet-backdrop" className="fixed inset-0 z-50 bg-overlay" />
      <DialogPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        {...props}
        className={merge(
          `fixed z-50 flex flex-col gap-4 overflow-y-auto border-ui border-border bg-popover p-6 font-sans text-popover-foreground shadow-md outline-hidden ${sides[side]}`,
          className,
        )}
      />
    </DialogPrimitive.Portal>
  );
}

export interface SheetHeaderProps extends React.ComponentProps<"div"> {}

/** Groups the title and description. */
export function SheetHeader({ className, ...props }: SheetHeaderProps) {
  return <div data-slot="sheet-header" {...props} className={cn("flex flex-col gap-1.5", className)} />;
}

export interface SheetFooterProps extends React.ComponentProps<"div"> {}

/** Holds the actions, usually `SheetClose` buttons. */
export function SheetFooter({ className, ...props }: SheetFooterProps) {
  return <div data-slot="sheet-footer" {...props} className={cn("mt-auto flex flex-col gap-2", className)} />;
}

export interface SheetTitleProps extends DialogPrimitive.Title.Props {}

/** Accessible name of the sheet. */
export function SheetTitle({ className, ...props }: SheetTitleProps) {
  return <DialogPrimitive.Title data-slot="sheet-title" {...props} className={merge("text-lg leading-none font-semibold", className)} />;
}

export interface SheetDescriptionProps extends DialogPrimitive.Description.Props {}

/** Accessible description of the sheet. */
export function SheetDescription({ className, ...props }: SheetDescriptionProps) {
  return <DialogPrimitive.Description data-slot="sheet-description" {...props} className={merge("text-sm text-muted-foreground", className)} />;
}

export interface SheetCloseProps extends DialogPrimitive.Close.Props {}

/** Button that closes the sheet. */
export function SheetClose(props: SheetCloseProps) {
  return <DialogPrimitive.Close data-slot="sheet-close" render={<Button variant="outline" />} {...props} />;
}
