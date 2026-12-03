import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Card, CardContent } from "./card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi, type CarouselProps } from "./carousel";
import { Input } from "./input";

const numbers = [1, 2, 3, 4, 5];

function Slides({ itemClassName, children, ...props }: CarouselProps & { itemClassName?: string }) {
  const vertical = props.orientation === "vertical";
  return (
    <div className={vertical ? "mx-auto w-full max-w-xs py-12" : "mx-auto w-full max-w-sm px-12"}>
      <Carousel aria-label="Numbers" {...props}>
        <CarouselContent className={vertical ? "h-48" : ""}>
          {numbers.map((number) => (
            <CarouselItem key={number} aria-label={`${number} of ${numbers.length}`} className={itemClassName}>
              <Card>
                <CardContent className="flex h-32 items-center justify-center text-3xl font-semibold">{number}</CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        {children}
      </Carousel>
    </div>
  );
}

const meta = {
  title: "Carousel",
  component: Carousel,
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

// Waits until the slide fills the window of the carousel. The compared edge is the one without the gap padding of the slide.
async function expectSlideAt(canvasElement: HTMLElement, name: string, side: "left" | "right" | "bottom" = "right") {
  const viewport = canvasElement.querySelector('[data-slot="carousel-content"]')!;
  const slide = within(canvasElement).getByRole("group", { name });
  await waitFor(() => expect(Math.abs(slide.getBoundingClientRect()[side] - viewport.getBoundingClientRect()[side]), `slide ${name} in view`).toBeLessThan(2), { timeout: 5000 });
}

// The next button, once Embla has measured the slides: until then both buttons are disabled and nothing scrolls.
async function readyNext(canvasElement: HTMLElement) {
  const next = within(canvasElement).getByRole("button", { name: "Next slide" });
  await waitFor(() => expect(next).not.toHaveAttribute("aria-disabled", "true"));
  return next;
}

export const Default: Story = { render: () => <Slides /> };

export const ArrowKeys: Story = {
  render: () => <Slides />,
  play: async ({ canvasElement }) => {
    const previous = within(canvasElement).getByRole("button", { name: "Previous slide" });
    const next = await readyNext(canvasElement);
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    next.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expectSlideAt(canvasElement, "2 of 5");
    await userEvent.keyboard("{ArrowLeft}");
    await expectSlideAt(canvasElement, "1 of 5");
    await userEvent.click(next);
    await userEvent.click(previous);
    await expectSlideAt(canvasElement, "1 of 5");
    // At the start the button is disabled but keeps the focus, so the arrows keep working.
    await waitFor(() => expect(previous).toHaveAttribute("aria-disabled", "true"));
    await expect(previous).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expectSlideAt(canvasElement, "2 of 5");
  },
};

export const Vertical: Story = {
  render: () => <Slides orientation="vertical" />,
  play: async ({ canvasElement }) => {
    (await readyNext(canvasElement)).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expectSlideAt(canvasElement, "2 of 5", "bottom");
    await userEvent.keyboard("{ArrowUp}");
    await expectSlideAt(canvasElement, "1 of 5", "bottom");
  },
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Slides opts={{ direction: "rtl" }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    (await readyNext(canvasElement)).focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expectSlideAt(canvasElement, "2 of 5", "left");
  },
};

export const Multiple: Story = { render: () => <Slides opts={{ align: "start" }} itemClassName="basis-1/3" /> };

export const Loop: Story = {
  render: () => <Slides opts={{ loop: true }} />,
  play: async ({ canvasElement }) => {
    const previous = within(canvasElement).getByRole("button", { name: "Previous slide" });
    await waitFor(() => expect(previous).not.toHaveAttribute("aria-disabled", "true"));
    await userEvent.click(previous);
    await expectSlideAt(canvasElement, "5 of 5");
  },
};

export const WithApi: Story = {
  render: function Counter() {
    const [current, setCurrent] = useState(1);
    const [setApi] = useState(() => (api: CarouselApi) => api?.on("select", () => setCurrent(api.selectedScrollSnap() + 1)));
    return (
      <div className="flex flex-col gap-2">
        <Slides setApi={setApi} />
        <p className="text-center text-sm text-muted-foreground">Slide {current} of 5</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(await readyNext(canvasElement));
    await expect(await within(canvasElement).findByText("Slide 2 of 5")).toBeVisible();
  },
};

export const WithTextField: Story = {
  render: () => (
    <Slides>
      <Input aria-label="Note" defaultValue="Hello" className="mt-2" />
    </Slides>
  ),
  play: async ({ canvasElement }) => {
    await readyNext(canvasElement);
    const input = within(canvasElement).getByRole<HTMLInputElement>("textbox", { name: "Note" });
    await userEvent.click(input);
    await userEvent.keyboard("{End}{ArrowLeft}!");
    await expect(input).toHaveValue("Hell!o");
    await expectSlideAt(canvasElement, "1 of 5");
  },
};

export const Styled: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-sm px-12">
      <Carousel aria-label="Styled" className="static">
        <CarouselContent className="-ms-2">
          <CarouselItem aria-label="1 of 1" className="ps-2">
            <p className="text-center text-sm">Only slide</p>
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious variant="ghost" size="icon" className="static translate-y-0" />
        <CarouselNext variant="secondary" size="icon-lg" className="static translate-y-0" />
      </Carousel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const slot = (name: string) => canvasElement.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
    // The consumer's classes beat the internal `relative` and `absolute`.
    await expect(getComputedStyle(slot("carousel")).position).toBe("static");
    await expect(getComputedStyle(slot("carousel-previous")).position).toBe("static");
    await expect(getComputedStyle(slot("carousel-next")).position).toBe("static");
    await expect(slot("carousel-next").offsetHeight).toBeGreaterThan(slot("carousel-previous").offsetHeight);
  },
};
