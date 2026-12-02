"use client";

import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { merge } from "./overlay";

export interface InputOTPProps extends Omit<OTPFieldPrimitive.Root.Props, "length"> {
  /** Number of characters of the code: render one `InputOTPSlot` for each. Same name as shadcn/ui (Base UI's `length`). */
  maxLength: number;
}

/**
 * One-time code entered one character per box, with the names and parts of shadcn/ui on top of Base UI's OTP Field instead of input-otp.
 * Typing advances, Backspace goes back and pasting fills the boxes. Label it with a `<label htmlFor>` matching its `id`, or put it in a `Field`.
 *
 * Differences from shadcn/ui and input-otp:
 * - the value changes through `onValueChange` and completes through `onValueComplete` (Base UI), not `onChange` and `onComplete`;
 * - `pattern` is replaced by `validationType` (default `"numeric"`) and `normalizeValue`;
 * - not supported: `containerClassName` (use `className`), `textAlign`, `pasteTransformer` (use `normalizeValue`), `pushPasswordManagerStrategy`, `noScriptCSSFallback`, the `render` prop with slot data and `children` as a function;
 * - each `InputOTPSlot` is a real input, so there is no fake caret and `index` is not needed.
 */
export function InputOTP({ className, maxLength, ...props }: InputOTPProps) {
  return <OTPFieldPrimitive.Root data-slot="input-otp" {...props} length={maxLength} className={merge("flex items-center gap-2 data-disabled:opacity-50", className)} />;
}

export interface InputOTPGroupProps extends ComponentProps<"div"> {}

/** Boxes joined side by side. */
export function InputOTPGroup({ className, ...props }: InputOTPGroupProps) {
  return <div data-slot="input-otp-group" {...props} className={cn("flex items-center", className)} />;
}

export interface InputOTPSlotProps extends OTPFieldPrimitive.Input.Props {
  /** Accepted so that shadcn/ui code type-checks, and ignored: the position of a slot is its order inside `InputOTP`. */
  index?: number;
}

/** The box of one character. */
export function InputOTPSlot({ className, index: _index, ...props }: InputOTPSlotProps) {
  return (
    <OTPFieldPrimitive.Input
      data-slot="input-otp-slot"
      {...props}
      className={merge(
        cn(
          "relative size-9 border-ui border-input bg-background text-center text-base text-foreground",
          "not-first:-ms-(--ui-border-width) first:rounded-s-md last:rounded-e-md",
          // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
          "outline-hidden focus-visible:z-10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "disabled:cursor-not-allowed",
        ),
        className,
      )}
    />
  );
}

export interface InputOTPSeparatorProps extends OTPFieldPrimitive.Separator.Props {}

/** Dash between two groups. */
export function InputOTPSeparator({ className, ...props }: InputOTPSeparatorProps) {
  return (
    <OTPFieldPrimitive.Separator data-slot="input-otp-separator" {...props} className={merge("flex items-center text-muted-foreground", className)}>
      {props.children ?? (
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-4">
          <path d="M5 12h14" />
        </svg>
      )}
    </OTPFieldPrimitive.Separator>
  );
}
