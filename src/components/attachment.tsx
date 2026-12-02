"use client";

import { useRender } from "@base-ui/react/use-render";
import { createContext, useContext, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";

type State = "idle" | "uploading" | "processing" | "error" | "done";

const sizes = {
  default: "gap-2 p-2 text-sm",
  sm: "gap-2 p-1.5 text-xs",
  xs: "gap-1.5 rounded-md p-1 text-xs",
} as const;

const mediaSizes = {
  default: "w-10 *:[svg]:size-4",
  sm: "w-8 *:[svg]:size-4",
  xs: "w-7 *:[svg]:size-3.5",
} as const;

// The parts read the card's props from context rather than from group variants, so that their className beats them.
const AttachmentContext = createContext<{ state: State; size: keyof typeof sizes; orientation: "horizontal" | "vertical" }>({
  state: "done",
  size: "default",
  orientation: "horizontal",
});

export interface AttachmentProps extends ComponentProps<"div"> {
  /** Where the file is: `idle` (dashed border), `uploading` and `processing` (pulsing media), `error`, `done`. Same values as shadcn/ui. @default "done" */
  state?: State;
  /** Density of the card. Same values as shadcn/ui. @default "default" */
  size?: keyof typeof sizes;
  /** `vertical` puts the media above the text and the actions over its corner. Same values as shadcn/ui. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
}

/**
 * Card of a file in a conversation or a composer, with the parts of shadcn/ui.
 * The state is only visual: say it in `AttachmentDescription` too.
 * Differs from shadcn/ui: while uploading or processing the media pulses (there is no title shimmer), and `AttachmentGroup` scrolls with the native scrollbar and is focusable.
 */
export function Attachment({ className, state = "done", size = "default", orientation = "horizontal", ...props }: AttachmentProps) {
  return (
    <AttachmentContext value={{ state, size, orientation }}>
      <div
        data-slot="attachment"
        data-state={state}
        data-size={size}
        data-orientation={orientation}
        {...props}
        className={cn(
          "group/attachment relative flex w-fit max-w-full min-w-0 shrink-0 flex-wrap rounded-lg border-ui border-border bg-card text-card-foreground transition-colors has-[>a,>button]:hover:bg-muted",
          orientation === "vertical" ? "w-30 flex-col" : "min-w-40 items-center",
          sizes[size],
          state === "idle" && "border-dashed",
          state === "error" && "border-destructive",
          className,
        )}
      />
    </AttachmentContext>
  );
}

export interface AttachmentMediaProps extends ComponentProps<"div"> {
  /** `icon` holds an icon or a `Spinner`, `image` crops an `img` to a square. Same values as shadcn/ui. @default "icon" */
  variant?: "icon" | "image";
}

/** Square preview at the start of the card. */
export function AttachmentMedia({ className, variant = "icon", ...props }: AttachmentMediaProps) {
  const { state, size, orientation } = useContext(AttachmentContext);
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      {...props}
      className={cn(
        "relative flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-foreground *:[svg]:pointer-events-none",
        mediaSizes[size],
        orientation === "vertical" && "w-full",
        variant === "image" && "*:[img]:aspect-square *:[img]:w-full *:[img]:object-cover",
        variant === "image" && state !== "done" && state !== "idle" && "opacity-60",
        state === "error" && "text-destructive",
        (state === "uploading" || state === "processing") && "animate-pulse motion-reduce:animate-none",
        className,
      )}
    />
  );
}

export interface AttachmentContentProps extends ComponentProps<"div"> {}

/** Column with `AttachmentTitle` and `AttachmentDescription`. */
export function AttachmentContent({ className, ...props }: AttachmentContentProps) {
  return <div data-slot="attachment-content" {...props} className={cn("max-w-full min-w-0 flex-1 px-0.5 leading-tight", className)} />;
}

export interface AttachmentTitleProps extends ComponentProps<"span"> {}

/** File name, cut at one line. */
export function AttachmentTitle({ className, ...props }: AttachmentTitleProps) {
  return <span data-slot="attachment-title" {...props} className={cn("block max-w-full min-w-0 truncate font-medium", className)} />;
}

export interface AttachmentDescriptionProps extends ComponentProps<"span"> {}

/** Kind, size or state of the file, cut at one line. */
export function AttachmentDescription({ className, ...props }: AttachmentDescriptionProps) {
  const { state } = useContext(AttachmentContext);
  return (
    <span
      data-slot="attachment-description"
      {...props}
      className={cn("mt-0.5 block max-w-full min-w-0 truncate text-xs text-muted-foreground", state === "error" && "text-destructive", className)}
    />
  );
}

export interface AttachmentActionProps extends ButtonProps {}

// Declared before `AttachmentActions`: the agent docs generator finds a component by the first "function <Name>" in the file.
/** A `Button`, by default `ghost` and `icon-xs`. Give an icon-only one an `aria-label`. */
export function AttachmentAction({ variant = "ghost", size = "icon-xs", ...props }: AttachmentActionProps) {
  return <Button data-slot="attachment-action" variant={variant} size={size} {...props} />;
}

export interface AttachmentActionsProps extends ComponentProps<"div"> {}

/** Buttons of the card, above `AttachmentTrigger`. */
export function AttachmentActions({ className, ...props }: AttachmentActionsProps) {
  const { orientation } = useContext(AttachmentContext);
  return (
    <div
      data-slot="attachment-actions"
      {...props}
      className={cn("relative z-20 flex shrink-0 items-center gap-1", orientation === "vertical" && "absolute end-3 top-3", className)}
    />
  );
}

export interface AttachmentTriggerProps extends useRender.ComponentProps<"button"> {}

/** Invisible button over the whole card, to open the file. It has no text: give it an `aria-label`. Use `render` for a link. */
export function AttachmentTrigger({ className, render, ...props }: AttachmentTriggerProps) {
  return useRender({
    render,
    defaultTagName: "button",
    props: {
      "data-slot": "attachment-trigger",
      type: render ? undefined : "button",
      ...props,
      className: cn(
        "absolute inset-0 z-10 cursor-pointer rounded-lg",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      ),
    },
  });
}

export interface AttachmentGroupProps extends ComponentProps<"div"> {}

/** Row of `Attachment`s that scrolls sideways. It is focusable, so that the keyboard can scroll it. */
export function AttachmentGroup({ className, ...props }: AttachmentGroupProps) {
  return (
    <div
      data-slot="attachment-group"
      role="group"
      tabIndex={0}
      {...props}
      className={cn(
        "flex min-w-0 snap-x snap-mandatory scroll-px-1 gap-3 overflow-x-auto overscroll-x-contain rounded-lg p-1 *:data-[slot=attachment]:snap-start",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    />
  );
}
