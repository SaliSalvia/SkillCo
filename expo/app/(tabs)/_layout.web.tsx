import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { SymbolView, type AndroidSymbol } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { useStore } from "@/lib/app/store";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const colors = useThemeColors();
  const onboarded = useStore((s) => s.onboarded);
  if (!onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.title, tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.md as AndroidSymbol }} tintColor={color} size={size} /> }}
        />
      ))}
    </Tabs>
  );
}
