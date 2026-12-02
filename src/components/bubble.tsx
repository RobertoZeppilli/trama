"use client";

import { useRender } from "@base-ui/react/use-render";
import { createContext, useContext, type ComponentProps } from "react";
import { cn } from "../lib/cn";

// The variant styles the content. They are applied on the content itself, so that its className beats them.
const variants = {
  default: "bg-primary text-primary-foreground [a,button]:hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground [a,button]:hover:bg-secondary/80",
  muted: "bg-muted text-foreground [a,button]:hover:bg-muted/80",
  tinted: "bg-primary/15 text-foreground [a,button]:hover:bg-primary/20",
  outline: "border-border bg-background text-foreground [a,button]:hover:bg-muted",
  ghost: "rounded-none border-0 bg-transparent p-0 text-foreground [a,button]:hover:bg-muted",
  destructive: "bg-destructive text-destructive-foreground [a,button]:hover:bg-destructive/90",
} as const;

const BubbleContext = createContext<keyof typeof variants>("default");

export interface BubbleProps extends ComponentProps<"div"> {
  /** Surface of the content. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof variants;
  /** Side of the conversation the bubble sits on. Same values as shadcn/ui. @default "start" */
  align?: "start" | "end";
}

/**
 * One chat balloon, with the parts of shadcn/ui: `BubbleContent` holds the text, `BubbleReactions` overlaps an edge.
 * Differs from shadcn/ui: `destructive` is a solid surface and `tinted` a translucent primary, so that both stay inside the token contract,
 * and the `bubbleVariants` class helper is not exported.
 */
export function Bubble({ className, variant = "default", align = "start", ...props }: BubbleProps) {
  return (
    <BubbleContext value={variant}>
      <div
        data-slot="bubble"
        data-variant={variant}
        data-align={align}
        {...props}
        className={cn("group/bubble relative flex w-fit min-w-0 flex-col gap-1 data-[align=end]:self-end", variant === "ghost" ? "max-w-full" : "max-w-4/5", className)}
      />
    </BubbleContext>
  );
}

export interface BubbleGroupProps extends ComponentProps<"div"> {}

// Declared after `Bubble`: the agent docs generator finds a component by the first "function <Name>" in the file.
/** Stack of consecutive `Bubble`s of the same sender. */
export function BubbleGroup({ className, ...props }: BubbleGroupProps) {
  return <div data-slot="bubble-group" {...props} className={cn("flex min-w-0 flex-col gap-2", className)} />;
}

export interface BubbleContentProps extends useRender.ComponentProps<"div"> {}

/** The balloon itself. Make it clickable with `render={<button type="button" />}` or a link. */
export function BubbleContent({ className, render, ...props }: BubbleContentProps) {
  const variant = useContext(BubbleContext);
  return useRender({
    render,
    defaultTagName: "div",
    props: {
      "data-slot": "bubble-content",
      ...props,
      className: cn(
        "w-fit max-w-full min-w-0 overflow-hidden rounded-lg border-ui border-transparent px-3 py-2 text-start text-sm leading-relaxed wrap-break-word group-data-[align=end]/bubble:self-end",
        "[a,button]:cursor-pointer [a,button]:transition-colors",
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        variants[variant],
        className,
      ),
    },
  });
}

export interface BubbleReactionsProps extends ComponentProps<"div"> {
  /** Edge of the bubble the reactions overlap. Same values as shadcn/ui. @default "bottom" */
  side?: "top" | "bottom";
  /** End of that edge. Same values as shadcn/ui. @default "end" */
  align?: "start" | "end";
}

/** Small pill of reactions on the edge of a `Bubble`. */
export function BubbleReactions({ className, side = "bottom", align = "end", ...props }: BubbleReactionsProps) {
  return (
    <div
      data-slot="bubble-reactions"
      data-side={side}
      data-align={align}
      {...props}
      className={cn(
        "absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 rounded-full border-ui border-card bg-muted px-1.5 py-0.5 text-sm text-foreground has-[button]:p-0",
        side === "top" ? "top-0 -translate-y-3/4" : "bottom-0 translate-y-3/4",
        align === "start" ? "start-3" : "end-3",
        className,
      )}
    />
  );
}
