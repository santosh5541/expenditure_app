export type ExpenseCategory =
    | "Food"
    | "Rent"
    | "Transport"
    | "Shopping"
    | "Other";

export interface Expense {
    id: string;
    amount: number;
    category: ExpenseCategory;
    date: string; // "YYYY-MM-DD"
    note?: string;
}

export interface Settings {
    currencySymbol: string;
    monthlyBudget: number | null;
    remindersEnabled: boolean;
    reminderHour: number;   // 0-23
    reminderMinute: number; // 0-59
}
