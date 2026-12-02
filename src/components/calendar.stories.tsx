import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { expect, userEvent, within } from "storybook/test";
import { Calendar } from "./calendar";

// Fixed dates keep the stories, and their axe runs, the same every day.
const month = new Date(2026, 5, 1);
const today = new Date(2026, 5, 18);
const june = (day: number) => new Date(2026, 5, day);

const meta = {
  title: "Calendar",
  component: Calendar,
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

function SingleCalendar() {
  const [date, setDate] = useState<Date | undefined>(june(10));
  return <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={month} today={today} />;
}

export const Default: Story = { render: () => <SingleCalendar /> };

function RangeCalendar() {
  const [range, setRange] = useState<DateRange | undefined>({ from: june(8), to: june(20) });
  return <Calendar mode="range" selected={range} onSelect={setRange} defaultMonth={month} today={today} numberOfMonths={2} />;
}

export const Range: Story = { render: () => <RangeCalendar /> };

export const Multiple: Story = { render: () => <Calendar mode="multiple" defaultMonth={month} today={today} selected={[june(3), june(4), june(24)]} /> };

export const Dropdown: Story = {
  render: () => <Calendar mode="single" captionLayout="dropdown" defaultMonth={month} today={today} startMonth={new Date(2020, 0)} endMonth={new Date(2030, 11)} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /month/i }), "0");
    await expect(canvas.getByRole("grid", { name: "January 2026" })).toBeVisible();
  },
};

export const Disabled: Story = {
  render: () => <Calendar mode="single" defaultMonth={month} today={today} disabled={[{ before: june(5) }, { dayOfWeek: [0, 6] }]} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: /June 1, 2026/ })).toBeDisabled();
  },
};

export const WeekNumbers: Story = { render: () => <Calendar mode="single" showWeekNumber defaultMonth={month} today={today} /> };

export const WithoutOutsideDays: Story = {
  render: () => <Calendar mode="single" showOutsideDays={false} defaultMonth={month} today={today} />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button", { name: /May 31, 2026/ })).toBeNull();
  },
};

export const OutlineButtons: Story = { render: () => <Calendar mode="single" buttonVariant="outline" defaultMonth={month} today={today} /> };

export const Styled: Story = {
  render: () => <Calendar mode="single" selected={june(10)} defaultMonth={month} today={today} className="rounded-lg border-ui border-border p-4" />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector<HTMLElement>('[data-slot="calendar"]')!;
    const selected = within(canvasElement).getByRole("button", { name: /June 10, 2026/ });
    const plain = within(canvasElement).getByRole("button", { name: /June 11, 2026/ });
    // The consumer's `p-4` beats the internal `p-2`: a day is 8 spacing units tall, so the padding is half of it.
    await expect(parseFloat(getComputedStyle(root).paddingTop)).toBeCloseTo(plain.offsetHeight / 2, 0);
    await expect(getComputedStyle(selected).backgroundColor).not.toBe(getComputedStyle(plain).backgroundColor);
  },
};
