import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Expense, ExpenseCategory } from "../types";
import dayjs from "dayjs";

const STORAGE_KEY = "expenses";

export function useExpenses() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        (async () => {
            try {
                const stored = await AsyncStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const parsed: Expense[] = JSON.parse(stored);
                    setExpenses(parsed);
                }
            } catch (error) {
                console.log("Error loading expenses:", error);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const saveExpenses = async (next: Expense[]) => {
        try {
            setExpenses(next);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch (error) {
            console.log("Error saving expenses:", error);
        }
    };

    const addExpense = async (data: Omit<Expense, "id">) => {
        const id = Date.now().toString() + Math.random().toString().slice(2, 6);
        const newExpense: Expense = { id, ...data };
        const next = [newExpense, ...expenses];
        await saveExpenses(next);
    };

    const updateExpense = async (
        id: string,
        patch: Partial<Omit<Expense, "id">>
    ) => {
        const next = expenses.map((e) =>
            e.id === id ? { ...e, ...patch } : e
        );
        await saveExpenses(next);
    };

    const deleteExpense = async (id: string) => {
        const next = expenses.filter((e) => e.id !== id);
        await saveExpenses(next);
    };

    const today = dayjs().format("YYYY-MM-DD");
    const thisMonth = dayjs().format("YYYY-MM");

    const totalToday = expenses
        .filter((e) => e.date === today)
        .reduce((sum, e) => sum + e.amount, 0);

    const totalThisMonth = expenses
        .filter((e) => e.date.startsWith(thisMonth))
        .reduce((sum, e) => sum + e.amount, 0);

    const filterByMonth = (year: number, month: number) => {
        const prefix = dayjs().year(year).month(month).format("YYYY-MM");
        return expenses.filter((e) => e.date.startsWith(prefix));
    };

    return {
        expenses,
        loading,
        addExpense,
        updateExpense,
        deleteExpense,
        totalToday,
        totalThisMonth,
        filterByMonth,
    };
}

export const CATEGORIES: ExpenseCategory[] = [
    "Food",
    "Rent",
    "Transport",
    "Shopping",
    "Other",
];
