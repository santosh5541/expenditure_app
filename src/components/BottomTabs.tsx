import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Platform,
} from "react-native";

export type TabKey = "dashboard" | "summary" | "split" | "settings";

interface Props {
    active: TabKey;
    onChange: (tab: TabKey) => void;
}

export const BottomTabs: React.FC<Props> = ({ active, onChange }) => {
    return (
        <View style={styles.container}>
            <TabButton
                label="Home"
                icon="🏠"
                active={active === "dashboard"}
                onPress={() => onChange("dashboard")}
            />
            <TabButton
                label="Summary"
                icon="📊"
                active={active === "summary"}
                onPress={() => onChange("summary")}
            />
            <TabButton
                label="Split"
                icon="👥"
                active={active === "split"}
                onPress={() => onChange("split")}
            />
            <TabButton
                label="Settings"
                icon="⚙️"
                active={active === "settings"}
                onPress={() => onChange("settings")}
            />
        </View>
    );
};

interface TabButtonProps {
    label: string;
    icon: string;
    active: boolean;
    onPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({
    label,
    icon,
    active,
    onPress,
}) => {
    return (
        <TouchableOpacity
            style={styles.tabButton}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <Text style={[styles.icon, active && styles.iconActive]}>{icon}</Text>
            <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
            {active && <View style={styles.activeIndicator} />}
        </TouchableOpacity>
    );
};


const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        borderTopWidth: 0.5,
        borderTopColor: "#E5E7EB",
        backgroundColor: "#FFFFFF",
        paddingBottom: Platform.OS === "ios" ? 20 : 12,
        paddingTop: 6,
        justifyContent: "space-around",
    },
    tabButton: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 4,
    },
    icon: {
        fontSize: 20,
        color: "#9CA3AF",
    },
    iconActive: {
        color: "#2563EB",
    },
    label: {
        fontSize: 11,
        marginTop: 2,
        color: "#6B7280",
    },
    labelActive: {
        color: "#111827",
        fontWeight: "600",
    },
    activeIndicator: {
        marginTop: 4,
        width: 18,
        height: 3,
        borderRadius: 999,
        backgroundColor: "#2563EB",
    },
});
