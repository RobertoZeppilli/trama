"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export interface BreadcrumbProps extends ComponentProps<"nav"> {}

/**
 * Path from the root to the current page: a `nav` named "breadcrumb" (change it with `aria-label`), with the parts of shadcn/ui.
 * Differs from shadcn/ui: `BreadcrumbEllipsis` hides only its icon from assistive technology, so its "More" text is read.
 */
export function Breadcrumb(props: BreadcrumbProps) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />;
}

export interface BreadcrumbListProps extends ComponentProps<"ol"> {}

/** Ordered list of the entries. */
export function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return <ol data-slot="breadcrumb-list" {...props} className={cn("flex flex-wrap items-center gap-1.5 text-sm wrap-break-word text-muted-foreground sm:gap-2.5", className)} />;
}

export interface BreadcrumbItemProps extends ComponentProps<"li"> {}

/** One entry: holds a `BreadcrumbLink` or the `BreadcrumbPage`. */
export function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps) {
  return <li data-slot="breadcrumb-item" {...props} className={cn("inline-flex items-center gap-1", className)} />;
}

export interface BreadcrumbLinkProps extends useRender.ComponentProps<"a"> {}

/** Link to an ancestor page. Use a router link with `render={<Link href="/x" />}`. */
export function BreadcrumbLink({ className, render, ...props }: BreadcrumbLinkProps) {
  return useRender({
    render,
    defaultTagName: "a",
    props: {
      "data-slot": "breadcrumb-link",
      ...props,
      className: cn(
        "rounded-sm hover:text-foreground",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      ),
    },
  });
}

export interface BreadcrumbPageProps extends ComponentProps<"span"> {}

/** The current page, the last entry: marked with `aria-current="page"` and not clickable. */
export function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps) {
  return <span data-slot="breadcrumb-page" role="link" aria-disabled="true" aria-current="page" {...props} className={cn("font-normal text-foreground", className)} />;
}

export interface BreadcrumbSeparatorProps extends ComponentProps<"li"> {}

/** Mark between two entries, hidden from assistive technology. Pass `children` to replace the chevron. */
export function BreadcrumbSeparator({ className, children, ...props }: BreadcrumbSeparatorProps) {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" {...props} className={cn("*:size-3.5", className)}>
      {children ?? (
        <svg viewBox="0 0 16 16" className="rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 4 4 4-4 4" />
        </svg>
      )}
    </li>
  );
}

export interface BreadcrumbEllipsisProps extends ComponentProps<"span"> {}

/** Stands for the entries left out of a long path. */
export function BreadcrumbEllipsis({ className, ...props }: BreadcrumbEllipsisProps) {
  return (
    <span data-slot="breadcrumb-ellipsis" {...props} className={cn("flex size-5 items-center justify-center", className)}>
      <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
        <path d="M3 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" />
      </svg>
      <span className="sr-only">More</span>
    </span>
  );
}
