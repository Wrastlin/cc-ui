"use client";
// Ours, built on React Aria's RangeCalendar (Apache-2.0); the field box beside it is the adapted part.

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { parseDate, type CalendarDate, type DateValue } from "@internationalized/date";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Button as AriaButton,
  CalendarCell,
  CalendarGrid,
  Heading,
  RangeCalendar,
  type RangeCalendarProps,
} from "react-aria-components";
import { cx, focusRing } from "./cx";
import { FieldGroup, fieldButton, labelText } from "./Field";

// Booked the way a flight is (Aaron 12/1: "like booking a flight"): the whole field is one tap that opens a month
// grid, the first tap is the first day, the second tap the last day, and it closes. One month at every width (Aaron
// 12/1: "allow it to just be one month but responsive"), as wide as the field and opened inside the form so it stays inside a dialog; a job
// that crosses the month end is the first tap, the next-month arrow, the last tap (React Aria keeps the first tap
// while paging).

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
  before,
  after,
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
  /** Controls in the field's row, left and right of it (the calendar's day before and day after); the month opens
   *  under the whole row. */
  before?: ReactNode;
  after?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const month = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) month.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  const start = toDate(value?.start);
  const end = toDate(value?.end);
  const picked = start && end ? { start, end } : null;
  const limits = {
    minValue: toDate(min) ?? undefined,
    maxValue: toDate(max) ?? undefined,
    isDateUnavailable: isDateUnavailable ? (d: DateValue) => isDateUnavailable(d.toString()) : undefined,
    allowsNonContiguousRanges: true,
  };
  const shown = (
    <>
      <span className="min-w-0 flex-1 py-2 leading-snug">{rangeLabel(value)}</span>
      {trailing ? <span className="shrink-0 text-cc-muted tabular-nums">{trailing}</span> : null}
      <CalendarDays size={18} aria-hidden="true" className="shrink-0 text-cc-muted" />
    </>
  );
  const fieldText = cx(focusRing, "flex h-full min-w-0 flex-1 cursor-default items-center gap-2 border-0 bg-transparent px-3 text-left text-cc-input text-cc-text");

  // The month opens in the form under the field, full width, and pushes the fields below it down, at every width: a
  // floating month either hangs past the bottom of the dialog (desk, cal review 13 round 2) or runs off a phone's
  // sheet and flips up over Job name and Scope.
  return (
    <div className={cx("flex flex-col gap-1", className)}>
      <span className={cx(labelText, hideLabel && "sr-only")} id={`${id}-label`}>{label}</span>
      <div className="flex items-center gap-2">
        {before}
        <FieldGroup className="min-w-0 flex-1">
          <AriaButton className={fieldText} aria-expanded={open} aria-labelledby={`${id}-label ${id}-value`} onPress={() => setOpen((o) => !o)}>
            <span id={`${id}-value`} className="contents">{shown}</span>
          </AriaButton>
        </FieldGroup>
        {after}
      </div>
      {open ? (
        <div
          ref={month}
          className="mt-1 rounded-cc-lg border border-solid border-cc-line bg-cc-bg p-3"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              setOpen(false);
            }
          }}
        >
          <Month
            {...limits}
            label={label}
            value={picked}
            onChange={(r) => {
              onChange({ start: r.start.toString(), end: r.end.toString() });
              setOpen(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

/** The month itself. */
function Month(props: Omit<RangeCalendarProps<DateValue>, "className" | "children"> & { label?: string }) {
  const { label, ...rest } = props;
  return (
    <RangeCalendar {...rest} aria-label={label} className="w-full" firstDayOfWeek="mon">
      <header className="mb-2 flex items-center gap-1">
        <AriaButton slot="previous" className={cx(fieldButton, "rounded-cc")} aria-label="Previous month">
          <ChevronLeft size={18} aria-hidden="true" />
        </AriaButton>
        <Heading className="m-0 flex-1 text-center text-cc-body font-semibold" />
        <AriaButton slot="next" className={cx(fieldButton, "rounded-cc")} aria-label="Next month">
          <ChevronRight size={18} aria-hidden="true" />
        </AriaButton>
      </header>
      <CalendarGrid className="w-full table-fixed border-collapse">
        {(date) => (
          <CalendarCell
            date={date}
            className={cx(
              focusRing,
              "flex h-11 w-full cursor-default items-center justify-center text-cc-body tabular-nums data-hovered:bg-cc-hover data-outside-month:invisible data-selected:bg-cc-selected data-selection-start:rounded-l-cc data-selection-end:rounded-r-cc data-selection-start:bg-cc-accent data-selection-start:text-cc-bg data-selection-end:bg-cc-accent data-selection-end:text-cc-bg data-disabled:text-cc-muted data-unavailable:text-cc-muted",
            )}
          />
        )}
      </CalendarGrid>
    </RangeCalendar>
  );
}
