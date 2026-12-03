"use client";

import { cn, Popover, PopoverContent, PopoverTrigger } from "@robzepdev/trama";
import { Calendar } from "@robzepdev/trama/calendar";

export type DatePickerProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  /** The picked day, held by you. */
  selected: Date | undefined;
  /** Called with the day clicked, or `undefined` when the picked one is clicked again. */
  onSelect: (date: Date | undefined) => void;
};

/** Date picker content: a button that shows the date and opens a calendar in a popover. It has no shell: put it inside your page, e.g. `SidebarInset`. */
export function DatePicker({ selected, onSelect, className, ...props }: DatePickerProps) {
  return (
    <div {...props} className={cn("flex min-w-0 flex-col items-start gap-4", className)}>
      <h1 className="text-2xl font-heading font-(weight:--font-weight-heading)">Date picker</h1>
      <Popover>
        <PopoverTrigger className={cn("w-64 justify-start", !selected && "text-muted-foreground")}>
          {selected ? selected.toLocaleDateString("en-US", { dateStyle: "long" }) : "Pick a date"}
        </PopoverTrigger>
        <PopoverContent aria-label="Choose a date" align="start" className="w-auto p-0">
          <Calendar mode="single" selected={selected} onSelect={onSelect} {...(selected && { defaultMonth: selected })} />
        </PopoverContent>
      </Popover>
    </div>
  );
}
