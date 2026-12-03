"use client";

import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { createContext, useContext, useEffect, useState, type ComponentProps, type KeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";

/** The Embla instance of a carousel, as given to `setApi`. */
export type CarouselApi = UseEmblaCarouselType[1];

type EmblaParameters = Parameters<typeof useEmblaCarousel>;

export interface CarouselProps extends ComponentProps<"div"> {
  /** Options of Embla, such as `{ loop: true, align: "start" }`. `axis` follows `orientation`. */
  opts?: EmblaParameters[0];
  /** Plugins of Embla, such as autoplay. */
  plugins?: EmblaParameters[1];
  /** Direction in which the slides scroll. A vertical carousel needs a height on `CarouselContent`, such as `className="h-48"`. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** Called with the Embla instance, to read the current slide or listen to its events. */
  setApi?: (api: CarouselApi) => void;
}

interface CarouselState {
  viewportRef: UseEmblaCarouselType[0];
  api: CarouselApi;
  orientation: "horizontal" | "vertical";
  scrollPrev: () => void;
  scrollNext: () => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
}

const CarouselContext = createContext<CarouselState | null>(null);

/** State and controls of the surrounding `Carousel`. */
export function useCarousel() {
  const carousel = useContext(CarouselContext);
  if (!carousel) throw new Error("useCarousel must be used within a Carousel");
  return carousel;
}

/**
 * Slides that scroll by swipe, buttons or arrow keys, with the parts of shadcn/ui's Carousel, on top of Embla: import it from `@robzepdev/trama/carousel` and install the `embla-carousel-react` peer dependency.
 * Give it an accessible name with `aria-label`.
 *
 * Differences from shadcn/ui:
 * - a vertical carousel scrolls with the up and down arrows, and with `opts={{ direction: "rtl" }}` (plus `dir="rtl"`) the left and right arrows are swapped;
 * - arrows typed in a text field inside a slide stay in the field, and `onKeyDown` with `preventDefault()` stops the scroll;
 * - `CarouselPrevious` and `CarouselNext` stay focusable at the ends (`aria-disabled`), so the focus and the arrow keys are not lost.
 */
export function Carousel({ className, opts, plugins, orientation = "horizontal", setApi, onKeyDown, ...props }: CarouselProps) {
  const [viewportRef, api] = useEmblaCarousel({ ...opts, axis: orientation === "horizontal" ? "x" : "y" }, plugins);
  const [canScroll, setCanScroll] = useState({ prev: false, next: false });
  const scrollPrev = () => api?.scrollPrev();
  const scrollNext = () => api?.scrollNext();

  useEffect(() => {
    if (api) setApi?.(api);
  }, [api, setApi]);

  useEffect(() => {
    if (!api) return;
    const update = () => setCanScroll({ prev: api.canScrollPrev(), next: api.canScrollNext() });
    update();
    api.on("reInit", update).on("select", update);
    return () => {
      api.off("reInit", update).off("select", update);
    };
  }, [api]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || (event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
    const horizontal = opts?.direction === "rtl" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
    const [prev, next] = orientation === "horizontal" ? horizontal : ["ArrowUp", "ArrowDown"];
    if (event.key !== prev && event.key !== next) return;
    event.preventDefault();
    if (event.key === prev) scrollPrev();
    else scrollNext();
  }

  return (
    <CarouselContext value={{ viewportRef, api, orientation, scrollPrev, scrollNext, canScrollPrev: canScroll.prev, canScrollNext: canScroll.next }}>
      <div
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
        onKeyDown={handleKeyDown}
        className={cn("relative outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", className)}
      />
    </CarouselContext>
  );
}

export interface CarouselContentProps extends ComponentProps<"div"> {}

/** Track of the slides, inside the window that clips them. `ref`, `className` and the other props go to the track. */
export function CarouselContent({ className, ...props }: CarouselContentProps) {
  const { viewportRef, orientation } = useCarousel();
  return (
    <div ref={viewportRef} data-slot="carousel-content" className="overflow-hidden">
      <div {...props} className={cn("flex", orientation === "horizontal" ? "-ms-4" : "-mt-4 flex-col", className)} />
    </div>
  );
}

export interface CarouselItemProps extends ComponentProps<"div"> {}

/** One slide, as wide as the carousel: show more at once with `className="basis-1/3"`. Name it with `aria-label`, such as "1 of 5". */
export function CarouselItem({ className, ...props }: CarouselItemProps) {
  const { orientation } = useCarousel();
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      {...props}
      className={cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "ps-4" : "pt-4", className)}
    />
  );
}

function CarouselButton({ className, side, ...props }: ButtonProps & { side: "previous" | "next" }) {
  const { orientation, scrollPrev, scrollNext, canScrollPrev, canScrollNext } = useCarousel();
  const previous = side === "previous";
  return (
    <Button
      data-slot={`carousel-${side}`}
      // Not `disabled`: Base UI's `focusableWhenDisabled` would cancel the arrow keys on the button.
      aria-disabled={previous ? !canScrollPrev : !canScrollNext}
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (!event.defaultPrevented) (previous ? scrollPrev : scrollNext)();
      }}
      className={(state) =>
        cn(
          "absolute rounded-full aria-disabled:pointer-events-none aria-disabled:opacity-50",
          orientation === "horizontal"
            ? cn("top-1/2 -translate-y-1/2", previous ? "-start-12" : "-end-12")
            : cn("left-1/2 -translate-x-1/2 rotate-90", previous ? "-top-12" : "-bottom-12"),
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {props.children ?? (
        <>
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4 rtl:rotate-180">
            <path d={previous ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
          </svg>
          <span className="sr-only">{previous ? "Previous slide" : "Next slide"}</span>
        </>
      )}
    </Button>
  );
}

export interface CarouselPreviousProps extends ButtonProps {
  /** Visual emphasis. Same values as `Button`. @default "outline" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "icon-sm" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that scrolls to the previous slide, placed before the carousel: leave room for it around the `Carousel`. */
export function CarouselPrevious({ variant = "outline", size = "icon-sm", ...props }: CarouselPreviousProps) {
  return <CarouselButton {...props} variant={variant} size={size} side="previous" />;
}

export interface CarouselNextProps extends ButtonProps {
  /** Visual emphasis. Same values as `Button`. @default "outline" */
  variant?: NonNullable<ButtonProps["variant"]>;
  /** Height and padding. Same values as `Button`. @default "icon-sm" */
  size?: NonNullable<ButtonProps["size"]>;
}

/** Button that scrolls to the next slide, placed after the carousel: leave room for it around the `Carousel`. */
export function CarouselNext({ variant = "outline", size = "icon-sm", ...props }: CarouselNextProps) {
  return <CarouselButton {...props} variant={variant} size={size} side="next" />;
}
