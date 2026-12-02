"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { useContext, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";
import { itemClasses, labelClasses, listClasses, messageClasses, popupClasses, separatorClasses } from "./listbox";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface ComboboxProps<Value, Multiple extends boolean | undefined = false> extends ComboboxPrimitive.Root.Props<Value, Multiple> {
  /** The parts of the combobox. */
  children?: ComboboxPrimitive.Root.Props<Value, Multiple>["children"];
}

/**
 * Input that filters a list and selects from it, with the parts of shadcn/ui on top of Base UI. Pass `items` and render them with a function inside
 * `ComboboxList` to have them filtered as the user types. Differences from shadcn/ui: `ComboboxContent` has no `Portal` part to compose,
 * and `ComboboxTrigger` renders an outline `Button` unless `render` says otherwise.
 */
export function Combobox<Value, Multiple extends boolean | undefined = false>(props: ComboboxProps<Value, Multiple>) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <ComboboxPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface ComboboxValueProps extends ComboboxPrimitive.Value.Props {}

/** The selected value, as text or through a function child. Renders no element, so it has no `data-slot`, `ref` or `className`. */
export function ComboboxValue(props: ComboboxValueProps) {
  return <ComboboxPrimitive.Value {...props} />;
}

const chevron = (
  <svg viewBox="0 0 16 16" className="size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M4 6l4 4 4-4" />
  </svg>
);

export interface ComboboxTriggerProps extends ComboboxPrimitive.Trigger.Props {}

/** Button that opens the popup, with a chevron after its children. Use it with a `ComboboxInput` inside `ComboboxContent` for a searchable select. */
export function ComboboxTrigger({ className, children, ref, ...props }: ComboboxTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      render={<Button variant="outline" />}
      {...props}
      ref={triggerRef(setTrigger, ref)}
      className={merge("justify-between gap-2", className)}
    >
      {children}
      {chevron}
    </ComboboxPrimitive.Trigger>
  );
}

export interface ComboboxInputProps extends Omit<ComboboxPrimitive.Input.Props, "className"> {
  /** Extra classes for the box around the input and its buttons, merged after the base ones. A function receives the Base UI state of the box. */
  className?: ComboboxPrimitive.InputGroup.Props["className"];
  /** Whether to show the button that opens the popup. @default true */
  showTrigger?: boolean;
  /** Whether to show a button that clears the selection while there is one. @default false */
  showClear?: boolean;
}

/**
 * Input that filters the items, in an `InputGroup`. `ref` and the other props go to the input, `className` to the group.
 * `children` go in the group too, for example an `InputGroupAddon`.
 */
export function ComboboxInput({ className, children, showTrigger = true, showClear = false, ...props }: ComboboxInputProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return (
    <ComboboxPrimitive.InputGroup ref={setTrigger} data-slot="combobox-input-group" render={<InputGroup />} className={className}>
      <ComboboxPrimitive.Input data-slot="combobox-input" render={<InputGroupInput />} {...props} />
      <InputGroupAddon align="inline-end">
        {showClear && (
          <ComboboxPrimitive.Clear data-slot="combobox-clear" aria-label="Clear" render={<InputGroupButton size="icon-xs" />}>
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </ComboboxPrimitive.Clear>
        )}
        {showTrigger && (
          <ComboboxPrimitive.Trigger data-slot="combobox-trigger" aria-label="Show options" render={<InputGroupButton size="icon-xs" />}>
            {chevron}
          </ComboboxPrimitive.Trigger>
        )}
      </InputGroupAddon>
      {children}
    </ComboboxPrimitive.InputGroup>
  );
}

export interface ComboboxContentProps
  extends ComboboxPrimitive.Popup.Props,
    Pick<ComboboxPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset" | "anchor"> {}

/** Popup of the list, in a portal. It takes the theme and scheme of the subtree the input or trigger is in. */
export function ComboboxContent({ className, children, side, align = "start", sideOffset = 4, alignOffset, anchor, ...props }: ComboboxContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        ref={themeRef(trigger)}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50"
      >
        <ComboboxPrimitive.Popup data-slot="combobox-content" {...props} className={merge(popupClasses, className)}>
          {/* An input inside the popup must not replace the outer trigger the theme is read from. */}
          <TriggerContext value={[trigger, () => {}]}>{children}</TriggerContext>
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

export interface ComboboxListProps extends ComboboxPrimitive.List.Props {
  /** The items, or a function that renders each filtered one. */
  children?: ComboboxPrimitive.List.Props["children"];
}

/** The listbox. A function child renders each filtered item (or group) of `Combobox`'s `items`. */
export function ComboboxList({ className, ...props }: ComboboxListProps) {
  return <ComboboxPrimitive.List data-slot="combobox-list" {...props} className={merge(listClasses, className)} />;
}

export interface ComboboxItemProps extends ComboboxPrimitive.Item.Props {
  /** Content of the option. */
  children?: ComboboxPrimitive.Item.Props["children"];
}

/** One option, with a check mark when selected. `value` is what `onValueChange` receives. */
export function ComboboxItem({ className, children, ...props }: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item data-slot="combobox-item" {...props} className={merge(cn(itemClasses, "pr-8"), className)}>
      {children}
      <ComboboxPrimitive.ItemIndicator data-slot="combobox-item-indicator" className="absolute right-2 flex size-4 items-center justify-center">
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

export interface ComboboxGroupProps extends ComboboxPrimitive.Group.Props {}

/** Groups items under a `ComboboxLabel`. Pass the group's `items` and render them with a `ComboboxCollection`. */
export function ComboboxGroup(props: ComboboxGroupProps) {
  return <ComboboxPrimitive.Group data-slot="combobox-group" {...props} />;
}

export interface ComboboxLabelProps extends ComboboxPrimitive.GroupLabel.Props {}

/** Label of a `ComboboxGroup`. Base UI calls it GroupLabel. */
export function ComboboxLabel({ className, ...props }: ComboboxLabelProps) {
  return <ComboboxPrimitive.GroupLabel data-slot="combobox-label" {...props} className={merge(labelClasses, className)} />;
}

export interface ComboboxCollectionProps extends ComboboxPrimitive.Collection.Props {
  /** Renders one item of the group. */
  children: ComboboxPrimitive.Collection.Props["children"];
}

/** Renders the filtered items of the enclosing `ComboboxGroup`. Renders no element of its own. */
export function ComboboxCollection(props: ComboboxCollectionProps) {
  return <ComboboxPrimitive.Collection {...props} />;
}

export interface ComboboxEmptyProps extends ComboboxPrimitive.Empty.Props {}

/** Message shown when no item matches. Needs `items` on `Combobox`. Put it outside `ComboboxList`. */
export function ComboboxEmpty({ className, ...props }: ComboboxEmptyProps) {
  return <ComboboxPrimitive.Empty data-slot="combobox-empty" {...props} className={merge(messageClasses, className)} />;
}

export interface ComboboxSeparatorProps extends ComboboxPrimitive.Separator.Props {}

/** Line between groups. */
export function ComboboxSeparator({ className, ...props }: ComboboxSeparatorProps) {
  return <ComboboxPrimitive.Separator data-slot="combobox-separator" {...props} className={merge(separatorClasses, className)} />;
}

/** Ref to give both to `ComboboxChips` and to the `anchor` of `ComboboxContent`, so the popup lines up with the whole box. */
export function useComboboxAnchor() {
  return useRef<HTMLDivElement | null>(null);
}

export interface ComboboxChipsProps extends ComboboxPrimitive.Chips.Props {}

/** Box with the chips of a `multiple` combobox and its `ComboboxChipsInput`. */
export function ComboboxChips({ className, ref, ...props }: ComboboxChipsProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      {...props}
      ref={triggerRef(setTrigger, ref)}
      className={merge(
        "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border-ui border-input bg-background px-2 py-1 text-foreground has-[[data-group-control]:focus-visible]:outline-solid has-[[data-group-control]:focus-visible]:outline-2 has-[[data-group-control]:focus-visible]:outline-offset-2 has-[[data-group-control]:focus-visible]:outline-ring",
        className,
      )}
    />
  );
}

export interface ComboboxChipProps extends ComboboxPrimitive.Chip.Props {
  /** Whether to show the button that removes the value. @default true */
  showRemove?: boolean;
}

/** One selected value inside `ComboboxChips`. */
export function ComboboxChip({ className, children, showRemove = true, ...props }: ComboboxChipProps) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      {...props}
      className={merge(
        cn(
          "flex h-6 items-center gap-1 rounded-sm bg-muted pl-2 text-xs text-foreground outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring data-disabled:opacity-50",
          !showRemove && "pr-2",
        ),
        className,
      )}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove data-slot="combobox-chip-remove" aria-label="Remove" render={<InputGroupButton size="icon-xs" />}>
          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

export interface ComboboxChipsInputProps extends ComboboxPrimitive.Input.Props {}

/** Input that filters the items, inside `ComboboxChips`. */
export function ComboboxChipsInput({ className, ...props }: ComboboxChipsInputProps) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chips-input"
      data-group-control=""
      {...props}
      className={merge("h-6 min-w-16 flex-1 bg-transparent text-base text-foreground outline-hidden placeholder:text-muted-foreground", className)}
    />
  );
}
