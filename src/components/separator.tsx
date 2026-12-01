"use client";

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cn } from "../lib/cn";

export interface SeparatorProps extends SeparatorPrimitive.Props {}

/**
 * Line between two groups of content. Renders `role="separator"` with `aria-orientation` following `orientation`.
 * Differs from shadcn/ui: there is no `decorative` prop, because Base UI always exposes the separator to assistive technology.
 */
export function Separator({ className, orientation = "horizontal", ...props }: SeparatorProps) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      {...props}
      className={(state) =>
        cn(
          "shrink-0 bg-border data-[orientation=horizontal]:h-(--ui-border-width) data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-(--ui-border-width) data-[orientation=vertical]:self-stretch",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
