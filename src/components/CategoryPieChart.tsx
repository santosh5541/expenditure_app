// src/components/CategoryPieChart.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { PieChart } from "react-native-gifted-charts";

interface Props {
    data: { label: string; value: number }[];
}

export const CategoryPieChart: React.FC<Props> = ({ data }) => {
    if (data.length === 0) {
        return <Text style={styles.emptyText}>No data for this month.</Text>;
    }

    const chartData = data.map((d, idx) => ({
        value: d.value,
        text: d.label,
    }));

    return (
        <View>
            <Text style={styles.title}>By Category</Text>
            <PieChart
                data={chartData}
                showText
                textColor="#fff"
                radius={80}
                donut
                innerRadius={40}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    title: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: "#9CA3AF",
    },
});
