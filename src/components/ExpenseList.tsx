import React, { useRef } from "react";
import {
    FlatList,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    PanResponder,
    PanResponderInstance,
} from "react-native";
import { Expense } from "../types";

interface Props {
    expenses: Expense[];
    currencySymbol: string;
    onEdit: (expense: Expense) => void;
    onDelete: (id: string) => void;
}

const SWIPE_MAX = -100;         
const SWIPE_OPEN_THRESH = -60; 

export const ExpenseList: React.FC<Props> = ({
    expenses,
    currencySymbol,
    onEdit,
    onDelete,
}) => {
    if (expenses.length === 0) {
        return (
            <Text style={styles.emptyText}>
                No expenses yet. Tap + to add your first one.
            </Text>
        );
    }

    return (
        <FlatList
            data={expenses}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 80 }}
            renderItem={({ item }) => (
                <SwipeableRow
                    expense={item}
                    currencySymbol={currencySymbol}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            )}
        />
    );
};

interface RowProps {
    expense: Expense;
    currencySymbol: string;
    onEdit: (expense: Expense) => void;
    onDelete: (id: string) => void;
}

const SwipeableRow: React.FC<RowProps> = ({
    expense,
    currencySymbol,
    onEdit,
    onDelete,
}) => {
    const translateX = useRef(new Animated.Value(0)).current;

    const animateTo = (toValue: number) => {
        Animated.spring(translateX, {
            toValue,
            useNativeDriver: true,
            friction: 8,
            tension: 80,
        }).start();
    };

    const panResponder = useRef<PanResponderInstance>(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gesture) => {
                // be more sensitive: small horizontal move is enough
                return Math.abs(gesture.dx) > 4 && Math.abs(gesture.dy) < 8;
            },
            onPanResponderMove: (_, gesture) => {
                if (gesture.dx < 0) {
                    // swiping left
                    const val = Math.max(SWIPE_MAX, gesture.dx);
                    translateX.setValue(val);
                } else {
                    // swiping right to close
                    const val = Math.min(0, gesture.dx * 0.5); // slower on right
                    translateX.setValue(val);
                }
            },
            onPanResponderRelease: (_, gesture) => {
                const shouldOpen =
                    gesture.dx < SWIPE_OPEN_THRESH || gesture.vx < -0.5; // light swipe is enough

                if (shouldOpen) {
                    animateTo(SWIPE_MAX);
                } else {
                    animateTo(0);
                }
            },
            onPanResponderTerminate: () => {
                animateTo(0);
            },
        })
    ).current;

    return (
        <View style={styles.rowWrapper}>
            {/* Background: red delete area */}
            <View style={styles.deleteBackground}>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => onDelete(expense.id)}
                    activeOpacity={0.8}
                >
                    <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
            </View>

            {/* Foreground: sliding row */}
            <Animated.View
                style={[styles.rowContainer, { transform: [{ translateX }] }]}
                {...panResponder.panHandlers}
            >
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.rowContent}
                    onPress={() => onEdit(expense)} // tap → edit
                >
                    <View style={styles.rowLeft}>
                        <Text style={styles.categoryText}>{expense.category}</Text>
                        {expense.note ? (
                            <Text style={styles.noteText} numberOfLines={1}>
                                {expense.note}
                            </Text>
                        ) : null}
                        <Text style={styles.dateText}>{expense.date}</Text>
                    </View>
                    <View style={styles.rowRight}>
                        <Text style={styles.amountText}>
                            {currencySymbol}
                            {expense.amount.toFixed(2)}
                        </Text>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    emptyText: {
        fontSize: 14,
        color: "#9CA3AF",
    },
    rowWrapper: {
        width: "100%",
        marginBottom: 10,
    },
    deleteBackground: {
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
        backgroundColor: "#FEE2E2",
        justifyContent: "center",
        alignItems: "flex-end",
        paddingRight: 12,
        borderRadius: 14,
    },
    deleteButton: {
        backgroundColor: "#DC2626",
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    deleteText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
    },
    rowContainer: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        shadowColor: "#000",
        shadowOpacity: 0.04,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 1 },
        overflow: "hidden",
    },
    rowContent: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        paddingHorizontal: 12,
    },
    rowLeft: {
        flex: 1,
    },
    rowRight: {
        marginLeft: 12,
        alignItems: "flex-end",
    },
    categoryText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#111827",
    },
    noteText: {
        fontSize: 13,
        color: "#6B7280",
        marginTop: 2,
    },
    dateText: {
        fontSize: 12,
        color: "#9CA3AF",
        marginTop: 2,
    },
    amountText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },
});
