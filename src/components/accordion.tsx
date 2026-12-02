"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { cn } from "../lib/cn";

// Each part resolves className the same way: Base UI allows a string or a function of its state.
function merge<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return (state: S) => cn(base, typeof className === "function" ? className(state) : className);
}

export interface AccordionProps<Value = any> extends AccordionPrimitive.Root.Props<Value> {}

/**
 * Stack of headings that each show and hide a panel, with the shadcn/ui parts on top of Base UI's Accordion.
 * Differs from shadcn/ui (Radix): there is no `type` or `collapsible`; Base UI's `multiple` prop and array `value` are used, so `value` is always an array and the open item can always be closed.
 * `className` on `AccordionContent` goes on the panel itself, which has no inner wrapper.
 */
export function Accordion<Value = any>({ className, ...props }: AccordionProps<Value>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} className={merge("flex w-full flex-col", className)} />;
}

export interface AccordionItemProps extends AccordionPrimitive.Item.Props {}

/** One heading with its panel. `value` identifies it in the `value` array of `Accordion`. */
export function AccordionItem({ className, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      {...props}
      className={merge("border-border not-last:border-b-(length:--ui-border-width,1px)", className)}
    />
  );
}

export interface AccordionTriggerProps extends AccordionPrimitive.Trigger.Props {}

/** Button that opens and closes the panel, inside an `<h3>`. It draws a chevron after its children. */
export function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Header data-slot="accordion-header" className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        {...props}
        className={merge(
          cn(
            "group flex flex-1 items-center justify-between gap-4 rounded-md py-3 text-start text-sm font-medium text-foreground hover:underline",
            // outline-hidden sets outline-style: none, so focus-visible must set it back to solid
            "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            "data-disabled:pointer-events-none data-disabled:opacity-50",
          ),
          className,
        )}
      >
        {children}
        <svg
          data-slot="accordion-trigger-icon"
          viewBox="0 0 16 16"
          className="size-4 shrink-0 text-muted-foreground transition-transform group-data-panel-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export interface AccordionContentProps extends AccordionPrimitive.Panel.Props {}

/** Panel shown while its item is open, animated with the theme's motion. */
export function AccordionContent({ className, ...props }: AccordionContentProps) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      {...props}
      className={merge(
        // The padding collapses with the height, otherwise it would keep a closing panel from reaching zero.
        "h-(--accordion-panel-height) overflow-hidden pb-3 text-sm text-foreground transition-all data-ending-style:h-0 data-ending-style:py-0 data-starting-style:h-0 data-starting-style:py-0",
        className,
      )}
    />
  );
}
