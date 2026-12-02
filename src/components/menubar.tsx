"use client";

import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar";
import { cn } from "../lib/cn";
import {
  Menu,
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
  MenuTrigger,
  type MenuCheckboxItemProps,
  type MenuContentProps,
  type MenuGroupProps,
  type MenuItemProps,
  type MenuLabelProps,
  type MenuProps,
  type MenuRadioGroupProps,
  type MenuRadioItemProps,
  type MenuSeparatorProps,
  type MenuShortcutProps,
  type MenuSubContentProps,
  type MenuSubProps,
  type MenuSubTriggerProps,
  type MenuTriggerProps,
} from "./menu";
import { merge } from "./overlay";

export interface MenubarProps extends MenubarPrimitive.Props {}

/**
 * Bar of menus, moved across with the arrow keys. The shadcn/ui parts on top of Base UI's Menubar and Menu.
 * Differs from shadcn/ui: there is no `MenubarPortal` (`MenubarContent` is already portaled), and items, labels and sub triggers have no `inset` prop.
 */
export function Menubar({ className, ...props }: MenubarProps) {
  return (
    <MenubarPrimitive
      data-slot="menubar"
      {...props}
      className={(state) =>
        cn(
          "flex w-fit items-center gap-1 rounded-lg border-ui border-border bg-background p-1 font-sans text-foreground shadow-sm",
          state.orientation === "vertical" && "flex-col items-stretch",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export interface MenubarMenuProps extends MenuProps {}

/** One menu of the bar: a `MenubarTrigger` and a `MenubarContent`. Doesn't render an element. */
export function MenubarMenu(props: MenubarMenuProps) {
  return <Menu {...props} />;
}

export interface MenubarTriggerProps extends MenuTriggerProps {}

/** Entry of the bar that opens its menu. */
export function MenubarTrigger({ className, ...props }: MenubarTriggerProps) {
  return (
    <MenuTrigger
      data-slot="menubar-trigger"
      render={<button type="button" />}
      {...props}
      className={merge(
        "flex items-center rounded-sm px-2 py-1 text-sm font-medium outline-hidden select-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:bg-accent data-popup-open:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
    />
  );
}

export interface MenubarContentProps extends MenuContentProps {}

/** Popup with the list of items, in a portal. It takes the theme and scheme of the subtree the trigger is in. */
export function MenubarContent({ align = "start", sideOffset = 8, alignOffset = -4, ...props }: MenubarContentProps) {
  return <MenuContent data-slot="menubar-content" align={align} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />;
}

export interface MenubarItemProps extends MenuItemProps {}

/** One action. `onClick` runs when it is activated; the menu then closes. */
export function MenubarItem(props: MenubarItemProps) {
  return <MenuItem data-slot="menubar-item" {...props} />;
}

export interface MenubarCheckboxItemProps extends MenuCheckboxItemProps {}

/** Item with a checked state. Use `checked`/`defaultChecked`/`onCheckedChange`. */
export function MenubarCheckboxItem(props: MenubarCheckboxItemProps) {
  return <MenuCheckboxItem data-slot="menubar-checkbox-item" {...props} />;
}

export interface MenubarRadioGroupProps extends MenuRadioGroupProps {}

/** Groups `MenubarRadioItem`s; one of them is checked. Use `value`/`defaultValue`/`onValueChange`. */
export function MenubarRadioGroup(props: MenubarRadioGroupProps) {
  return <MenuRadioGroup data-slot="menubar-radio-group" {...props} />;
}

export interface MenubarRadioItemProps extends MenuRadioItemProps {}

/** One choice of a `MenubarRadioGroup`. */
export function MenubarRadioItem(props: MenubarRadioItemProps) {
  return <MenuRadioItem data-slot="menubar-radio-item" {...props} />;
}

export interface MenubarSubProps extends MenuSubProps {}

/** Groups a `MenubarSubTrigger` and a `MenubarSubContent`. Doesn't render an element. */
export function MenubarSub(props: MenubarSubProps) {
  return <MenuSub {...props} />;
}

export interface MenubarSubTriggerProps extends MenuSubTriggerProps {}

/** Item that opens a `MenubarSubContent`. */
export function MenubarSubTrigger(props: MenubarSubTriggerProps) {
  return <MenuSubTrigger data-slot="menubar-sub-trigger" {...props} />;
}

export interface MenubarSubContentProps extends MenuSubContentProps {}

/** Popup of a `MenubarSub`, in a portal. */
export function MenubarSubContent(props: MenubarSubContentProps) {
  return <MenuSubContent data-slot="menubar-sub-content" {...props} />;
}

export interface MenubarShortcutProps extends MenuShortcutProps {}

/** Keyboard shortcut hint, pushed to the end of the item. Only a visual hint: it doesn't bind the keys. */
export function MenubarShortcut(props: MenubarShortcutProps) {
  return <MenuShortcut data-slot="menubar-shortcut" {...props} />;
}

export interface MenubarGroupProps extends MenuGroupProps {}

/** Groups items under a `MenubarLabel`. */
export function MenubarGroup(props: MenubarGroupProps) {
  return <MenuGroup data-slot="menubar-group" {...props} />;
}

export interface MenubarLabelProps extends MenuLabelProps {}

/** Label of a `MenubarGroup`; use it inside one. */
export function MenubarLabel(props: MenubarLabelProps) {
  return <MenuLabel data-slot="menubar-label" {...props} />;
}

export interface MenubarSeparatorProps extends MenuSeparatorProps {}

/** Line between items or groups. */
export function MenubarSeparator(props: MenubarSeparatorProps) {
  return <MenuSeparator data-slot="menubar-separator" {...props} />;
}
