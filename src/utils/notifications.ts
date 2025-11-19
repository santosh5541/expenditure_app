import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

async function requestPermissions() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") {
        console.log("Notification permission not granted");
        return false;
    }
    return true;
}

export async function setupDailyReminder(hour: number, minute: number) {
    const ok = await requestPermissions();
    if (!ok) return;

    await cancelAllReminders();
    const trigger: any = {
        hour,
        minute,
        repeats: true,
    };

    await Notifications.scheduleNotificationAsync({
        content: {
            title: "DailySpend",
            body: "Don't forget to log your expenses for today.",
        },
        trigger,
    });
}

export async function cancelAllReminders() {
    await Notifications.cancelAllScheduledNotificationsAsync();
}
