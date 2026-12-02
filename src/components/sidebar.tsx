"use client";

import { useRender } from "@base-ui/react/use-render";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";
import { Input, type InputProps } from "./input";
import { merge, TriggerContext } from "./overlay";
import { Separator, type SeparatorProps } from "./separator";
import { Sheet, SheetContent, SheetTitle } from "./sheet";
import { Skeleton } from "./skeleton";
import { Tooltip, TooltipContent, type TooltipContentProps, TooltipProvider, TooltipTrigger } from "./tooltip";

interface SidebarContextValue {
  /** `open` as a word, for `data-state`. */
  state: "expanded" | "collapsed";
  /** Whether the desktop sidebar is expanded. */
  open: boolean;
  setOpen: (open: boolean | ((open: boolean) => boolean)) => void;
  /** Whether the mobile sheet is open. */
  openMobile: boolean;
  setOpenMobile: (open: boolean | ((open: boolean) => boolean)) => void;
  /** Whether the viewport is below the `md` breakpoint. */
  isMobile: boolean;
  /** Toggles the sheet on mobile, the sidebar elsewhere. */
  toggleSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

/** State of the closest `SidebarProvider`. */
export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}

// Same query as Tailwind's `max-md`, so the script and the `md:` classes switch together.
const MOBILE_QUERY = "(width < 48rem)";

function subscribeToViewport(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const focusRing = "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const width = "w-(--sidebar-width,calc(var(--spacing)*64))";
const iconWidth = "group-data-[collapsible=icon]:w-(--sidebar-width-icon,calc(var(--spacing)*12))";

export interface SidebarProps extends React.ComponentProps<"div"> {
  /** Edge of the page the sidebar sits on. @default "left" */
  side?: "left" | "right";
  /** `floating` detaches the sidebar from the edge, `inset` also frames `SidebarInset`. @default "sidebar" */
  variant?: "sidebar" | "floating" | "inset";
  /** What closing does: `offcanvas` slides it away, `icon` shrinks it to its icons, `none` keeps it open. @default "offcanvas" */
  collapsible?: "offcanvas" | "icon" | "none";
}

/**
 * Navigation column of an app, with the parts of shadcn/ui, inside a `SidebarProvider`. Below the `md` breakpoint it opens in a `Sheet`
 * named after `aria-label` (default "Sidebar"); elsewhere `aria-label` is dropped, as the column has no role to carry it. Set `--sidebar-width` and `--sidebar-width-icon` on the provider to resize it.
 * Differs from shadcn/ui: it is painted with the `card` and `accent` tokens, as the contract has no `sidebar` colors; an off-canvas
 * sidebar that is closed is also hidden from keyboard and screen readers; `SidebarProvider` writes no cookie (persist `open` with
 * `onOpenChange`, which gets no event details) and ignores a shortcut another handler already prevented; `SidebarTrigger` has
 * `aria-expanded`; `SidebarRail` is hidden from screen readers, which have the trigger; `SidebarMenuSkeleton` has a fixed text width.
 */
export function Sidebar({ side = "left", variant = "sidebar", collapsible = "offcanvas", className, children, "aria-label": ariaLabel, ...props }: SidebarProps) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

  if (collapsible === "none") {
    return (
      <div data-slot="sidebar" data-side={side} {...props} className={cn("flex h-full flex-col bg-card text-card-foreground", width, className)}>
        {children}
      </div>
    );
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetThemeAnchor />
        <SheetContent data-slot="sidebar" data-mobile="true" side={side} {...props} className={cn("w-72 gap-0 bg-card p-0 text-card-foreground", className)}>
          <SheetTitle className="sr-only">{ariaLabel ?? "Sidebar"}</SheetTitle>
          {children}
        </SheetContent>
      </Sheet>
    );
  }

  const detached = variant !== "sidebar";
  return (
    <div
      data-slot="sidebar"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      className="group peer hidden text-card-foreground md:block"
    >
      {/* Holds the room the fixed container covers. */}
      <div
        data-slot="sidebar-gap"
        className={cn("relative bg-transparent transition-all group-data-[collapsible=offcanvas]:w-0", width, iconWidth, detached && "group-data-[collapsible=icon]:box-content group-data-[collapsible=icon]:px-2")}
      />
      <div
        data-slot="sidebar-container"
        {...props}
        className={cn(
          "fixed inset-y-0 z-10 hidden transition-all group-data-[collapsible=offcanvas]:invisible md:flex",
          width,
          iconWidth,
          side === "left" ? "left-0 group-data-[collapsible=offcanvas]:-translate-x-full" : "right-0 group-data-[collapsible=offcanvas]:translate-x-full",
          detached
            ? "p-2 group-data-[collapsible=icon]:box-content"
            : cn("border-border bg-card", side === "left" ? "border-r-(length:--ui-border-width)" : "border-l-(length:--ui-border-width)"),
          className,
        )}
      >
        <div data-slot="sidebar-inner" className={cn("flex size-full flex-col", variant === "floating" && "rounded-lg border-ui border-border bg-card shadow-sm")}>
          {children}
        </div>
      </div>
    </div>
  );
}

// The mobile sheet has no trigger of its own to read the theme and scheme from: this stands where the sidebar is.
function SheetThemeAnchor() {
  const [, setTrigger] = useContext(TriggerContext);
  return <span hidden ref={setTrigger} />;
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  /** Initial state of the desktop sidebar when uncontrolled. @default true */
  defaultOpen?: boolean;
  /** Whether the desktop sidebar is expanded, when controlled. */
  open?: boolean;
  /** Called when the desktop sidebar opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/** Holds the state of one sidebar and wraps it with the page content. `Ctrl+B` (`Cmd+B`) toggles it. */
export function SidebarProvider({ defaultOpen = true, open: openProp, onOpenChange, className, ...props }: SidebarProviderProps) {
  const isMobile = useSyncExternalStore(subscribeToViewport, () => window.matchMedia(MOBILE_QUERY).matches, () => false);
  const [openMobile, setOpenMobile] = useState(false);
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const setOpen: SidebarContextValue["setOpen"] = (value) => {
    const next = typeof value === "function" ? value(open) : value;
    setOpenState(next);
    onOpenChange?.(next);
  };
  const toggleSidebar = () => (isMobile ? setOpenMobile((value) => !value) : setOpen((value) => !value));

  // Re-subscribed on every render so the handler never reads a stale `open`.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "b" || !(event.ctrlKey || event.metaKey) || event.defaultPrevented) return;
      event.preventDefault();
      toggleSidebar();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <SidebarContext value={{ state: open ? "expanded" : "collapsed", open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }}>
      <TooltipProvider delay={0}>
        <div data-slot="sidebar-wrapper" {...props} className={cn("group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-card", className)} />
      </TooltipProvider>
    </SidebarContext>
  );
}

export interface SidebarTriggerProps extends ButtonProps {}

/** Button that opens and closes the sidebar. Name it in another language with `aria-label`. */
export function SidebarTrigger({ onClick, children, ...props }: SidebarTriggerProps) {
  const { isMobile, open, openMobile, toggleSidebar } = useSidebar();
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle Sidebar"
      aria-expanded={isMobile ? openMobile : open}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
    >
      {children ?? (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M9 3v18" />
        </svg>
      )}
    </Button>
  );
}

export interface SidebarRailProps extends React.ComponentProps<"button"> {}

/** Thin strip on the edge of the sidebar that toggles it with the pointer. */
export function SidebarRail({ className, onClick, ...props }: SidebarRailProps) {
  const { toggleSidebar } = useSidebar();
  return (
    <button
      data-slot="sidebar-rail"
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      title="Toggle Sidebar"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
      className={cn(
        "visible absolute inset-y-0 z-20 hidden w-4 cursor-pointer after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 hover:after:bg-border md:flex",
        "group-data-[side=left]:-right-4 group-data-[side=left]:-translate-x-1/2 group-data-[side=right]:-left-4 group-data-[side=right]:translate-x-1/2",
        "group-data-[collapsible=offcanvas]:translate-x-0",
        className,
      )}
    />
  );
}

export interface SidebarInsetProps extends useRender.ComponentProps<"main"> {}

/** The page next to the sidebar, a `main` element. */
export function SidebarInset({ className, render, ...props }: SidebarInsetProps) {
  return useRender({
    render,
    defaultTagName: "main",
    props: {
      "data-slot": "sidebar-inset",
      ...props,
      className: cn(
        "relative flex min-w-0 flex-1 flex-col bg-background text-foreground",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:rounded-lg md:peer-data-[variant=inset]:border-ui md:peer-data-[variant=inset]:border-border md:peer-data-[variant=inset]:shadow-sm",
        "md:peer-data-[variant=inset]:peer-data-[side=left]:ml-0 md:peer-data-[variant=inset]:peer-data-[side=right]:mr-0",
        "md:peer-data-[variant=inset]:peer-data-[side=left]:peer-data-[collapsible=offcanvas]:ml-2 md:peer-data-[variant=inset]:peer-data-[side=right]:peer-data-[collapsible=offcanvas]:mr-2",
        className,
      ),
    },
  });
}

export interface SidebarInputProps extends InputProps {}

/** `Input` sized for the sidebar, usually a search field in `SidebarHeader`. */
export function SidebarInput({ className, ...props }: SidebarInputProps) {
  return <Input data-slot="sidebar-input" {...props} className={merge("h-8 text-sm", className)} />;
}

export interface SidebarHeaderProps extends React.ComponentProps<"div"> {}

/** Stays at the top of the sidebar. */
export function SidebarHeader({ className, ...props }: SidebarHeaderProps) {
  return <div data-slot="sidebar-header" {...props} className={cn("flex flex-col gap-2 p-2", className)} />;
}

export interface SidebarFooterProps extends React.ComponentProps<"div"> {}

/** Stays at the bottom of the sidebar. */
export function SidebarFooter({ className, ...props }: SidebarFooterProps) {
  return <div data-slot="sidebar-footer" {...props} className={cn("flex flex-col gap-2 p-2", className)} />;
}

export interface SidebarSeparatorProps extends SeparatorProps {}

/** `Separator` between blocks of the sidebar. */
export function SidebarSeparator({ className, ...props }: SidebarSeparatorProps) {
  return <Separator data-slot="sidebar-separator" {...props} className={merge("mx-2 data-[orientation=horizontal]:w-auto", className)} />;
}

export interface SidebarContentProps extends React.ComponentProps<"div"> {}

/** Scrolling middle of the sidebar, holding the groups. */
export function SidebarContent({ className, ...props }: SidebarContentProps) {
  return <div data-slot="sidebar-content" {...props} className={cn("flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden", className)} />;
}

export interface SidebarGroupProps extends React.ComponentProps<"div"> {}

/** Section of the sidebar. */
export function SidebarGroup({ className, ...props }: SidebarGroupProps) {
  return <div data-slot="sidebar-group" {...props} className={cn("relative flex w-full min-w-0 flex-col p-2", className)} />;
}

export interface SidebarGroupLabelProps extends useRender.ComponentProps<"div"> {}

/** Heading of a group. Faded out when the sidebar is collapsed to icons. */
export function SidebarGroupLabel({ className, render, ...props }: SidebarGroupLabelProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "sidebar-group-label",
      ...props,
      className: cn(
        "flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-all",
        "group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
        focusRing,
        className,
      ),
    },
  });
}

export interface SidebarGroupActionProps extends useRender.ComponentProps<"button"> {}

/** Icon button next to the group label. Give it an accessible name. */
export function SidebarGroupAction({ className, render, ...props }: SidebarGroupActionProps) {
  return useRender({
    render,
    defaultTagName: "button",
    props: {
      "data-slot": "sidebar-group-action",
      ...(render ? {} : { type: "button" as const }),
      ...props,
      className: cn("absolute top-3 right-3 flex size-6 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground group-data-[collapsible=icon]:hidden [&>svg]:size-4", focusRing, className),
    },
  });
}

export interface SidebarGroupContentProps extends React.ComponentProps<"div"> {}

/** Body of a group. */
export function SidebarGroupContent({ className, ...props }: SidebarGroupContentProps) {
  return <div data-slot="sidebar-group-content" {...props} className={cn("w-full text-sm", className)} />;
}

export interface SidebarMenuProps extends React.ComponentProps<"ul"> {}

/** List of `SidebarMenuItem`s. */
export function SidebarMenu({ className, ...props }: SidebarMenuProps) {
  return <ul data-slot="sidebar-menu" {...props} className={cn("flex w-full min-w-0 flex-col gap-1", className)} />;
}

export interface SidebarMenuItemProps extends React.ComponentProps<"li"> {}

/** One entry: a `SidebarMenuButton` with its optional action, badge or submenu. */
export function SidebarMenuItem({ className, ...props }: SidebarMenuItemProps) {
  return <li data-slot="sidebar-menu-item" {...props} className={cn("group/menu-item relative", className)} />;
}

const menuButtonVariants = {
  default: "",
  outline: "border-ui border-border bg-background text-foreground",
} as const;

const menuButtonSizes = {
  default: "h-8 text-sm",
  sm: "h-7 text-xs",
  lg: "h-12 text-sm group-data-[collapsible=icon]:p-0",
} as const;

export interface SidebarMenuButtonProps extends useRender.ComponentProps<"button"> {
  /** Marks the entry of the current page or section. */
  isActive?: boolean;
  /** Visual emphasis. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof menuButtonVariants;
  /** Height of the entry. Same values as shadcn/ui. Lead an `lg` entry with a `size-8` avatar: collapsed to icons it has no padding. @default "default" */
  size?: keyof typeof menuButtonSizes;
  /** Name shown beside the entry while the sidebar is collapsed to icons: a string, or the props of `TooltipContent`. */
  tooltip?: string | TooltipContentProps;
}

/** The control of an entry: an icon followed by a `span` with the name. Make it a link with `render={<a href="..." />}`. */
export function SidebarMenuButton({ className, render, isActive = false, variant = "default", size = "default", tooltip, ...props }: SidebarMenuButtonProps) {
  const { isMobile, state } = useSidebar();
  const button = useRender({
    render: tooltip ? <TooltipTrigger render={(render as React.ReactElement | undefined) ?? <button />} /> : render,
    defaultTagName: "button",
    props: {
      "data-slot": "sidebar-menu-button",
      "data-size": size,
      "data-active": isActive ? "" : undefined,
      ...(render ? {} : { type: "button" as const }),
      ...props,
      className: cn(
        "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left transition-all [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
        "hover:bg-accent hover:text-accent-foreground data-active:bg-accent data-active:font-medium data-active:text-accent-foreground",
        "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
        "group-has-data-[slot=sidebar-menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-2",
        focusRing,
        menuButtonVariants[variant],
        menuButtonSizes[size],
        className,
      ),
    },
  });

  if (!tooltip) return button;
  return (
    <Tooltip disabled={isMobile || state !== "collapsed"}>
      {button}
      <TooltipContent side="right" {...(typeof tooltip === "string" ? { children: tooltip } : tooltip)} />
    </Tooltip>
  );
}

// Text over a hovered or active `SidebarMenuButton` has to follow its accent surface.
const overButton = "peer-hover/menu-button:text-accent-foreground peer-data-active/menu-button:text-accent-foreground";

export interface SidebarMenuActionProps extends useRender.ComponentProps<"button"> {
  /** Shows the action only on hover or focus of the entry, from the `md` breakpoint up. */
  showOnHover?: boolean;
}

/** Icon button at the end of an entry, placed after its `SidebarMenuButton`. Give it an accessible name. */
export function SidebarMenuAction({ className, render, showOnHover = false, ...props }: SidebarMenuActionProps) {
  return useRender({
    render,
    defaultTagName: "button",
    props: {
      "data-slot": "sidebar-menu-action",
      ...(render ? {} : { type: "button" as const }),
      ...props,
      className: cn(
        "absolute top-1 right-1 flex size-6 items-center justify-center rounded-sm group-data-[collapsible=icon]:hidden peer-data-[size=lg]/menu-button:top-3 peer-data-[size=sm]/menu-button:top-0.5 [&>svg]:size-4",
        "hover:bg-background hover:text-foreground",
        overButton,
        showOnHover && "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 md:opacity-0",
        focusRing,
        className,
      ),
    },
  });
}

export interface SidebarMenuBadgeProps extends React.ComponentProps<"div"> {}

/** Count at the end of an entry, placed after its `SidebarMenuButton`. */
export function SidebarMenuBadge({ className, ...props }: SidebarMenuBadgeProps) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      {...props}
      className={cn(
        "pointer-events-none absolute top-1.5 right-1 flex h-5 min-w-5 items-center justify-center rounded-sm px-1 text-xs font-medium tabular-nums select-none group-data-[collapsible=icon]:hidden peer-data-[size=lg]/menu-button:top-3.5 peer-data-[size=sm]/menu-button:top-1",
        overButton,
        className,
      )}
    />
  );
}

export interface SidebarMenuSkeletonProps extends React.ComponentProps<"div"> {
  /** Adds a placeholder for the icon. */
  showIcon?: boolean;
}

/** `Skeleton` of an entry, shown while the menu loads. */
export function SidebarMenuSkeleton({ className, showIcon = false, ...props }: SidebarMenuSkeletonProps) {
  return (
    <div data-slot="sidebar-menu-skeleton" {...props} className={cn("flex h-8 items-center gap-2 rounded-md px-2", className)}>
      {showIcon && <Skeleton data-slot="sidebar-menu-skeleton-icon" className="size-4 shrink-0" />}
      <Skeleton data-slot="sidebar-menu-skeleton-text" className="h-4 w-3/4 group-data-[collapsible=icon]:hidden" />
    </div>
  );
}

export interface SidebarMenuSubProps extends React.ComponentProps<"ul"> {}

/** Nested list under an entry. Hidden when the sidebar is collapsed to icons. */
export function SidebarMenuSub({ className, ...props }: SidebarMenuSubProps) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      {...props}
      className={cn("mx-3.5 flex min-w-0 flex-col gap-1 border-l-(length:--ui-border-width) border-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden", className)}
    />
  );
}

export interface SidebarMenuSubItemProps extends React.ComponentProps<"li"> {}

/** One entry of a `SidebarMenuSub`. */
export function SidebarMenuSubItem({ className, ...props }: SidebarMenuSubItemProps) {
  return <li data-slot="sidebar-menu-sub-item" {...props} className={cn("group/menu-sub-item relative", className)} />;
}

export interface SidebarMenuSubButtonProps extends useRender.ComponentProps<"a"> {
  /** Marks the entry of the current page. */
  isActive?: boolean;
  /** Text size. Same values as shadcn/ui. @default "md" */
  size?: "sm" | "md";
}

/** Link of a nested entry. */
export function SidebarMenuSubButton({ className, render, isActive = false, size = "md", ...props }: SidebarMenuSubButtonProps) {
  return useRender({
    render,
    defaultTagName: "a",
    props: {
      "data-slot": "sidebar-menu-sub-button",
      "data-size": size,
      "data-active": isActive ? "" : undefined,
      ...props,
      className: cn(
        "flex h-7 min-w-0 items-center gap-2 overflow-hidden rounded-md px-2 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
        "hover:bg-accent hover:text-accent-foreground data-active:bg-accent data-active:text-accent-foreground",
        "aria-disabled:pointer-events-none aria-disabled:opacity-50",
        size === "sm" ? "text-xs" : "text-sm",
        focusRing,
        className,
      ),
    },
  });
}
