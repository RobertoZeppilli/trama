"use client";

import { Questionnaire as QuestionnairePrimitive } from "@shadcn/react/questionnaire";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { buttonClasses, type ButtonProps } from "./button";
import { inputClasses } from "./input";

const focusRing = "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type RootProps = ComponentProps<typeof QuestionnairePrimitive.Root>;

export interface QuestionnaireProps extends RootProps {
  /** Name of the question shown first (uncontrolled). @default the first enabled question */
  defaultItem?: string;
  /** Name of the question shown (controlled). */
  item?: string;
  /** Questions and choices declared up front, so that progress and shortcuts are right in the server render. */
  items?: NonNullable<RootProps["items"]>;
  /** Called with the name of the question to show. */
  onItemChange?: (item: string) => void;
  /** Gives each choice a keyboard shortcut, shown beside it. No shortcuts when unset. */
  shortcuts?: "letters" | "numbers";
}

/**
 * Form that asks one question at a time, with the parts of shadcn/ui's Questionnaire, on top of `@shadcn/react`: import it from `@robzepdev/trama/questionnaire` and install the `@shadcn/react` peer dependency.
 * Answers are submitted as the form data of the `name` of each `QuestionnaireItem`.
 *
 * Differences from shadcn/ui:
 * - the focus ring is the one of the other components, drawn with `--ui-ring`;
 * - `QuestionnaireInput` looks like `Input` and has no wrapper element around it.
 */
export function Questionnaire({ className, ...props }: QuestionnaireProps) {
  return <QuestionnairePrimitive.Root data-slot="questionnaire" {...props} className={cn("flex w-full min-w-0 flex-col gap-4", className)} />;
}

type ProgressProps = ComponentProps<typeof QuestionnairePrimitive.Progress>;

export interface QuestionnaireProgressProps extends ProgressProps {
  /** Replaces the rendered `div` with another element, or a function of the props and of `{ current, total, first, last }`. */
  render?: NonNullable<ProgressProps["render"]>;
}

/** "Question 1 of 3", as a progress bar. */
export function QuestionnaireProgress({ className, ...props }: QuestionnaireProgressProps) {
  return <QuestionnairePrimitive.Progress data-slot="questionnaire-progress" {...props} className={cn("min-h-lh w-fit text-xs font-medium text-muted-foreground tabular-nums", className)} />;
}

type ItemProps = ComponentProps<typeof QuestionnairePrimitive.Item>;

export interface QuestionnaireItemProps extends ItemProps {
  /** Name of the question, and of its answer in the form data. */
  name: string;
  /** Whether more than one choice can be checked. @default false */
  multiple?: boolean;
  /** Whether the question must be answered: `QuestionnaireSkip` is hidden. @default false */
  required?: boolean;
  /** Marks the answer as wrong and shows `QuestionnaireError`, such as after a check on the server. @default false */
  invalid?: boolean;
  /** Called when the question becomes unanswered, answered or skipped. */
  onStatusChange?: (status: "unanswered" | "answered" | "skipped") => void;
}

/** One question, a `fieldset` that shows only while it is the current one. */
export function QuestionnaireItem({ className, ...props }: QuestionnaireItemProps) {
  return <QuestionnairePrimitive.Item data-slot="questionnaire-item" {...props} className={cn("flex min-w-0 flex-col gap-4 rounded-md border-0 p-0", focusRing, className)} />;
}

type TitleProps = ComponentProps<typeof QuestionnairePrimitive.Title>;

export interface QuestionnaireTitleProps extends TitleProps {
  /** Replaces the rendered `legend` with another element, or a function of the props. */
  render?: NonNullable<TitleProps["render"]>;
}

/** The question, which names the `fieldset`. */
export function QuestionnaireTitle({ className, ...props }: QuestionnaireTitleProps) {
  return (
    <QuestionnairePrimitive.Title
      data-slot="questionnaire-title"
      {...props}
      // A legend takes no part in the gap of the fieldset: without a description it needs its own margin.
      className={cn("text-base leading-snug font-medium text-pretty [&:not(:has(~[data-slot=questionnaire-description]))]:mb-4", className)}
    />
  );
}

type DescriptionProps = ComponentProps<typeof QuestionnairePrimitive.Description>;

export interface QuestionnaireDescriptionProps extends DescriptionProps {
  /** Replaces the rendered `p` with another element, or a function of the props. */
  render?: NonNullable<DescriptionProps["render"]>;
}

/** Help text of the question, linked to it. */
export function QuestionnaireDescription({ className, ...props }: QuestionnaireDescriptionProps) {
  return <QuestionnairePrimitive.Description data-slot="questionnaire-description" {...props} className={cn("text-sm text-pretty text-muted-foreground", className)} />;
}

type ChoicesProps = ComponentProps<typeof QuestionnairePrimitive.Choices>;

export interface QuestionnaireChoicesProps extends ChoicesProps {
  /** Replaces the rendered `div` with another element, or a function of the props and of `{ shortcuts }`. */
  render?: NonNullable<ChoicesProps["render"]>;
}

/** List of the choices. */
export function QuestionnaireChoices({ className, ...props }: QuestionnaireChoicesProps) {
  return <QuestionnairePrimitive.Choices data-slot="questionnaire-choices" {...props} className={cn("grid min-w-0 gap-2", className)} />;
}

type ChoiceProps = ComponentProps<typeof QuestionnairePrimitive.Choice>;

export interface QuestionnaireChoiceProps extends ChoiceProps {
  /** Value of the choice in the form data. */
  value: string;
  /** Whether the choice is checked (controlled). */
  checked?: boolean;
  /** Whether the choice is initially checked (uncontrolled). @default false */
  defaultChecked?: boolean;
  /** Whether the choice should ignore user interaction. @default false */
  disabled?: boolean;
  /** Called by the native input when the user checks or unchecks the choice. */
  onChange?: NonNullable<ChoiceProps["onChange"]>;
  /** Replaces the rendered `label` with another element, or a function of the props and of the state of the choice. */
  render?: NonNullable<ChoiceProps["render"]>;
}

/** One answer: a radio button, or a checkbox when the question is `multiple`. Its children are the label. */
export function QuestionnaireChoice({ className, children, ...props }: QuestionnaireChoiceProps) {
  return (
    <QuestionnairePrimitive.Choice
      data-slot="questionnaire-choice"
      {...props}
      className={cn(
        "group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border-ui border-input bg-background px-3 py-2.5 text-start text-sm text-foreground transition-colors select-none",
        "hover:bg-muted data-checked:border-primary data-checked:bg-muted data-invalid:border-destructive",
        // The focus is on the invisible input, so the ring is drawn around the whole choice.
        "has-[>input:focus-visible]:outline-solid has-[>input:focus-visible]:outline-2 has-[>input:focus-visible]:outline-offset-2 has-[>input:focus-visible]:outline-ring",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        className,
      )}
    >
      <QuestionnairePrimitive.ChoiceInput data-slot="questionnaire-choice-input" className="absolute inset-0 z-10 size-full cursor-pointer opacity-0" />
      <span
        aria-hidden="true"
        data-slot="questionnaire-choice-indicator"
        className="pointer-events-none mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-xs border-ui border-input bg-background text-primary-foreground group-data-[type=radio]/questionnaire-choice:rounded-full group-data-checked/questionnaire-choice:border-primary group-data-checked/questionnaire-choice:bg-primary"
      >
        <span data-slot="questionnaire-choice-dot" className="hidden size-1.5 rounded-full bg-primary-foreground group-data-checked/questionnaire-choice:group-data-[type=radio]/questionnaire-choice:block" />
        <svg data-slot="questionnaire-choice-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} className="hidden size-3 group-data-checked/questionnaire-choice:group-data-[type=checkbox]/questionnaire-choice:block">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </span>
      <QuestionnairePrimitive.ChoiceLabel data-slot="questionnaire-choice-label" className="flex min-w-0 flex-1 flex-col gap-0.5 leading-snug">
        {children}
      </QuestionnairePrimitive.ChoiceLabel>
      <QuestionnairePrimitive.ChoiceShortcut
        data-slot="questionnaire-choice-shortcut"
        className="pointer-events-none ms-auto hidden size-5 shrink-0 items-center justify-center rounded-xs border-ui border-border bg-background font-mono text-xs text-muted-foreground group-data-shortcut/questionnaire-choice:inline-flex"
      />
    </QuestionnairePrimitive.Choice>
  );
}

export interface QuestionnaireChoiceDescriptionProps extends ComponentProps<"span"> {}

/** Second line of a `QuestionnaireChoice`. */
export function QuestionnaireChoiceDescription({ className, ...props }: QuestionnaireChoiceDescriptionProps) {
  return <span data-slot="questionnaire-choice-description" {...props} className={cn("text-muted-foreground", className)} />;
}

type InputProps = ComponentProps<typeof QuestionnairePrimitive.Input>;

export interface QuestionnaireInputProps extends InputProps {
  /** Kind of text input. @default "text" */
  type?: NonNullable<InputProps["type"]>;
  /** Replaces the rendered `input` with another element, or a function of the props and of `{ disabled, filled, invalid }`. */
  render?: NonNullable<InputProps["render"]>;
}

/** Free text answer, alone or beside the choices. Give it an accessible name, such as with `aria-label`. */
export function QuestionnaireInput({ className, ...props }: QuestionnaireInputProps) {
  return <QuestionnairePrimitive.Input data-slot="questionnaire-input" {...props} className={cn(inputClasses, "min-w-0", className)} />;
}

type ErrorProps = ComponentProps<typeof QuestionnairePrimitive.Error>;

export interface QuestionnaireErrorProps extends ErrorProps {
  /** Replaces the rendered `p` with another element, or a function of the props and of `{ invalid }`. */
  render?: NonNullable<ErrorProps["render"]>;
}

/** Message shown, and announced, when the question cannot be left as it is. Children replace the default text. */
export function QuestionnaireError({ className, ...props }: QuestionnaireErrorProps) {
  return <QuestionnairePrimitive.Error data-slot="questionnaire-error" {...props} className={cn("text-sm text-destructive", className)} />;
}

export interface QuestionnaireActionsProps extends ComponentProps<"div"> {}

/** Row of the navigation buttons: previous at the start, next and submit at the end. */
export function QuestionnaireActions({ className, ...props }: QuestionnaireActionsProps) {
  return <div data-slot="questionnaire-actions" {...props} className={cn("grid w-full grid-cols-3 items-center gap-2", className)} />;
}

// The primitive renders the button and hides it when it does not apply: it only needs the looks of `Button`.
const actionClasses = (variant: NonNullable<ButtonProps["variant"]>, size: NonNullable<ButtonProps["size"]>, column: string, className: string | undefined) =>
  cn(buttonClasses(variant, size), "row-start-1 min-h-11 sm:min-h-0", column, className);

type PreviousProps = ComponentProps<typeof QuestionnairePrimitive.Previous>;

export interface QuestionnairePreviousProps extends PreviousProps {
  /** Replaces the rendered `button` with another element, or a function of the props and of the navigation state. */
  render?: NonNullable<PreviousProps["render"]>;
  /** Visual emphasis. Same values as `Button`. @default "outline" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "default" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that goes back to the previous question; hidden on the first one. */
export function QuestionnairePrevious({ className, variant = "outline", size = "default", ...props }: QuestionnairePreviousProps) {
  return <QuestionnairePrimitive.Previous data-slot="questionnaire-previous" data-variant={variant} data-size={size} {...props} className={actionClasses(variant, size, "col-start-1 justify-self-start", className)} />;
}

type SkipProps = ComponentProps<typeof QuestionnairePrimitive.Skip>;

export interface QuestionnaireSkipProps extends SkipProps {
  /** Replaces the rendered `button` with another element, or a function of the props and of the navigation state. */
  render?: NonNullable<SkipProps["render"]>;
  /** Visual emphasis. Same values as `Button`. @default "outline" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "default" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that leaves the question without an answer; hidden when it is `required`. */
export function QuestionnaireSkip({ className, variant = "outline", size = "default", ...props }: QuestionnaireSkipProps) {
  return <QuestionnairePrimitive.Skip data-slot="questionnaire-skip" data-variant={variant} data-size={size} {...props} className={actionClasses(variant, size, "col-start-2 justify-self-end", className)} />;
}

type NextProps = ComponentProps<typeof QuestionnairePrimitive.Next>;

export interface QuestionnaireNextProps extends NextProps {
  /** Replaces the rendered `button` with another element, or a function of the props and of the navigation state. */
  render?: NonNullable<NextProps["render"]>;
  /** Visual emphasis. Same values as `Button`. @default "default" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "default" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that checks the answer and goes to the next question; hidden on the last one. */
export function QuestionnaireNext({ className, variant = "default", size = "default", ...props }: QuestionnaireNextProps) {
  return <QuestionnairePrimitive.Next data-slot="questionnaire-next" data-variant={variant} data-size={size} {...props} className={actionClasses(variant, size, "col-start-3 justify-self-end", className)} />;
}

type SubmitProps = ComponentProps<typeof QuestionnairePrimitive.Submit>;

export interface QuestionnaireSubmitProps extends SubmitProps {
  /** Replaces the rendered `button` with another element, or a function of the props and of the navigation state. */
  render?: NonNullable<SubmitProps["render"]>;
  /** Visual emphasis. Same values as `Button`. @default "default" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "default" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that submits the form; shown on the last question. */
export function QuestionnaireSubmit({ className, variant = "default", size = "default", ...props }: QuestionnaireSubmitProps) {
  return <QuestionnairePrimitive.Submit data-slot="questionnaire-submit" data-variant={variant} data-size={size} {...props} className={actionClasses(variant, size, "col-start-3 justify-self-end", className)} />;
}
