"use client";
// Adapted from Adobe's React Aria Tailwind starter (react-spectrum/starters/tailwind), Apache-2.0: LICENSES/.

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button, Disclosure as AriaDisclosure, DisclosurePanel, Heading, type DisclosureProps } from "react-aria-components";
import { cx, focusRingInset, withClass } from "./cx";

/**
 * A part of a page that opens in place: the rarely used fields, the history. Its title says what is inside.
 * `count` sits right-aligned in its own column, as Jira's and Jobber's side lists show "Unscheduled 1"; `size="sm"`
 * is the side-panel row (44 px, no indent) for lists of lists.
 */
export function Disclosure({ title, count, size = "md", children, ...props }: Omit<DisclosureProps, "children"> & { title: string; count?: number; size?: "md" | "sm"; children: ReactNode }) {
  const sm = size === "sm";
  return (
    <AriaDisclosure {...props} className={withClass(props.className, "group border-b border-solid border-cc-line")}>
      <Heading className="m-0">
        <Button
          slot="trigger"
          className={cx(
            focusRingInset,
            "flex w-full cursor-default items-center gap-2 border-0 bg-transparent text-start text-cc-body font-semibold text-cc-text data-hovered:bg-cc-hover data-pressed:bg-cc-selected",
            sm ? "min-h-11 px-1" : "min-h-14 px-4",
          )}
        >
          <ChevronRight aria-hidden size={sm ? 16 : 20} className="shrink-0 text-cc-muted transition-transform group-data-expanded:rotate-90" />
          <span className="min-w-0 flex-1">{title}</span>
          {count !== undefined && <span className="shrink-0 font-normal tabular-nums text-cc-muted">{count}</span>}
        </Button>
      </Heading>
      <DisclosurePanel className={cx("text-cc-body text-cc-text", sm ? "px-1" : "px-4")}>
        <div className={sm ? "pb-2" : "pb-4"}>{children}</div>
      </DisclosurePanel>
    </AriaDisclosure>
  );
}
