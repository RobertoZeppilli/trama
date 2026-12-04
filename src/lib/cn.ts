import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// border-ui and border-y-ui are width utilities from styles.css; without this tailwind-merge reads them as border colors.
const twMerge = extendTailwindMerge({ extend: { classGroups: { "border-w": ["border-ui"], "border-w-y": ["border-y-ui"] } } });

/** Joins class names; on conflicts the last one wins, so a consumer's `className` beats the internal classes. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
