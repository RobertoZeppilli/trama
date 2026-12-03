"use client";

import { MessageScroller as MessageScrollerPrimitive } from "@shadcn/react/message-scroller";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";

export { useMessageScroller, useMessageScrollerScrollable, useMessageScrollerVisibility } from "@shadcn/react/message-scroller";

export interface MessageScrollerProps extends ComponentProps<typeof MessageScrollerPrimitive.Root> {}

/**
 * Frame of a conversation that scrolls, with the parts of shadcn/ui's MessageScroller, on top of `@shadcn/react`: import it from `@robzepdev/trama/message-scroller` and install the `@shadcn/react` peer dependency.
 * Wrap it in a `MessageScrollerProvider`, give it a parent with a height, and put one `Message` with its `Bubble`s in each `MessageScrollerItem`.
 * The hooks `useMessageScroller`, `useMessageScrollerScrollable` and `useMessageScrollerVisibility` work anywhere inside the provider.
 *
 * Differences from shadcn/ui:
 * - `autoScroll` of `MessageScrollerProvider` is on by default, so a reader at the end stays there when a message arrives;
 * - `MessageScrollerItem` does not set `content-visibility`, and the viewport has no scroll fade;
 * - `MessageScrollerButton` looks exactly like its `variant`, without extra surface colors;
 * - a `ref` on `MessageScroller` replaces the one of the primitive: style on the `data-scrollable` attribute of the viewport, not of the root.
 */
export function MessageScroller({ className, ...props }: MessageScrollerProps) {
  return <MessageScrollerPrimitive.Root data-slot="message-scroller" {...props} className={cn("group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden", className)} />;
}

export interface MessageScrollerProviderProps extends ComponentProps<typeof MessageScrollerPrimitive.Provider> {
  /** The `MessageScroller` and anything else that uses its hooks. */
  children?: ReactNode;
  /** Whether the viewport follows new content while the reader is at the end. @default true */
  autoScroll?: boolean;
  /** Where the conversation opens: its start, its end, or the last item with `scrollAnchor`. @default "end" */
  defaultScrollPosition?: "start" | "end" | "last-anchor";
  /** Distance in pixels from an edge within which the viewport counts as being at that edge. @default 8 */
  scrollEdgeThreshold?: number;
  /** Pixels of the previous item left in view above an anchored one. @default 64 */
  scrollPreviousItemPeek?: number;
  /** Pixels left between the top of the viewport and a message scrolled to. @default 0 */
  scrollMargin?: number;
}

/** State shared by the parts of a `MessageScroller`; it renders no element. */
export function MessageScrollerProvider({ autoScroll = true, ...props }: MessageScrollerProviderProps) {
  return <MessageScrollerPrimitive.Provider {...props} autoScroll={autoScroll} />;
}

export interface MessageScrollerViewportProps extends ComponentProps<typeof MessageScrollerPrimitive.Viewport> {
  /** Whether the messages in view stay put when older ones are added above them. @default true */
  preserveScrollOnPrepend?: boolean;
}

/** The scrolling window, a focusable region named "Messages": change the name with `aria-label`. */
export function MessageScrollerViewport({ className, ...props }: MessageScrollerViewportProps) {
  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      {...props}
      className={cn(
        "size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain data-pending-scroll:invisible",
        // The ring is drawn inside, because the root clips what overflows it.
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    />
  );
}

export interface MessageScrollerContentProps extends ComponentProps<typeof MessageScrollerPrimitive.Content> {
  /** Classes of the spacer the scroller adds after the last item to anchor a message at the top. */
  spacerClassName?: string;
}

/** List of the messages, announced as a log. */
export function MessageScrollerContent({ className, ...props }: MessageScrollerContentProps) {
  return <MessageScrollerPrimitive.Content data-slot="message-scroller-content" {...props} className={cn("flex h-max min-h-full flex-col gap-6", className)} />;
}

export interface MessageScrollerItemProps extends ComponentProps<typeof MessageScrollerPrimitive.Item> {
  /** Identifier used by `scrollToMessage` and reported by `useMessageScrollerVisibility`. */
  messageId?: string;
  /** Whether a new item of this kind is scrolled to the top of the viewport, such as the question that opens a turn. @default false */
  scrollAnchor?: boolean;
}

/** One entry of the list, a direct child of `MessageScrollerContent`. */
export function MessageScrollerItem({ className, ...props }: MessageScrollerItemProps) {
  return <MessageScrollerPrimitive.Item data-slot="message-scroller-item" {...props} className={cn("min-w-0 shrink-0", className)} />;
}

type PrimitiveButtonProps = ComponentProps<typeof MessageScrollerPrimitive.Button>;

export interface MessageScrollerButtonProps extends PrimitiveButtonProps {
  /** Edge the button scrolls to. It shows only while there is something to scroll in that direction. @default "end" */
  direction?: "start" | "end";
  /** How the scroll moves. @default "smooth" */
  behavior?: ScrollBehavior;
  /** Replaces the rendered `Button` with another element, or a function of the props and of `{ active, direction }`. */
  render?: NonNullable<PrimitiveButtonProps["render"]>;
  /** Visual emphasis. Same values as `Button`. @default "secondary" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "icon-sm" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that floats over the viewport and scrolls to its end, or to its start. */
export function MessageScrollerButton({ className, direction = "end", variant = "secondary", size = "icon-sm", render, children, ...props }: MessageScrollerButtonProps) {
  return (
    <MessageScrollerPrimitive.Button
      data-slot="message-scroller-button"
      data-direction={direction}
      data-variant={variant}
      data-size={size}
      {...props}
      direction={direction}
      render={render ?? <Button variant={variant} size={size} />}
      className={cn(
        "absolute left-1/2 -translate-x-1/2 shadow-md transition-all duration-200 motion-reduce:transition-none",
        "data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0",
        direction === "end" ? "bottom-4" : "top-4",
        className,
      )}
    >
      {children ?? (
        <>
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cn("size-4", direction === "start" && "rotate-180")}>
            <path d="M12 5v14m7-7-7 7-7-7" />
          </svg>
          <span className="sr-only">{direction === "end" ? "Scroll to end" : "Scroll to start"}</span>
        </>
      )}
    </MessageScrollerPrimitive.Button>
  );
}
