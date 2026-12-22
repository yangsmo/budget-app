import { Tabs } from "expo-router";

export default function RootLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "기록" }} />
      <Tabs.Screen name="stats" options={{ title: "통계" }} />
    </Tabs>
  );
}
