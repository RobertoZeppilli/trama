"use client";

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { createContext, isValidElement, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";import { cn } from "../lib/cn";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, type DialogProps } from "./dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";
import { itemClasses, labelClasses, listClasses, separatorClasses } from "./listbox";
import { merge } from "./overlay";

interface CommandState {
  query: string;
  label: string | undefined;
  /** Whether an item with these search strings passes the current query. */
  matches: (terms: readonly string[]) => boolean;
  /** Counts a matching item until the returned function is called. */
  register: () => () => void;
  /** Number of matching items; undefined until the items have had a chance to register. */
  count: number | undefined;
  setControlled: (value: string | undefined) => void;
  onInputChange: React.RefObject<((value: string) => void) | undefined>;
}

const CommandContext = createContext<CommandState | null>(null);

function useCommand() {
  const state = useContext(CommandContext);
  if (!state) throw new Error("Command parts must be inside <Command>.");
  return state;
}

// What cmdk reads from the DOM as textContent, read from the elements so that filtered items need not be mounted.
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

export interface CommandProps extends Omit<ComponentProps<"div">, "defaultValue" | "onSelect"> {
  /** Accessible name of the search input. */
  label?: string;
  /** Whether items are filtered by the typed text. Turn it off when you filter them yourself, for example on a server. @default true */
  shouldFilter?: boolean;
  /** Whether the arrow keys wrap around from the last item to the input and back to the first. @default false */
  loop?: boolean;
}

/**
 * Command menu with the names and parts of shadcn/ui, built on Base UI's Autocomplete instead of cmdk. Items are written as children;
 * typing keeps those whose text (or `value`) or `keywords` contain the query, ignoring case and accents, and highlights the first one.
 *
 * Differences from shadcn/ui and cmdk:
 * - matching is "contains": no fuzzy scoring, and items keep their order;
 * - not supported on `Command`: `filter`, `value`, `defaultValue`, `onValueChange` (cmdk's highlighted item), `disablePointerSelection`, `vimBindings`;
 * - not supported on `CommandInput`: `defaultValue`; on `CommandGroup`: `value`, `forceMount`; the `CommandLoading` part;
 * - the text of an item is read from its children elements: set `value` on an item whose text comes from inside a custom component;
 * - `CommandDialog` has no `showCloseButton`, `overlayClassName`, `contentClassName` or `container`, and you put a `Command` inside it.
 */
export function Command({ className, children, label, shouldFilter = true, loop = false, ...props }: CommandProps) {
  const { contains } = AutocompletePrimitive.useFilter();
  const [typed, setTyped] = useState("");
  const [controlled, setControlled] = useState<string>();
  const [count, setCount] = useState(0);
  const [ready, setReady] = useState(false);
  const onInputChange = useRef<(value: string) => void>(undefined);
  // Runs after the items' own effects, so the count is complete by then.
  useEffect(() => setReady(true), []);
  const query = controlled ?? typed;
  const [register] = useState(() => () => {
    setCount((n) => n + 1);
    return () => setCount((n) => n - 1);
  });
  const state: CommandState = {
    query,
    label,
    matches: (terms) => !shouldFilter || !query.trim() || terms.some((term) => contains(term, query.trim())),
    register,
    count: ready ? count : undefined,
    setControlled,
    onInputChange,
  };
  return (
    <CommandContext value={state}>
      <AutocompletePrimitive.Root
        inline
        open
        mode="none"
        autoHighlight="always"
        keepHighlight
        loopFocus={loop}
        value={query}
        onValueChange={(value, details) => {
          // Choosing an item runs it: unlike an autocomplete, it doesn't write into the input.
          if (details.reason === "item-press") return;
          setTyped(value);
          onInputChange.current?.(value);
        }}
      >
        <div data-slot="command" {...props} className={cn("flex w-full flex-col overflow-hidden rounded-lg bg-popover font-sans text-popover-foreground", className)}>
          {children}
        </div>
      </AutocompletePrimitive.Root>
    </CommandContext>
  );
}

export interface CommandDialogProps extends Omit<DialogProps, "children"> {
  /** Accessible name of the dialog, visually hidden. @default "Command Palette" */
  title?: string;
  /** Accessible description of the dialog, visually hidden. @default "Search for a command to run..." */
  description?: string;
  /** Extra classes for the dialog popup. */
  className?: string;
  /** Ref to the dialog popup. */
  ref?: React.Ref<HTMLDivElement>;
  /** Usually a `Command`. */
  children?: ReactNode;
}

/** A `Command` in a `Dialog`. Control it with `open`/`onOpenChange`. */
export function CommandDialog({ title = "Command Palette", description = "Search for a command to run...", className, ref, children, ...props }: CommandDialogProps) {
  return (
    <Dialog {...props}>
      <DialogContent data-slot="command-dialog" {...(ref && { ref })} className={cn("gap-0 overflow-hidden p-0", className)}>
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export interface CommandInputProps extends Omit<AutocompletePrimitive.Input.Props, "value" | "defaultValue"> {
  /** The search text, when controlled. */
  value?: string;
  /** Called with the search text when the user changes it. */
  onValueChange?: (value: string) => void;
}

/** The search input, with its icon. */
export function CommandInput({ className, value, onValueChange, ...props }: CommandInputProps) {
  const { label, setControlled, onInputChange } = useCommand();
  useLayoutEffect(() => {
    setControlled(value);
  }, [value, setControlled]);
  useLayoutEffect(() => {
    onInputChange.current = onValueChange;
  });
  return (
    <div data-slot="command-input-wrapper" className="p-1">
      <InputGroup>
        <AutocompletePrimitive.Input
          data-slot="command-input"
          aria-label={label}
          render={<InputGroupInput />}
          {...props}
          {...(className !== undefined && { className })}
        />
        <InputGroupAddon>
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5L14 14" />
          </svg>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

export interface CommandListProps extends Omit<AutocompletePrimitive.List.Props, "children"> {
  /** `CommandEmpty`, groups, items and separators. */
  children?: ReactNode;
}

// A listbox may only own options and groups, so `CommandEmpty` is moved to a sibling of it, where it can be a live region.
// undefined outside a list; null until the sibling is mounted.
const EmptySlotContext = createContext<HTMLElement | null | undefined>(undefined);

/** The scrolling list of groups and items. */
export function CommandList({ className, children, ...props }: CommandListProps) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <EmptySlotContext value={slot}>
      {/* Base UI marks the list as empty because it has no `items` prop, so the padding is set for both states. */}
      <AutocompletePrimitive.List data-slot="command-list" aria-label="Suggestions" {...props} className={merge(cn(listClasses, "data-empty:p-1"), className)}>
        {children}
      </AutocompletePrimitive.List>
      <div ref={setSlot} />
    </EmptySlotContext>
  );
}

export interface CommandEmptyProps extends ComponentProps<"div"> {}

/** Shown when no item matches the query. Written inside `CommandList` as in shadcn/ui, it is rendered right after the listbox. */
export function CommandEmpty({ className, children, ...props }: CommandEmptyProps) {
  const { count } = useCommand();
  const slot = useContext(EmptySlotContext);
  if (slot === null) return null;
  const empty = (
    <div role="status" data-slot="command-empty" {...props} className={cn("text-center text-sm text-muted-foreground", className)}>
      {count === 0 && <div className="py-4">{children}</div>}
    </div>
  );
  if (slot === undefined) return empty;
  return (
    <AutocompletePrimitive.Portal keepMounted container={slot}>
      {empty}
    </AutocompletePrimitive.Portal>
  );
}

export interface CommandGroupProps extends AutocompletePrimitive.Group.Props {
  /** Title of the group, also its accessible name. */
  heading?: ReactNode;
}

/** Groups items under a `heading`. Hidden while none of its items match. */
export function CommandGroup({ className, heading, children, ...props }: CommandGroupProps) {
  return (
    <AutocompletePrimitive.Group data-slot="command-group" {...props} className={merge("not-has-data-command-item:hidden", className)}>
      {heading !== undefined && (
        <AutocompletePrimitive.GroupLabel data-slot="command-group-heading" className={labelClasses}>
          {heading}
        </AutocompletePrimitive.GroupLabel>
      )}
      {children}
    </AutocompletePrimitive.Group>
  );
}

export interface CommandItemProps extends Omit<AutocompletePrimitive.Item.Props, "value" | "onSelect"> {
  /** Content of the item; its text is what the query matches unless `value` is set. */
  children?: ReactNode;
  /** What the query matches and `onSelect` receives. @default the text of the children */
  value?: string;
  /** Other strings the query matches. */
  keywords?: readonly string[];
  /** Called when the item is chosen, by click or Enter. */
  onSelect?: (value: string) => void;
  /** Whether to show the item even when it doesn't match the query. @default false */
  forceMount?: boolean;
}

/** One command. */
export function CommandItem({ className, children, value, keywords = [], onSelect, forceMount = false, onClick, ...props }: CommandItemProps) {
  const { matches, register } = useCommand();
  const text = value ?? textOf(children).trim();
  const matched = matches([text, ...keywords]);
  useLayoutEffect(() => (matched ? register() : undefined), [matched, register]);
  if (!matched && !forceMount) return null;
  return (
    <AutocompletePrimitive.Item
      data-slot="command-item"
      data-command-item=""
      {...props}
      value={text}
      onClick={(event) => {
        onClick?.(event);
        onSelect?.(text);
      }}
      className={merge(cn("group/command-item", itemClasses), className)}
    >
      {children}
    </AutocompletePrimitive.Item>
  );
}

export interface CommandShortcutProps extends ComponentProps<"span"> {}

/** Keyboard shortcut hint, pushed to the end of the item. Only a visual hint: it doesn't bind the keys. */
export function CommandShortcut({ className, ...props }: CommandShortcutProps) {
  return (
    <span
      data-slot="command-shortcut"
      {...props}
      className={cn("ml-auto text-xs text-muted-foreground group-data-highlighted/command-item:text-accent-foreground", className)}
    />
  );
}

export interface CommandSeparatorProps extends AutocompletePrimitive.Separator.Props {
  /** Whether to keep the line while the user is searching. @default false */
  alwaysRender?: boolean;
}

/** Line between groups, removed while there is a query. */
export function CommandSeparator({ className, alwaysRender = false, ...props }: CommandSeparatorProps) {
  const { query } = useCommand();
  if (query && !alwaysRender) return null;
  return <AutocompletePrimitive.Separator data-slot="command-separator" {...props} className={merge(separatorClasses, className)} />;
}
