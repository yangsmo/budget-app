import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";

export default function RootLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: "#2e7d32" }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "기록",
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: "square.and.pencil", android: "edit_note", web: "edit_note" }}
              tintColor={color}
              size={26}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: "통계",
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: "chart.pie.fill", android: "pie_chart", web: "pie_chart" }}
              tintColor={color}
              size={26}
            />
          ),
        }}
      />
    </Tabs>
  );
}
