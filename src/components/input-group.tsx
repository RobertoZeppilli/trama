"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";
import { Input, type InputProps } from "./input";
import { merge } from "./overlay";
import { Textarea, type TextareaProps } from "./textarea";

export interface InputGroupProps extends ComponentProps<"div"> {}

/**
 * One bordered box around a control and its addons, with the parts of shadcn/ui. Use `InputGroupInput` or `InputGroupTextarea` as the control:
 * their focus, invalid and disabled states style the whole box. Differences from shadcn/ui: none in names, parts or `align`/`size` values.
 */
export function InputGroup({ className, ...props }: InputGroupProps) {
  return (
    <div
      role="group"
      data-slot="input-group"
      {...props}
      className={cn(
        "flex w-full min-w-0 items-center rounded-md border-ui border-input bg-background text-foreground",
        "has-data-[align=block-end]:flex-col has-data-[align=block-start]:flex-col",
        "has-[[data-group-control]:focus-visible]:outline-solid has-[[data-group-control]:focus-visible]:outline-2 has-[[data-group-control]:focus-visible]:outline-offset-2 has-[[data-group-control]:focus-visible]:outline-ring",
        "has-[[data-group-control][aria-invalid=true]]:border-destructive has-[[data-group-control][data-invalid]]:border-destructive",
        "has-[[data-group-control]:disabled]:opacity-50",
        className,
      )}
    />
  );
}

const aligns = {
  "inline-start": "order-first pl-2",
  "inline-end": "order-last pr-2",
  "block-start": "order-first w-full px-3 pt-2",
  "block-end": "order-last w-full px-3 pb-2",
} as const;

export interface InputGroupAddonProps extends ComponentProps<"div"> {
  /** Side of the control the addon sits on. The `block-*` values stack it above or below. Same values as shadcn/ui. @default "inline-start" */
  align?: keyof typeof aligns;
}

/** Icons, text or buttons beside the control. Clicking it, outside its buttons, focuses the control. */
export function InputGroupAddon({ className, align = "inline-start", onClick, ...props }: InputGroupAddonProps) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || (event.target as Element).closest("button, a")) return;
        event.currentTarget.parentElement?.querySelector<HTMLElement>("[data-group-control]")?.focus();
      }}
      className={cn("flex cursor-text items-center gap-1 text-sm text-muted-foreground empty:hidden", aligns[align], className)}
    />
  );
}

const buttonSizes = {
  xs: "h-6 gap-1 px-2 text-xs",
  sm: "h-7 gap-1 px-2.5 text-sm",
  "icon-xs": "size-6 p-0",
  "icon-sm": "size-7 p-0",
} as const;

export interface InputGroupButtonProps extends Omit<ButtonProps, "size"> {
  /** Height and padding. Same values as shadcn/ui. @default "xs" */
  size?: keyof typeof buttonSizes;
}

/** `Button` sized for an addon. `variant` defaults to `ghost` and `type` to `button`. */
export function InputGroupButton({ className, variant = "ghost", size = "xs", ...props }: InputGroupButtonProps) {
  return (
    <Button
      data-slot="input-group-button"
      type="button"
      {...props}
      variant={variant}
      size={size}
      className={merge(cn("rounded-sm", buttonSizes[size]), className)}
    />
  );
}

export interface InputGroupTextProps extends ComponentProps<"span"> {}

/** Plain text or an icon inside an addon. */
export function InputGroupText({ className, ...props }: InputGroupTextProps) {
  return <span data-slot="input-group-text" {...props} className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)} />;
}

// The box draws the border and the focus ring, so the control drops its own.
const controlClasses = "min-w-0 flex-1 border-0 bg-transparent focus-visible:outline-0 disabled:opacity-100";

export interface InputGroupInputProps extends InputProps {}

/** The `Input` of an `InputGroup`. */
export function InputGroupInput({ className, ...props }: InputGroupInputProps) {
  return <Input data-slot="input-group-control" data-group-control="" {...props} className={merge(cn(controlClasses, "h-8 py-1"), className)} />;
}

export interface InputGroupTextareaProps extends TextareaProps {}

/** The `Textarea` of an `InputGroup`. */
export function InputGroupTextarea({ className, ...props }: InputGroupTextareaProps) {
  return <Textarea data-slot="input-group-control" data-group-control="" {...props} className={merge(cn(controlClasses, "w-full resize-none"), className)} />;
}
