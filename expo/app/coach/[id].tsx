import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";

import { Avatar, Btn, Dock, Icon, RankTag, Row, Screen, SectionTitle, Stars, T, TopBar } from "@/components/app/ui";
import { coach as findCoach, skill } from "@/lib/app/data";
import { fa, grouped, toman } from "@/lib/app/fa";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

export default function CoachScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const c = findCoach(id);
  if (!c) {
    return (
      <Screen>
        <TopBar title="مربی" />
        <T className="px-margin text-muted-foreground">این مربی پیدا نشد.</T>
      </Screen>
    );
  }
  const skills = Object.entries(c.skills).sort((a, b) => b[1] - a[1]);
  return (
    <Screen>
      <TopBar />
      <ScrollView contentContainerStyle={[readable, { paddingBottom: 32 }]}>
        <View className="flex-row items-center gap-inset px-margin">
          <Avatar name={c.name} size={84} online={c.online} />
          <View className="flex-1">
            <T className="font-fax text-[22px]" style={{ lineHeight: 36 }}>
              {c.name}
            </T>
            <T className="text-[13px] text-muted-foreground">{c.headline}</T>
            <View className="mt-stack flex-row items-center gap-item">
              <Stars value={c.rating} />
              <T className="text-[13px]" style={{ color: c.online ? colors.live : colors.mutedForeground }}>
                {c.online ? "آنلاین" : "آفلاین"}، {c.city}
              </T>
            </View>
          </View>
        </View>

        <View className="mt-group flex-row px-margin">
          {[
            [fa(c.trust), "امتیاز اعتماد"],
            [grouped(c.sessions), "جلسه"],
            [grouped(c.hours), "ساعت تدریس"],
            [`${fa(Math.round(c.successRate * 100))}٪`, "جلسهٔ موفق"],
          ].map(([value, label]) => (
            <View key={label} className="flex-1">
              <T className="font-fax text-[17px]" style={{ fontVariant: ["tabular-nums"] }}>
                {value}
              </T>
              <T className="text-[11px] text-muted-foreground">{label}</T>
            </View>
          ))}
        </View>

        <View className="mt-group">
          <SectionTitle title="تدریس می‌کند" />
          {skills.map(([sid, rank], i) => (
            <Row key={sid} onPress={() => router.push(`/skill/${sid}`)} title={skill(sid)?.title ?? sid} trailing={<RankTag rank={rank} />} last={i === skills.length - 1} />
          ))}
        </View>

        <View className="mt-group px-margin">
          <View className="mb-item flex-row items-center gap-stack">
            <Icon name="sparkles" size={18} color={colors.gold} />
            <T className="font-fab text-[17px]">سبک تدریس</T>
          </View>
          <T style={{ lineHeight: 26 }}>{c.style}</T>
          <View className="mt-inset flex-row flex-wrap gap-stack">
            {c.badges.map((b) => (
              <View key={b} className="min-h-[32px] justify-center rounded-full bg-gold/20 px-item">
                <T className="font-fam text-[13px]">{b}</T>
              </View>
            ))}
          </View>
        </View>

        <View className="mt-group">
          <SectionTitle title="نظر یادگیرنده‌ها" />
          {c.reviews.map((r, i) => (
            <Row key={r.by} leading={<Avatar name={r.by} size={36} />} title={r.text} detail={`${r.by}، ${fa(r.daysAgo)} روز پیش`} trailing={<Stars value={r.stars} />} last={i === c.reviews.length - 1} />
          ))}
        </View>
      </ScrollView>
      <Dock>
        <View className="justify-center">
          <T className="font-fab text-[15px]">{toman(c.price)}</T>
          <T className="text-[11px] text-muted-foreground">هر ۳۰ دقیقه</T>
        </View>
        <Btn label="رزرو" kind={c.online ? "tinted" : "primary"} className="flex-1" onPress={() => router.push(`/book/${c.id}`)} />
        {c.online ? <Btn label="شروع فوری" className="flex-1" onPress={() => router.push(`/match?mode=learn&coach=${c.id}`)} /> : null}
      </Dock>
    </Screen>
  );
}
