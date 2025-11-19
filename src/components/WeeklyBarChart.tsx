import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { BarChart } from "react-native-gifted-charts";

interface Props {
    data: { label: string; total: number }[];
    rangeLabel: string;
    currencySymbol?: string;
}

export const WeeklyBarChart: React.FC<Props> = ({
    data,
    rangeLabel,
    currencySymbol = "$",
}) => {
    const chartData = data.map((d) => ({
        value: d.total,
        label: d.label,
        topLabelComponent: () =>
            d.total > 0 ? (
                <Text style={styles.topLabel}>
                    {currencySymbol}
                    {d.total}
                </Text>
            ) : null,
    }));

    const maxValue = Math.max(...data.map((d) => d.total), 10);

    return (
        <View>
            <Text style={styles.title}>Spending Over Time</Text>
            <Text style={styles.rangeLabel}>{rangeLabel}</Text>

            <BarChart
                data={chartData}
                barWidth={26}
                spacing={18}
                roundedTop
                roundedBottom
                maxValue={maxValue}
                noOfSections={4}
                barBorderRadius={8}
                isAnimated
                animationDuration={900}
                frontColor="#2563EB" // main bar color
                yAxisColor="#D1D5DB"
                xAxisColor="#D1D5DB"
                yAxisTextStyle={styles.yAxisText}
                xAxisLabelTextStyle={styles.xAxisText}
                rulesType="solid"
                rulesColor="#E5E7EB"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    title: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 2,
    },
    rangeLabel: {
        fontSize: 13,
        color: "#6B7280",
        marginBottom: 12,
    },
    yAxisText: {
        color: "#6B7280",
        fontSize: 11,
    },
    xAxisText: {
        color: "#374151",
        fontSize: 12,
        marginTop: 4,
    },
    topLabel: {
        color: "#111827",
        fontSize: 11,
        fontWeight: "600",
        marginBottom: 4,
    },
});
