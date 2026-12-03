"use client";

import { createContext, useContext, type ComponentProps } from "react";
import { cn } from "../lib/cn";

// The parts read the side from context rather than from group variants, so that their className beats it.
const MessageContext = createContext<"start" | "end">("start");

export interface MessageProps extends ComponentProps<"div"> {
  /** Who sent it: `end` is the user, mirrored on the far side; `start` is the assistant or anyone else. Same values as shadcn/ui. @default "start" */
  align?: "start" | "end";
}

/**
 * One turn of a conversation, with the parts of shadcn/ui: an avatar beside a column with header, `Bubble`s and footer.
 * The sender is told by `align`, as in the shadcn/ui registry: `align="end"` for the user, the default `start` for the assistant.
 * There is no `role` or `from` prop; name the sender in `MessageHeader` so that screen readers get it too.
 */
export function Message({ className, align = "start", ...props }: MessageProps) {
  return (
    <MessageContext value={align}>
      <div
        data-slot="message"
        data-align={align}
        {...props}
        className={cn("group/message relative flex w-full min-w-0 gap-2 text-sm", align === "end" && "flex-row-reverse", className)}
      />
    </MessageContext>
  );
}

export interface MessageGroupProps extends ComponentProps<"div"> {}

// Declared after `Message`: the agent docs generator finds a component by the first "function <Name>" in the file.
/** Stack of consecutive `Message`s. */
export function MessageGroup({ className, ...props }: MessageGroupProps) {
  return <div data-slot="message-group" {...props} className={cn("flex min-w-0 flex-col gap-2", className)} />;
}

export interface MessageAvatarProps extends ComponentProps<"div"> {}

/** Slot for an `Avatar`, aligned with the bottom of the last bubble. */
export function MessageAvatar({ className, ...props }: MessageAvatarProps) {
  return (
    <div
      data-slot="message-avatar"
      {...props}
      className={cn(
        "flex w-fit min-w-8 shrink-0 items-center justify-center self-end overflow-hidden rounded-full bg-muted group-has-data-[slot=message-footer]/message:-translate-y-6",
        className,
      )}
    />
  );
}

export interface MessageContentProps extends ComponentProps<"div"> {}

/** Column with the header, the bubbles and the footer. */
export function MessageContent({ className, ...props }: MessageContentProps) {
  const align = useContext(MessageContext);
  return <div data-slot="message-content" {...props} className={cn("flex w-full min-w-0 flex-col gap-2 wrap-break-word", align === "end" && "items-end", className)} />;
}

export interface MessageHeaderProps extends ComponentProps<"div"> {}

/** Line above the bubbles, such as the sender's name. */
export function MessageHeader({ className, ...props }: MessageHeaderProps) {
  return (
    <div
      data-slot="message-header"
      {...props}
      className={cn("flex max-w-full min-w-0 items-center px-3 text-xs font-medium text-muted-foreground group-has-data-[variant=ghost]/message:px-0", className)}
    />
  );
}

export interface MessageFooterProps extends ComponentProps<"div"> {}

/** Line under the bubbles, such as the delivery state or actions. */
export function MessageFooter({ className, ...props }: MessageFooterProps) {
  const align = useContext(MessageContext);
  return (
    <div
      data-slot="message-footer"
      {...props}
      className={cn(
        "flex max-w-full min-w-0 items-center px-3 text-xs font-medium text-muted-foreground group-has-data-[variant=ghost]/message:px-0",
        align === "end" && "justify-end",
        className,
      )}
    />
  );
}
