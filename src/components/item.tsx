"use client";

import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";
import { merge } from "./overlay";
import { Separator, type SeparatorProps } from "./separator";

const variants = {
  default: "border-transparent",
  outline: "border-border",
  muted: "border-transparent bg-muted/50",
} as const;

const sizes = {
  default: "gap-2.5 px-3 py-2.5",
  sm: "gap-2.5 px-3 py-2.5",
  xs: "gap-2 px-2.5 py-2",
} as const;

export interface ItemProps extends useRender.ComponentProps<"div"> {
  /** Visual emphasis. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof variants;
  /** Density of the row. Same values as shadcn/ui: `sm` shrinks the media image and the group gap, `xs` also the padding. @default "default" */
  size?: keyof typeof sizes;
}

/**
 * Row with media, text and actions, with the parts of shadcn/ui. Make the whole row a link with `render={<a href="..." />}`.
 * Differs from shadcn/ui: `ItemGroup` has no `role="list"`, which is invalid around items that are not `listitem`s
 * (for a real list use `<ItemGroup render={<ul />}>` and wrap each `Item` in an `li`).
 */
export function Item({ className, render, variant = "default", size = "default", ...props }: ItemProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "item",
      "data-variant": variant,
      "data-size": size,
      ...props,
      className: cn(
        "group/item flex w-full flex-wrap items-center rounded-lg border-ui text-sm [a]:hover:bg-muted",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        variants[variant],
        sizes[size],
        className,
      ),
    },
  });
}

export interface ItemGroupProps extends useRender.ComponentProps<"div"> {}

/** Stack of `Item`s. */
export function ItemGroup({ className, render, ...props }: ItemGroupProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "item-group", ...props, className: cn("flex w-full flex-col gap-4 has-data-[size=sm]:gap-2.5 has-data-[size=xs]:gap-2", className) },
  });
}

export interface ItemSeparatorProps extends SeparatorProps {}

/** Horizontal `Separator` between two items of a group. */
export function ItemSeparator({ className, ...props }: ItemSeparatorProps) {
  return <Separator data-slot="item-separator" orientation="horizontal" {...props} className={merge("my-2", className)} />;
}

const mediaVariants = {
  default: "bg-transparent",
  icon: "*:size-4",
  image: "size-10 overflow-hidden rounded-sm group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 *:size-full *:object-cover",
} as const;

export interface ItemMediaProps extends useRender.ComponentProps<"div"> {
  /** `icon` sizes an icon, `image` crops an image to a square. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof mediaVariants;
}

/** Icon, avatar or image at the start of the row. */
export function ItemMedia({ className, render, variant = "default", ...props }: ItemMediaProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "item-media",
      "data-variant": variant,
      ...props,
      className: cn(
        "flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start",
        mediaVariants[variant],
        className,
      ),
    },
  });
}

export interface ItemContentProps extends useRender.ComponentProps<"div"> {}

/** Column with `ItemTitle` and `ItemDescription`. A second one does not grow. */
export function ItemContent({ className, render, ...props }: ItemContentProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "item-content", ...props, className: cn("flex flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none", className) },
  });
}

export interface ItemTitleProps extends useRender.ComponentProps<"div"> {}

/** Main text of the row, cut at one line. */
export function ItemTitle({ className, render, ...props }: ItemTitleProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "item-title", ...props, className: cn("line-clamp-1 flex w-fit items-center gap-2 text-sm leading-snug font-medium", className) },
  });
}

export interface ItemDescriptionProps extends useRender.ComponentProps<"p"> {}

/** Secondary text, cut at two lines. */
export function ItemDescription({ className, render, ...props }: ItemDescriptionProps) {
  return useRender({
    render,
    defaultTagName: "p",
    props: {
      "data-slot": "item-description",
      ...props,
      className: cn("line-clamp-2 text-start text-sm leading-normal font-normal text-muted-foreground group-data-[size=xs]/item:text-xs [&>a]:underline [&>a]:underline-offset-4", className),
    },
  });
}

export interface ItemActionsProps extends useRender.ComponentProps<"div"> {}

/** Buttons or an icon at the end of the row. */
export function ItemActions({ className, render, ...props }: ItemActionsProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "item-actions", ...props, className: cn("flex items-center gap-2", className) },
  });
}

export interface ItemHeaderProps extends useRender.ComponentProps<"div"> {}

/** Full-width line above the rest of the row. */
export function ItemHeader({ className, render, ...props }: ItemHeaderProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "item-header", ...props, className: cn("flex basis-full items-center justify-between gap-2", className) },
  });
}

export interface ItemFooterProps extends useRender.ComponentProps<"div"> {}

/** Full-width line under the rest of the row. */
export function ItemFooter({ className, render, ...props }: ItemFooterProps) {
  return useRender({
    render,
    defaultTagName: "div",
    props: { "data-slot": "item-footer", ...props, className: cn("flex basis-full items-center justify-between gap-2", className) },
  });
}
