"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, type CollapsibleContentProps, type CollapsibleProps, type CollapsibleTriggerProps } from "./collapsible";
import { merge } from "./overlay";

export interface TraceProps extends ComponentProps<"div"> {}

/**
 * List of the steps an agent took, with the parts of shadcn/ui: plain `TraceLine`s, or `TraceCollapsible`s that reveal a detail.
 * A line is made clickable by wrapping it in a link or a button, which gets the focus outline.
 * Differs from shadcn/ui: a running step pulses its icon (there is no title shimmer), a pending one is italic instead of faded to keep its contrast,
 * `TraceCollapsible` accepts `open` without `onOpenChange` like `Collapsible`, and `className` on `TraceCollapsibleContent` goes on the panel, which has no inner wrapper.
 */
export function Trace({ className, ...props }: TraceProps) {
  return (
    <div
      data-slot="trace"
      {...props}
      className={cn(
        "flex w-full min-w-0 flex-col gap-2",
        "*:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:rounded-sm *:has-[>[data-slot=trace-line]]:text-start",
        "*:has-[>[data-slot=trace-line]]:focus-visible:outline-solid *:has-[>[data-slot=trace-line]]:focus-visible:outline-2 *:has-[>[data-slot=trace-line]]:focus-visible:outline-offset-2 *:has-[>[data-slot=trace-line]]:focus-visible:outline-ring",
        className,
      )}
    />
  );
}

export interface TraceLineProps extends ComponentProps<"span"> {
  /** State of the step; leave it out for a finished one. It is only visual: say it in the text too. Same values as shadcn/ui. */
  status?: "running" | "error" | "pending";
}

/** One step: icon, title and an optional detail. */
export function TraceLine({ className, status, ...props }: TraceLineProps) {
  return (
    <span
      data-slot="trace-line"
      data-status={status}
      {...props}
      className={cn(
        "flex w-fit max-w-full min-w-0 items-center gap-2 text-sm text-muted-foreground transition-colors in-[a:hover,button:hover]:text-foreground",
        status === "error" && "text-destructive in-[a:hover,button:hover]:text-destructive",
        status === "pending" && "italic",
        status === "running" && "*:data-[slot=trace-icon]:animate-pulse motion-reduce:*:data-[slot=trace-icon]:animate-none",
        className,
      )}
    />
  );
}

export interface TraceIconProps extends ComponentProps<"span"> {}

/** Icon of a step, hidden from assistive technology. */
export function TraceIcon({ className, ...props }: TraceIconProps) {
  return <span data-slot="trace-icon" aria-hidden="true" {...props} className={cn("flex size-4 shrink-0 items-center justify-center *:[svg]:size-4", className)} />;
}

export interface TraceTitleProps extends ComponentProps<"span"> {}

/** What the step did, cut at one line. */
export function TraceTitle({ className, ...props }: TraceTitleProps) {
  return <span data-slot="trace-title" {...props} className={cn("min-w-0 truncate", className)} />;
}

export interface TraceDescriptionProps extends ComponentProps<"span"> {}

/** Short detail after the title, such as a duration. */
export function TraceDescription({ className, ...props }: TraceDescriptionProps) {
  return <span data-slot="trace-description" {...props} className={cn("shrink-0 text-xs tabular-nums", className)} />;
}

export interface TraceCollapsibleProps extends CollapsibleProps {}

/** A step with a detail to show and hide: a `Collapsible`. */
export function TraceCollapsible({ className, ...props }: TraceCollapsibleProps) {
  return <Collapsible data-slot="trace-collapsible" {...props} className={merge("flex w-full min-w-0 flex-col", className)} />;
}

export interface TraceCollapsibleTriggerProps extends CollapsibleTriggerProps {}

/** Button around a `TraceLine` that opens the detail. It draws a chevron after its children. */
export function TraceCollapsibleTrigger({ className, children, ...props }: TraceCollapsibleTriggerProps) {
  return (
    <CollapsibleTrigger
      data-slot="trace-collapsible-trigger"
      {...props}
      className={merge(
        "group/trace-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-sm text-start text-muted-foreground transition-colors hover:text-foreground has-data-[status=error]:text-destructive",
        className,
      )}
    >
      {children}
      <TraceIcon className="transition-transform group-aria-expanded/trace-trigger:rotate-90 rtl:rotate-180 rtl:group-aria-expanded/trace-trigger:rotate-90">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 4 4 4-4 4" />
        </svg>
      </TraceIcon>
    </CollapsibleTrigger>
  );
}

export interface TraceCollapsibleContentProps extends CollapsibleContentProps {}

/** Detail of the step, indented under it along a rule. */
export function TraceCollapsibleContent({ className, ...props }: TraceCollapsibleContentProps) {
  return (
    <CollapsibleContent
      data-slot="trace-collapsible-content"
      {...props}
      className={merge(
        // The padding collapses with the height, otherwise it would keep a closing panel from reaching zero.
        "ms-2 h-(--collapsible-panel-height) min-w-0 overflow-hidden border-s-(length:--ui-border-width) border-border py-1 ps-4 text-sm leading-relaxed wrap-break-word text-muted-foreground transition-all data-ending-style:h-0 data-ending-style:py-0 data-starting-style:h-0 data-starting-style:py-0",
        className,
      )}
    />
  );
}
