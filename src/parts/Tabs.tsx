"use client";
// Adapted from Adobe's React Aria Tailwind starter (react-spectrum/starters/tailwind), Apache-2.0: LICENSES/.

import type { ReactNode } from "react";
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  ToggleButton,
  ToggleButtonGroup,
  type Key,
  type TabListProps,
  type TabPanelProps,
  type TabProps,
  type TabsProps,
} from "react-aria-components";
import { cx, focusRing, withClass } from "./cx";

export function Tabs(props: TabsProps) {
  return <AriaTabs {...props} className={withClass(props.className, "flex flex-col")} />;
}

/** Baseline tabs: 48px tall, 24px apart, a 2px navy rule under the current one (VISUAL-SYSTEM tabs). */
export function TabList<T extends object>(props: TabListProps<T>) {
  return (
    <AriaTabList
      {...props}
      className={withClass(props.className, "flex gap-6 overflow-x-auto border-b border-solid border-cc-line")}
    />
  );
}

export function TabItem(props: TabProps) {
  return (
    <AriaTab
      {...props}
      className={withClass(
        props.className,
        cx(
          focusRing,
          "-mb-px flex min-h-12 cursor-default items-center whitespace-nowrap border-b-2 border-solid border-transparent text-cc-body font-medium text-cc-muted data-hovered:text-cc-text data-selected:border-cc-accent data-selected:font-semibold data-selected:text-cc-accent data-disabled:text-cc-faint",
        ),
      )}
    />
  );
}

export function TabPanel(props: TabPanelProps) {
  return <AriaTabPanel {...props} className={withClass(props.className, cx(focusRing, "pt-4"))} />;
}

export interface SegmentedOption {
  id: Key;
  label: ReactNode;
  /** How many records the view holds, set over its label. */
  count?: number;
}

/**
 * Two to four views of the same list (Rotation / History, Incomplete / Completed): a pale track, the current one white
 * with navy words. One is always picked. With counts it holds up to five, each count over a one-word label, so every
 * stage of a short process shows on a phone without scrolling tabs (Breezy's and Workable's mobile pipelines).
 */
export function Segmented({
  label,
  options,
  value,
  onChange,
  className,
}: {
  /** Read by a screen reader; the options say the rest. */
  label: string;
  options: SegmentedOption[];
  value: Key;
  onChange: (id: Key) => void;
  className?: string;
}) {
  const counted = options.some((o) => o.count != null);
  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined) onChange(next);
      }}
      // With counts the segments are a grid: five across a phone, and when the largest text sizes leave no room for five
      // whole words, they drop to rows of three instead of running into each other (P10, P20 at xxxLarge).
      className={cx(
        "gap-1 rounded-cc-lg bg-cc-panel-2 p-1",
        counted ? "grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))]" : "flex",
        className,
      )}
    >
      {options.map((o) => (
        <ToggleButton
          key={o.id}
          id={o.id}
          className={cx(
            focusRing,
            "flex min-h-12 min-w-0 flex-1 cursor-default items-center justify-center rounded-cc border-0 bg-transparent text-cc-body font-medium text-cc-muted data-hovered:text-cc-text data-selected:bg-cc-bg data-selected:font-semibold data-selected:text-cc-accent data-selected:shadow-cc-edge",
            counted ? "flex-col gap-0 px-1 py-1.5" : "gap-2 px-3",
          )}
        >
          {counted ? (
            <>
              <span className="text-cc-body font-semibold tabular-nums">{o.count ?? 0}</span>
              <span className="text-cc-meta leading-tight">{o.label}</span>
            </>
          ) : (
            o.label
          )}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
