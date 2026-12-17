import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Bar, Btn, Chip, Dock, Icon, RankLadder, Screen, T, TopBar } from "@/components/app/ui";
import { ProgressRing } from "@/components/native";
import { RatingInput } from "@/components/ui/RatingInput";
import { partnerName, skill, TIPS } from "@/lib/app/data";
import { RELEASE_QUALITY } from "@/lib/app/escrow";
import { fa, grouped, toman } from "@/lib/app/fa";
import { RANKS, rankProgress } from "@/lib/app/levels";
import { confirmSession, findSession, useStore, type Session } from "@/lib/app/store";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

/** The session's story, written from what happened in it. */
function summarize(s: Session, partner: string, title: string) {
  const done = s.goals.filter((g) => g.done);
  const left = s.goals.filter((g) => !g.done);
  const minutes = Math.max(1, Math.round(((s.endedAt ?? 0) - (s.startedAt ?? 0)) / 60000));
  const role = s.role === "learn" ? `با ${partner} ${title} کار کردی` : `به ${partner} ${title} درس دادی`;
  const goals = s.goals.length === 0 ? "" : left.length === 0 ? (done.length === 1 ? " و به هدف جلسه رسیدی" : ` و به هر ${fa(done.length)} هدف جلسه رسیدی`) : done.length === 0 ? " و هدف‌های جلسه برای دفعهٔ بعد ماند" : ` و به ${fa(done.length)} هدف از ${fa(s.goals.length)} هدف رسیدی`;
  const text = `${fa(minutes)} دقیقه ${role}${goals}.`;
  const noteLines = s.notes.split("\n").map((l) => l.trim()).filter(Boolean);
  const takeaways = [...done.map((g) => g.text), ...noteLines].slice(0, 5);
  if (s.code.trim()) takeaways.push(`${fa(s.code.trim().split("\n").length)} خط کد نوشته شد`);
  if (s.board.length) takeaways.push("روی تخته کار شد");
  const next = left[0]?.text ?? skill(s.skillId)?.steps[Math.min(4, rankProgress(0).rank + 1)] ?? "";
  return { text, takeaways, next: left[0] ? `جلسهٔ بعد: ${next}` : "" };
}

export default function Summary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const s = useStore((st) => findSession(st, id));
  const xpNow = useStore((st) => (s ? (st.xp[s.skillId] ?? 0) : 0));
  const balance = useStore((st) => st.wallet.balance);
  const [rating, setRating] = useState(s?.rating ?? 5);
  const [tip, setTip] = useState(0);

  if (!s || (s.status !== "awaiting" && s.status !== "done")) {
    return (
      <Screen>
        <TopBar title="خلاصهٔ جلسه" />
        <T className="px-margin text-muted-foreground">خلاصه بعد از پایان جلسه این‌جا می‌آید.</T>
      </Screen>
    );
  }
  const partner = partnerName(s.partnerId);
  const title = skill(s.skillId)?.title ?? "";
  const quality = s.quality ?? 0;
  const passed = quality >= RELEASE_QUALITY;
  const sum = summarize(s, partner, title);
  const awaiting = s.status === "awaiting";
  const p = rankProgress(xpNow);
  const tipTooBig = tip > balance;

  const outcomeLine =
    s.role === "teach"
      ? `${toman(Math.round(s.price * 0.9))} به کیف پولت رسید.`
      : s.outcome === "released"
        ? `${toman(s.price)} از امانت به ${partner} پرداخت شد${s.tip ? `، با ${toman(s.tip)} انعام` : ""}.`
        : s.outcome === "refunded"
          ? `${toman(s.price)} از امانت به کیف پولت برگشت.`
          : `نظر تو و سنجش کیفیت یکی نبود. ${toman(s.price)} در امانت می‌ماند تا پشتیبانی بررسی کند.`;

  return (
    <Screen>
      <TopBar title={awaiting ? "جلسه تمام شد" : "رسید جلسه"} onBack={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
      <ScrollView contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: 32 }]}>
        <View className="flex-row items-center gap-inset">
          <ProgressRing progress={quality / 100} size={96} label={fa(quality)} color={passed ? colors.live : colors.gold} accessibilityLabel={`کیفیت جلسه ${quality} از ۱۰۰`} />
          <View className="flex-1">
            <T className="font-fax text-[22px]" style={{ lineHeight: 36 }}>
              {title}
            </T>
            <T className="text-muted-foreground">با {partner}</T>
            <T className="mt-stack text-[13px]" style={{ color: passed ? colors.live : colors.gold }}>
              {passed ? "کیفیت جلسه تأیید شد" : `کیفیت کمتر از حد پرداخت (${fa(RELEASE_QUALITY)}) است`}
            </T>
          </View>
        </View>

        <View className="mt-group">
          <View className="mb-item flex-row items-center gap-stack">
            <Icon name="sparkles" size={18} color={colors.gold} />
            <T className="font-fab text-[17px]">خلاصهٔ جلسه</T>
          </View>
          <T style={{ lineHeight: 28 }}>{sum.text}</T>
          {sum.takeaways.map((t) => (
            <View key={t} className="mt-stack flex-row items-start gap-stack">
              <Icon name="checkmark" size={18} color={colors.live} />
              <T className="flex-1">{t}</T>
            </View>
          ))}
          {sum.next ? <T className="mt-item text-muted-foreground">{sum.next}</T> : null}
        </View>

        {awaiting ? (
          <>
            <View className="mt-group">
              <T className="mb-item font-fab text-[17px]">{s.role === "learn" ? `به ${partner} چه امتیازی می‌دهی؟` : "جلسه چطور بود؟"}</T>
              <View style={{ direction: "ltr", alignItems: "center" }}>
                <RatingInput value={rating} onChange={setRating} accessibilityLabel="امتیاز جلسه" size={36} tint={colors.gold} describe={(v) => `${v} از ۵ ستاره`} />
              </View>
            </View>
            {s.role === "learn" ? (
              <View className="mt-group">
                <T className="mb-item font-fab text-[17px]">انعام</T>
                <View className="flex-row flex-wrap gap-stack">
                  <Chip label="بدون انعام" selected={tip === 0} onPress={() => setTip(0)} />
                  {TIPS.map((t) => (
                    <Chip key={t} label={grouped(t)} selected={tip === t} onPress={() => setTip(t)} />
                  ))}
                </View>
                {tipTooBig ? <T className="mt-stack text-[13px] text-destructive">موجودی‌ات برای این انعام کافی نیست.</T> : null}
                <View className="mt-group flex-row items-start gap-stack">
                  <Icon name="lock" size={18} color={colors.gold} />
                  <T className="flex-1 text-[13px] text-muted-foreground" style={{ lineHeight: 22 }}>
                    {toman(s.price)} در امانت است. با تأیید تو {passed ? `به ${partner} پرداخت می‌شود` : "و چون کیفیت پایین بود، پرونده به بررسی می‌رود"}؛ اگر راضی نبودی، {passed ? "پرونده به بررسی می‌رود" : "به کیف پولت برمی‌گردد"}.
                  </T>
                </View>
              </View>
            ) : null}
          </>
        ) : (
          <Animated.View entering={FadeInDown.springify().dampingRatio(1).duration(400)}>
            <View className="mt-group">
            <T style={{ lineHeight: 28 }}>{outcomeLine}</T>
            {(s.xp ?? 0) > 0 ? (
              <View className="mt-group flex-row items-center gap-inset rounded-card bg-card p-inset">
                <RankLadder rank={p.rank} size={44} />
                <View className="flex-1">
                  <T className="font-fax text-[28px] text-gold" style={{ lineHeight: 44 }}>
                    +{fa(s.xp ?? 0)} امتیاز
                  </T>
                  <T className="mb-stack text-[13px] text-muted-foreground">{p.next ? `${RANKS[p.rank]}، ${fa(p.toNext)} امتیاز تا ${p.next}` : RANKS[p.rank]}</T>
                  <Bar share={p.share} />
                </View>
              </View>
            ) : null}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {awaiting ? (
        <Dock>
          {s.role === "learn" ? (
            <Btn
              label="راضی نبودم"
              kind="quiet"
              onPress={() => {
                confirmSession(id, false, rating, 0);
              }}
            />
          ) : null}
          <Btn
            label={s.role === "learn" ? "تأیید می‌کنم" : "ثبت و دریافت درآمد"}
            className="flex-1"
            disabled={tipTooBig}
            onPress={() => {
              confirmSession(id, true, rating, tip);
              success();
            }}
          />
        </Dock>
      ) : (
        <Dock>
          <Btn label="خانه" kind="quiet" onPress={() => router.replace("/")} />
          <Btn label={s.role === "learn" ? "جلسهٔ بعدی با همین مربی" : "تدریس دوباره"} className="flex-1" onPress={() => router.replace(s.role === "learn" && s.partnerId.startsWith("c") ? `/book/${s.partnerId}` : "/match?mode=teach")} />
        </Dock>
      )}
    </Screen>
  );
}
