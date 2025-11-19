import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Alert,
} from "react-native";
import { useExpenses } from "../hooks/useExpenses";
import { useSettings } from "../hooks/useSettings";
import { SummaryHeader } from "../components/SummaryHeader";
import { ExpenseList } from "../components/ExpenseList";
import { AddExpenseModal } from "../components/AddExpenseModal";
import { Expense, ExpenseCategory } from "../types";

export const DashboardScreen: React.FC = () => {
    const {
        expenses,
        totalToday,
        totalThisMonth,
        addExpense,
        updateExpense,
        deleteExpense,
    } = useExpenses();
    const { settings } = useSettings();

    const [modalVisible, setModalVisible] = useState(false);
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [category, setCategory] = useState<ExpenseCategory>("Food");
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

    const openAddModal = () => {
        setEditingExpense(null);
        setAmount("");
        setNote("");
        setCategory("Food");
        setModalVisible(true);
    };

    const openEditModal = (expense: Expense) => {
        setEditingExpense(expense);
        setAmount(expense.amount.toString());
        setNote(expense.note || "");
        setCategory(expense.category);
        setModalVisible(true);
    };

    const handleDelete = (id: string) => {
        Alert.alert("Delete Expense", "Are you sure you want to delete this?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    await deleteExpense(id);
                },
            },
        ]);
    };

    const onSave = async () => {
        const value = parseFloat(amount);
        if (isNaN(value) || value <= 0) return;

        if (editingExpense) {
            // UPDATE existing
            await updateExpense(editingExpense.id, {
                amount: value,
                category,
                note: note.trim() || undefined,
                // keep original date
            });
        } else {
            // ADD new
            const today = new Date();
            const dateStr = today.toISOString().slice(0, 10); // YYYY-MM-DD

            await addExpense({
                amount: value,
                category,
                date: dateStr,
                note: note.trim() || undefined,
            });
        }

        setAmount("");
        setNote("");
        setCategory("Food");
        setEditingExpense(null);
        setModalVisible(false);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.appTitle}>DailySpend</Text>
            <Text style={styles.appSubtitle}>Simple expense tracker</Text>

            <SummaryHeader
                currencySymbol={settings.currencySymbol}
                totalToday={totalToday}
                totalThisMonth={totalThisMonth}
                monthlyBudget={settings.monthlyBudget}
            />

            <Text style={styles.sectionTitle}>Recent expenses</Text>
            <ExpenseList
                expenses={expenses}
                currencySymbol={settings.currencySymbol}
                onEdit={openEditModal}
                onDelete={handleDelete}
            />

            {/* FAB for add */}
            <View style={styles.fabWrapper}>
                <Text style={styles.fab} onPress={openAddModal}>
                    ＋
                </Text>
            </View>

            <AddExpenseModal
                visible={modalVisible}
                amount={amount}
                note={note}
                category={category}
                onChangeAmount={setAmount}
                onChangeNote={setNote}
                onChangeCategory={setCategory}
                onSave={onSave}
                onClose={() => {
                    setModalVisible(false);
                    setEditingExpense(null);
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    appTitle: {
        fontSize: 28,
        fontWeight: "700",
        marginTop: 8,
    },
    appSubtitle: {
        fontSize: 14,
        color: "#6B7280",
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 8,
    },
    fabWrapper: {
        position: "absolute",
        right: 20,
        bottom: 70,
    },
    fab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#2563EB",
        textAlign: "center",
        textAlignVertical: "center",
        color: "#FFFFFF",
        fontSize: 32,
        lineHeight: 56,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
    },
});
