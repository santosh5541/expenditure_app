import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
} from "react-native";
import dayjs from "dayjs";
import { useExpenses } from "../hooks/useExpenses";
import { useSettings } from "../hooks/useSettings";
import {
    getCategoryTotals,
    getRangeDailyTotals,
    buildInsights,
} from "../utils/stats";
import { CategoryPieChart } from "../components/CategoryPieChart";
import { WeeklyBarChart } from "../components/WeeklyBarChart";

type RangeMode = "month" | "custom";

export const SummaryScreen: React.FC = () => {
    const { expenses } = useExpenses();
    const { settings } = useSettings();

    const now = dayjs();

    // 🧠 Base date for summary:
    // If there are expenses, use the latest expense date's month.
    // Otherwise, use today's date.
    const baseDate = (() => {
        if (!expenses.length) return now;
        const sorted = [...expenses].sort((a, b) =>
            dayjs(b.date, "YYYY-MM-DD").diff(dayjs(a.date, "YYYY-MM-DD"))
        );
        return dayjs(sorted[0].date, "YYYY-MM-DD");
    })();

    // default mode: this month (based on baseDate)
    const [rangeMode, setRangeMode] = useState<RangeMode>("month");
    const [customFrom, setCustomFrom] = useState(
        baseDate.startOf("month").format("YYYY-MM-DD")
    );
    const [customTo, setCustomTo] = useState(baseDate.format("YYYY-MM-DD"));

    // Determine range based on mode (no "last 7 days" anywhere)
    let start = baseDate.startOf("month");
    let end = baseDate.endOf("month");
    let rangeLabel = `This month (${baseDate.format("MMMM YYYY")})`;

    if (rangeMode === "custom") {
        const s = dayjs(customFrom, "YYYY-MM-DD", true);
        const e = dayjs(customTo, "YYYY-MM-DD", true);
        if (s.isValid() && e.isValid() && !e.isBefore(s, "day")) {
            start = s;
            end = e;
            rangeLabel = `${start.format("MMM D")} - ${end.format("MMM D")}`;
        } else {
            rangeLabel = "Custom (invalid dates)";
        }
    }

    const startStr = start.format("YYYY-MM-DD");
    const endStr = end.format("YYYY-MM-DD");

    // Filter expenses in [start, end] for totals, categories, insights
    const rangeExpenses = expenses.filter((e) => {
        const d = dayjs(e.date, "YYYY-MM-DD");
        return !d.isBefore(start, "day") && !d.isAfter(end, "day");
    });

    const totalRange = rangeExpenses.reduce((s, e) => s + e.amount, 0);

    const categoryTotals = getCategoryTotals(rangeExpenses);
    const categoryData = Object.entries(categoryTotals).map(
        ([label, value]) => ({
            label,
            value,
        })
    );

    // For bar chart, we pass all expenses; helper filters only those in [start,end]
    const dailyData = getRangeDailyTotals(expenses, startStr, endStr);
    const insights = buildInsights(rangeExpenses, startStr, endStr);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={{ paddingBottom: 80 }}
            keyboardShouldPersistTaps="handled"
        >
            {/* Header */}
            <Text style={styles.title}>Summary</Text>
            <Text style={styles.subtitle}>
                Total in range: {settings.currencySymbol}
                {totalRange.toFixed(2)}
            </Text>

            {/* Date range selector */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Date range</Text>
                <View style={styles.rangeChipRow}>
                    <RangeChip
                        label="This month"
                        active={rangeMode === "month"}
                        onPress={() => setRangeMode("month")}
                    />
                    <RangeChip
                        label="Custom"
                        active={rangeMode === "custom"}
                        onPress={() => setRangeMode("custom")}
                    />
                </View>

                {rangeMode === "custom" && (
                    <View style={styles.customRow}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                            <Text style={styles.label}>From (YYYY-MM-DD)</Text>
                            <TextInput
                                value={customFrom}
                                onChangeText={setCustomFrom}
                                style={styles.input}
                                placeholder="2025-11-01"
                            />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.label}>To (YYYY-MM-DD)</Text>
                            <TextInput
                                value={customTo}
                                onChangeText={setCustomTo}
                                style={styles.input}
                                placeholder="2025-11-30"
                            />
                        </View>
                    </View>
                )}

                <Text style={styles.rangeSummaryText}>{rangeLabel}</Text>
            </View>

            {/* Category pie chart */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>By category</Text>
                <CategoryPieChart data={categoryData} />
            </View>

            {/* Bar chart over time */}
            <View style={styles.card}>
                <WeeklyBarChart
                    data={dailyData}
                    rangeLabel={rangeLabel}
                    currencySymbol={settings.currencySymbol}
                />
            </View>

            {/* Insights */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Insights</Text>
                {insights.map((line, idx) => (
                    <Text key={idx} style={styles.insightText}>
                        • {line}
                    </Text>
                ))}
            </View>
        </ScrollView>
    );
};

interface ChipProps {
    label: string;
    active: boolean;
    onPress: () => void;
}

const RangeChip: React.FC<ChipProps> = ({ label, active, onPress }) => {
    return (
        <TouchableOpacity
            onPress={onPress}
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
    rangeChipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginBottom: 8,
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
    customRow: {
        flexDirection: "row",
        marginTop: 4,
        marginBottom: 4,
    },
    label: {
        fontSize: 12,
        color: "#6B7280",
        marginBottom: 4,
    },
    input: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        fontSize: 13,
        backgroundColor: "#F9FAFB",
    },
    rangeSummaryText: {
        marginTop: 6,
        fontSize: 12,
        color: "#6B7280",
    },
    insightText: {
        fontSize: 13,
        color: "#4B5563",
        marginBottom: 4,
    },
});
