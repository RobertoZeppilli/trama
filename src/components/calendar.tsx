"use client";

import { createContext, useContext, useEffect, useImperativeHandle, useRef, type ComponentProps, type Ref } from "react";
import { DayPicker, getDefaultClassNames, type CalendarDay, type DayPickerProps, type Modifiers } from "react-day-picker";
import { cn } from "../lib/cn";
import { Button, buttonClasses, type ButtonProps } from "./button";

export type CalendarProps = DayPickerProps & {
  /** Variant of the previous and next month buttons. Same values as `Button`. @default "ghost" */
  buttonVariant?: ButtonProps["variant"];
  /** Ref to the root `div` of the calendar. */
  ref?: Ref<HTMLDivElement>;
};

// DayPicker renders its root itself and takes no `ref`, so the consumer's one travels through context.
const RootRefContext = createContext<Ref<HTMLDivElement> | undefined>(undefined);

function Root({ rootRef, className, ...props }: ComponentProps<"div"> & { rootRef?: Ref<HTMLDivElement> | undefined }) {
  const node = useRef<HTMLDivElement>(null);
  // `!`: handles are attached after the div, so the node exists. DayPicker needs `rootRef` too, for `animate`.
  useImperativeHandle(useContext(RootRefContext), () => node.current!, []);
  useImperativeHandle(rootRef, () => node.current!, []);
  // DayPicker concatenates `classNames.root` and `className`: cn() lets the later one win.
  return <div data-slot="calendar" {...props} ref={node} className={cn(className)} />;
}

const chevrons = { left: "m15 18-6-6 6-6", right: "m9 18 6-6-6-6", up: "m18 15-6-6-6 6", down: "m6 9 6 6 6-6" };

function Chevron({ className, orientation = "down" }: { className?: string; orientation?: keyof typeof chevrons }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cn("size-4", className)}>
      <path d={chevrons[orientation]} />
    </svg>
  );
}

/**
 * Month calendar with the API of shadcn/ui's Calendar, on top of react-day-picker: import it from `@robzepdev/trama/calendar` and install the `react-day-picker` peer dependency.
 * Every prop of `DayPicker` is accepted; days are buttons only with a `mode` (or `onDayClick`), and arrow keys move between them.
 *
 * Differences from shadcn/ui:
 * - day cells have a fixed size from the spacing scale instead of the `--cell-size` variable;
 * - the accessible name of a day has no English ordinal suffix ("June 10, 2026"), so that it contains the visible number;
 * - no react-day-picker stylesheet is loaded and the `rdp-*` classes are kept only on days, so `animate` has no visual effect;
 * - `ref` points to the root `div`.
 */
export function Calendar({ className, classNames, showOutsideDays = true, captionLayout = "label", buttonVariant = "ghost", formatters, components, ref, ...props }: CalendarProps) {
  const defaults = getDefaultClassNames();
  const dropdown = captionLayout !== "label";
  const navButton = cn(buttonClasses(buttonVariant, "icon"), "p-0 aria-disabled:pointer-events-none aria-disabled:opacity-50");
  return (
    <RootRefContext value={ref}>
      <DayPicker
        showOutsideDays={showOutsideDays}
        captionLayout={captionLayout}
        {...props}
        className={cn("bg-background p-2 text-foreground", className)}
        formatters={{ formatMonthDropdown: (date) => date.toLocaleString(props.locale?.code, { month: "short" }), ...formatters }}
        classNames={{
          root: "w-fit",
          months: "relative flex flex-col gap-4 md:flex-row",
          month: "flex w-full flex-col gap-4",
          nav: "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          button_previous: navButton,
          button_next: navButton,
          month_caption: "flex h-8 w-full items-center justify-center px-8",
          dropdowns: "flex h-8 w-full items-center justify-center gap-1.5 text-sm font-medium",
          dropdown_root: "relative rounded-md has-focus-visible:outline-2 has-focus-visible:outline-ring",
          // The native select lies invisible on top of the label that shows its value.
          dropdown: "absolute inset-0 bg-popover text-popover-foreground opacity-0",
          caption_label: cn("text-sm font-medium select-none", dropdown && "flex h-8 items-center gap-1 px-1"),
          month_grid: "w-full border-collapse",
          weekdays: "flex",
          weekday: "size-8 content-center text-xs font-normal text-muted-foreground select-none",
          week: "mt-2 flex w-full",
          week_number_header: "w-8 select-none",
          week_number: "size-8 content-center text-center text-xs text-muted-foreground select-none",
          day: cn("relative size-8 p-0 text-center text-sm select-none", defaults.day),
          range_start: cn("rounded-s-md bg-muted", defaults.range_start),
          range_middle: cn("bg-muted", defaults.range_middle),
          range_end: cn("rounded-e-md bg-muted", defaults.range_end),
          today: cn("rounded-md bg-muted", defaults.today),
          outside: cn("text-muted-foreground", defaults.outside),
          disabled: cn("text-muted-foreground", defaults.disabled),
          hidden: cn("invisible", defaults.hidden),
          ...classNames,
        }}
        components={{ Root, Chevron, DayButton: CalendarDayButton, ...components }}
      />
    </RootRefContext>
  );
}

export interface CalendarDayButtonProps extends Omit<ButtonProps, "variant" | "size"> {
  /** The day of the button, as given by react-day-picker. */
  day: CalendarDay;
  /** The states of the day (`selected`, `today`, `range_middle`, …), as given by react-day-picker. */
  modifiers: Modifiers;
}

/** The button of one day, used by `Calendar`. Wrap it in `components.DayButton` to add content to the days. */
export function CalendarDayButton({ className, day: _day, modifiers, ref, ...props }: CalendarDayButtonProps) {
  const node = useRef<HTMLButtonElement>(null);
  // `!`: the handle is attached after the button, so the node exists.
  useImperativeHandle(ref, () => node.current!, []);
  // react-day-picker moves the focus by flagging the day that must take it.
  useEffect(() => {
    if (modifiers.focused) node.current?.focus();
  }, [modifiers.focused]);
  const middle = modifiers.range_middle;
  const filled = modifiers.selected && !middle;
  return (
    <Button
      {...props}
      // "June 10th" does not contain the visible "10" as a word (axe label-content-name-mismatch, WCAG 2.5.3).
      aria-label={props["aria-label"]?.replace(/(\d)(?:st|nd|rd|th)\b/, "$1")}
      ref={node}
      data-slot="calendar-day-button"
      variant="ghost"
      size="icon"
      className={(state) =>
        cn(
          "relative w-full font-normal text-inherit focus-visible:z-10",
          filled && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
          // muted-foreground is not a contract pair with muted, so the middle of a range uses the foreground.
          middle && "rounded-none text-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
