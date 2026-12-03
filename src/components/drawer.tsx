"use client";

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { useContext, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface DrawerProps extends DrawerPrimitive.Root.Props {}

/**
 * Groups all parts of the drawer. Doesn't render an element.
 * The edge it sits on follows `swipeDirection`, the direction that dismisses it (`down` by default, so it sits at the bottom).
 */
export function Drawer(props: DrawerProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <DrawerPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface DrawerTriggerProps extends DrawerPrimitive.Trigger.Props {}

/** Button that opens the drawer. */
export function DrawerTrigger({ ref, ...props }: DrawerTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" render={<Button />} {...props} ref={triggerRef(setTrigger, ref)} />;
}

export interface DrawerContentProps extends DrawerPrimitive.Popup.Props {}

/**
 * Popup with its backdrop, in a portal. It takes the theme and scheme of the trigger's subtree.
 * Differs from shadcn/ui (Vaul): there is no `direction` prop on the content (use `swipeDirection` on `Drawer`), no drag handle and no `DrawerOverlay`, `DrawerPortal` or `DrawerNested`.
 */
export function DrawerContent({ className, ...props }: DrawerContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <DrawerPrimitive.Portal ref={themeRef(trigger)}>
      <DrawerPrimitive.Backdrop data-slot="drawer-backdrop" className="fixed inset-0 z-50 bg-overlay" />
      <DrawerPrimitive.Popup
        data-slot="drawer-content"
        {...props}
        className={merge(
          "fixed z-50 flex flex-col gap-4 overflow-y-auto border-ui border-border bg-popover p-4 font-sans text-popover-foreground shadow-md outline-hidden data-[swipe-direction=down]:inset-x-0 data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:max-h-[80dvh] data-[swipe-direction=down]:rounded-t-lg data-[swipe-direction=left]:inset-y-0 data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:w-3/4 data-[swipe-direction=left]:max-w-sm data-[swipe-direction=right]:inset-y-0 data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:w-3/4 data-[swipe-direction=right]:max-w-sm data-[swipe-direction=up]:inset-x-0 data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:max-h-[80dvh] data-[swipe-direction=up]:rounded-b-lg",
          className,
        )}
      />
    </DrawerPrimitive.Portal>
  );
}

export interface DrawerHeaderProps extends React.ComponentProps<"div"> {}

/** Groups the title and description. */
export function DrawerHeader({ className, ...props }: DrawerHeaderProps) {
  return <div data-slot="drawer-header" {...props} className={cn("flex flex-col gap-1.5", className)} />;
}

export interface DrawerFooterProps extends React.ComponentProps<"div"> {}

/** Holds the actions, usually `DrawerClose` buttons. */
export function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return <div data-slot="drawer-footer" {...props} className={cn("mt-auto flex flex-col gap-2", className)} />;
}

export interface DrawerTitleProps extends DrawerPrimitive.Title.Props {}

/** Accessible name of the drawer. */
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return <DrawerPrimitive.Title data-slot="drawer-title" {...props} className={merge("text-lg leading-none font-semibold", className)} />;
}

export interface DrawerDescriptionProps extends DrawerPrimitive.Description.Props {}

/** Accessible description of the drawer. */
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return <DrawerPrimitive.Description data-slot="drawer-description" {...props} className={merge("text-sm text-muted-foreground", className)} />;
}

export interface DrawerCloseProps extends DrawerPrimitive.Close.Props {}

/** Button that closes the drawer. */
export function DrawerClose(props: DrawerCloseProps) {
  return <DrawerPrimitive.Close data-slot="drawer-close" render={<Button variant="outline" />} {...props} />;
}
