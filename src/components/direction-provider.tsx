"use client";

import { DirectionProvider as DirectionProviderPrimitive, type DirectionProviderProps as DirectionProviderPrimitiveProps } from "@base-ui/react/direction-provider";
import type { ReactNode } from "react";

export { useDirection } from "@base-ui/react/direction-provider";

export interface DirectionProviderProps extends DirectionProviderPrimitiveProps {
  /** The tree that reads this direction. */
  children?: ReactNode;
  /** Reading direction of the text. @default "ltr" */
  direction?: "ltr" | "rtl" | undefined;
}

/**
 * Base UI's DirectionProvider, re-exported unchanged: it tells the components inside it the reading direction, so that for example arrow keys follow it.
 * It renders no element: set `dir` on your markup too. Differences from shadcn/ui: only the `direction` prop, there is no `dir`.
 */
export const DirectionProvider = DirectionProviderPrimitive;
