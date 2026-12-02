"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { buttonClasses, type ButtonProps } from "./button";

export interface PaginationProps extends ComponentProps<"nav"> {}

/**
 * Links between the pages of a long list: a `nav` named "pagination" (change it with `aria-label`), with the parts of shadcn/ui.
 * Differs from shadcn/ui: `PaginationLink` is a plain link styled like a `Button`, so it keeps the link role, and
 * `PaginationEllipsis` hides only its icon from assistive technology, so its "More pages" text is read.
 */
export function Pagination({ className, ...props }: PaginationProps) {
  return <nav aria-label="pagination" data-slot="pagination" {...props} className={cn("mx-auto flex w-full justify-center", className)} />;
}

export interface PaginationContentProps extends ComponentProps<"ul"> {}

/** List of the entries. */
export function PaginationContent({ className, ...props }: PaginationContentProps) {
  return <ul data-slot="pagination-content" {...props} className={cn("flex items-center gap-0.5", className)} />;
}

export interface PaginationItemProps extends ComponentProps<"li"> {}

/** One entry of the list. */
export function PaginationItem(props: PaginationItemProps) {
  return <li data-slot="pagination-item" {...props} />;
}

export interface PaginationLinkProps extends useRender.ComponentProps<"a"> {
  /** Marks the page being shown: sets `aria-current="page"` and the `outline` look. @default false */
  isActive?: boolean;
  /** Height and padding, the sizes of `Button`. Same values as shadcn/ui. @default "icon" */
  size?: ButtonProps["size"];
}

/** Link to a page. Use a router link with `render={<Link href="/x" />}`. */
export function PaginationLink({ className, render, isActive = false, size = "icon", ...props }: PaginationLinkProps) {
  return useRender({
    render,
    defaultTagName: "a",
    props: {
      "data-slot": "pagination-link",
      "data-active": isActive,
      "aria-current": isActive ? ("page" as const) : undefined,
      ...props,
      className: cn(buttonClasses(isActive ? "outline" : "ghost", size), className),
    },
  });
}

export interface PaginationPreviousProps extends PaginationLinkProps {
  /** Visible label, hidden on narrow screens. Translate `aria-label` together with it. @default "Previous" */
  text?: string;
}

/** Link to the previous page, named "Go to previous page". */
export function PaginationPrevious({ className, text = "Previous", ...props }: PaginationPreviousProps) {
  return (
    <PaginationLink aria-label="Go to previous page" size="default" {...props} className={cn("ps-1.5", className)}>
      <svg viewBox="0 0 16 16" className="size-4 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M10 4 6 8l4 4" />
      </svg>
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  );
}

export interface PaginationNextProps extends PaginationLinkProps {
  /** Visible label, hidden on narrow screens. Translate `aria-label` together with it. @default "Next" */
  text?: string;
}

/** Link to the next page, named "Go to next page". */
export function PaginationNext({ className, text = "Next", ...props }: PaginationNextProps) {
  return (
    <PaginationLink aria-label="Go to next page" size="default" {...props} className={cn("pe-1.5", className)}>
      <span className="hidden sm:block">{text}</span>
      <svg viewBox="0 0 16 16" className="size-4 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="m6 4 4 4-4 4" />
      </svg>
    </PaginationLink>
  );
}

export interface PaginationEllipsisProps extends ComponentProps<"span"> {}

/** Stands for the pages left out of a long range. */
export function PaginationEllipsis({ className, ...props }: PaginationEllipsisProps) {
  return (
    <span data-slot="pagination-ellipsis" {...props} className={cn("flex size-8 items-center justify-center", className)}>
      <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
        <path d="M3 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" />
      </svg>
      <span className="sr-only">More pages</span>
    </span>
  );
}
