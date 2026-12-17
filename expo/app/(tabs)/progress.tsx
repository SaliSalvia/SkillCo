import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar, Bar, Btn, Icon, RankLadder, Screen, SectionTitle, Segments, T } from "@/components/app/ui";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { LEADERS, skill } from "@/lib/app/data";
import { fa, grouped } from "@/lib/app/fa";
import { RANKS, rankProgress } from "@/lib/app/levels";
import { stats, useStore } from "@/lib/app/store";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function Progress() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const colors = useThemeColors();
  const state = useStore((s) => s);
  const [scope, setScope] = useState<"city" | "country">("city");
  const st = stats(state);
  const mine = Object.entries(state.xp)
    .filter(([id]) => skill(id))
    .sort((a, b) => b[1] - a[1]);

  const me = { name: state.name || "من", xp: st.totalXp, city: state.city, me: true };
  const board = [...LEADERS.filter((l) => scope === "country" || l.city === state.city).map((l) => ({ ...l, me: false })), me].sort((a, b) => b.xp - a.xp);
  const myPlace = board.findIndex((b) => b.me);
  const shown = board.slice(0, 7);
  if (myPlace >= 7) shown.push(board[myPlace]);

  const badges = [
    { title: "اولین جلسه", icon: "play.circle", android: "play_circle", got: st.done.length >= 1 },
    { title: "۵ جلسه", icon: "checkmark.circle", android: "check_circle", got: st.done.length >= 5 },
    { title: "اولین تدریس", icon: "graduationcap", android: "school", got: st.teachMinutes > 0 },
    { title: "۳ روز پیاپی", icon: "flame", android: "local_fire_department", got: st.streak >= 3 },
    { title: "۵ ساعت یادگیری", icon: "clock", android: "schedule", got: st.learnMinutes >= 300 },
    { title: "رسیدن به استادی", icon: "trophy", android: "emoji_events", got: mine.some(([, xp]) => xp >= 2000) },
  ];

  return (
    <Screen>
      <ScrollView contentContainerStyle={[readable, { paddingTop: insets.top + 12, paddingBottom: clearance + 32 }]}>
        <View className="px-margin">
          <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
            پیشرفت
          </T>
          <T className="mt-inline text-muted-foreground">
            {st.streak > 0 ? `${fa(st.streak)} روز پیاپی، ` : ""}
            {grouped(st.totalXp)} امتیاز
          </T>
        </View>

        <View className="mt-inset">
          {mine.length === 0 ? (
            <View className="items-start gap-inset px-margin">
              <T className="text-muted-foreground">با اولین جلسه، پله‌های هر مهارت این‌جا پر می‌شود.</T>
              <Btn label="الان یاد بگیر" icon="bolt.fill" onPress={() => router.push("/match?mode=learn")} />
            </View>
          ) : (
            mine.map(([id, xp], i) => {
              const p = rankProgress(xp);
              return (
                <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/skill/${id}`)} className="px-margin active:bg-secondary">
                  <View className={cn("flex-row items-center gap-inset border-border py-inset", i < mine.length - 1 && "border-b-hairline")}>
                    <RankLadder rank={p.rank} size={i === 0 ? 44 : 30} />
                    <View className="flex-1">
                      <View className="flex-row items-baseline justify-between">
                        <T className={cn("font-fab", i === 0 ? "text-[22px]" : "text-[17px]")}>{skill(id)!.title}</T>
                        <T className="font-fas text-[13px] text-gold">{RANKS[p.rank]}</T>
                      </View>
                      <View className="mt-stack">
                        <Bar share={p.share} />
                      </View>
                      <T className="mt-stack text-[13px] text-muted-foreground">{p.next ? `${fa(p.toNext)} امتیاز تا ${p.next}` : "بالاترین پله"}</T>
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        <View className="mt-group">
          <SectionTitle title="چالش‌ها" />
          {st.challenges.map((c, i) => (
            <View key={c.id} className="px-margin">
              <View className={cn("border-border py-item", i < st.challenges.length - 1 && "border-b-hairline")}>
                <View className="flex-row items-center justify-between gap-item">
                  <T className="flex-1 font-fas">{c.title}</T>
                  <T className="text-[13px] text-muted-foreground">{c.period === "daily" ? "امروز" : c.city ? state.city : "این هفته"}</T>
                </View>
                <View className="mt-stack">
                  <Bar share={c.value / c.goal} color={c.value >= c.goal ? colors.live : undefined} />
                </View>
                <View className="mt-stack flex-row justify-between">
                  <T className="text-[13px] text-muted-foreground">
                    {fa(c.value)} از {fa(c.goal)} {c.unit}
                  </T>
                  <T className="font-fam text-[13px] text-gold">+{fa(c.xp)}</T>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View className="mt-group">
          <SectionTitle title="جدول برترین‌ها" />
          <View className="mb-stack px-margin">
            <Segments options={[{ label: state.city, value: "city" }, { label: "کل ایران", value: "country" }]} value={scope} onChange={setScope} />
          </View>
          {shown.map((l) => {
            const place = board.indexOf(l) + 1;
            return (
              <View key={l.name + place} className={cn("min-h-[56px] flex-row items-center gap-item px-margin", l.me && "bg-primary/15")}>
                <T className={cn("w-[28px] text-center font-fax text-[17px]", place <= 3 ? "text-gold" : "text-muted-foreground")}>{fa(place)}</T>
                <Avatar name={l.name} size={36} />
                <View className="flex-1">
                  <T className="font-fas">{l.me ? `${l.name} (تو)` : l.name}</T>
                  {scope === "country" ? <T className="text-[13px] text-muted-foreground">{l.city}</T> : null}
                </View>
                <T className="font-fam text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {grouped(l.xp)}
                </T>
              </View>
            );
          })}
        </View>

        <View className="mt-group">
          <SectionTitle title="نشان‌ها" />
          <View className="flex-row flex-wrap gap-stack px-margin">
            {badges.map((b) => (
              <View key={b.title} accessibilityLabel={`${b.title}، ${b.got ? "گرفته‌ای" : "هنوز نگرفته‌ای"}`} className={cn("min-h-[44px] flex-row items-center gap-stack rounded-full px-item", b.got ? "bg-gold/20" : "bg-secondary")}>
                <Icon name={b.got ? b.icon : "lock"} android={b.got ? b.android : "lock"} size={16} color={b.got ? colors.gold : colors.mutedForeground} />
                <T className={cn("font-fam text-[13px]", !b.got && "text-muted-foreground")}>{b.title}</T>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
