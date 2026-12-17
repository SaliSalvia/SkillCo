import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SessionRow } from "@/components/app/cards";
import { Btn, Screen, Segments, T } from "@/components/app/ui";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { fa } from "@/lib/app/fa";
import { useStore } from "@/lib/app/store";
import { readable } from "@/lib/layout";

export default function Sessions() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const sessions = useStore((s) => s.sessions);
  const [tab, setTab] = useState<"next" | "past">("next");
  const data = useMemo(
    () =>
      tab === "next"
        ? sessions.filter((s) => s.status === "scheduled" || s.status === "live" || s.status === "awaiting").sort((a, b) => a.at - b.at)
        : sessions.filter((s) => s.status === "done" || s.status === "cancelled").sort((a, b) => b.at - a.at),
    [sessions, tab],
  );
  const week = sessions.filter((s) => s.status === "done" && Date.now() - s.at < 7 * 86_400_000);
  const minutes = week.reduce((a, s) => a + s.minutes, 0);

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(s) => s.id}
        renderItem={({ item, index }) => <SessionRow session={item} last={index === data.length - 1} />}
        contentContainerStyle={[readable, { paddingTop: insets.top + 12, paddingBottom: clearance + 32 }]}
        ListHeaderComponent={
          <View className="px-margin pb-inset">
            <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
              جلسه‌ها
            </T>
            <T className="mt-inline text-muted-foreground">
              این هفته {fa(week.length)} جلسه، {fa(minutes)} دقیقه
            </T>
            <View className="mt-inset">
              <Segments options={[{ label: "پیش رو", value: "next" }, { label: "گذشته", value: "past" }]} value={tab} onChange={setTab} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="items-start gap-inset px-margin pt-group">
            <T className="text-muted-foreground">{tab === "next" ? "جلسه‌ای در پیش نداری. جلسه‌های رزروشده این‌جا می‌آیند." : "جلسه‌های تمام‌شده با خلاصه و امتیازشان این‌جا می‌مانند."}</T>
            <Btn label="پیدا کردن مربی" icon="bolt.fill" onPress={() => router.push("/match?mode=learn")} />
          </View>
        }
      />
    </Screen>
  );
}
