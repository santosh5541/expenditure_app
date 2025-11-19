import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "expenses";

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

interface UseExpensesResult {
    expenses: Expense[];
    loading: boolean;
    addExpense: (data: Omit<Expense, "id">) => Promise<void>;
}

export function useExpenses(): UseExpensesResult {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    // Load data on startup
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

    return { expenses, loading, addExpense };
}
