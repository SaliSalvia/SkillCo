import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";

import { Avatar, Btn, Chip, Dock, Icon, RankTag, Screen, Segments, Stars, T, TopBar } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { COACHES, LEARNERS, skill, SKILLS, type Coach } from "@/lib/app/data";
import { fa, toman } from "@/lib/app/fa";
import { rankIndex } from "@/lib/app/levels";
import { rankCandidates } from "@/lib/app/matching";
import { book, useStore } from "@/lib/app/store";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useReduceMotion } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

function Pulse() {
  const colors = useThemeColors();
  const reduce = useReduceMotion();
  return (
    <View className="flex-row items-end" style={{ gap: 8, height: 72, direction: "ltr" }} accessibilityLabel="در حال جست‌وجو">
      {[0, 1, 2, 3, 4].map((i) => (
        <Step key={i} index={i} color={colors.gold} still={reduce} />
      ))}
    </View>
  );
}

function Step({ index, color, still }: { index: number; color: string; still: boolean }) {
  const lit = useSharedValue(still ? 1 : 0.25);
  useEffect(() => {
    if (still) return;
    lit.value = withDelay(index * 140, withRepeat(withSequence(withTiming(1, { duration: 320 }), withTiming(0.25, { duration: 520 })), -1));
  }, [index, lit, still]);
  const style = useAnimatedStyle(() => ({ opacity: lit.value }));
  return <Animated.View style={[{ width: 14, height: 72 * (0.36 + index * 0.16), borderRadius: 7, backgroundColor: color }, style]} />;
}

export default function Match() {
  const params = useLocalSearchParams<{ mode?: string; skill?: string; coach?: string }>();
  const colors = useThemeColors();
  const state = useStore((s) => s);
  const fixedCoach = COACHES.find((c) => c.id === params.coach);
  const [mode, setMode] = useState<"learn" | "teach">(params.mode === "teach" ? "teach" : "learn");
  const teachable = useMemo(() => Object.entries(state.xp).filter(([id, xp]) => skill(id) && rankIndex(xp) >= 1).map(([id]) => id), [state.xp]);
  const choices = useMemo(() => {
    if (fixedCoach) return Object.keys(fixedCoach.skills);
    if (mode === "teach") return teachable;
    const mine = [...new Set([...state.interests, ...Object.keys(state.xp)])].filter((id) => skill(id));
    return [...mine, ...SKILLS.map((s) => s.id).filter((id) => !mine.includes(id))];
  }, [fixedCoach, mode, state.interests, state.xp, teachable]);
  const [skillId, setSkillId] = useState(params.skill && choices.includes(params.skill) ? params.skill : (choices[0] ?? ""));
  useEffect(() => {
    if (!choices.includes(skillId)) setSkillId(choices[0] ?? "");
  }, [choices, skillId]);
  const [minutes, setMinutes] = useState<"15" | "30" | "45">("30");
  const myRank = rankIndex(state.xp[skillId] ?? 0);
  const suggested = skill(skillId)?.steps[myRank] ?? "";
  const [goal, setGoal] = useState("");
  const [phase, setPhase] = useState<"ask" | "search" | "found" | "none">("ask");
  const [pick, setPick] = useState(0);

  const matches = useMemo(() => {
    if (fixedCoach) return [{ coach: fixedCoach, score: 100 }];
    return rankCandidates(COACHES, { skillId, learnerRank: myRank, language: "fa" }, true);
  }, [fixedCoach, myRank, skillId]);
  const learner = LEARNERS[(skillId.length + Number(minutes)) % LEARNERS.length];

  useEffect(() => {
    if (phase !== "search") return;
    const t = setTimeout(() => {
      const ok = mode === "teach" || matches.length > 0;
      setPhase(ok ? "found" : "none");
      if (ok) success();
    }, 1600);
    return () => clearTimeout(t);
  }, [matches.length, mode, phase]);

  const chosen: Coach | undefined = matches[pick]?.coach;
  const price = mode === "learn" ? Math.round(((chosen?.price ?? 0) * Number(minutes)) / 30) : Math.round((140000 * Number(minutes)) / 30);
  const short = mode === "learn" ? Math.max(0, price - state.wallet.balance) : 0;
  const goals = [goal.trim() || suggested];

  const start = () => {
    if (short > 0) return router.push(`/topup?need=${short}`);
    const res = book({ partnerId: mode === "learn" ? chosen!.id : learner.id, skillId, role: mode, at: Date.now(), minutes: Number(minutes), price, goals, live: true });
    if (!res.ok) return router.push(`/topup?need=${res.short}`);
    router.replace(`/session/${res.id}`);
  };

  if (phase === "search") {
    return (
      <Screen>
        <TopBar onBack={() => setPhase("ask")} />
        <View className="flex-1 items-center justify-center gap-group px-margin">
          <Pulse />
          <View className="items-center gap-stack">
            <T className="text-center font-fax text-[22px]">{mode === "learn" ? "دنبال بهترین مربی آنلاین…" : "دنبال یادگیرنده‌ای که الان آماده است…"}</T>
            <T className="text-center text-muted-foreground">{skill(skillId)?.title}، سطح، امتیاز و زبان را می‌سنجیم</T>
          </View>
        </View>
      </Screen>
    );
  }

  if (phase === "found" || phase === "none") {
    return (
      <Screen>
        <TopBar onBack={() => setPhase("ask")} title={phase === "found" ? "پیدا شد" : ""} />
        <ScrollView contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: 32 }]}>
          {phase === "none" ? (
            <View className="gap-inset pt-group">
              <T className="font-fax text-[22px]">الان مربی آنلاینی برای {skill(skillId)?.title} نیست</T>
              <T className="text-muted-foreground">می‌توانی با یکی از مربی‌های این مهارت زمان رزرو کنی.</T>
              <Btn label="دیدن مربی‌ها و رزرو" onPress={() => router.replace(`/skill/${skillId}`)} />
            </View>
          ) : mode === "learn" && chosen ? (
            <Animated.View entering={FadeIn.duration(200)}>
              <View className="items-center gap-item pt-inset">
                <Avatar name={chosen.name} size={104} online />
                <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                  {chosen.name}
                </T>
                <T className="text-center text-muted-foreground">{chosen.headline}</T>
                <View className="flex-row items-center gap-inset">
                  <Stars value={chosen.rating} />
                  <RankTag rank={chosen.skills[skillId]} />
                </View>
              </View>
              {!fixedCoach ? (
                <View className="mt-group gap-item">
                  <T className="font-fab text-[17px]">{fa(matches[pick].score)}٪ هماهنگ با تو</T>
                  {[
                    `${fa(chosen.skills[skillId] - myRank)} پله بالاتر از سطح تو`,
                    `${fa(Math.round(chosen.successRate * 100))}٪ جلسه‌هایش موفق بوده`,
                    "همین حالا آنلاین است و فارسی درس می‌دهد",
                  ].map((line) => (
                    <View key={line} className="flex-row items-center gap-stack">
                      <Icon name="checkmark.circle.fill" size={18} color={colors.live} />
                      <T className="flex-1">{line}</T>
                    </View>
                  ))}
                </View>
              ) : null}
              <View className="mt-group rounded-card bg-card p-inset">
                <T className="text-[13px] text-muted-foreground">هدف جلسه</T>
                <T className="mt-inline font-fas">{goals[0]}</T>
                <View className="mt-item flex-row items-start gap-stack">
                  <Icon name="lock" size={18} color={colors.gold} />
                  <T className="flex-1 text-[13px] text-muted-foreground" style={{ lineHeight: 22 }}>
                    {toman(price)} برای {fa(minutes)} دقیقه در امانت می‌ماند و بعد از سنجش کیفیت و تأیید تو به مربی می‌رسد.
                  </T>
                </View>
              </View>
              {matches.length > 1 && pick < matches.length - 1 ? (
                <Btn
                  label="مربی بعدی را نشان بده"
                  kind="quiet"
                  className="mt-item"
                  onPress={() => {
                    tick();
                    setPick(pick + 1);
                  }}
                />
              ) : null}
            </Animated.View>
          ) : (
            <Animated.View entering={FadeIn.duration(200)}>
              <View className="items-center gap-item pt-inset">
              <Avatar name={learner.name} size={104} online />
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                {learner.name}
              </T>
              <T className="text-center text-muted-foreground">
                از {learner.city}، می‌خواهد {skill(skillId)?.title} یاد بگیرد
              </T>
              <View className="mt-inset self-stretch rounded-card bg-card p-inset">
                <T className="text-[13px] text-muted-foreground">هدف جلسه</T>
                <T className="mt-inline font-fas">{goals[0]}</T>
                <T className="mt-item text-[13px] text-muted-foreground" style={{ lineHeight: 22 }}>
                  بعد از جلسهٔ خوب و تأیید یادگیرنده، {toman(Math.round(price * 0.9))} به کیف پولت می‌رسد.
                </T>
              </View>
              </View>
            </Animated.View>
          )}
        </ScrollView>
        {phase === "found" ? (
          <Dock>
            <Btn label={short > 0 ? `افزایش موجودی، ${toman(short)} کم است` : mode === "learn" ? "شروع جلسه" : "پذیرفتن و شروع"} icon={short > 0 ? undefined : "video.fill"} className="flex-1" onPress={start} />
          </Dock>
        ) : null}
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Screen>
        <TopBar title={fixedCoach ? `جلسهٔ فوری با ${fixedCoach.name}` : "جلسهٔ فوری"} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: 32 }]}>
          {!fixedCoach ? <Segments options={[{ label: "یاد می‌گیرم", value: "learn" }, { label: "درس می‌دهم", value: "teach" }]} value={mode} onChange={setMode} /> : null}
          {choices.length === 0 ? (
            <View className="gap-inset pt-group">
              <T className="font-fab text-[17px]">برای تدریس، باید در یک مهارت دست‌کم به سطح «متوسط» برسی.</T>
              <T className="text-muted-foreground">با چند جلسهٔ یادگیری، پله‌ات بالا می‌رود و این‌جا باز می‌شود.</T>
              <Btn label="یاد می‌گیرم" onPress={() => setMode("learn")} />
            </View>
          ) : (
            <>
              <T className="mb-item mt-group font-fab text-[17px]">{mode === "learn" ? "چه مهارتی؟" : "چه چیزی درس می‌دهی؟"}</T>
              <View className="flex-row flex-wrap gap-stack">
                {choices.slice(0, 7).map((id) => (
                  <Chip key={id} label={skill(id)!.title} selected={skillId === id} onPress={() => setSkillId(id)} />
                ))}
              </View>
              <T className="mb-item mt-group font-fab text-[17px]">هدف این جلسه</T>
              <Input value={goal} onChangeText={setGoal} placeholder={suggested} className="text-right font-fa text-[15px]" accessibilityLabel="هدف این جلسه" />
              <T className="mb-item mt-group font-fab text-[17px]">مدت</T>
              <Segments options={[{ label: "۱۵ دقیقه", value: "15" }, { label: "۳۰ دقیقه", value: "30" }, { label: "۴۵ دقیقه", value: "45" }]} value={minutes} onChange={setMinutes} />
            </>
          )}
        </ScrollView>
        {choices.length > 0 ? (
          <Dock>
            <Btn
              label={fixedCoach ? "ادامه" : mode === "learn" ? "مربی پیدا کن" : "یادگیرنده پیدا کن"}
              icon="bolt.fill"
              className="flex-1"
              onPress={() => {
                setPick(0);
                setPhase(fixedCoach ? "found" : "search");
              }}
            />
          </Dock>
        ) : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}
