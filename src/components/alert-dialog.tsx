"use client";

import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { useContext, useState } from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface AlertDialogProps extends AlertDialogPrimitive.Root.Props {}

/** Groups all parts of the alert dialog. Doesn't render an element. */
export function AlertDialog(props: AlertDialogProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <AlertDialogPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface AlertDialogTriggerProps extends AlertDialogPrimitive.Trigger.Props {}

/** Button that opens the alert dialog. */
export function AlertDialogTrigger({ ref, ...props }: AlertDialogTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" render={<Button />} {...props} ref={triggerRef(setTrigger, ref)} />;
}

export interface AlertDialogContentProps extends AlertDialogPrimitive.Popup.Props {
  /** Width of the popup. @default "default" */
  size?: "default" | "sm";
}

/**
 * Popup with its backdrop, in a portal. It takes the theme and scheme of the trigger's subtree.
 * As in Base UI, Escape closes it but a click outside doesn't.
 * Differs from shadcn/ui: there is no `AlertDialogMedia`.
 */
export function AlertDialogContent({ className, size = "default", ...props }: AlertDialogContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <AlertDialogPrimitive.Portal ref={themeRef(trigger)}>
      <AlertDialogPrimitive.Backdrop data-slot="alert-dialog-backdrop" className="fixed inset-0 z-50 bg-overlay" />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        data-size={size}
        {...props}
        className={merge(
          "fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-var(--spacing)*8)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border-ui border-border bg-popover p-6 font-sans text-popover-foreground shadow-md outline-hidden data-[size=default]:max-w-lg data-[size=sm]:max-w-sm",
          className,
        )}
      />
    </AlertDialogPrimitive.Portal>
  );
}

export interface AlertDialogHeaderProps extends React.ComponentProps<"div"> {}

/** Groups the title and description. */
export function AlertDialogHeader({ className, ...props }: AlertDialogHeaderProps) {
  return <div data-slot="alert-dialog-header" {...props} className={cn("flex flex-col gap-1.5", className)} />;
}

export interface AlertDialogFooterProps extends React.ComponentProps<"div"> {}

/** Holds the actions, usually `AlertDialogCancel` and `AlertDialogAction`. */
export function AlertDialogFooter({ className, ...props }: AlertDialogFooterProps) {
  return <div data-slot="alert-dialog-footer" {...props} className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} />;
}

export interface AlertDialogTitleProps extends AlertDialogPrimitive.Title.Props {}

/** Accessible name of the alert dialog. */
export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" {...props} className={merge("text-lg leading-none font-semibold", className)} />;
}

export interface AlertDialogDescriptionProps extends AlertDialogPrimitive.Description.Props {}

/** Accessible description of the alert dialog. */
export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
  return (
    <AlertDialogPrimitive.Description data-slot="alert-dialog-description" {...props} className={merge("text-sm text-muted-foreground", className)} />
  );
}

export interface AlertDialogActionProps extends AlertDialogPrimitive.Close.Props {
  /** Visual emphasis, as on `Button`. @default "default" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding, as on `Button`. @default "default" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that confirms and closes the alert dialog. */
export function AlertDialogAction({ variant = "default", size = "default", ...props }: AlertDialogActionProps) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-action" render={<Button variant={variant} size={size} />} {...props} />;
}

export interface AlertDialogCancelProps extends AlertDialogPrimitive.Close.Props {
  /** Visual emphasis, as on `Button`. @default "outline" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding, as on `Button`. @default "default" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that dismisses the alert dialog. */
export function AlertDialogCancel({ variant = "outline", size = "default", ...props }: AlertDialogCancelProps) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-cancel" render={<Button variant={variant} size={size} />} {...props} />;
}
