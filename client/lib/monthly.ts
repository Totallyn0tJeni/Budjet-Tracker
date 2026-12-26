import type { Transaction } from "@/types/budget";

export interface MonthTotals {
  /** First day of the month, e.g. "2026-12" */
  key: string;
  /** Short label for the chart, e.g. "Dec" */
  label: string;
  /** Long label, e.g. "December 2026" */
  longLabel: string;
  income: number;
  expenses: number;
}

function monthKey(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

/**
 * Totals income and spending for each of the last `count` months,
 * ending with the month that holds `today`. Months with nothing logged
 * are still included, with zero totals, so the chart keeps its shape.
 */
export function getMonthlyTotals(
  transactions: Transaction[],
  count = 6,
  today: Date = new Date(),
): MonthTotals[] {
  const months: MonthTotals[] = [];
  const byKey: Record<string, MonthTotals> = {};

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = monthKey(d.getFullYear(), d.getMonth());
    const entry: MonthTotals = {
      key,
      label: d.toLocaleString("en-US", { month: "short" }),
      longLabel: d.toLocaleString("en-US", { month: "long", year: "numeric" }),
      income: 0,
      expenses: 0,
    };
    months.push(entry);
    byKey[key] = entry;
  }

  for (const t of transactions) {
    const d = new Date(t.date);
    if (isNaN(d.getTime())) continue;
    const entry = byKey[monthKey(d.getFullYear(), d.getMonth())];
    if (!entry) continue;
    if (t.type === "income") {
      entry.income += t.amount;
    } else {
      entry.expenses += t.amount;
    }
  }

  return months;
}

/** Rounds a chart's top value up to a tidy number, such as 250 or 1,000. */
export function niceMax(value: number): number {
  if (value <= 0) return 100;
  const power = Math.pow(10, Math.floor(Math.log10(value)));
  const steps = [1, 2, 2.5, 5, 10];
  for (const step of steps) {
    if (value <= step * power) return step * power;
  }
  return 10 * power;
}
