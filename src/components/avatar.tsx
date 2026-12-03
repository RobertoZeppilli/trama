"use client";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { merge } from "./overlay";

export interface AvatarProps extends AvatarPrimitive.Root.Props {
  /** Diameter. Same values as shadcn/ui. @default "default" */
  size?: "default" | "sm" | "lg";
}

/** Round picture of a person with a fallback, with the parts of shadcn/ui on top of Base UI. Differences from shadcn/ui: none in names, parts or `size` values. */
export function Avatar({ className, size = "default", ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      {...props}
      className={merge(
        "group/avatar relative inline-flex shrink-0 items-center justify-center rounded-full select-none data-[size=default]:size-8 data-[size=lg]:size-10 data-[size=sm]:size-6",
        className,
      )}
    />
  );
}

export interface AvatarImageProps extends AvatarPrimitive.Image.Props {}

/** The picture. It is mounted only once it has loaded, so `AvatarFallback` stays when it fails. Give it an `alt`. */
export function AvatarImage({ className, ...props }: AvatarImageProps) {
  return <AvatarPrimitive.Image data-slot="avatar-image" {...props} className={merge("aspect-square size-full rounded-full object-cover", className)} />;
}

export interface AvatarFallbackProps extends AvatarPrimitive.Fallback.Props {}

/** Initials or icon shown while the image loads, when it fails or when there is none. */
export function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      {...props}
      className={merge("flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs", className)}
    />
  );
}

export interface AvatarBadgeProps extends ComponentProps<"span"> {}

/** Dot or small icon on the lower corner of an avatar, for example a status. Give it text for assistive technology when it carries meaning. */
export function AvatarBadge({ className, ...props }: AvatarBadgeProps) {
  return (
    <span
      data-slot="avatar-badge"
      {...props}
      className={cn(
        "absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=lg]/avatar:size-3 group-data-[size=sm]/avatar:size-2",
        "group-data-[size=sm]/avatar:[&>svg]:hidden [&>svg]:size-2",
        className,
      )}
    />
  );
}

export interface AvatarGroupProps extends ComponentProps<"div"> {}

/** Overlapping avatars, closed by an optional `AvatarGroupCount`. */
export function AvatarGroup({ className, ...props }: AvatarGroupProps) {
  return (
    <div
      data-slot="avatar-group"
      {...props}
      className={cn("group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background", className)}
    />
  );
}

export interface AvatarGroupCountProps extends ComponentProps<"div"> {}

/** Circle with the number of people left out of the group, as big as its avatars. */
export function AvatarGroupCount({ className, ...props }: AvatarGroupCountProps) {
  return (
    <div
      data-slot="avatar-group-count"
      {...props}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background",
        "group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=sm]/avatar-group:text-xs",
        className,
      )}
    />
  );
}
