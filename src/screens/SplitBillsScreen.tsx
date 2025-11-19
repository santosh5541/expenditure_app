import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from "react-native";
import { useSplitBills } from "../hooks/useSplitBills";
import { useExpenses } from "../hooks/useExpenses";
import { Friend, ParticipantId, SplitExpense } from "../types";

export const SplitBillsScreen: React.FC = () => {
    const {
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
    } = useSplitBills();

    const { addExpense } = useExpenses(); // normal expenses

    const todayStr = new Date().toISOString().slice(0, 10);

    const [friendName, setFriendName] = useState("");
    const [description, setDescription] = useState("");
    const [amountText, setAmountText] = useState("");
    const [billDate, setBillDate] = useState(todayStr);
    const [payer, setPayer] = useState<ParticipantId>("me");
    const [selectedParticipants, setSelectedParticipants] = useState<
        ParticipantId[]
    >(["me"]);
    const [isShared, setIsShared] = useState<boolean>(true);
    const [editingId, setEditingId] = useState<string | null>(null);

    const toggleParticipant = (id: ParticipantId) => {
        setSelectedParticipants((current) =>
            current.includes(id)
                ? current.filter((p) => p !== id)
                : [...current, id]
        );
    };

    const onAddFriend = async () => {
        await addFriend(friendName);
        setFriendName("");
    };

    const resetForm = () => {
        setDescription("");
        setAmountText("");
        setBillDate(todayStr);
        setPayer("me");
        setSelectedParticipants(["me"]);
        setIsShared(true);
        setEditingId(null);
        setFriendName("");
    };

    const onSaveExpense = async () => {
        const amount = parseFloat(amountText);
        if (isNaN(amount) || amount <= 0) return;
        if (!selectedParticipants.length) return;

        const dateStr = billDate || todayStr;
        const includesMe = selectedParticipants.includes("me");
        const share = includesMe ? amount / selectedParticipants.length : 0;

        // ✅ Only add my share (not total) to normal expenses
        // and only when creating a NEW bill (not editing)
        if (!editingId && includesMe && share > 0) {
            await addExpense({
                amount: share,
                category: "Bills", // or any category in your ExpenseCategory
                date: dateStr,
                note: (description || "Split bill").trim(),
            });
        }

        if (editingId) {
            await updateSplitExpense(editingId, {
                description,
                amount,
                payer,
                participants: selectedParticipants,
                isShared,
                date: dateStr,
            });
        } else {
            await addSplitExpense({
                description,
                amount,
                payer,
                participants: selectedParticipants,
                isShared,
                date: dateStr,
            });
        }

        resetForm();
    };

    const startEdit = (expense: SplitExpense) => {
        setEditingId(expense.id);
        setDescription(expense.description);
        setAmountText(expense.amount.toString());
        setBillDate(expense.date);
        setPayer(expense.payer);
        setSelectedParticipants(expense.participants);
        setIsShared(expense.isShared !== false);
    };

    const confirmDeleteExpense = (id: string) => {
        Alert.alert("Delete split expense", "Are you sure you want to delete this?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: () => deleteSplitExpense(id),
            },
        ]);
    };

    const toggleSettled = async (expense: SplitExpense) => {
        await updateSplitExpense(expense.id, { settled: !expense.settled });
    };

    const confirmDeleteFriend = (id: string) => {
        const friend = friends.find((f) => f.id === id);
        const name = friend?.name ?? "this friend";

        Alert.alert(
            "Remove friend",
            `Are you sure you want to remove ${name}? Balances for them will be cleared, but past bills stay saved.`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Remove",
                    style: "destructive",
                    onPress: () => {
                        if (payer === id) {
                            setPayer("me");
                        }
                        setSelectedParticipants((prev) => prev.filter((p) => p !== id));
                        deleteFriend(id);
                    },
                },
            ]
        );
    };

    const formatBalanceText = (friend: Friend) => {
        const bal = balances[friend.id] || 0;
        const abs = Math.abs(bal).toFixed(2);

        if (Math.abs(bal) < 0.01) {
            return { label: "Settled up", color: "#6B7280" };
        }

        if (bal > 0) {
            return {
                label: `They owe you ${abs}`,
                color: "#16A34A",
            };
        }

        return {
            label: `You owe them ${abs}`,
            color: "#DC2626",
        };
    };

    const getParticipantName = (id: ParticipantId) => {
        if (id === "me") return "You";
        const friend = friends.find((f) => f.id === id);
        return friend ? friend.name : "Removed friend";
    };

    // ✅ Total you owe / they owe you (only vs friends)
    const totalYouOwe = Object.values(balances).reduce(
        (sum, v) => (v < 0 ? sum + -v : sum),
        0
    );
    const totalTheyOwe = Object.values(balances).reduce(
        (sum, v) => (v > 0 ? sum + v : sum),
        0
    );

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                style={styles.container}
                contentContainerStyle={{ paddingBottom: 80 }}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>Split Bills</Text>
                <Text style={styles.subtitle}>
                    Track shared groceries, dinners, trips and settle up smartly.
                </Text>

                {/* Overall summary */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Overview</Text>
                    <Text style={styles.summaryLine}>
                        You owe:{" "}
                        <Text style={{ fontWeight: "700", color: "#DC2626" }}>
                            {totalYouOwe.toFixed(2)}
                        </Text>
                    </Text>
                    <Text style={styles.summaryLine}>
                        Friends owe you:{" "}
                        <Text style={{ fontWeight: "700", color: "#16A34A" }}>
                            {totalTheyOwe.toFixed(2)}
                        </Text>
                    </Text>
                </View>

                {/* Friends section */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Friends</Text>

                    <View className="row" style={styles.row}>
                        <TextInput
                            value={friendName}
                            onChangeText={setFriendName}
                            placeholder="Add a friend (e.g. Gaurav)"
                            style={styles.input}
                        />
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={onAddFriend}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.addButtonText}>Add</Text>
                        </TouchableOpacity>
                    </View>

                    {friends.length === 0 ? (
                        <Text style={styles.mutedText}>
                            No friends yet. Add at least one to start splitting.
                        </Text>
                    ) : (
                        friends.map((f) => {
                            const info = formatBalanceText(f);
                            return (
                                <View key={f.id} style={styles.friendRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.friendName}>{f.name}</Text>
                                        <Text style={[styles.friendBalance, { color: info.color }]}>
                                            {info.label}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => confirmDeleteFriend(f.id)}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={styles.friendDeleteText}>Remove</Text>
                                    </TouchableOpacity>
                                </View>
                            );
                        })
                    )}
                </View>

                {/* New split expense section */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>
                        {editingId ? "Edit shared expense" : "New shared expense"}
                    </Text>

                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        value={description}
                        onChangeText={setDescription}
                        placeholder="E.g. Walmart groceries"
                        style={styles.input}
                    />

                    <Text style={styles.label}>Amount</Text>
                    <TextInput
                        value={amountText}
                        onChangeText={setAmountText}
                        placeholder="0.00"
                        keyboardType="decimal-pad"
                        style={styles.input}
                    />

                    <Text style={styles.label}>Bill date (YYYY-MM-DD)</Text>
                    <TextInput
                        value={billDate}
                        onChangeText={setBillDate}
                        placeholder="2025-11-20"
                        style={styles.input}
                    />

                    <Text style={styles.label}>Who paid?</Text>
                    <View style={styles.chipRow}>
                        <Chip
                            label="You"
                            active={payer === "me"}
                            onPress={() => setPayer("me")}
                        />
                        {friends.map((f) => (
                            <Chip
                                key={f.id}
                                label={f.name}
                                active={payer === f.id}
                                onPress={() => setPayer(f.id)}
                            />
                        ))}
                    </View>

                    <Text style={styles.label}>Who participated?</Text>
                    <View style={styles.chipRow}>
                        <Chip
                            label="You"
                            active={selectedParticipants.includes("me")}
                            onPress={() => toggleParticipant("me")}
                        />
                        {friends.map((f) => (
                            <Chip
                                key={f.id}
                                label={f.name}
                                active={selectedParticipants.includes(f.id)}
                                onPress={() => toggleParticipant(f.id)}
                            />
                        ))}
                    </View>

                    {/* Shared vs personal toggle */}
                    <View style={styles.toggleRow}>
                        <Text style={styles.label}>
                            Split this expense between selected people
                        </Text>
                        <TouchableOpacity
                            onPress={() => setIsShared((prev) => !prev)}
                            activeOpacity={0.8}
                        >
                            <View style={[styles.togglePill, isShared && styles.togglePillOn]}>
                                <Text style={styles.toggleText}>
                                    {isShared ? "Shared" : "Personal"}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Buttons: Clear friends + form, Save */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.secondaryButton, { marginRight: 8 }]}
                            onPress={async () => {
                                await clearFriends(); // clears saved friends list
                                resetForm();          // clears inputs
                            }}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.secondaryButtonText}>Clear</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={onSaveExpense}
                            activeOpacity={0.9}
                        >
                            <Text style={styles.primaryButtonText}>
                                {editingId ? "Update expense" : "Add shared expense"}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.helperText}>
                        Shared: amount is divided equally between participants and updates
                        balances. Personal: stored here but does not change who owes who.
                        Your main expenses only count your share, not the whole bill.
                    </Text>
                </View>

                {/* History of split expenses */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Split history</Text>
                    {expenses.length === 0 ? (
                        <Text style={styles.mutedText}>
                            No split expenses yet. Add one above.
                        </Text>
                    ) : (
                        expenses.map((e) => (
                            <View key={e.id} style={styles.expenseRow}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.expenseTitle}>{e.description}</Text>
                                    <Text style={styles.expenseSub}>
                                        {e.isShared ? "Shared" : "Personal"} · {e.date}
                                    </Text>
                                    <Text style={styles.expenseSub}>
                                        Paid by {getParticipantName(e.payer)}
                                    </Text>
                                    <Text style={styles.expenseSub}>
                                        With{" "}
                                        {e.participants
                                            .map((p) => getParticipantName(p))
                                            .join(", ")}
                                    </Text>
                                    <Text style={styles.expenseSub}>
                                        Status: {e.settled ? "Paid / Settled" : "Pending"}
                                    </Text>
                                </View>
                                <View style={styles.expenseRight}>
                                    <Text style={styles.expenseAmount}>
                                        {e.amount.toFixed(2)}
                                    </Text>
                                    <View style={styles.expenseButtonsRow}>
                                        <TouchableOpacity
                                            onPress={() => startEdit(e)}
                                            activeOpacity={0.8}
                                        >
                                            <Text style={styles.linkText}>Edit</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => confirmDeleteExpense(e.id)}
                                            activeOpacity={0.8}
                                        >
                                            <Text style={[styles.linkText, { color: "#DC2626" }]}>
                                                Delete
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => toggleSettled(e)}
                                        activeOpacity={0.8}
                                        style={[
                                            styles.settleBadge,
                                            e.settled && styles.settleBadgeOn,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.settleBadgeText,
                                                e.settled && styles.settleBadgeTextOn,
                                            ]}
                                        >
                                            {e.settled ? "Paid" : "Mark paid"}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                {/* Smart settlement section */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Smart settle suggestion</Text>
                    {settlements.length === 0 ? (
                        <Text style={styles.mutedText}>
                            Everyone is basically settled. No payments needed.
                        </Text>
                    ) : (
                        settlements.map((s, idx) => (
                            <Text key={idx} style={styles.settleLine}>
                                {getParticipantName(s.from)} should pay{" "}
                                {getParticipantName(s.to)}{" "}
                                <Text style={{ fontWeight: "700" }}>
                                    {s.amount.toFixed(2)}
                                </Text>
                            </Text>
                        ))
                    )}
                    <Text style={styles.helperText}>
                        Tip: Instead of multiple small payments (A → B, B → C), these
                        suggestions show the shortest way to settle everything.
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

interface ChipProps {
    label: string;
    active: boolean;
    onPress: () => void;
}

const Chip: React.FC<ChipProps> = ({ label, active, onPress }) => {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={[styles.chip, active && styles.chipActive]}
        >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {label}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginTop: 8,
    },
    subtitle: {
        fontSize: 14,
        color: "#6B7280",
        marginBottom: 16,
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 8,
    },
    summaryLine: {
        fontSize: 13,
        color: "#374151",
        marginVertical: 2,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        fontSize: 13,
        backgroundColor: "#F9FAFB",
    },
    addButton: {
        marginLeft: 8,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: "#2563EB",
    },
    addButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 13,
    },
    mutedText: {
        fontSize: 13,
        color: "#9CA3AF",
        marginTop: 4,
    },
    friendRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 6,
    },
    friendName: {
        fontSize: 14,
        fontWeight: "500",
        color: "#111827",
    },
    friendBalance: {
        fontSize: 13,
        fontWeight: "500",
    },
    friendDeleteText: {
        fontSize: 12,
        color: "#DC2626",
        fontWeight: "500",
    },
    label: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 8,
        marginBottom: 4,
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: 4,
    },
    chip: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        marginRight: 8,
        marginBottom: 8,
    },
    chipActive: {
        backgroundColor: "#2563EB",
        borderColor: "#2563EB",
    },
    chipText: {
        fontSize: 12,
        color: "#374151",
    },
    chipTextActive: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
    toggleRow: {
        marginTop: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    togglePill: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        backgroundColor: "#F9FAFB",
    },
    togglePillOn: {
        backgroundColor: "#DCFCE7",
        borderColor: "#16A34A",
    },
    toggleText: {
        fontSize: 12,
        color: "#111827",
    },
    buttonRow: {
        flexDirection: "row",
        marginTop: 10,
        justifyContent: "flex-end",
    },
    primaryButton: {
        borderRadius: 12,
        backgroundColor: "#111827",
        paddingVertical: 10,
        paddingHorizontal: 14,
        alignItems: "center",
    },
    primaryButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },
    secondaryButton: {
        borderRadius: 12,
        backgroundColor: "#E5E7EB",
        paddingVertical: 10,
        paddingHorizontal: 14,
        alignItems: "center",
    },
    secondaryButtonText: {
        color: "#111827",
        fontWeight: "600",
        fontSize: 14,
    },
    helperText: {
        marginTop: 6,
        fontSize: 11,
        color: "#9CA3AF",
    },
    expenseRow: {
        flexDirection: "row",
        marginTop: 8,
    },
    expenseTitle: {
        fontSize: 14,
        fontWeight: "500",
        color: "#111827",
    },
    expenseSub: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 2,
    },
    expenseRight: {
        marginLeft: 12,
        alignItems: "flex-end",
    },
    expenseAmount: {
        fontSize: 14,
        fontWeight: "600",
        color: "#111827",
    },
    expenseButtonsRow: {
        flexDirection: "row",
        marginTop: 4,
    },
    linkText: {
        fontSize: 12,
        color: "#2563EB",
        marginLeft: 8,
    },
    settleBadge: {
        marginTop: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: "#D1D5DB",
    },
    settleBadgeOn: {
        backgroundColor: "#DCFCE7",
        borderColor: "#16A34A",
    },
    settleBadgeText: {
        fontSize: 11,
        color: "#374151",
    },
    settleBadgeTextOn: {
        color: "#166534",
        fontWeight: "600",
    },
    settleLine: {
        fontSize: 13,
        color: "#374151",
        marginVertical: 2,
    },
});
