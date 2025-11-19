import React, { useState } from "react";
import { SafeAreaView, StatusBar, View, StyleSheet } from "react-native";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { SummaryScreen } from "./src/screens/SummaryScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { BottomTabs, TabKey } from "./src/components/BottomTabs";
import { SplitBillsScreen } from "./src/screens/SplitBillsScreen";

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");

  let content: React.ReactNode = null;
  if (activeTab === "dashboard") content = <DashboardScreen />;
  if (activeTab === "summary") content = <SummaryScreen />;
  if (activeTab === "split") content = <SplitBillsScreen />;
  if (activeTab === "settings") content = <SettingsScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>{content}</View>
      <BottomTabs active={activeTab} onChange={setActiveTab} />
    </SafeAreaView>
  );
};

export default App;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
  },
});
