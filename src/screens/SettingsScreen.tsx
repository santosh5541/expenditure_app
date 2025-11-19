import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    Switch,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard,
} from "react-native";
import { useSettings } from "../hooks/useSettings";

export const SettingsScreen: React.FC = () => {
    const { settings, loading, updateSettings } = useSettings();
    const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
    const [monthlyBudget, setMonthlyBudget] = useState(
        settings.monthlyBudget?.toString() || ""
    );
    const [remindersEnabled, setRemindersEnabled] = useState(
        settings.remindersEnabled
    );

    useEffect(() => {
        setCurrencySymbol(settings.currencySymbol);
        setMonthlyBudget(settings.monthlyBudget?.toString() || "");
        setRemindersEnabled(settings.remindersEnabled);
    }, [settings]);

    if (loading) {
        return (
            <View style={styles.container}>
                <Text>Loading settings...</Text>
            </View>
        );
    }

    const onSave = async () => {
        const budgetNum = monthlyBudget.trim()
            ? parseFloat(monthlyBudget)
            : null;

        await updateSettings({
            currencySymbol: currencySymbol || "$",
            monthlyBudget: budgetNum && budgetNum > 0 ? budgetNum : null,
            remindersEnabled,
        });

        // hide keyboard after saving
        Keyboard.dismiss();
    };

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView
                    style={styles.container}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.title}>Settings</Text>

                    <Text style={styles.label}>Currency symbol</Text>
                    <TextInput
                        value={currencySymbol}
                        onChangeText={setCurrencySymbol}
                        style={styles.input}
                        maxLength={3}
                        returnKeyType="done"
                        onSubmitEditing={onSave}
                    />

                    <Text style={styles.label}>Monthly budget</Text>
                    <TextInput
                        value={monthlyBudget}
                        onChangeText={setMonthlyBudget}
                        keyboardType="numeric"
                        style={styles.input}
                        placeholder="e.g., 500"
                        returnKeyType="done"
                        onSubmitEditing={onSave}
                    />

                    <View style={styles.row}>
                        <View style={{ flex: 1, paddingRight: 8 }}>
                            <Text style={styles.label}>Daily reminder</Text>
                            <Text style={styles.helpText}>
                                Get a notification each day to log expenses.
                            </Text>
                        </View>
                        <Switch
                            value={remindersEnabled}
                            onValueChange={setRemindersEnabled}
                        />
                    </View>

                    <TouchableOpacity style={styles.saveButton} onPress={onSave}>
                        <Text style={styles.saveButtonText}>Save settings</Text>
                    </TouchableOpacity>

                    <Text style={styles.smallNote}>
                        Reminder time: 9:00 PM (can be customized later).
                    </Text>

                    {/* Extra bottom padding so content stays above tabs */}
                    <View style={{ height: 40 }} />
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    scrollContent: {
        paddingBottom: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginTop: 8,
        marginBottom: 16,
    },
    label: {
        fontSize: 13,
        color: "#6B7280",
        marginBottom: 4,
        marginTop: 12,
    },
    input: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 8,
        fontSize: 14,
        backgroundColor: "#F9FAFB",
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 16,
    },
    helpText: {
        fontSize: 12,
        color: "#6B7280",
    },
    saveButton: {
        marginTop: 24,
        backgroundColor: "#2563EB",
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: "center",
    },
    saveButtonText: {
        color: "#FFFFFF",
        fontWeight: "600",
    },
    smallNote: {
        fontSize: 12,
        color: "#9CA3AF",
        marginTop: 8,
    },
});
