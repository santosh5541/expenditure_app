import dayjs from "dayjs";
import { Expense } from "../types";

export function getCategoryTotals(expenses: Expense[]) {
    const map: Record<string, number> = {};
    for (const e of expenses) {
        map[e.category] = (map[e.category] || 0) + e.amount;
    }
    return map;
}

// Daily totals for any range [startDate, endDate] (YYYY-MM-DD)
export function getRangeDailyTotals(
    expenses: Expense[],
    startDate: string,
    endDate: string
) {
    const start = dayjs(startDate);
    const end = dayjs(endDate);

    const days: { label: string; total: number }[] = [];

    for (let d = start; !d.isAfter(end, "day"); d = d.add(1, "day")) {
        const key = d.format("YYYY-MM-DD");
        const label = d.format("DD"); // day number
        const total = expenses
            .filter((e) => e.date === key)
            .reduce((sum, e) => sum + e.amount, 0);
        days.push({ label, total });
    }

    return days;
}

export function buildInsights(
    rangeExpenses: Expense[],
    startDate: string,
    endDate: string
) {
    if (rangeExpenses.length === 0) {
        return ["No expenses in this range yet. Try adding a few items."];
    }

    const totalRange = rangeExpenses.reduce((s, e) => s + e.amount, 0);

    const categoryTotals = getCategoryTotals(rangeExpenses);
    const topCategory = Object.entries(categoryTotals).sort(
        (a, b) => b[1] - a[1]
    )[0];

    const insights: string[] = [];

    if (topCategory) {
        const [cat, value] = topCategory;
        const percent = totalRange ? Math.round((value / totalRange) * 100) : 0;
        insights.push(
            `Your top spending category in this range is ${cat} (${percent}% of total).`
        );
    }

    const daily = getRangeDailyTotals(rangeExpenses, startDate, endDate);
    const maxDay = daily.sort((a, b) => b.total - a.total)[0];
    if (maxDay && maxDay.total > 0) {
        insights.push(
            `Your highest spending day in this range was on day ${maxDay.label}.`
        );
    }

    if (totalRange > 0) {
        const uniqueDates = new Set(rangeExpenses.map((e) => e.date)).size || 1;
        const avg = totalRange / uniqueDates;
        insights.push(
            `On average, you're spending about ${avg.toFixed(
                2
            )} per day across this period.`
        );
    }

    return insights;
}
