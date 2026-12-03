"use client";

import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export interface TableProps extends ComponentProps<"table"> {}

/**
 * Data table on the native `table` elements, with the parts of shadcn/ui. A wide table scrolls sideways inside its own container;
 * `ref`, `className` and the other props go to the `table`. Name it with a `TableCaption`. Differences from shadcn/ui: none in names or parts.
 */
export function Table({ className, ...props }: TableProps) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <table data-slot="table" {...props} className={cn("w-full caption-bottom text-sm", className)} />
    </div>
  );
}

export interface TableHeaderProps extends ComponentProps<"thead"> {}

/** The `thead`: holds the row of `TableHead` cells. */
export function TableHeader({ className, ...props }: TableHeaderProps) {
  return <thead data-slot="table-header" {...props} className={cn(className)} />;
}

export interface TableBodyProps extends ComponentProps<"tbody"> {}

/** The `tbody`: holds the data rows. */
export function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody data-slot="table-body" {...props} className={cn("*:last:border-b-0", className)} />;
}

export interface TableFooterProps extends ComponentProps<"tfoot"> {}

/** The `tfoot`, e.g. for totals. */
export function TableFooter({ className, ...props }: TableFooterProps) {
  return <tfoot data-slot="table-footer" {...props} className={cn("border-border bg-muted/50 font-medium border-t-(length:--ui-border-width,1px) *:last:border-b-0", className)} />;
}

export interface TableRowProps extends ComponentProps<"tr"> {}

/** A row. Mark a selected one with `data-state="selected"`. */
export function TableRow({ className, ...props }: TableRowProps) {
  return <tr data-slot="table-row" {...props} className={cn("border-border border-b-(length:--ui-border-width,1px) hover:bg-muted/50 data-[state=selected]:bg-muted", className)} />;
}

export interface TableHeadProps extends ComponentProps<"th"> {}

/** Header cell, a `th`. For a row header pass `scope="row"`. */
export function TableHead({ className, ...props }: TableHeadProps) {
  return <th data-slot="table-head" {...props} className={cn("h-10 px-2 text-start align-middle font-medium whitespace-nowrap text-foreground", className)} />;
}

export interface TableCellProps extends ComponentProps<"td"> {}

/** Data cell, a `td`. */
export function TableCell({ className, ...props }: TableCellProps) {
  return <td data-slot="table-cell" {...props} className={cn("p-2 align-middle whitespace-nowrap", className)} />;
}

export interface TableCaptionProps extends ComponentProps<"caption"> {}

/** Caption shown under the table; it is also the table's accessible name. */
export function TableCaption({ className, ...props }: TableCaptionProps) {
  return <caption data-slot="table-caption" {...props} className={cn("mt-4 text-sm text-muted-foreground", className)} />;
}
