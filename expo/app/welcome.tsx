import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn, Chip, RankLadder, Screen, T, TopBar } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { CITIES, SKILLS, skill } from "@/lib/app/data";
import { fa, latin, normalizePhone, prettyPhone } from "@/lib/app/fa";
import { RANKS, RANK_XP, type RankIndex } from "@/lib/app/levels";
import { get, set } from "@/lib/app/store";
import { tick, success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { cn } from "@/lib/utils";

type Step = "intro" | "interests" | "level" | "you" | "phone" | "code";
const ORDER: Step[] = ["intro", "interests", "level", "you", "phone", "code"];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>("intro");
  const [interests, setInterests] = useState<string[]>([]);
  const [levels, setLevels] = useState<Record<string, RankIndex>>({});
  const [name, setName] = useState("");
  const [city, setCity] = useState<string>("تهران");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const sent = useMemo(() => String(10000 + Math.floor(Math.random() * 89999)), []);

  const back = () => setStep(ORDER[Math.max(0, ORDER.indexOf(step) - 1)]);
  const finish = (verifiedPhone: string) => {
    const xp = { ...get().xp };
    // Their own placement never lowers what is already counted for a skill.
    for (const id of interests) xp[id] = Math.max(xp[id] ?? 0, RANK_XP[levels[id] ?? 0]);
    set({ onboarded: true, interests, name: name.trim() || "دوست مهارت‌یار", city, phone: verifiedPhone, xp });
    success();
    router.replace("/");
  };

  if (step === "intro") {
    return (
      <Screen style={{ backgroundColor: "#070c1f" }}>
        <Image source={require("../assets/welcome.jpg")} contentFit="cover" contentPosition="top" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "62%" }} accessibilityLabel="دست استاد و شاگرد که با خطی از نور به هم می‌رسند" />
        <LinearGradient colors={["rgba(7,12,31,0)", "#070c1f"]} style={{ position: "absolute", left: 0, right: 0, top: "40%", height: "24%" }} />
        <View className="flex-1 justify-end px-margin" style={[readable, { paddingBottom: insets.bottom + 20 }]}>
          <T className="font-fax text-[44px] text-[#f2b441]" style={{ lineHeight: 64 }}>
            مهارت‌یار
          </T>
          <T className="mt-stack font-fam text-[20px] text-white" style={{ lineHeight: 34 }}>
            هر مهارتی را زنده یاد بگیر، و هر چه بلدی زنده یاد بده.
          </T>
          <View className="mt-group gap-item">
            {[
              ["جلسهٔ زندهٔ تصویری با مربی واقعی", 0],
              ["پولت امانت می‌ماند تا جلسه خوب تمام شود", 2],
              ["از مبتدی تا اسطوره، پله‌پله", 4],
            ].map(([line, rank]) => (
              <View key={line as string} className="flex-row items-center gap-item">
                <RankLadder rank={rank as RankIndex} size={18} color="#f2b441" dim="#2a3152" />
                <T className="flex-1 text-[15px] text-[#c9cde0]">{line as string}</T>
              </View>
            ))}
          </View>
          <Btn label="شروع کنیم" onPress={() => setStep("interests")} className="mt-group bg-[#f2b441]" />
        </View>
      </Screen>
    );
  }

  const stepNo = ORDER.indexOf(step);
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Screen>
        <TopBar onBack={back} title={`گام ${fa(stepNo)} از ${fa(ORDER.length - 1)}`} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: 32 }]}>
          {step === "interests" ? (
            <>
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                چه چیزی می‌خواهی یاد بگیری؟
              </T>
              <T className="mt-stack text-muted-foreground">هر چند تا که دوست داری انتخاب کن.</T>
              <View className="mt-group flex-row flex-wrap gap-stack">
                {SKILLS.map((s) => (
                  <Chip
                    key={s.id}
                    label={s.title}
                    icon={s.icon}
                    android={s.android}
                    selected={interests.includes(s.id)}
                    onPress={() => {
                      tick();
                      setInterests((v) => (v.includes(s.id) ? v.filter((x) => x !== s.id) : [...v, s.id]));
                    }}
                  />
                ))}
              </View>
            </>
          ) : null}

          {step === "level" ? (
            <>
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                الان کجای راهی؟
              </T>
              <T className="mt-stack text-muted-foreground">برای هر مهارت، جمله‌ای را که به تو نزدیک‌تر است انتخاب کن.</T>
              {interests.map((id) => {
                const s = skill(id)!;
                const chosen = levels[id] ?? 0;
                return (
                  <View key={id} className="mt-group">
                    <T className="mb-item font-fab text-[17px]">{s.title}</T>
                    <View className="overflow-hidden rounded-card bg-card">
                      {s.steps.slice(0, 4).map((line, i) => {
                        const selected = chosen === i;
                        return (
                          <Pressable
                            key={line}
                            accessibilityRole="radio"
                            accessibilityState={{ selected }}
                            onPress={() => {
                              tick();
                              setLevels((v) => ({ ...v, [id]: i as RankIndex }));
                            }}
                            className={cn("min-h-[56px] flex-row items-center gap-item px-inset py-stack active:opacity-80", selected && "bg-primary/15")}
                          >
                            <RankLadder rank={i as RankIndex} size={16} />
                            <View className="flex-1">
                              <T className={cn("text-[13px]", selected ? "font-fab text-primary" : "text-muted-foreground")}>{RANKS[i]}</T>
                              <T className="text-[15px]">{i === 0 ? `تازه شروع می‌کنم: ${line}` : `از پس این برمی‌آیم: ${s.steps[i - 1]}`}</T>
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </>
          ) : null}

          {step === "you" ? (
            <>
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                تو را چه صدا کنیم؟
              </T>
              <Input value={name} onChangeText={setName} placeholder="نام و نام خانوادگی" autoComplete="name" textContentType="name" returnKeyType="done" className="mt-group text-right font-fa text-[17px]" />
              <T className="mb-item mt-group font-fab text-[17px]">شهر</T>
              <T className="mb-item text-[13px] text-muted-foreground">برای چالش‌ها و جدول برترین‌های شهرت.</T>
              <View className="flex-row flex-wrap gap-stack">
                {CITIES.map((c) => (
                  <Chip key={c} label={c} selected={city === c} onPress={() => setCity(c)} />
                ))}
              </View>
            </>
          ) : null}

          {step === "phone" ? (
            <>
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                شمارهٔ موبایلت
              </T>
              <T className="mt-stack text-muted-foreground">یک کد تأیید برایت می‌فرستیم.</T>
              <Input
                value={phone}
                onChangeText={(v) => {
                  setPhone(v);
                  setPhoneError("");
                }}
                placeholder="۰۹۱۲ ۱۲۳ ۴۵۶۷"
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                className="mt-group text-center font-fam text-[22px]"
                style={{ direction: "ltr" }}
              />
              {phoneError ? <T className="mt-stack text-[13px] text-destructive">{phoneError}</T> : null}
            </>
          ) : null}

          {step === "code" ? (
            <>
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                کد تأیید
              </T>
              <T className="mt-stack text-muted-foreground">برای {prettyPhone(normalizePhone(phone) ?? "")}</T>
              <View className="mt-group rounded-card bg-card p-inset">
                <T className="text-[13px] text-muted-foreground">ارسال پیامک هنوز وصل نشده است. کد آزمایشی این بار:</T>
                <T className="mt-inline font-fab text-[22px] text-primary" style={{ letterSpacing: 4 }}>
                  {fa(sent)}
                </T>
              </View>
              <Input
                value={code}
                onChangeText={(v) => {
                  setCode(v);
                  setCodeError("");
                }}
                placeholder="— — — — —"
                keyboardType="number-pad"
                autoComplete="sms-otp"
                textContentType="oneTimeCode"
                maxLength={5}
                autoFocus
                className="mt-inset text-center font-fab text-[28px]"
                style={{ letterSpacing: 8, direction: "ltr" }}
              />
              {codeError ? <T className="mt-stack text-[13px] text-destructive">{codeError}</T> : null}
            </>
          ) : null}
        </ScrollView>

        <View className="gap-stack px-margin pt-stack" style={[readable, { paddingBottom: insets.bottom + 16 }]}>
          {step === "interests" ? <Btn label={interests.length ? `ادامه با ${fa(interests.length)} مهارت` : "یک مهارت انتخاب کن"} disabled={!interests.length} onPress={() => setStep("level")} /> : null}
          {step === "level" ? <Btn label="ادامه" onPress={() => setStep("you")} /> : null}
          {step === "you" ? <Btn label="ادامه" onPress={() => setStep("phone")} /> : null}
          {step === "phone" ? (
            <>
              <Btn
                label="دریافت کد"
                onPress={() => {
                  if (!normalizePhone(phone)) return setPhoneError("شمارهٔ موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.");
                  setStep("code");
                }}
              />
              <Btn kind="quiet" label="فعلاً بدون شماره ادامه می‌دهم" onPress={() => finish("")} />
            </>
          ) : null}
          {step === "code" ? (
            <Btn
              label="تأیید و ورود"
              onPress={() => {
                if (latin(code).trim() !== sent) return setCodeError("کد درست نیست. دوباره نگاه کن.");
                finish(normalizePhone(phone) ?? "");
              }}
            />
          ) : null}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
