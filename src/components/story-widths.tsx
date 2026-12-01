import type { ReactNode } from "react";

/** Story helper: the same layout in containers of different widths, since these components react to their container, not the viewport. */
export function Widths({ widths, children }: { widths: number[]; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 p-4">
      {widths.map((w) => (
        <div key={w} data-width={w} style={{ width: w }} className="border-ui border-border">
          {children}
        </div>
      ))}
    </div>
  );
}

export const box = "rounded-md border-ui border-border bg-muted px-3 py-2 text-foreground";
