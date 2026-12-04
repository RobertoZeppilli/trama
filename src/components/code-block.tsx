"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { createCssVariablesTheme, createHighlighterCore, type HighlighterCore, type LanguageInput } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";

// Loaded on first use, so a page only downloads the grammars it shows.
const bash: LanguageInput = () => import("shiki/langs/shellscript.mjs");
const javascript: LanguageInput = () => import("shiki/langs/javascript.mjs");
const markdown: LanguageInput = () => import("shiki/langs/markdown.mjs");
const python: LanguageInput = () => import("shiki/langs/python.mjs");
const typescript: LanguageInput = () => import("shiki/langs/typescript.mjs");
const yaml: LanguageInput = () => import("shiki/langs/yaml.mjs");

const languages = new Map<string, LanguageInput>([
  ["bash", bash],
  ["sh", bash],
  ["shell", bash],
  ["shellscript", bash],
  ["zsh", bash],
  ["css", () => import("shiki/langs/css.mjs")],
  ["diff", () => import("shiki/langs/diff.mjs")],
  ["html", () => import("shiki/langs/html.mjs")],
  ["javascript", javascript],
  ["js", javascript],
  ["json", () => import("shiki/langs/json.mjs")],
  ["jsx", () => import("shiki/langs/jsx.mjs")],
  ["markdown", markdown],
  ["md", markdown],
  ["python", python],
  ["py", python],
  ["sql", () => import("shiki/langs/sql.mjs")],
  ["tsx", () => import("shiki/langs/tsx.mjs")],
  ["typescript", typescript],
  ["ts", typescript],
  ["yaml", yaml],
  ["yml", yaml],
]);

// Colors of the contract only. A theme may set the `--ui-code-*` component tokens; without them text uses `primary` and
// `muted-foreground`, and a mix of the two stays as readable as they are.
const keyword = "var(--ui-code-keyword, var(--ui-primary))";
const string = "var(--ui-code-string, color-mix(in oklab, var(--ui-primary) 50%, var(--ui-muted-foreground)))";
const theme = createCssVariablesTheme({
  variableDefaults: {
    foreground: "currentColor",
    background: "transparent",
    "token-keyword": keyword,
    "token-link": keyword,
    "token-constant": string,
    "token-string": string,
    "token-string-expression": string,
    "token-comment": "var(--ui-code-comment, var(--ui-muted-foreground))",
    "token-punctuation": "var(--ui-muted-foreground)",
    "token-parameter": "currentColor",
    "token-function": "currentColor",
  },
});

// Weight and slant tell the tokens apart also in a theme whose `primary` is the color of the text.
const tokenClass = (color = "") => (color.includes("token-keyword") ? "font-bold" : color.includes("token-comment") ? "italic" : undefined);

let highlighter: Promise<HighlighterCore> | undefined;

async function loadHighlighter(name: string, language: LanguageInput) {
  highlighter ??= createHighlighterCore({ themes: [theme], langs: [], engine: createJavaScriptRegexEngine({ forgiving: true }) });
  const shiki = await highlighter;
  await shiki.loadLanguage(language);
  return (code: string): ReactNode[] =>
    shiki.codeToTokens(code, { lang: name, theme: "css-variables" }).tokens.map((line) =>
      line.map((token) => (
        <span key={token.offset} className={tokenClass(token.color)} style={{ color: token.color }}>
          {token.content}
        </span>
      )),
    );
}

/**
 * Highlights `code` with `shiki` and returns one node per line, to put in `CodeBlockLine`s. A trailing newline is ignored.
 * The lines are plain text until the grammar has loaded, and for a language that `CodeBlock` does not list.
 */
export function useHighlightedCode(code: string, language: string | undefined): ReactNode[] {
  const [loaded, setLoaded] = useState<{ language: string; highlight: (code: string) => ReactNode[] }>();

  useEffect(() => {
    const name = language?.toLowerCase();
    const grammar = name === undefined ? undefined : languages.get(name);
    if (language === undefined || name === undefined || !grammar) return;
    let cancelled = false;
    loadHighlighter(name, grammar).then(
      (highlight) => !cancelled && setLoaded({ language, highlight }),
      // The grammar could not be downloaded: the code stays readable as plain text.
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [language]);

  const highlight = loaded && loaded.language === language ? loaded.highlight : undefined;
  // shortcut: the whole code is tokenized again when it changes; keep shiki's grammar state if long streamed code gets slow.
  return useMemo(() => {
    const text = code.replace(/\n$/, "");
    return highlight ? highlight(text) : text.split("\n");
  }, [code, highlight]);
}

const LanguageContext = createContext<string | undefined>(undefined);

const variants = {
  default: "border-border text-card-foreground",
  destructive: "border-destructive text-destructive",
} as const;

export interface CodeBlockProps extends ComponentProps<"div"> {
  /** Visual emphasis. Same values as shadcn/ui. @default "default" */
  variant?: keyof typeof variants;
  /** Text size and padding. Same values as shadcn/ui. @default "default" */
  size?: "default" | "sm";
  /**
   * Language that highlights a string child of `CodeBlockContent`: `bash`, `css`, `diff`, `html`, `javascript`, `json`, `jsx`, `markdown`, `python`, `sql`, `tsx`, `typescript`, `yaml`,
   * or the aliases `sh`, `shell`, `shellscript`, `zsh`, `js`, `md`, `py`, `ts`, `yml`. Any other value, or none, shows plain text.
   */
  language?: string;
}

/**
 * Block of code with a header, a copy button and highlighting, with the parts of shadcn/ui's CodeBlock: import it from `@robzepdev/trama/code-block` and install the `shiki` peer dependency.
 * Set `language` and pass the code as a string to `CodeBlockContent`. To mark single lines, highlight with `useHighlightedCode(code, language)` and put each node in a `CodeBlockLine`.
 *
 * Differences from shadcn/ui:
 * - `language` is a prop of `CodeBlock`, so a string child is highlighted without calling `useHighlightedCode`;
 * - the colors of the code come from the tokens of the theme instead of the GitHub themes of `shiki`, with keywords in bold and comments in italic.
 *   A theme may set the optional `--ui-code-keyword` (also links), `--ui-code-string` (also constants) and `--ui-code-comment`;
 *   without them the code uses `primary`, `muted-foreground` and a mix of the two;
 * - the block has the `card` surface, so that the text colors keep their contrast on any background;
 * - there is no `ansi` language, no `highlightCode` for Server Components, and no scroll fade;
 * - the focus ring is drawn inside `CodeBlockContent`.
 */
export function CodeBlock({ className, variant = "default", size = "default", language, ...props }: CodeBlockProps) {
  return (
    <LanguageContext value={language}>
      <div
        data-slot="code-block"
        data-variant={variant}
        data-size={size}
        {...props}
        className={cn("group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-lg border-ui bg-card text-sm data-[size=sm]:text-xs", variants[variant], className)}
      />
    </LanguageContext>
  );
}

export interface CodeBlockHeaderProps extends ComponentProps<"div"> {}

/** Row above the code, for a `CodeBlockTitle` and `CodeBlockActions`. */
export function CodeBlockHeader({ className, ...props }: CodeBlockHeaderProps) {
  return (
    <div
      data-slot="code-block-header"
      {...props}
      className={cn(
        "flex min-w-0 shrink-0 items-center gap-2 px-3 pt-3 text-muted-foreground group-data-[size=sm]/code-block:px-2.5 group-data-[size=sm]/code-block:pt-2.5 group-data-[variant=destructive]/code-block:text-destructive",
        className,
      )}
    />
  );
}

export interface CodeBlockTitleProps extends ComponentProps<"div"> {}

/** Name of the file or of what the code is. */
export function CodeBlockTitle({ className, ...props }: CodeBlockTitleProps) {
  return (
    <div
      data-slot="code-block-title"
      {...props}
      className={cn(
        "min-w-0 truncate font-sans font-medium text-card-foreground group-data-[variant=destructive]/code-block:text-destructive",
        "[&_svg]:pointer-events-none [&_svg]:me-1.5 [&_svg]:inline-block [&_svg]:align-middle [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
    />
  );
}

export interface CodeBlockActionsProps extends ComponentProps<"div"> {}

/** Buttons of the block, at the end of the header. As a direct child of `CodeBlock` they float over the code, shown on hover, on focus and on touch screens. */
export function CodeBlockActions({ className, ...props }: CodeBlockActionsProps) {
  return (
    <div
      data-slot="code-block-actions"
      {...props}
      className={cn(
        "-my-1 ms-auto -me-1.5 flex shrink-0 items-center gap-1",
        "[[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-2 [[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:m-0",
        "[[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:pointer-coarse:opacity-100",
        "[[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100",
        // Opaque over the code, and still showing the hover of the button.
        "[[data-slot=code-block]>&>button:not(:hover)]:bg-card",
        className,
      )}
    />
  );
}

export interface CodeBlockCopyButtonProps extends ButtonProps {
  /** Text written to the clipboard. */
  value: string;
  /** Visual emphasis. Same values as `Button`. @default "ghost" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "icon-xs" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** `Button` that copies `value`, named "Copy", then "Copied" for two seconds. */
export function CodeBlockCopyButton({ value, variant = "ghost", size = "icon-xs", onClick, children, ...props }: CodeBlockCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  return (
    <>
      <Button
        data-slot="code-block-copy-button"
        data-copied={copied || undefined}
        aria-label={copied ? "Copied" : "Copy"}
        variant={variant}
        size={size}
        {...props}
        onClick={(event) => {
          onClick?.(event);
          // `clipboard` is missing outside secure contexts. A refused write leaves the button as it was.
          navigator.clipboard?.writeText(value).then(
            () => setCopied(true),
            () => {},
          );
        }}
      >
        {children ?? (
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
            {copied ? <path d="M20 6 9 17l-5-5" /> : <path d="M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" />}
          </svg>
        )}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}

export interface CodeBlockContentProps extends ComponentProps<"pre"> {
  /** The code as a string, split into `CodeBlockLine`s and highlighted with the `language` of `CodeBlock`, or `CodeBlockLine`s of your own. */
  children?: ReactNode;
  /** Whether long lines wrap instead of scrolling. @default false */
  wrap?: boolean;
  /** Whether each `CodeBlockLine` shows its number, which is not copied with a selection. @default false */
  lineNumbers?: boolean;
  /** Number of the first line. @default 1 */
  startLine?: number;
}

/** The `pre` with the code, focusable so that the keyboard can scroll it. */
export function CodeBlockContent({ className, children, style, wrap = false, lineNumbers = false, startLine = 1, ...props }: CodeBlockContentProps) {
  const language = useContext(LanguageContext);
  const source = typeof children === "string" ? children : undefined;
  const lines = useHighlightedCode(source ?? "", source === undefined ? undefined : language);
  return (
    <pre
      data-slot="code-block-content"
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
      dir="ltr"
      tabIndex={0}
      {...props}
      style={{ counterReset: `line ${startLine - 1}`, ...style }}
      className={cn(
        "min-h-0 min-w-0 overflow-auto rounded-lg p-3 text-start font-mono leading-relaxed group-data-[size=sm]/code-block:p-2.5",
        "group-has-data-[slot=code-block-header]/code-block:pt-2 group-has-data-[slot=code-block-footer]/code-block:pb-2",
        "data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        // The ring is drawn inside, because the root clips what overflows it.
        "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <code data-slot="code-block-code" className="block min-h-lh min-w-max font-mono in-data-wrap:min-w-0">
        {source === undefined ? children : lines.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)}
      </code>
    </pre>
  );
}

const lineVariants = {
  default: "",
  added: "bg-muted after:content-['+']",
  removed: "bg-muted after:text-destructive after:content-['−']",
  highlighted: "bg-muted",
} as const;

export interface CodeBlockLineProps extends ComponentProps<"span"> {
  /** Mark of the line: a `+` for `added`, a `−` for `removed`, a filled background for all three. @default "default" */
  variant?: keyof typeof lineVariants;
}

/** One line of the code. */
export function CodeBlockLine({ className, variant = "default", children, ...props }: CodeBlockLineProps) {
  // An empty line holds a newline, so that copying a selection keeps blank lines.
  const empty = children === undefined || children === null || children === "" || (Array.isArray(children) && children.length === 0);
  return (
    <span
      data-slot="code-block-line"
      data-variant={variant}
      {...props}
      className={cn(
        "relative -mx-3 block min-h-lh px-3 group-data-[size=sm]/code-block:-mx-2.5 group-data-[size=sm]/code-block:px-2.5",
        "after:absolute after:start-1 after:top-0 after:text-muted-foreground after:select-none",
        "in-data-numbered:flex in-data-numbered:gap-3 in-data-numbered:[counter-increment:line]",
        "in-data-numbered:before:min-w-8 in-data-numbered:before:shrink-0 in-data-numbered:before:text-end in-data-numbered:before:text-muted-foreground in-data-numbered:before:select-none in-data-numbered:before:content-[counter(line)_/_'']",
        lineVariants[variant],
        className,
      )}
    >
      <span data-slot="code-block-line-content" className="min-w-0">
        {empty ? "\n" : children}
      </span>
    </span>
  );
}

export interface CodeBlockFooterProps extends ComponentProps<"div"> {}

/** Row below the code, for notes about it. */
export function CodeBlockFooter({ className, ...props }: CodeBlockFooterProps) {
  return (
    <div
      data-slot="code-block-footer"
      {...props}
      className={cn("flex min-w-0 shrink-0 items-center gap-2 px-3 pb-3 text-muted-foreground group-data-[size=sm]/code-block:px-2.5 group-data-[size=sm]/code-block:pb-2.5", className)}
    />
  );
}
