"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export interface TextareaProps extends Omit<ComponentProps<"textarea">, "className"> {
  /** Extra classes, merged after the base ones. A function receives the Base UI state. */
  className?: InputPrimitive.Props["className"];
}

/** Multi-line text input with the shadcn/ui API. Built on Base UI's input rendered as a `textarea`, so inside `Field` it is linked to the label, description and error. */
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <InputPrimitive
      data-slot="textarea"
      render={<textarea />}
      {...(props as InputPrimitive.Props)}
      className={(state) =>
        cn(
          "min-h-16 w-full rounded-md border-ui border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground",
          // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
          "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
