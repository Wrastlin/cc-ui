import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { DateRangeField, type DateRange } from "./DateRangeField";

function Demo({ start }: { start: DateRange | null }) {
  const [v, setV] = useState<DateRange | null>(start);
  return (
    <div style={{ minHeight: 480, maxWidth: 420 }}>
      <DateRangeField label="Dates" value={v} onChange={setV} trailing={v ? "4 days" : undefined} />
      <p data-testid="iso" style={{ marginTop: 12 }}>{v ? `${v.start} ${v.end}` : "none"}</p>
    </div>
  );
}

const meta = { title: "Tailwind parts/DateRangeField", component: Demo, args: { start: { start: "2026-12-07", end: "2026-12-10" } } } satisfies Meta<typeof Demo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Filled: Story = {};
export const OneDay: Story = { args: { start: { start: "2026-12-07", end: "2026-12-07" } } };

/** First tap the first day, second tap the last day. */
export const TwoTaps: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: /Dates/ }));
    const body = within(document.body);
    await userEvent.click(await body.findByRole("button", { name: /Monday, December 14, 2026/ }));
    await userEvent.click(body.getByRole("button", { name: /Thursday, December 17, 2026/ }));
    await expect(c.getByTestId("iso")).toHaveTextContent("2026-12-14 2026-12-17");
  },
};
