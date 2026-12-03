import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
  type QuestionnaireProps,
} from "./questionnaire";

function Survey(props: QuestionnaireProps) {
  const [sent, setSent] = useState("");
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 p-4">
      <Questionnaire
        aria-label="Project setup"
        {...props}
        onSubmit={(event) => {
          event.preventDefault();
          setSent([...new FormData(event.currentTarget)].map(([key, value]) => `${key}=${String(value)}`).join(" "));
        }}
      >
        <QuestionnaireProgress />
        <QuestionnaireItem name="framework" required>
          <QuestionnaireTitle>Which framework do you use?</QuestionnaireTitle>
          <QuestionnaireDescription>Pick one.</QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="next">
              Next.js
              <QuestionnaireChoiceDescription>Server rendered React.</QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice value="vite">Vite</QuestionnaireChoice>
            <QuestionnaireChoice value="other" disabled>
              Something else
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>
        <QuestionnaireItem name="themes" multiple>
          <QuestionnaireTitle>Which themes do you need?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="brutalista">Brutalista</QuestionnaireChoice>
            <QuestionnaireChoice value="neon">Neon</QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireInput aria-label="Another theme" placeholder="Another theme" />
          <QuestionnaireError />
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnairePrevious />
          <QuestionnaireSkip />
          <QuestionnaireNext />
          <QuestionnaireSubmit />
        </QuestionnaireActions>
      </Questionnaire>
      <output className="text-sm">{sent}</output>
    </div>
  );
}

const meta = {
  title: "Questionnaire",
  component: Questionnaire,
} satisfies Meta<typeof Questionnaire>;

export default meta;
type Story = StoryObj<typeof meta>;

const slot = (canvasElement: HTMLElement, name: string) => canvasElement.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

function ringColor(canvasElement: HTMLElement) {
  const probe = document.createElement("div");
  probe.style.color = "var(--ui-ring)";
  canvasElement.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
}

export const Default: Story = { render: () => <Survey /> };

export const Required: Story = {
  render: () => <Survey />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar")).toHaveTextContent("Question 1 of 2");
    await expect(canvas.queryByRole("button", { name: "Skip" })).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Previous" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose an answer to continue.");
    await expect(canvas.getByRole("progressbar")).toHaveTextContent("Question 1 of 2");
  },
};

export const Completed: Story = {
  render: () => <Survey />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("radio", { name: /Vite/ }));
    const checked = canvas.getByRole("radio", { name: /Vite/ }).closest<HTMLElement>('[data-slot="questionnaire-choice"]')!;
    await expect(getComputedStyle(checked.querySelector('[data-slot="questionnaire-choice-dot"]')!).display).toBe("block");
    await expect(getComputedStyle(checked.querySelector('[data-slot="questionnaire-choice-check"]')!).display).toBe("none");
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(await canvas.findByRole("group", { name: "Which themes do you need?" })).toBeVisible();
    await expect(canvas.getByRole("progressbar")).toHaveTextContent("Question 2 of 2");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Neon" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Brutalista" }));
    const neon = canvas.getByRole("checkbox", { name: "Neon" }).closest<HTMLElement>('[data-slot="questionnaire-choice"]')!;
    await expect(getComputedStyle(neon.querySelector('[data-slot="questionnaire-choice-check"]')!).display).toBe("block");
    await expect(getComputedStyle(neon.querySelector('[data-slot="questionnaire-choice-dot"]')!).display).toBe("none");
    await userEvent.click(canvas.getByRole("button", { name: "Previous" }));
    await expect(canvas.getByRole("radio", { name: /Vite/ })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("framework=vite themes=brutalista themes=neon"));
  },
};

export const Skipped: Story = {
  render: () => <Survey defaultItem="themes" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "Another theme" }), "Carta");
    await expect(canvas.getByRole("textbox", { name: "Another theme" })).toHaveValue("Carta");
    await userEvent.click(canvas.getByRole("button", { name: "Skip" }));
    // Skipping the last question submits; the required one is still unanswered, so it comes back with its error.
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose an answer to continue.");
    await expect(canvas.getByRole("status")).toHaveTextContent("");
  },
};

export const LetterShortcuts: Story = {
  render: () => <Survey shortcuts="letters" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const shortcuts = () => [...canvasElement.querySelectorAll<HTMLElement>('[data-slot="questionnaire-choice-shortcut"]')].filter((el) => el.checkVisibility()).map((el) => el.textContent);
    await waitFor(() => expect(shortcuts()).toEqual(["A", "B"]));
    canvas.getByRole("radio", { name: /Next\.js/ }).focus();
    await userEvent.keyboard("b");
    await expect(canvas.getByRole("radio", { name: /Vite/ })).toBeChecked();
  },
};

export const NumberShortcuts: Story = { render: () => <Survey shortcuts="numbers" /> };

export const KeyboardFocus: Story = {
  render: () => <Survey />,
  play: async ({ canvasElement }) => {
    const radio = within(canvasElement).getByRole("radio", { name: /Next\.js/ });
    await userEvent.tab();
    await expect(radio).toHaveFocus();
    const choice = radio.closest<HTMLElement>('[data-slot="questionnaire-choice"]')!;
    await expect(getComputedStyle(choice).outlineStyle).toBe("solid");
    await expect(getComputedStyle(choice).outlineColor).toBe(ringColor(canvasElement));
  },
};

export const Invalid: Story = {
  render: () => (
    <Questionnaire aria-label="Invite" className="p-4">
      <QuestionnaireItem name="email" invalid>
        <QuestionnaireTitle>Who do you invite?</QuestionnaireTitle>
        <QuestionnaireInput type="email" aria-label="Email" defaultValue="someone@example.com" />
        <QuestionnaireError>This address was already invited.</QuestionnaireError>
      </QuestionnaireItem>
    </Questionnaire>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("This address was already invited.");
    await expect(canvas.getByRole("textbox", { name: "Email" })).toHaveAttribute("aria-invalid", "true");
  },
};

const variants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const sizes = ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const;
const actions = [QuestionnairePrevious, QuestionnaireSkip, QuestionnaireNext, QuestionnaireSubmit];

// A middle question shows previous, skip and next; the last one shows submit instead of next.
export const ActionVariantsAndSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4 p-4">
      {actions.map((Action, index) => (
        <Questionnaire key={index} aria-label={`Actions ${index + 1}`} defaultItem={index === 3 ? "third" : "second"}>
          {["first", "second", "third"].map((name) => (
            <QuestionnaireItem key={name} name={name}>
              <QuestionnaireTitle>Question {name}</QuestionnaireTitle>
              <QuestionnaireInput aria-label={`Answer ${name}`} />
            </QuestionnaireItem>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            {variants.map((variant) => (
              <Action key={variant} variant={variant}>
                {variant}
              </Action>
            ))}
            {sizes.map((size) => (
              <Action key={size} size={size} aria-label={`size ${size}`}>
                {size.startsWith("icon") ? "→" : size}
              </Action>
            ))}
          </div>
        </Questionnaire>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const form of within(canvasElement).getAllByRole("form")) {
      const buttons = () => within(form).getAllByRole("button");
      await waitFor(() => expect(buttons()).toHaveLength(variants.length + sizes.length));
      const background = (name: string) => getComputedStyle(within(form).getByRole("button", { name })).backgroundColor;
      await expect(background("default")).not.toBe(background("destructive"));
      await expect(background("default")).not.toBe(background("secondary"));
      // Heights from the `sm` breakpoint up; below it the buttons are at least 44px tall, to be touched.
      const wide = window.matchMedia("(min-width: 40rem)").matches;
      await expect(buttons().slice(variants.length).map((button) => button.offsetHeight)).toEqual(wide ? [32, 24, 28, 36, 32, 24, 28, 36] : sizes.map(() => 44));
    }
  },
};

const slots = [
  "questionnaire",
  "questionnaire-progress",
  "questionnaire-item",
  "questionnaire-title",
  "questionnaire-description",
  "questionnaire-choices",
  "questionnaire-choice",
  "questionnaire-choice-description",
  "questionnaire-input",
  "questionnaire-error",
  "questionnaire-actions",
  "questionnaire-previous",
  "questionnaire-skip",
  "questionnaire-next",
  "questionnaire-submit",
];
const refs = new Map(slots.map((name) => [name, createRef<never>()]));
const ref = (name: string) => refs.get(name)!;

export const Styled: Story = {
  render: () => (
    <Questionnaire ref={ref("questionnaire")} aria-label="Styled" className="gap-0 p-4" defaultItem="second">
      <QuestionnaireProgress ref={ref("questionnaire-progress")} className="static w-full" />
      <QuestionnaireItem name="first">
        <QuestionnaireTitle>First</QuestionnaireTitle>
        <QuestionnaireInput aria-label="First answer" />
      </QuestionnaireItem>
      <QuestionnaireItem ref={ref("questionnaire-item")} name="second" invalid className="gap-0">
        <QuestionnaireTitle ref={ref("questionnaire-title")} className="text-xs">
          Second
        </QuestionnaireTitle>
        <QuestionnaireDescription ref={ref("questionnaire-description")} className="text-xs">
          Help
        </QuestionnaireDescription>
        <QuestionnaireChoices ref={ref("questionnaire-choices")} className="gap-0">
          <QuestionnaireChoice ref={ref("questionnaire-choice")} value="yes" className="rounded-none">
            Yes
            <QuestionnaireChoiceDescription ref={ref("questionnaire-choice-description")} className="text-xs">
              Sure
            </QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireInput ref={ref("questionnaire-input")} aria-label="Why" className="text-xs" />
        <QuestionnaireError ref={ref("questionnaire-error")} className="text-xs" />
      </QuestionnaireItem>
      <QuestionnaireItem name="third">
        <QuestionnaireTitle>Third</QuestionnaireTitle>
        <QuestionnaireInput aria-label="Third answer" />
      </QuestionnaireItem>
      <QuestionnaireActions ref={ref("questionnaire-actions")} className="gap-0">
        <QuestionnairePrevious ref={ref("questionnaire-previous")} className="rounded-none" />
        <QuestionnaireSkip ref={ref("questionnaire-skip")} className="rounded-none" />
        <QuestionnaireNext ref={ref("questionnaire-next")} className="rounded-none" />
        <QuestionnaireSubmit ref={ref("questionnaire-submit")} className="rounded-none" />
      </QuestionnaireActions>
    </Questionnaire>
  ),
  play: async ({ canvasElement }) => {
    const style = (name: string) => getComputedStyle(slot(canvasElement, name));
    // The first item is hidden, so the parts of the second are looked up inside it.
    const active = canvasElement.querySelector<HTMLElement>('[data-slot="questionnaire-item"][data-active]')!;
    const part = (name: string) =>
      name === "questionnaire-item" ? active : (active.querySelector<HTMLElement>(`[data-slot="${name}"]`) ?? slot(canvasElement, name));
    for (const name of slots) {
      const element = name === "questionnaire" ? slot(canvasElement, name) : part(name);
      await expect(ref(name).current, name).toBe(element);
    }
    // The consumer's classes beat the internal ones.
    await expect(style("questionnaire").rowGap).toBe("0px");
    await expect(style("questionnaire-progress").width).not.toBe("auto");
    await expect(getComputedStyle(active).rowGap).toBe("0px");
    for (const name of ["questionnaire-title", "questionnaire-description", "questionnaire-choice-description", "questionnaire-input", "questionnaire-error"]) {
      await expect(getComputedStyle(part(name)).fontSize, name).toBe("12px");
    }
    await expect(getComputedStyle(part("questionnaire-choices")).rowGap).toBe("0px");
    await expect(style("questionnaire-actions").columnGap).toBe("0px");
    for (const name of ["questionnaire-choice", "questionnaire-previous", "questionnaire-skip", "questionnaire-next", "questionnaire-submit"]) {
      await expect(getComputedStyle(part(name)).borderRadius, name).toBe("0px");
    }
  },
};
