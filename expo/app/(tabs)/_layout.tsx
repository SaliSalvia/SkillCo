import { Redirect } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import type { AndroidSymbol } from "expo-symbols";

import { usePlatformTabsOptions } from "@/components/native";
import { useStore } from "@/lib/app/store";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const platform = usePlatformTabsOptions();
  const colors = useThemeColors();
  const onboarded = useStore((s) => s.onboarded);
  if (!onboarded) return <Redirect href="/welcome" />;
  return (
    <NativeTabs {...platform} tintColor={colors.primary} indicatorColor={colors.secondary} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon md={tab.md as AndroidSymbol} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
