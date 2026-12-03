"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { useContext, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

export interface MenuProps extends MenuPrimitive.Root.Props {}

/** Groups all parts of the menu. Doesn't render an element. */
export function Menu(props: MenuProps) {
  const trigger = useState<HTMLElement | null>(null);
  return (
    <TriggerContext value={trigger}>
      <MenuPrimitive.Root {...props} />
    </TriggerContext>
  );
}

export interface MenuTriggerProps extends MenuPrimitive.Trigger.Props {}

/** Button that opens the menu. */
export function MenuTrigger({ ref, ...props }: MenuTriggerProps) {
  const [, setTrigger] = useContext(TriggerContext);
  return <MenuPrimitive.Trigger data-slot="menu-trigger" render={<Button variant="outline" />} {...props} ref={triggerRef(setTrigger, ref)} />;
}

export interface MenuContentProps
  extends MenuPrimitive.Popup.Props,
    Pick<MenuPrimitive.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset"> {}

/** Popup with the list of items, in a portal. It takes the theme and scheme of the subtree the trigger is in. */
export function MenuContent({ className, side, align, sideOffset = 4, alignOffset, ...props }: MenuContentProps) {
  const [trigger] = useContext(TriggerContext);
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner ref={themeRef(trigger)} side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset} className="z-50">
        <MenuPrimitive.Popup
          data-slot="menu-content"
          {...props}
          className={merge(
            "min-w-40 overflow-y-auto rounded-lg border-ui border-border bg-popover p-1 font-sans text-popover-foreground shadow-md outline-hidden",
            className,
          )}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export interface MenuSubContentProps extends MenuContentProps {}

/** Popup of a `MenuSub`, in a portal. Opens to the right of its `MenuSubTrigger`. */
export function MenuSubContent({ side = "right", align = "start", sideOffset = 0, ...props }: MenuSubContentProps) {
  return <MenuContent data-slot="menu-sub-content" side={side} align={align} sideOffset={sideOffset} {...props} />;
}

const itemClasses =
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50";

const itemVariants = {
  default: "",
  destructive: "text-destructive data-highlighted:bg-destructive data-highlighted:text-destructive-foreground",
} as const;

export interface MenuItemProps extends MenuPrimitive.Item.Props {
  /** `destructive` marks an action that deletes or can't be undone. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof itemVariants;
}

/** One action. `onClick` runs when it is activated; the menu then closes. */
export function MenuItem({ className, variant = "default", ...props }: MenuItemProps) {
  return <MenuPrimitive.Item data-slot="menu-item" data-variant={variant} {...props} className={merge(cn(itemClasses, itemVariants[variant]), className)} />;
}

export interface MenuCheckboxItemProps extends MenuPrimitive.CheckboxItem.Props {}

/** Item with a checked state. Use `checked`/`defaultChecked`/`onCheckedChange`. The menu stays open after it is toggled unless `closeOnClick` is set. */
export function MenuCheckboxItem({ className, children, ...props }: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="menu-checkbox-item" {...props} className={merge(cn(itemClasses, "pl-8"), className)}>
      <MenuPrimitive.CheckboxItemIndicator data-slot="menu-item-indicator" className="absolute left-2 flex size-4 items-center justify-center">
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </MenuPrimitive.CheckboxItemIndicator>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export interface MenuRadioGroupProps extends MenuPrimitive.RadioGroup.Props {}

/** Groups `MenuRadioItem`s; one of them is checked. Use `value`/`defaultValue`/`onValueChange`. */
export function MenuRadioGroup(props: MenuRadioGroupProps) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />;
}

export interface MenuRadioItemProps extends MenuPrimitive.RadioItem.Props {}

/** One choice of a `MenuRadioGroup`. `value` is what the group's `onValueChange` receives. */
export function MenuRadioItem({ className, children, ...props }: MenuRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem data-slot="menu-radio-item" {...props} className={merge(cn(itemClasses, "pl-8"), className)}>
      <MenuPrimitive.RadioItemIndicator data-slot="menu-item-indicator" className="absolute left-2 flex size-4 items-center justify-center">
        <svg viewBox="0 0 16 16" className="size-2" fill="currentColor" aria-hidden="true">
          <circle cx="8" cy="8" r="8" />
        </svg>
      </MenuPrimitive.RadioItemIndicator>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

export interface MenuSubProps extends MenuPrimitive.SubmenuRoot.Props {}

/** Groups a `MenuSubTrigger` and a `MenuSubContent`. Doesn't render an element. Opens with ArrowRight, closes with ArrowLeft. */
export function MenuSub(props: MenuSubProps) {
  return <MenuPrimitive.SubmenuRoot {...props} />;
}

export interface MenuSubTriggerProps extends MenuPrimitive.SubmenuTrigger.Props {}

/** Item that opens a `MenuSubContent`. */
export function MenuSubTrigger({ className, children, ...props }: MenuSubTriggerProps) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      {...props}
      className={merge(cn(itemClasses, "data-popup-open:bg-accent data-popup-open:text-accent-foreground"), className)}
    >
      {children}
      <svg viewBox="0 0 16 16" className="ml-auto size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M6 4l4 4-4 4" />
      </svg>
    </MenuPrimitive.SubmenuTrigger>
  );
}

export interface MenuShortcutProps extends ComponentProps<"span"> {}

/** Keyboard shortcut hint, pushed to the end of the item. Only a visual hint: it doesn't bind the keys. */
export function MenuShortcut({ className, ...props }: MenuShortcutProps) {
  return <span data-slot="menu-shortcut" {...props} className={cn("ml-auto text-xs text-muted-foreground", className)} />;
}

export interface MenuGroupProps extends MenuPrimitive.Group.Props {}

/** Groups items under a `MenuLabel`. */
export function MenuGroup(props: MenuGroupProps) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />;
}

export interface MenuLabelProps extends MenuPrimitive.GroupLabel.Props {}

/** Label of a `MenuGroup`. */
export function MenuLabel({ className, ...props }: MenuLabelProps) {
  return <MenuPrimitive.GroupLabel data-slot="menu-label" {...props} className={merge("px-2 py-1.5 text-xs text-muted-foreground", className)} />;
}

export interface MenuSeparatorProps extends MenuPrimitive.Separator.Props {}

/** Line between items or groups. */
export function MenuSeparator({ className, ...props }: MenuSeparatorProps) {
  return <MenuPrimitive.Separator data-slot="menu-separator" {...props} className={merge("-mx-1 my-1 h-(--ui-border-width) bg-border", className)} />;
}
