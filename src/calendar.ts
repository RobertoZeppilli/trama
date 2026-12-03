// Subpath `@robzepdev/trama/calendar` (ADR 0003): never export it from index.ts, which must not reach react-day-picker.
export { Calendar, CalendarDayButton, type CalendarDayButtonProps, type CalendarProps } from "./components/calendar";
