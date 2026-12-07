"use client";

import type { ReactNode } from "react";

// Fields side by side on a desk, one under the other on a phone, with at most one button at the end lined up with the
// inputs (a note and its Save). Padding matches a Row so a FieldRow sits above or between RowGroups without a gap.
// `pair` keeps two short fields (two filter selects) side by side on a phone too, each half the row.
export default function FieldRow({ children, action, className, pair }: { children: ReactNode; action?: ReactNode; className?: string; pair?: boolean }) {
  return (
    <div className={["ui-fieldrow", pair ? "ui-fieldrow-pair" : "", className ?? ""].filter(Boolean).join(" ")}>
      {children}
      {action ? <span className="ui-fieldrow-act">{action}</span> : null}
    </div>
  );
}
