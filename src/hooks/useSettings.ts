import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Settings } from "../types";
import { setupDailyReminder, cancelAllReminders } from "../utils/notifications";

const SETTINGS_KEY = "settings";

const DEFAULT_SETTINGS: Settings = {
    currencySymbol: "$",
    monthlyBudget: 500,
    remindersEnabled: false,
    reminderHour: 21,
    reminderMinute: 0,
};

export function useSettings() {
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        (async () => {
            try {
                const stored = await AsyncStorage.getItem(SETTINGS_KEY);
                if (stored) {
                    setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
                }
            } catch (error) {
                console.log("Error loading settings:", error);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const saveSettings = async (next: Settings) => {
        try {
            setSettings(next);
            await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));

            if (next.remindersEnabled) {
                await setupDailyReminder(next.reminderHour, next.reminderMinute);
            } else {
                await cancelAllReminders();
            }
        } catch (error) {
            console.log("Error saving settings:", error);
        }
    };

    const updateSettings = async (patch: Partial<Settings>) => {
        await saveSettings({ ...settings, ...patch });
    };

    return { settings, loading, updateSettings };
}
