import { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Friend, SplitExpense, ParticipantId } from "../types";

const FRIENDS_KEY = "split_friends";
const SPLIT_EXPENSES_KEY = "split_expenses";

interface NewSplitInput {
    description: string;
    amount: number;
    payer: ParticipantId;
    participants: ParticipantId[];
    isShared: boolean;
    date?: string; // optional, defaults to today
}

interface Settlement {
    from: ParticipantId;
    to: ParticipantId;
    amount: number;
}

export function useSplitBills() {
    const [friends, setFriends] = useState<Friend[]>([]);
    const [expenses, setExpenses] = useState<SplitExpense[]>([]);
    const [loading, setLoading] = useState(true);

    // Load from storage
    useEffect(() => {
        (async () => {
            try {
                const [friendsJson, expensesJson] = await Promise.all([
                    AsyncStorage.getItem(FRIENDS_KEY),
                    AsyncStorage.getItem(SPLIT_EXPENSES_KEY),
                ]);

                if (friendsJson) {
                    setFriends(JSON.parse(friendsJson));
                }
                if (expensesJson) {
                    const parsed: SplitExpense[] = JSON.parse(expensesJson);

                    // Normalize older data that may not have isShared/settled
                    const normalized = parsed.map((e) => ({
                        ...e,
                        isShared: e.isShared !== false,    // default true
                        settled: e.settled ?? false,       // default false
                    }));

                    setExpenses(normalized);
                }
            } catch (e) {
                console.log("Error loading split bills data:", e);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const saveFriends = async (next: Friend[]) => {
        setFriends(next);
        await AsyncStorage.setItem(FRIENDS_KEY, JSON.stringify(next));
    };

    const saveExpenses = async (next: SplitExpense[]) => {
        setExpenses(next);
        await AsyncStorage.setItem(SPLIT_EXPENSES_KEY, JSON.stringify(next));
    };

    const addFriend = async (name: string) => {
        const trimmed = name.trim();
        if (!trimmed) return;

        const newFriend: Friend = {
            id: Date.now().toString() + Math.random().toString().slice(2, 6),
            name: trimmed,
        };

        await saveFriends([...friends, newFriend]);
    };

    const clearFriends = async () => {
        await saveFriends([]);
    };

    const deleteFriend = async (id: string) => {
        const next = friends.filter((f) => f.id !== id);
        await saveFriends(next);
    };

    const addSplitExpense = async (input: NewSplitInput) => {
        if (input.amount <= 0) return;
        if (!input.participants.length) return;

        const todayStr = new Date().toISOString().slice(0, 10);
        const expense: SplitExpense = {
            id: Date.now().toString() + Math.random().toString().slice(2, 6),
            description: input.description.trim() || "Shared expense",
            amount: input.amount,
            payer: input.payer,
            participants: Array.from(new Set(input.participants)), // de-dup
            date: input.date ?? todayStr,
            isShared: input.isShared,
            settled: false,
        };

        await saveExpenses([expense, ...expenses]);
    };

    const updateSplitExpense = async (
        id: string,
        patch: Partial<Omit<SplitExpense, "id">>
    ) => {
        const idx = expenses.findIndex((e) => e.id === id);
        if (idx === -1) return;

        const updated = [...expenses];
        updated[idx] = { ...updated[idx], ...patch };
        await saveExpenses(updated);
    };

    const deleteSplitExpense = async (id: string) => {
        const filtered = expenses.filter((e) => e.id !== id);
        await saveExpenses(filtered);
    };

    // --- balances: ONLY you vs each friend (same as before) ---

    // > 0 => friend owes you
    // < 0 => you owe friend
    const balances = useMemo(() => {
        const map: Record<string, number> = {};

        for (const friend of friends) {
            map[friend.id] = 0;
        }

        for (const e of expenses) {
            // ignore personal or settled bills in balances
            if (e.isShared === false || e.settled) continue;

            const { amount, payer, participants } = e;
            if (!participants.length) continue;

            const share = amount / participants.length;

            const friendIds = participants.filter((p) => p !== "me") as string[];
            const includesMe = participants.includes("me");

            if (payer === "me") {
                // I paid; each friend in participants owes me their share
                for (const fId of friendIds) {
                    map[fId] = (map[fId] || 0) + share;
                }
            } else {
                // A friend paid
                const payerFriendId = payer as string;

                if (!friends.find((f) => f.id === payerFriendId)) continue;

                if (includesMe) {
                    // I was part of this; I owe payerFriendId my share
                    map[payerFriendId] = (map[payerFriendId] || 0) - share;
                }
            }
        }

        return map;
    }, [friends, expenses]);

    // --- settlement: minimal "who pays whom" using full graph netting ---

    const settlements: Settlement[] = useMemo(() => {
        // Build net for ALL participants (me + all friends)
        const net: Record<ParticipantId, number> = {};

        const addToNet = (id: ParticipantId, delta: number) => {
            net[id] = (net[id] || 0) + delta;
        };

        for (const e of expenses) {
            if (e.isShared === false || e.settled) continue;
            if (!e.participants.length) continue;

            const share = e.amount / e.participants.length;

            for (const p of e.participants) {
                if (p === e.payer) continue;
                // p owes share to payer
                addToNet(p, -share);
                addToNet(e.payer, share);
            }
        }

        // Make creditor / debtor lists
        const creditors: { id: ParticipantId; amount: number }[] = [];
        const debtors: { id: ParticipantId; amount: number }[] = [];

        for (const [id, value] of Object.entries(net) as [ParticipantId, number][]) {
            const rounded = Math.round(value * 100) / 100;
            if (Math.abs(rounded) < 0.01) continue;
            if (rounded > 0) {
                creditors.push({ id, amount: rounded });
            } else {
                debtors.push({ id, amount: rounded }); // negative
            }
        }

        const result: Settlement[] = [];
        let ci = 0;
        let di = 0;

        while (ci < creditors.length && di < debtors.length) {
            const c = creditors[ci];
            const d = debtors[di];

            const pay = Math.min(c.amount, -d.amount);
            const payRounded = Math.round(pay * 100) / 100;

            if (payRounded > 0.01) {
                result.push({
                    from: d.id,
                    to: c.id,
                    amount: payRounded,
                });
            }

            c.amount -= pay;
            d.amount += pay; // d.amount is negative

            if (c.amount <= 0.01) ci++;
            if (d.amount >= -0.01) di++;
        }

        return result;
    }, [expenses]);

    return {
        loading,
        friends,
        expenses,
        balances,
        settlements,
        addFriend,
        addSplitExpense,
        updateSplitExpense,
        deleteSplitExpense,
        clearFriends,
        deleteFriend,
    };
}
