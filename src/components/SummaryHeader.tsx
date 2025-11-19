import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface Props {
    currencySymbol: string;
    totalToday: number;
    totalThisMonth: number;
    monthlyBudget: number | null;
}

export const SummaryHeader: React.FC<Props> = ({
    currencySymbol,
    totalToday,
    totalThisMonth,
    monthlyBudget,
}) => {
    const progress =
        monthlyBudget && monthlyBudget > 0
            ? Math.min(totalThisMonth / monthlyBudget, 1)
            : 0;

    const progressPercent = monthlyBudget
        ? Math.round((totalThisMonth / monthlyBudget) * 100)
        : null;

    return (
        <View>
            <View style={styles.summaryRow}>
                <View style={[styles.summaryCard, { marginRight: 8 }]}>
                    <Text style={styles.summaryLabel}>Today</Text>
                    <Text style={styles.summaryValue}>
                        {currencySymbol}
                        {totalToday.toFixed(2)}
                    </Text>
                </View>
                <View style={[styles.summaryCard, { marginLeft: 8 }]}>
                    <Text style={styles.summaryLabel}>This Month</Text>
                    <Text style={styles.summaryValue}>
                        {currencySymbol}
                        {totalThisMonth.toFixed(2)}
                    </Text>
                </View>
            </View>

            {monthlyBudget && (
                <View style={styles.budgetCard}>
                    <View style={styles.budgetHeader}>
                        <Text style={styles.budgetLabel}>Monthly Budget</Text>
                        <Text style={styles.budgetValue}>
                            {currencySymbol}
                            {totalThisMonth.toFixed(0)} / {currencySymbol}
                            {monthlyBudget.toFixed(0)}
                        </Text>
                    </View>
                    <View style={styles.progressBarBackground}>
                        <View
                            style={[
                                styles.progressBarFill,
                                { flex: progress || 0 },
                                progress > 0.9 && { backgroundColor: "#DC2626" },
                            ]}
                        />
                        <View
                            style={[
                                styles.progressBarFill,
                                { flex: 1 - (progress || 0), backgroundColor: "transparent" },
                            ]}
                        />
                    </View>
                    {progressPercent !== null && (
                        <Text style={styles.budgetPercent}>{progressPercent}% used</Text>
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    summaryRow: {
        flexDirection: "row",
        marginBottom: 16,
    },
    summaryCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 12,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    summaryLabel: {
        fontSize: 12,
        color: "#9CA3AF",
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: "700",
        marginTop: 4,
    },
    budgetCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 12,
        marginBottom: 16,
    },
    budgetHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 6,
    },
    budgetLabel: {
        fontSize: 13,
        color: "#6B7280",
    },
    budgetValue: {
        fontSize: 13,
        fontWeight: "600",
    },
    progressBarBackground: {
        flexDirection: "row",
        height: 8,
        borderRadius: 999,
        backgroundColor: "#E5E7EB",
        overflow: "hidden",
    },
    progressBarFill: {
        backgroundColor: "#22C55E",
    },
    budgetPercent: {
        marginTop: 4,
        fontSize: 12,
        color: "#6B7280",
    },
});
