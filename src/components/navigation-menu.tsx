"use client";

import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { useCallback, useContext, useState } from "react";
import { merge, themeRef, TriggerContext, triggerRef } from "./overlay";

// outline-hidden sets outline-style: none, so focus-visible must set it back to solid
const focusRing = "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export interface NavigationMenuProps extends NavigationMenuPrimitive.Root.Props, Pick<NavigationMenuPrimitive.Positioner.Props, "align"> {}

/**
 * Row of site links, some of which open a panel of more links. The shadcn/ui parts on top of Base UI's Navigation Menu; the panel is portaled and takes the theme and scheme of the subtree the menu is in.
 * Differs from shadcn/ui: `navigationMenuTriggerStyle` is not exported; to make a top level link look like a trigger, pass `className` to `NavigationMenuLink`.
 */
export function NavigationMenu({ className, children, align = "start", ref, ...props }: NavigationMenuProps) {
  const root = useState<HTMLElement | null>(null);
  const setRoot = root[1];
  // Stable: a new callback each render would detach and attach again, setting the state in a cycle.
  const rootRef = useCallback((node: HTMLElement | null) => triggerRef(setRoot, ref)(node), [setRoot, ref]);
  return (
    <TriggerContext value={root}>
      <NavigationMenuPrimitive.Root
        data-slot="navigation-menu"
        {...props}
        ref={rootRef}
        className={merge("relative flex w-max max-w-full items-center font-sans text-foreground", className)}
      >
        {children}
        <NavigationMenuPositioner align={align} />
      </NavigationMenuPrimitive.Root>
    </TriggerContext>
  );
}

export interface NavigationMenuListProps extends NavigationMenuPrimitive.List.Props {}

/** The row of `NavigationMenuItem`s. */
export function NavigationMenuList({ className, ...props }: NavigationMenuListProps) {
  return <NavigationMenuPrimitive.List data-slot="navigation-menu-list" {...props} className={merge("flex list-none items-center gap-1", className)} />;
}

export interface NavigationMenuItemProps extends NavigationMenuPrimitive.Item.Props {}

/** One entry of the list: a `NavigationMenuLink`, or a `NavigationMenuTrigger` with its `NavigationMenuContent`. */
export function NavigationMenuItem({ className, ...props }: NavigationMenuItemProps) {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" {...props} className={merge("relative", className)} />;
}

export interface NavigationMenuTriggerProps extends NavigationMenuPrimitive.Trigger.Props {}

/** Button that opens the `NavigationMenuContent` of its item. It draws a chevron after the children. */
export function NavigationMenuTrigger({ className, children, ...props }: NavigationMenuTriggerProps) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      {...props}
      className={merge(
        `group inline-flex h-9 w-max items-center justify-center gap-1 rounded-md px-3 text-sm font-medium select-none hover:bg-accent hover:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 ${focusRing}`,
        className,
      )}
    >
      {children}
      <svg viewBox="0 0 16 16" className="size-3 group-data-popup-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 6l4 4 4-4" />
      </svg>
    </NavigationMenuPrimitive.Trigger>
  );
}

export interface NavigationMenuContentProps extends NavigationMenuPrimitive.Content.Props {}

/** Panel of an item, shown inside the popup while its item is open. */
export function NavigationMenuContent({ className, ...props }: NavigationMenuContentProps) {
  return <NavigationMenuPrimitive.Content data-slot="navigation-menu-content" {...props} className={merge("flex w-max flex-col gap-1 p-2", className)} />;
}

export interface NavigationMenuLinkProps extends NavigationMenuPrimitive.Link.Props {}

/** Link of the list or of a panel. Set `active` on the link to the current page; for a router link pass it with `render`. */
export function NavigationMenuLink({ className, ...props }: NavigationMenuLinkProps) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      {...props}
      className={merge(`flex flex-col gap-1 rounded-sm p-2 text-sm hover:bg-accent hover:text-accent-foreground data-active:bg-muted ${focusRing}`, className)}
    />
  );
}

export interface NavigationMenuIndicatorProps extends NavigationMenuPrimitive.Icon.Props {}

/** Pointer under a trigger, visible while its panel is open. Put it inside the `NavigationMenuItem`. Decorative. */
export function NavigationMenuIndicator({ className, ...props }: NavigationMenuIndicatorProps) {
  return (
    <NavigationMenuPrimitive.Icon
      data-slot="navigation-menu-indicator"
      {...props}
      className={merge("absolute inset-x-0 top-full flex h-2 items-end justify-center overflow-hidden opacity-0 data-popup-open:opacity-100", className)}
    >
      {props.children ?? <span className="size-2 translate-y-1 rotate-45 bg-border" />}
    </NavigationMenuPrimitive.Icon>
  );
}

export interface NavigationMenuPositionerProps extends NavigationMenuPrimitive.Positioner.Props {}

/** Portal, positioner, popup and viewport that show the open panel. `NavigationMenu` already renders one: you don't need to add it. */
export function NavigationMenuPositioner({ className, side = "bottom", align = "start", sideOffset = 8, ref, ...props }: NavigationMenuPositionerProps) {
  const [root] = useContext(TriggerContext);
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        data-slot="navigation-menu-positioner"
        side={side}
        align={align}
        sideOffset={sideOffset}
        {...props}
        ref={triggerRef(themeRef(root), ref)}
        className={merge("z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)", className)}
      >
        <NavigationMenuPrimitive.Popup
          data-slot="navigation-menu-popup"
          className="relative h-(--popup-height) w-(--popup-width) rounded-lg border-ui border-border bg-popover font-sans text-popover-foreground shadow-md outline-hidden"
        >
          <NavigationMenuPrimitive.Viewport data-slot="navigation-menu-viewport" className="relative size-full overflow-hidden rounded-lg" />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  );
}
