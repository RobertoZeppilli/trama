import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export interface SpinnerProps extends ComponentProps<"svg"> {}

/**
 * Indeterminate loading indicator. Has `role="status"` and the accessible name "Loading"; override it with `aria-label`.
 * Differs from shadcn/ui: it is an inline SVG, not an icon from a third-party set.
 */
export function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      {...props}
      className={cn("size-4 animate-spin", className)}
    >
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  );
}
