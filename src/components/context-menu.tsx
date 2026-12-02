"use client";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { useContext, useState } from "react";
import {
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  type MenuCheckboxItemProps,
  type MenuContentProps,
  type MenuGroupProps,
  type MenuItemProps,
  type MenuLabelProps,
  type MenuRadioGroupProps,
  type MenuRadioItemProps,
  type MenuSeparatorProps,
  type MenuShortcutProps,
  type MenuSubContentProps,
  type MenuSubProps,
  type MenuSubTriggerProps,
} from "./menu";
import { merge, TriggerContext, triggerRef } from "./overlay";

export interface ContextMenuProps extends ContextMenuPrimitive.Root.Props {}

/**
 * Menu opened by right click or long press on an area. The shadcn/ui parts on top of Base UI's Context Menu; they look and behave like the `Menu` ones.
 * Differs from shadcn/ui: there is no `ContextMenuPortal` (`ContextMenuContent` is already portaled), and items, labels and sub triggers have no `inset` prop.
 */
export function ContextMenu(props: ContextMenuProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <ContextMenuPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface ContextMenuTriggerProps extends ContextMenuPrimitive.Trigger.Props {}

/** Area that opens the menu on right click or long press. Give it `tabIndex={0}`, or put focusable content in it, so the keyboard menu key reaches it. */
export function ContextMenuTrigger({ ref, className, ...props }: ContextMenuTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      {...props}
      ref={triggerRef(setTrigger, ref)}
      className={merge("select-none outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", className)}
    />
  );
}

export interface ContextMenuContentProps extends MenuContentProps {}

/** Popup with the list of items, in a portal, at the pointer. It takes the theme and scheme of the subtree the trigger is in. */
export function ContextMenuContent({ side = "right", align = "start", sideOffset = 0, alignOffset = 4, ...props }: ContextMenuContentProps) {
  return <MenuContent data-slot="context-menu-content" side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />;
}

export interface ContextMenuItemProps extends MenuItemProps {}

/** One action. `onClick` runs when it is activated; the menu then closes. */
export function ContextMenuItem(props: ContextMenuItemProps) {
  return <MenuItem data-slot="context-menu-item" {...props} />;
}

export interface ContextMenuCheckboxItemProps extends MenuCheckboxItemProps {}

/** Item with a checked state. Use `checked`/`defaultChecked`/`onCheckedChange`. */
export function ContextMenuCheckboxItem(props: ContextMenuCheckboxItemProps) {
  return <MenuCheckboxItem data-slot="context-menu-checkbox-item" {...props} />;
}

export interface ContextMenuRadioGroupProps extends MenuRadioGroupProps {}

/** Groups `ContextMenuRadioItem`s; one of them is checked. Use `value`/`defaultValue`/`onValueChange`. */
export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  return <MenuRadioGroup data-slot="context-menu-radio-group" {...props} />;
}

export interface ContextMenuRadioItemProps extends MenuRadioItemProps {}

/** One choice of a `ContextMenuRadioGroup`. */
export function ContextMenuRadioItem(props: ContextMenuRadioItemProps) {
  return <MenuRadioItem data-slot="context-menu-radio-item" {...props} />;
}

export interface ContextMenuSubProps extends MenuSubProps {}

/** Groups a `ContextMenuSubTrigger` and a `ContextMenuSubContent`. Doesn't render an element. */
export function ContextMenuSub(props: ContextMenuSubProps) {
  return <MenuSub {...props} />;
}

export interface ContextMenuSubTriggerProps extends MenuSubTriggerProps {}

/** Item that opens a `ContextMenuSubContent`. */
export function ContextMenuSubTrigger(props: ContextMenuSubTriggerProps) {
  return <MenuSubTrigger data-slot="context-menu-sub-trigger" {...props} />;
}

export interface ContextMenuSubContentProps extends MenuSubContentProps {}

/** Popup of a `ContextMenuSub`, in a portal. */
export function ContextMenuSubContent(props: ContextMenuSubContentProps) {
  return <MenuSubContent data-slot="context-menu-sub-content" {...props} />;
}

export interface ContextMenuShortcutProps extends MenuShortcutProps {}

/** Keyboard shortcut hint, pushed to the end of the item. Only a visual hint: it doesn't bind the keys. */
export function ContextMenuShortcut(props: ContextMenuShortcutProps) {
  return <MenuShortcut data-slot="context-menu-shortcut" {...props} />;
}

export interface ContextMenuGroupProps extends MenuGroupProps {}

/** Groups items under a `ContextMenuLabel`. */
export function ContextMenuGroup(props: ContextMenuGroupProps) {
  return <MenuGroup data-slot="context-menu-group" {...props} />;
}

export interface ContextMenuLabelProps extends MenuLabelProps {}

/** Label of a `ContextMenuGroup`; use it inside one. */
export function ContextMenuLabel(props: ContextMenuLabelProps) {
  return <MenuLabel data-slot="context-menu-label" {...props} />;
}

export interface ContextMenuSeparatorProps extends MenuSeparatorProps {}

/** Line between items or groups. */
export function ContextMenuSeparator(props: ContextMenuSeparatorProps) {
  return <MenuSeparator data-slot="context-menu-separator" {...props} />;
}
