// Subpath `@robzepdev/trama/carousel` (ADR 0003): never export it from index.ts, which must not reach embla-carousel-react.
export { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, useCarousel, type CarouselApi, type CarouselContentProps, type CarouselItemProps, type CarouselNextProps, type CarouselPreviousProps, type CarouselProps } from "./components/carousel";
