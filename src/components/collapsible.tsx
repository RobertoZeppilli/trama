"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { cn } from "../lib/cn";

// Each part resolves className the same way: Base UI allows a string or a function of its state.
function merge<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return (state: S) => cn(base, typeof className === "function" ? className(state) : className);
}

export interface CollapsibleProps extends CollapsiblePrimitive.Root.Props {}

/** One button that shows and hides a block of content, with the shadcn/ui parts on top of Base UI's Collapsible. Unstyled like shadcn/ui's, apart from the focus outline of the trigger. */
export function Collapsible({ className, ...props }: CollapsibleProps) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} className={merge("", className)} />;
}

export interface CollapsibleTriggerProps extends CollapsiblePrimitive.Trigger.Props {}

/** Button that toggles the content. Style it with `render`, for example `render={<Button variant="outline" />}`. */
export function CollapsibleTrigger({ className, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      {...props}
      // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
      className={merge(
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    />
  );
}

export interface CollapsibleContentProps extends CollapsiblePrimitive.Panel.Props {}

/** Content shown while the collapsible is open. */
export function CollapsibleContent({ className, ...props }: CollapsibleContentProps) {
  return <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} className={merge("", className)} />;
}
