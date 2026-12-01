"use client";

import { createContext } from "react";
import { cn } from "../lib/cn";

// Each part resolves className the same way: Base UI allows a string or a function of its state.
export function merge<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return (state: S) => cn(base, typeof className === "function" ? className(state) : className);
}

// The popup is portaled to <body>, away from the data-theme / data-scheme of the subtree it opens from.
// The trigger registers itself here so the popup can read them back.
// State rather than a ref: an overlay that starts open mounts its popup before the trigger's ref is attached.
export const TriggerContext = createContext<[HTMLElement | null, (node: HTMLElement | null) => void]>([null, () => {}]);

/** Ref callback for the positioner: copies the theme and scheme of the trigger's subtree onto it. */
export function themeRef(trigger: HTMLElement | null) {
  return (node: HTMLElement | null) => {
    if (!node || !trigger) return;
    for (const key of ["theme", "scheme"] as const) {
      const owner = trigger.closest<HTMLElement>(`[data-${key}]`);
      const value = owner?.dataset[key];
      // <html> is an ancestor of the portal too: inheriting keeps the popup following later changes on it.
      if (value === undefined || owner === document.documentElement) delete node.dataset[key];
      else node.dataset[key] = value;
    }
  };
}

/** Ref callback for the trigger: registers it in `TriggerContext` and forwards to the consumer's ref. */
export function triggerRef<T extends HTMLElement>(setTrigger: (node: HTMLElement | null) => void, ref: React.Ref<T> | undefined) {
  return (node: T | null) => {
    setTrigger(node);
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
}
