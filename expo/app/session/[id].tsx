import { LinearGradient } from "expo-linear-gradient";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar, Bar, Btn, Dock, Icon, Screen, Segments, T, TopBar } from "@/components/app/ui";
import { Whiteboard } from "@/components/app/Whiteboard";
import { LiveTime, useNow } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { partnerName, skill } from "@/lib/app/data";
import { RELEASE_QUALITY } from "@/lib/app/escrow";
import { clock, fa, relativeDay, toman } from "@/lib/app/fa";
import { cancelSession, endSession, findSession, liveQuality, startSession, updateSession, useStore } from "@/lib/app/store";
import { impact, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Tool = "goals" | "board" | "code" | "notes";

export default function SessionRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const s = useStore((st) => findSession(st, id));
  const [tool, setTool] = useState<Tool>("goals");
  const [newGoal, setNewGoal] = useState("");
  const [sure, setSure] = useState(false);
  const now = useNow("minute");
  const setBoard = useCallback((board: string[]) => updateSession(id, { board }), [id]);

  if (!s || s.status === "cancelled") {
    return (
      <Screen>
        <TopBar title="جلسه" />
        <T className="px-margin text-muted-foreground">این جلسه دیگر در دسترس نیست.</T>
      </Screen>
    );
  }
  const partner = partnerName(s.partnerId);
  const title = skill(s.skillId)?.title ?? "";

  const goals = (
    <View>
      {s.goals.map((g, i) => (
        <Pressable
          key={`${g.text}-${i}`}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: g.done }}
          onPress={() => {
            tick();
            updateSession(id, { goals: s.goals.map((x, j) => (j === i ? { ...x, done: !x.done } : x)) });
          }}
          className="min-h-[52px] flex-row items-center gap-item active:opacity-70"
        >
          <Icon name={g.done ? "checkmark.circle.fill" : "circle"} android={g.done ? "check_circle" : "radio_button_unchecked"} size={24} color={g.done ? colors.live : colors.mutedForeground} />
          <T className={cn("flex-1 text-[16px]", g.done && "text-muted-foreground")} style={g.done ? { textDecorationLine: "line-through" } : undefined}>
            {g.text}
          </T>
        </Pressable>
      ))}
      <View className="mt-stack flex-row gap-stack">
        <Input value={newGoal} onChangeText={setNewGoal} placeholder="هدف تازه" className="flex-1 text-right font-fa text-[15px]" returnKeyType="done" accessibilityLabel="هدف تازه" />
        <Btn
          label="افزودن"
          kind="tinted"
          disabled={!newGoal.trim()}
          onPress={() => {
            updateSession(id, { goals: [...s.goals, { text: newGoal.trim(), done: false }] });
            setNewGoal("");
          }}
        />
      </View>
    </View>
  );

  // Before it starts: the lobby.
  if (s.status === "scheduled") {
    return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <Screen>
          <TopBar title="جلسهٔ رزروشده" />
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: 32 }]}>
            <View className="items-center gap-item pt-inset">
              <Avatar name={partner} size={96} />
              <T className="font-fax text-[22px]">
                {title} با {partner}
              </T>
              <T className="text-muted-foreground">
                {relativeDay(s.at)} ساعت {clock(s.at)}، {fa(s.minutes)} دقیقه
              </T>
            </View>
            <T className="mb-stack mt-group font-fab text-[17px]">هدف‌های جلسه</T>
            {goals}
            {s.role === "learn" ? (
              <View className="mt-group flex-row items-start gap-stack">
                <Icon name="lock" size={18} color={colors.gold} />
                <T className="flex-1 text-[13px] text-muted-foreground" style={{ lineHeight: 22 }}>
                  {toman(s.price)} در امانت است. اگر لغو کنی، همان لحظه به کیف پولت برمی‌گردد.
                </T>
              </View>
            ) : null}
            <Btn
              label={sure ? "مطمئنم، لغو کن" : "لغو جلسه"}
              kind="danger"
              className="mt-group"
              onPress={() => {
                if (!sure) return setSure(true);
                cancelSession(id);
                toast.show({ message: s.role === "learn" ? `لغو شد، ${toman(s.price)} برگشت` : "جلسه لغو شد" });
                router.back();
              }}
            />
          </ScrollView>
          <Dock>
            <Btn
              label="ورود به جلسه"
              icon="video.fill"
              className="flex-1"
              onPress={() => {
                impact();
                startSession(id);
              }}
            />
          </Dock>
        </Screen>
      </KeyboardAvoidingView>
    );
  }

  if (s.status !== "live") {
    return <Redirect href={`/summary/${id}`} />;
  }

  const quality = liveQuality(s, now.getTime());
  const started = new Date(s.startedAt ?? Date.now());
  const media: [string, string, string][] = [
    ["mic.slash", "mic_off", "میکروفون"],
    ["video", "videocam_off", "دوربین"],
    ["iphone", "screen_share", "اشتراک صفحه"],
  ];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Screen>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { paddingBottom: 24 }]}>
          {/* The stage: who you are with, how long it has run, and how the session is going. */}
          <View style={{ paddingTop: insets.top + 8 }} className="overflow-hidden rounded-b-hero bg-card pb-inset">
            <LinearGradient colors={[colors.secondary, colors.card]} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }} />
            <View className="flex-row items-center justify-between px-margin">
              <View className="flex-row items-center gap-stack">
                <View className="h-[8px] w-[8px] rounded-full bg-live" />
                <LiveTime date={started} format="timer" size={17} weight="bold" color={colors.foreground} />
                <T className="text-[13px] text-muted-foreground">از {fa(s.minutes)} دقیقه</T>
              </View>
              <T className="font-fam text-[13px] text-muted-foreground">{title}</T>
            </View>
            <View className="items-center gap-stack py-group">
              <Avatar name={partner} size={112} online />
              <T className="font-fax text-[22px]">{partner}</T>
              <T className="px-margin text-center text-[13px] text-muted-foreground">تماس تصویری هنوز وصل نشده است؛ ابزارهای جلسه کار می‌کنند.</T>
            </View>
            <View className="flex-row justify-center gap-inset">
              {media.map(([icon, android, label]) => (
                <View key={label} accessibilityLabel={`${label}، در دسترس نیست`} accessibilityState={{ disabled: true }} className="items-center gap-inline opacity-40">
                  <View className="h-[52px] w-[52px] items-center justify-center rounded-full bg-secondary">
                    <Icon name={icon} android={android} size={22} />
                  </View>
                  <T className="text-[11px]">{label}</T>
                </View>
              ))}
            </View>
            <View className="mt-inset px-margin">
              <View className="flex-row items-center justify-between">
                <T className="text-[13px] text-muted-foreground">کیفیت جلسه تا این‌جا</T>
                <T className="font-fab text-[15px]" style={{ color: quality >= RELEASE_QUALITY ? colors.live : colors.gold, fontVariant: ["tabular-nums"] }}>
                  {fa(quality)}
                </T>
              </View>
              <View className="mt-stack">
                <Bar share={quality / 100} color={quality >= RELEASE_QUALITY ? colors.live : colors.gold} />
              </View>
            </View>
          </View>

          <View className="px-margin pt-inset">
            <Segments<Tool>
              options={[
                { label: "هدف‌ها", value: "goals" },
                { label: "تخته", value: "board" },
                { label: "کد", value: "code" },
                { label: "یادداشت", value: "notes" },
              ]}
              value={tool}
              onChange={setTool}
            />
            <View className="mt-inset">
              {tool === "goals" ? goals : null}
              {tool === "board" ? <Whiteboard strokes={s.board} onChange={setBoard} /> : null}
              {tool === "code" ? (
                <TextInput
                  value={s.code}
                  onChangeText={(code) => updateSession(id, { code })}
                  multiline
                  autoCapitalize="none"
                  autoCorrect={false}
                  spellCheck={false}
                  placeholder={"# کد را این‌جا بنویس\nprint('salam')"}
                  placeholderTextColor={colors.mutedForeground}
                  accessibilityLabel="ویرایشگر کد"
                  className="min-h-[260px] rounded-card bg-card p-inset text-[14px] text-foreground"
                  style={{ fontFamily: Platform.select({ android: "monospace", default: "Menlo, monospace" }), textAlign: "left", writingDirection: "ltr", textAlignVertical: "top", direction: "ltr" }}
                />
              ) : null}
              {tool === "notes" ? (
                <TextInput
                  value={s.notes}
                  onChangeText={(notes) => updateSession(id, { notes })}
                  multiline
                  placeholder="هر نکته را در یک خط بنویس؛ در خلاصهٔ جلسه می‌آید."
                  placeholderTextColor={colors.mutedForeground}
                  accessibilityLabel="یادداشت جلسه"
                  className="min-h-[260px] rounded-card bg-card p-inset text-right font-fa text-[15px] text-foreground"
                  style={{ textAlignVertical: "top", lineHeight: 26 }}
                />
              ) : null}
            </View>
          </View>
        </ScrollView>
        <Dock>
          <Btn label="بعداً برمی‌گردم" kind="quiet" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
          <Btn
            label="پایان جلسه"
            kind="danger"
            icon="phone"
            android="call_end"
            className="flex-1"
            onPress={() => {
              impact();
              endSession(id);
              router.replace(`/summary/${id}`);
            }}
          />
        </Dock>
      </Screen>
    </KeyboardAvoidingView>
  );
}
