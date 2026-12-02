"use client";

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { useContext, useState } from "react";
import { Button } from "./button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";
import { itemClasses, labelClasses, listClasses, messageClasses, popupClasses, separatorClasses } from "./listbox";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface AutocompleteProps<ItemValue> extends Omit<AutocompletePrimitive.Root.Props<ItemValue>, "items"> {
  /** The suggestions, as a flat array or as groups with their own `items`. */
  items?: readonly ItemValue[] | readonly { items: readonly ItemValue[] }[] | undefined;
  /** The parts of the autocomplete. */
  children?: AutocompletePrimitive.Root.Props<ItemValue>["children"];
}

/**
 * Free text input with a filtered list of suggestions. shadcn/ui has no Autocomplete, so these are the parts of Base UI, flat and named like `Combobox`'s.
 * `value`/`defaultValue`/`onValueChange` are the text of the input. Differences from Base UI: `AutocompleteContent` stands for `Portal`, `Positioner`
 * and `Popup`, `AutocompleteInput` comes in an `InputGroup`, `GroupLabel` is `AutocompleteLabel`, and `Backdrop`, `Arrow`, `Icon` and `Row` have no part.
 */
export function Autocomplete<ItemValue>({ items, ...props }: AutocompleteProps<ItemValue>) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      {/* Base UI types flat and grouped items as two overloads; at runtime it is one prop. */}
      <AutocompletePrimitive.Root {...props} {...(items && { items: items as readonly ItemValue[] })} />
    </TriggerContext>
  );
}

export interface AutocompleteValueProps extends AutocompletePrimitive.Value.Props {
  /** Replaces the text shown, or builds it from the value with a function. */
  children?: AutocompletePrimitive.Value.Props["children"];
}

/** The text of the input, for example inside `AutocompleteTrigger`. Renders no element, so it has no `data-slot`, `ref` or `className`. */
export function AutocompleteValue(props: AutocompleteValueProps) {
  return <AutocompletePrimitive.Value {...props} />;
}

const chevron = (
  <svg viewBox="0 0 16 16" className="size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M4 6l4 4 4-4" />
  </svg>
);

export interface AutocompleteTriggerProps extends AutocompletePrimitive.Trigger.Props {}

/** Button that opens the popup, with a chevron after its children. Renders an outline `Button` unless `render` says otherwise. */
export function AutocompleteTrigger({ className, children, ref, ...props }: AutocompleteTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return (
    <AutocompletePrimitive.Trigger
      data-slot="autocomplete-trigger"
      render={<Button variant="outline" />}
      {...props}
      ref={triggerRef(setTrigger, ref)}
      className={merge("justify-between gap-2", className)}
    >
      {children}
      {chevron}
    </AutocompletePrimitive.Trigger>
  );
}

export interface AutocompleteClearProps extends AutocompletePrimitive.Clear.Props {}

/** Button that empties the input, present while there is text. Renders a ghost `Button` unless `render` says otherwise. */
export function AutocompleteClear(props: AutocompleteClearProps) {
  return <AutocompletePrimitive.Clear data-slot="autocomplete-clear" render={<Button variant="ghost" />} {...props} />;
}

export interface AutocompleteInputProps extends Omit<AutocompletePrimitive.Input.Props, "className"> {
  /** Extra classes for the box around the input and its buttons, merged after the base ones. A function receives the Base UI state of the box. */
  className?: AutocompletePrimitive.InputGroup.Props["className"];
  /** Whether to show the button that opens the popup. @default false */
  showTrigger?: boolean;
  /** Whether to show a button that empties the input while there is text. @default false */
  showClear?: boolean;
}

/**
 * The text input, in an `InputGroup`. `ref` and the other props go to the input, `className` to the group.
 * `children` go in the group too, for example an `InputGroupAddon`.
 */
export function AutocompleteInput({ className, children, showTrigger = false, showClear = false, ...props }: AutocompleteInputProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return (
    <AutocompletePrimitive.InputGroup ref={setTrigger} data-slot="autocomplete-input-group" render={<InputGroup />} className={className}>
      <AutocompletePrimitive.Input data-slot="autocomplete-input" render={<InputGroupInput />} {...props} />
      <InputGroupAddon align="inline-end">
        {showClear && (
          <AutocompleteClear aria-label="Clear" render={<InputGroupButton size="icon-xs" />}>
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </AutocompleteClear>
        )}
        {showTrigger && (
          <AutocompletePrimitive.Trigger data-slot="autocomplete-trigger" aria-label="Show suggestions" render={<InputGroupButton size="icon-xs" />}>
            {chevron}
          </AutocompletePrimitive.Trigger>
        )}
      </InputGroupAddon>
      {children}
    </AutocompletePrimitive.InputGroup>
  );
}

export interface AutocompleteContentProps
  extends AutocompletePrimitive.Popup.Props,
    Pick<AutocompletePrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset" | "anchor"> {}

/** Popup of the suggestions, in a portal. It takes the theme and scheme of the subtree the input or trigger is in. */
export function AutocompleteContent({ className, children, side, align = "start", sideOffset = 4, alignOffset, anchor, ...props }: AutocompleteContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <AutocompletePrimitive.Portal>
      <AutocompletePrimitive.Positioner
        ref={themeRef(trigger)}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50"
      >
        <AutocompletePrimitive.Popup data-slot="autocomplete-content" {...props} className={merge(popupClasses, className)}>
          {/* An input inside the popup must not replace the outer trigger the theme is read from. */}
          <TriggerContext value={[trigger, () => {}]}>{children}</TriggerContext>
        </AutocompletePrimitive.Popup>
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  );
}

export interface AutocompleteListProps extends AutocompletePrimitive.List.Props {
  /** The items, or a function that renders each filtered one. */
  children?: AutocompletePrimitive.List.Props["children"];
}

/** The listbox. A function child renders each filtered item (or group) of `Autocomplete`'s `items`. */
export function AutocompleteList({ className, ...props }: AutocompleteListProps) {
  return <AutocompletePrimitive.List data-slot="autocomplete-list" {...props} className={merge(listClasses, className)} />;
}

export interface AutocompleteItemProps extends AutocompletePrimitive.Item.Props {
  /** Content of the suggestion. */
  children?: AutocompletePrimitive.Item.Props["children"];
}

/** One suggestion. Choosing it writes its `value` into the input. */
export function AutocompleteItem({ className, ...props }: AutocompleteItemProps) {
  return <AutocompletePrimitive.Item data-slot="autocomplete-item" {...props} className={merge(itemClasses, className)} />;
}

export interface AutocompleteGroupProps extends AutocompletePrimitive.Group.Props {}

/** Groups items under an `AutocompleteLabel`. Pass the group's `items` and render them with an `AutocompleteCollection`. */
export function AutocompleteGroup(props: AutocompleteGroupProps) {
  return <AutocompletePrimitive.Group data-slot="autocomplete-group" {...props} />;
}

export interface AutocompleteLabelProps extends AutocompletePrimitive.GroupLabel.Props {}

/** Label of an `AutocompleteGroup`. Base UI calls it GroupLabel. */
export function AutocompleteLabel({ className, ...props }: AutocompleteLabelProps) {
  return <AutocompletePrimitive.GroupLabel data-slot="autocomplete-label" {...props} className={merge(labelClasses, className)} />;
}

export interface AutocompleteCollectionProps extends AutocompletePrimitive.Collection.Props {
  /** Renders one item of the group. */
  children: AutocompletePrimitive.Collection.Props["children"];
}

/** Renders the filtered items of the enclosing `AutocompleteGroup`. Renders no element of its own. */
export function AutocompleteCollection(props: AutocompleteCollectionProps) {
  return <AutocompletePrimitive.Collection {...props} />;
}

export interface AutocompleteEmptyProps extends AutocompletePrimitive.Empty.Props {}

/** Message shown when no suggestion matches. Needs `items` on `Autocomplete`. Put it outside `AutocompleteList`. */
export function AutocompleteEmpty({ className, ...props }: AutocompleteEmptyProps) {
  return <AutocompletePrimitive.Empty data-slot="autocomplete-empty" {...props} className={merge(messageClasses, className)} />;
}

export interface AutocompleteStatusProps extends AutocompletePrimitive.Status.Props {}

/** Message announced to screen readers when it changes, for example while suggestions load. */
export function AutocompleteStatus({ className, ...props }: AutocompleteStatusProps) {
  return <AutocompletePrimitive.Status data-slot="autocomplete-status" {...props} className={merge(messageClasses, className)} />;
}

export interface AutocompleteSeparatorProps extends AutocompletePrimitive.Separator.Props {}

/** Line between groups. */
export function AutocompleteSeparator({ className, ...props }: AutocompleteSeparatorProps) {
  return <AutocompletePrimitive.Separator data-slot="autocomplete-separator" {...props} className={merge(separatorClasses, className)} />;
}
