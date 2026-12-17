import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";

import { CoachRow } from "@/components/app/cards";
import { Avatar, Bar, Btn, Dock, Icon, RankLadder, Screen, SectionTitle, T, TopBar } from "@/components/app/ui";
import { coachesFor, skill as findSkill } from "@/lib/app/data";
import { fa, grouped } from "@/lib/app/fa";
import { RANK_XP, RANKS, rankProgress, type RankIndex } from "@/lib/app/levels";
import { useStore } from "@/lib/app/store";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const RECENT = [
  ["سارا م.", 94, 1],
  ["علی ب.", 91, 2],
  ["مینا ش.", 88, 2],
] as const;

export default function SkillScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const s = findSkill(id);
  const xp = useStore((st) => st.xp[id] ?? 0);
  if (!s) {
    return (
      <Screen>
        <TopBar title="مهارت" />
        <T className="px-margin text-muted-foreground">این مهارت پیدا نشد.</T>
      </Screen>
    );
  }
  const p = rankProgress(xp);
  const coaches = coachesFor(s.id);
  return (
    <Screen>
      <TopBar />
      <ScrollView contentContainerStyle={[readable, { paddingBottom: 32 }]}>
        <View className="px-margin">
          <View className="flex-row items-center gap-item">
            <Icon name={s.icon} android={s.android} size={28} color={colors.primary} />
            <T className="flex-1 font-fax text-[28px]" style={{ lineHeight: 44 }}>
              {s.title}
            </T>
          </View>
          <T className="mt-inline text-muted-foreground">
            {grouped(s.learners)} یادگیرنده، {fa(coaches.filter((c) => c.online).length)} مربی آنلاین
          </T>
        </View>

        <View className="mt-group px-margin">
          <T className="mb-item font-fab text-[17px]">مسیر پیشرفت</T>
          {[4, 3, 2, 1, 0].map((i) => {
            const rank = i as RankIndex;
            const reached = xp > 0 && p.rank >= rank;
            const current = xp > 0 && p.rank === rank;
            return (
              <View key={i} className={cn("flex-row gap-inset rounded-control px-item py-item", current && "bg-card")}>
                <View className="w-[36px] items-center pt-inline">
                  <RankLadder rank={rank} size={22} color={reached ? colors.gold : colors.mutedForeground} />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-baseline justify-between">
                    <T className={cn("font-fab text-[15px]", !reached && "text-muted-foreground")}>{RANKS[rank]}</T>
                    <T className="text-[13px] text-muted-foreground">{fa(RANK_XP[rank])} امتیاز</T>
                  </View>
                  <T className="mt-inline text-[13px] text-muted-foreground">{s.steps[i]}</T>
                  {current ? (
                    <View className="mt-item">
                      <Bar share={p.share} />
                      <T className="mt-stack text-[13px]">{p.next ? `${fa(p.toNext)} امتیاز تا ${p.next}` : "به بالاترین پله رسیده‌ای"}</T>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>

        <View className="mt-group">
          <SectionTitle title="مربی‌های برتر" />
          {coaches.map((c, i) => (
            <CoachRow key={c.id} coach={c} skillId={s.id} last={i === coaches.length - 1} />
          ))}
        </View>

        {coaches[0] ? (
          <View className="mt-group">
            <SectionTitle title="جلسه‌های موفق اخیر" />
            {RECENT.map(([by, quality, days], i) => (
              <View key={by} className="min-h-[56px] flex-row items-center gap-item px-margin">
                <Avatar name={by} size={36} />
                <T className="flex-1 text-[15px]">
                  {by} با {coaches[i % coaches.length].name}
                </T>
                <T className="text-[13px] text-muted-foreground">
                  کیفیت {fa(quality)}، {fa(days)} روز پیش
                </T>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
      <Dock>
        <Btn label="الان یاد بگیر" icon="bolt.fill" className="flex-1" onPress={() => router.push(`/match?mode=learn&skill=${s.id}`)} />
      </Dock>
    </Screen>
  );
}
