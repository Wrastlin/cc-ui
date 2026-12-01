"use client";
// Ours, built on React Aria's DateRangePicker and RangeCalendar (Apache-2.0); the field box and popover are the adapted
// parts beside it.

import { parseDate, type CalendarDate } from "@internationalized/date";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Button as AriaButton,
  CalendarCell,
  CalendarGrid,
  DateRangePicker,
  Dialog,
  Heading,
  RangeCalendar,
} from "react-aria-components";
import { cx, focusRing } from "./cx";
import { FieldGroup, Label, fieldButton } from "./Field";
import { Popover } from "./Popover";
import { useNarrow } from "./useNarrow";

// Booked the way a flight is (Aaron 12/1: "like booking a flight"): the whole field is one tap that opens a month
// grid, the first tap is the first day, the second tap the last day, and it closes. Two months side by side on a
// desk, one on a phone, so a job that crosses the month end is still two taps.

export type DateRange = { start: string; end: string };

function toDate(v: string | null | undefined): CalendarDate | null {
  if (!v) return null;
  try {
    return parseDate(v);
  } catch {
    return null;
  }
}

function dayName(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

export function rangeLabel(r: DateRange | null) {
  if (!r) return "";
  return r.start === r.end ? dayName(r.start) : `${dayName(r.start)} to ${dayName(r.end)}`;
}

export function DateRangeField({
  label,
  value,
  onChange,
  min,
  max,
  isDateUnavailable,
  hideLabel,
  trailing,
  className,
}: {
  label: string;
  value: DateRange | null;
  onChange: (r: DateRange | null) => void;
  min?: string;
  max?: string;
  /** ISO day in, true to grey it out (a range may still cross it). */
  isDateUnavailable?: (iso: string) => boolean;
  hideLabel?: boolean;
  /** Shown after the dates inside the field, e.g. the day count. */
  trailing?: string;
  className?: string;
}) {
  const narrow = useNarrow();
  const start = toDate(value?.start);
  const end = toDate(value?.end);
  const picked = start && end ? { start, end } : null;
  return (
    <DateRangePicker
      value={picked}
      onChange={(r) => onChange(r ? { start: r.start.toString(), end: r.end.toString() } : null)}
      minValue={toDate(min) ?? undefined}
      maxValue={toDate(max) ?? undefined}
      isDateUnavailable={isDateUnavailable ? (d) => isDateUnavailable(d.toString()) : undefined}
      allowsNonContiguousRanges
      className={cx("flex flex-col gap-1", className)}
    >
      <Label className={hideLabel ? "sr-only" : undefined}>{label}</Label>
      <FieldGroup className="w-full">
        <AriaButton className={cx(focusRing, "flex h-full min-w-0 flex-1 cursor-default items-center gap-2 border-0 bg-transparent px-3 text-left text-cc-input text-cc-text")}>
          <span className="min-w-0 flex-1 py-2 leading-snug">{rangeLabel(value)}</span>
          {trailing ? <span className="shrink-0 text-cc-muted tabular-nums">{trailing}</span> : null}
          <CalendarDays size={18} aria-hidden="true" className="shrink-0 text-cc-muted" />
        </AriaButton>
      </FieldGroup>
      <Popover placement="bottom start">
        <Dialog className="p-3 outline-none" aria-label={label}>
          <RangeCalendar className="w-fit" firstDayOfWeek="mon" visibleDuration={{ months: narrow ? 1 : 2 }}>
            <header className="mb-2 flex items-center gap-1">
              <AriaButton slot="previous" className={cx(fieldButton, "rounded-cc")} aria-label="Previous month">
                <ChevronLeft size={18} aria-hidden="true" />
              </AriaButton>
              <Heading className="m-0 flex-1 text-center text-cc-body font-semibold" />
              <AriaButton slot="next" className={cx(fieldButton, "rounded-cc")} aria-label="Next month">
                <ChevronRight size={18} aria-hidden="true" />
              </AriaButton>
            </header>
            <div className="flex items-start gap-6">
              {(narrow ? [0] : [0, 1]).map((m) => (
                <CalendarGrid key={m} offset={{ months: m }} className="border-collapse">
                  {(date) => (
                    <CalendarCell
                      date={date}
                      className={cx(
                        focusRing,
                        "flex size-11 cursor-default items-center justify-center text-cc-body tabular-nums data-hovered:bg-cc-hover data-outside-month:invisible data-selected:bg-cc-selected data-selection-start:rounded-l-cc data-selection-end:rounded-r-cc data-selection-start:bg-cc-accent data-selection-start:text-cc-bg data-selection-end:bg-cc-accent data-selection-end:text-cc-bg data-disabled:text-cc-muted data-unavailable:text-cc-muted",
                      )}
                    />
                  )}
                </CalendarGrid>
              ))}
            </div>
          </RangeCalendar>
        </Dialog>
      </Popover>
    </DateRangePicker>
  );
}
