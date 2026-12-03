// Classes shared by Autocomplete, Combobox and Command, which are the same Base UI list underneath.
export const popupClasses =
  "flex max-h-(--available-height) w-(--anchor-width) min-w-48 max-w-(--available-width) flex-col overflow-hidden rounded-lg border-ui border-border bg-popover font-sans text-popover-foreground shadow-md outline-hidden";

export const listClasses = "max-h-72 min-h-0 overflow-y-auto overscroll-contain p-1 data-empty:p-0";

export const itemClasses =
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50";

export const labelClasses = "px-2 py-1.5 text-xs text-muted-foreground";

export const separatorClasses = "-mx-1 my-1 h-(--ui-border-width) bg-border";

// Base UI keeps these mounted as live regions and empties them, so the padding goes away with the content.
export const messageClasses = "px-2 py-3 text-center text-sm text-muted-foreground empty:p-0";
