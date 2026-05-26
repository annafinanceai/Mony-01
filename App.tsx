import { Ionicons } from "@expo/vector-icons";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AuthScreen } from "@/screens/AuthScreen";
import { AddEventScreen } from "@/screens/AddEventScreen";
import { DashboardScreen } from "@/screens/DashboardScreen";
import { EventsScreen } from "@/screens/EventsScreen";
import { WalletsScreen } from "@/screens/WalletsScreen";
import { hasSupabaseConfig, supabase } from "@/lib/supabase";

type Tab = "dashboard" | "wallets" | "add" | "events";

const tabs: Array<{ key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: "dashboard", label: "Итоги", icon: "analytics-outline" },
  { key: "wallets", label: "Кошельки", icon: "wallet-outline" },
  { key: "add", label: "Добавить", icon: "add-circle-outline" },
  { key: "events", label: "Операции", icon: "list-outline" }
];

const queryClient = new QueryClient();

function AppContent() {
  const [authenticated, setAuthenticated] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");

  useEffect(() => {
    if (!hasSupabaseConfig) {
      return;
    }

    supabase.auth.getSession().then(({ data }) => setAuthenticated(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setAuthenticated(Boolean(session)));

    return () => data.subscription.unsubscribe();
  }, []);

  const screen = useMemo(() => {
    if (tab === "dashboard") return <DashboardScreen />;
    if (tab === "wallets") return <WalletsScreen />;
    if (tab === "add") return <AddEventScreen />;
    return <EventsScreen />;
  }, [tab]);

  if (!authenticated) {
    return <AuthScreen onAuthenticated={() => setAuthenticated(true)} />;
  }

  return (
    <View style={styles.root}>
      <View style={styles.body}>{screen}</View>
      <View style={styles.tabs}>
        {tabs.map((item) => (
          <Pressable key={item.key} onPress={() => setTab(item.key)} style={styles.tabButton}>
            <Ionicons name={item.icon} size={22} color={tab === item.key ? "#0F766E" : "#64748B"} />
            <Text style={[styles.tabText, tab === item.key && styles.tabTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      <StatusBar style="dark" />
    </View>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  body: {
    flex: 1
  },
  tabs: {
    backgroundColor: "#FFFFFF",
    borderTopColor: "#E2E8F0",
    borderTopWidth: 1,
    flexDirection: "row",
    height: 72
  },
  tabButton: {
    alignItems: "center",
    flex: 1,
    gap: 4,
    justifyContent: "center"
  },
  tabText: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700"
  },
  tabTextActive: {
    color: "#0F766E"
  }
});
