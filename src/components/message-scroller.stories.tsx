import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef, useState, type ReactNode } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Bubble, BubbleContent } from "./bubble";
import { Button } from "./button";
import { Message, MessageContent, MessageHeader } from "./message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
  type MessageScrollerProviderProps,
} from "./message-scroller";

const turns = Array.from({ length: 12 }, (_, index) => ({
  id: `turn-${index + 1}`,
  mine: index % 2 === 0,
  text: index % 2 === 0 ? `Question ${index / 2 + 1}: how do I theme a button?` : "Set the tokens of the theme: every component reads its colors from them.",
}));

function Turn({ id, mine, text }: { id: string; mine: boolean; text: string }) {
  return (
    <MessageScrollerItem messageId={id}>
      <Message align={mine ? "end" : "start"}>
        <MessageContent>
          <MessageHeader>{mine ? "You" : "Assistant"}</MessageHeader>
          <Bubble variant={mine ? "default" : "muted"} align={mine ? "end" : "start"}>
            <BubbleContent>{text}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </MessageScrollerItem>
  );
}

function Chat({ children, ...props }: MessageScrollerProviderProps & { children?: ReactNode }) {
  const [added, setAdded] = useState(0);
  return (
    <MessageScrollerProvider {...props}>
      <div className="mx-auto flex w-full max-w-md flex-col gap-2 p-4">
        <div className="h-96 rounded-lg border-ui border-border">
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="p-4">
                {turns.map((turn) => (
                  <Turn key={turn.id} {...turn} />
                ))}
                {Array.from({ length: added }, (_, index) => (
                  <Turn key={index} id={`new-${index + 1}`} mine={false} text={`New message ${index + 1}`} />
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton direction="start" />
            <MessageScrollerButton />
          </MessageScroller>
        </div>
        <Button variant="outline" onClick={() => setAdded(added + 1)}>
          Add message
        </Button>
        {children}
      </div>
    </MessageScrollerProvider>
  );
}

const meta = {
  title: "MessageScroller",
  component: MessageScroller,
} satisfies Meta<typeof MessageScroller>;

export default meta;
type Story = StoryObj<typeof meta>;

const slot = (canvasElement: HTMLElement, name: string) => canvasElement.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const fromEnd = (viewport: HTMLElement) => viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;

const button = (canvasElement: HTMLElement, direction: "start" | "end") =>
  canvasElement.querySelector<HTMLElement>(`[data-slot="message-scroller-button"][data-direction="${direction}"]`)!;

// A button with nowhere to scroll to stays in the DOM, transparent and inert.
async function expectShown(element: HTMLElement, shown: boolean) {
  await waitFor(() => {
    expect(element.inert).toBe(!shown);
    expect(getComputedStyle(element).opacity).toBe(shown ? "1" : "0");
  });
}

export const Default: Story = { render: () => <Chat /> };

export const ScrolledUp: Story = {
  render: () => <Chat />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const viewport = slot(canvasElement, "message-scroller-viewport");
    await waitFor(() => expect(fromEnd(viewport)).toBeLessThan(2));
    const toEnd = button(canvasElement, "end");
    // At the end there is nothing to scroll to, so only the button towards the start shows.
    await expectShown(toEnd, false);
    await expectShown(button(canvasElement, "start"), true);
    // While it is still scrolling on its own, the scroller does not take a move without wheel, touch or keys as the reader's.
    await waitFor(() => expect(viewport).not.toHaveAttribute("data-autoscrolling"));
    viewport.scrollTop = 100;
    await expectShown(toEnd, true);
    await userEvent.click(canvas.getByRole("button", { name: "Add message" }));
    await canvas.findByText("New message 1");
    // Long enough for a wrong follow to have moved the viewport.
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(viewport.scrollTop).toBe(100);
    await userEvent.click(toEnd);
    await waitFor(() => expect(fromEnd(viewport)).toBeLessThan(2), { timeout: 5000 });
    await userEvent.click(canvas.getByRole("button", { name: "Add message" }));
    await canvas.findByText("New message 2");
    await waitFor(() => expect(fromEnd(viewport)).toBeLessThan(2), { timeout: 5000 });
  },
};

export const OpensAtStart: Story = {
  render: () => <Chat defaultScrollPosition="start" autoScroll={false} />,
  play: async ({ canvasElement }) => {
    const viewport = slot(canvasElement, "message-scroller-viewport");
    const toStart = button(canvasElement, "start");
    const toEnd = button(canvasElement, "end");
    await expectShown(toEnd, true);
    await expectShown(toStart, false);
    await expect(viewport.scrollTop).toBe(0);
    await userEvent.click(toEnd);
    await waitFor(() => expect(fromEnd(viewport)).toBeLessThan(2), { timeout: 5000 });
    await expectShown(toStart, true);
    await userEvent.click(toStart);
    await waitFor(() => expect(viewport.scrollTop).toBe(0), { timeout: 5000 });
  },
};

function Jump() {
  const { scrollToMessage } = useMessageScroller();
  return (
    <Button variant="ghost" onClick={() => scrollToMessage("turn-5")}>
      Go to question 3
    </Button>
  );
}

export const JumpToMessage: Story = {
  render: () => (
    <Chat>
      <Jump />
    </Chat>
  ),
  play: async ({ canvasElement }) => {
    const viewport = slot(canvasElement, "message-scroller-viewport");
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Go to question 3" }));
    const target = canvasElement.querySelector('[data-message-id="turn-5"]')!;
    // The message lands at the top, below the padding of the content (`p-4`).
    await waitFor(() => expect(Math.abs(target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 16)).toBeLessThan(2), { timeout: 5000 });
  },
};

export const KeyboardFocus: Story = {
  render: () => <Chat />,
  play: async ({ canvasElement }) => {
    const viewport = within(canvasElement).getByRole("region", { name: "Messages" });
    await userEvent.tab();
    await expect(viewport).toHaveFocus();
    const probe = document.createElement("div");
    probe.style.color = "var(--ui-ring)";
    canvasElement.append(probe);
    await expect(getComputedStyle(viewport).outlineStyle).toBe("solid");
    await expect(getComputedStyle(viewport).outlineColor).toBe(getComputedStyle(probe).color);
    probe.remove();
  },
};

const variants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const sizes = ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const;

// The buttons are laid out in a row, outside the scroller, to compare them.
export const ButtonVariantsAndSizes: Story = {
  render: () => (
    <Chat defaultScrollPosition="start">
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => (
          <MessageScrollerButton key={variant} variant={variant} size="sm" className="static translate-x-0">
            {variant}
          </MessageScrollerButton>
        ))}
        {sizes.map((size) => (
          <MessageScrollerButton key={size} size={size} className="static translate-x-0">
            {size.startsWith("icon") ? undefined : `size ${size}`}
          </MessageScrollerButton>
        ))}
      </div>
    </Chat>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const secondary = await canvas.findByRole("button", { name: "secondary" });
    const background = (name: string) => getComputedStyle(canvas.getByRole("button", { name })).backgroundColor;
    await expect(background("default")).not.toBe(background("destructive"));
    await expect(background("default")).not.toBe(getComputedStyle(secondary).backgroundColor);
    // Only the buttons of the rows are static.
    const heights = sizes.map((size) => canvasElement.querySelector<HTMLElement>(`.static[data-size="${size}"]`)!.offsetHeight);
    await expect(heights).toEqual([32, 24, 28, 36, 32, 24, 28, 36]);
  },
};

const refs = {
  root: createRef<HTMLDivElement>(),
  viewport: createRef<HTMLDivElement>(),
  content: createRef<HTMLDivElement>(),
  item: createRef<HTMLDivElement>(),
  button: createRef<HTMLButtonElement>(),
};

export const Styled: Story = {
  render: () => (
    <MessageScrollerProvider defaultScrollPosition="start">
      <div className="h-48 p-4">
        <MessageScroller ref={refs.root} className="static">
          <MessageScrollerViewport ref={refs.viewport} aria-label="Styled messages" className="overflow-y-scroll">
            <MessageScrollerContent ref={refs.content} className="gap-0">
              <MessageScrollerItem ref={refs.item} className="shrink">
                <p className="h-96 text-sm">One tall message</p>
              </MessageScrollerItem>
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton ref={refs.button} className="bottom-8" render={<a href="#end" />}>
            Latest
          </MessageScrollerButton>
        </MessageScroller>
      </div>
    </MessageScrollerProvider>
  ),
  play: async ({ canvasElement }) => {
    const parts = {
      root: "message-scroller",
      viewport: "message-scroller-viewport",
      content: "message-scroller-content",
      item: "message-scroller-item",
      button: "message-scroller-button",
    } as const;
    for (const [key, name] of Object.entries(parts)) await expect(refs[key as keyof typeof refs].current).toBe(slot(canvasElement, name));
    // The consumer's classes beat the internal ones.
    await expect(getComputedStyle(slot(canvasElement, "message-scroller")).position).toBe("static");
    await expect(getComputedStyle(slot(canvasElement, "message-scroller-viewport")).overflowY).toBe("scroll");
    await expect(getComputedStyle(slot(canvasElement, "message-scroller-content")).rowGap).toBe("0px");
    await expect(getComputedStyle(slot(canvasElement, "message-scroller-item")).flexShrink).toBe("1");
    await waitFor(() => expect(slot(canvasElement, "message-scroller-button")).toHaveAttribute("data-active", "true"));
    await expect(getComputedStyle(slot(canvasElement, "message-scroller-button")).bottom).toBe("32px");
    await expect(slot(canvasElement, "message-scroller-button").tagName).toBe("A");
    // The button moves as the theme says: not at all in a theme without motion.
    const probe = document.createElement("div");
    probe.style.transitionDuration = "var(--ui-duration)";
    canvasElement.append(probe);
    await expect(getComputedStyle(slot(canvasElement, "message-scroller-button")).transitionDuration).toBe(getComputedStyle(probe).transitionDuration);
    probe.remove();
  },
};
