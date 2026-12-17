import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CoachCard, CoachRow, openSession, SkillRow } from "@/components/app/cards";
import { Avatar, Bar, Btn, Chip, Icon, Screen, SectionTitle, T } from "@/components/app/ui";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Toggle } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { CATEGORIES, COACHES, LEADERS, partnerName, skill, SKILLS } from "@/lib/app/data";
import { clock, fa, grouped, relativeDay } from "@/lib/app/fa";
import { set, stats, useStore } from "@/lib/app/store";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

export default function Discover() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const colors = useThemeColors();
  const toast = useToast();
  const enter = useEntrance("discover");
  const state = useStore((s) => s);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const next = useMemo(
    () =>
      state.sessions.find((s) => s.status === "live" || s.status === "awaiting") ??
      [...state.sessions].filter((s) => s.status === "scheduled").sort((a, b) => a.at - b.at)[0],
    [state.sessions],
  );
  const online = useMemo(() => {
    const mine = COACHES.filter((c) => c.online);
    // Coaches of what the person is learning come first.
    return mine.sort((a, b) => Number(state.interests.some((i) => b.skills[i] !== undefined)) - Number(state.interests.some((i) => a.skills[i] !== undefined)) || b.rating - a.rating);
  }, [state.interests]);
  const trending = useMemo(() => SKILLS.filter((s) => !category || s.category === category).sort((a, b) => b.trend - a.trend), [category]);
  const { challenges } = stats(state);
  const today = challenges[0];
  const cityBoard = LEADERS.filter((l) => l.city === state.city).slice(0, 3);

  const q = query.trim();
  const foundSkills = q ? SKILLS.filter((s) => s.title.includes(q)) : [];
  const foundCoaches = q ? COACHES.filter((c) => c.name.includes(q) || c.headline.includes(q) || Object.keys(c.skills).some((id) => skill(id)?.title.includes(q))) : [];
  const suggestions = state.interests.length ? state.interests.map((id) => skill(id)!).filter(Boolean) : SKILLS.slice(0, 4);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Screen>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { paddingTop: insets.top + 12, paddingBottom: clearance + 32 }]}>
          <View className="flex-row items-center justify-between px-margin">
            <T className="flex-1 text-[13px] text-muted-foreground">
              سلام {state.name.split(" ")[0]}، {state.city}
            </T>
            <Pressable accessibilityRole="button" accessibilityLabel={`کیف پول، ${grouped(state.wallet.balance)} تومان`} onPress={() => router.push("/wallet")} className="min-h-[44px] flex-row items-center gap-stack rounded-full bg-card px-item active:opacity-80">
              <Icon name="wallet" size={18} color={colors.gold} />
              <T className="font-fab text-[13px]" style={{ fontVariant: ["tabular-nums"] }}>
                {grouped(state.wallet.balance)}
              </T>
            </Pressable>
          </View>
          <T className="px-margin font-fax text-[28px]" style={{ lineHeight: 44 }}>
            امروز چه یاد می‌گیری؟
          </T>

          <View className="mt-inset px-margin">
            <Input value={query} onChangeText={setQuery} placeholder="جست‌وجوی مهارت یا مربی" returnKeyType="search" autoCorrect={false} className="rounded-full text-right font-fa text-[15px]" accessibilityLabel="جست‌وجو" />
          </View>

          {q ? (
            <View className="mt-inset">
              {foundSkills.map((s, i) => (
                <SkillRow key={s.id} skill={s} last={i === foundSkills.length - 1 && !foundCoaches.length} />
              ))}
              {foundCoaches.map((c, i) => (
                <CoachRow key={c.id} coach={c} last={i === foundCoaches.length - 1} />
              ))}
              {!foundSkills.length && !foundCoaches.length ? (
                <View className="px-margin pt-inset">
                  <T className="text-muted-foreground">چیزی با «{q}» پیدا نشد. این‌ها را امتحان کن:</T>
                  <View className="mt-item flex-row flex-wrap gap-stack">
                    {suggestions.map((s) => (
                      <Chip key={s.id} label={s.title} onPress={() => setQuery(s.title)} />
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
          ) : (
            <>
              {next ? (
                <Animated.View entering={enter(0)}>
                  <View className="mt-inset px-margin">
                  <Pressable accessibilityRole="button" onPress={() => openSession(next)} className="flex-row items-center gap-item rounded-card bg-card p-inset active:opacity-80">
                    <Avatar name={partnerName(next.partnerId)} size={48} online={next.status === "live"} />
                    <View className="flex-1">
                      <T className="font-fam text-[13px]" style={{ color: next.status === "scheduled" ? colors.mutedForeground : colors.live }}>
                        {next.status === "live" ? "جلسه‌ات در جریان است" : next.status === "awaiting" ? "جلسه تمام شد، منتظر تأیید تو" : `جلسهٔ بعدی، ${relativeDay(next.at)} ${clock(next.at)}`}
                      </T>
                      <T className="mt-inline font-fab text-[17px]">{skill(next.skillId)?.title} با {partnerName(next.partnerId)}</T>
                    </View>
                    <Icon name="chevron.left" size={20} color={colors.mutedForeground} />
                  </Pressable>
                  </View>
                </Animated.View>
              ) : null}

              <Animated.View entering={enter(1)}>
                <View className="mt-inset flex-row gap-item px-margin">
                  <Btn label="الان یاد بگیر" icon="bolt.fill" className="flex-1" onPress={() => router.push("/match?mode=learn")} />
                  <Btn label="الان درس بده" kind="tinted" className="flex-1" onPress={() => router.push("/match?mode=teach")} />
                </View>
              </Animated.View>

              <View className="mt-group">
                <SectionTitle title={`${fa(online.length)} مربی آنلاین`} />
                <FlatList
                  horizontal
                  data={online}
                  keyExtractor={(c) => c.id}
                  renderItem={({ item }) => <CoachCard coach={item} />}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
                />
              </View>

              <View className="mt-group px-margin">
                <View className="rounded-card bg-card px-inset py-stack">
                  <Toggle
                    label="آمادهٔ تدریس هستم"
                    detail={state.available ? "یادگیرنده‌ها تو را آنلاین می‌بینند" : "وقتی روشن باشد، درخواست فوری می‌گیری"}
                    value={state.available}
                    tint={colors.live}
                    onChange={(v) => {
                      tick();
                      set({ available: v });
                      toast.show({ message: v ? "آمادهٔ تدریس شدی" : "دیگر درخواست فوری نمی‌گیری" });
                    }}
                  />
                </View>
              </View>

              <View className="mt-group">
                <SectionTitle title="پرطرفدار در ایران" />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }} className="mb-stack">
                  <Chip label="همه" selected={!category} onPress={() => setCategory(null)} />
                  {CATEGORIES.map((c) => (
                    <Chip key={c.id} label={c.title} icon={c.icon} android={c.android} selected={category === c.id} onPress={() => setCategory(category === c.id ? null : c.id)} />
                  ))}
                </ScrollView>
                {trending.slice(0, 6).map((s, i, all) => (
                  <SkillRow key={s.id} skill={s} last={i === all.length - 1} />
                ))}
              </View>

              <View className="mt-group px-margin">
                <SectionTitle title="چالش امروز" action="همهٔ چالش‌ها" onAction={() => router.push("/progress")} />
              </View>
              <View className="px-margin">
                <View className="rounded-card bg-card p-inset">
                  <View className="flex-row items-center justify-between">
                    <T className="flex-1 font-fas text-[15px]">{today.title}</T>
                    <T className="font-fab text-[13px] text-gold">+{fa(today.xp)} امتیاز</T>
                  </View>
                  <View className="mt-item">
                    <Bar share={today.value / today.goal} />
                  </View>
                  <T className="mt-stack text-[13px] text-muted-foreground">
                    {today.value >= today.goal ? "انجام شد" : `${fa(today.value)} از ${fa(today.goal)} ${today.unit}`}
                  </T>
                </View>
              </View>

              <View className="mt-group">
                <SectionTitle title={`برترین‌های ${state.city}`} action="جدول کامل" onAction={() => router.push("/progress")} />
                {cityBoard.map((l, i) => (
                  <View key={l.name} className="min-h-[56px] flex-row items-center gap-item px-margin">
                    <T className="w-[24px] text-center font-fax text-[17px] text-gold">{fa(i + 1)}</T>
                    <Avatar name={l.name} size={36} />
                    <T className="flex-1 font-fas">{l.name}</T>
                    <T className="font-fam text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                      {grouped(l.xp)}
                    </T>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </Screen>
    </KeyboardAvoidingView>
  );
}
