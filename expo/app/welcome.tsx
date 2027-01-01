import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn, Chip, RankLadder, Screen, T, TopBar } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { CITIES, SKILLS, skill } from "@/lib/app/data";
import { loadProfile, requestCode, verifyCode } from "@/lib/app/account";
import { fa, latin, normalizeEmail, normalizePhone } from "@/lib/app/fa";
import { RANKS, RANK_XP, type RankIndex } from "@/lib/app/levels";
import { get, set } from "@/lib/app/store";
import { tick, success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { cn } from "@/lib/utils";

type Step = "intro" | "interests" | "level" | "you" | "email" | "code";
const ORDER: Step[] = ["intro", "interests", "level", "you", "email", "code"];

export default function Welcome() {
  const insets = useSafeAreaInsets();
  // Opened from the profile tab to sign in: the email step comes first.
  const direct = useLocalSearchParams<{ signin?: string }>().signin === "1";
  const [step, setStep] = useState<Step>(direct ? "email" : "intro");
  /** Someone who says they already have an account: email first, the questions only if no profile is found. */
  const [returning, setReturning] = useState(direct);
  /** The email whose code was accepted; set when the questions come after signing in. */
  const [verified, setVerified] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [levels, setLevels] = useState<Record<string, RankIndex>>({});
  const [name, setName] = useState("");
  const [city, setCity] = useState<string>("تهران");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [busy, setBusy] = useState(false);

  const back = () => {
    if (step === "email" && returning) return direct ? router.back() : (setReturning(false), setStep("intro"));
    if (step === "interests" && verified) return;
    setStep(ORDER[Math.max(0, ORDER.indexOf(step) - 1)]);
  };
  const finish = (account: string) => {
    const xp = { ...get().xp };
    // Their own placement never lowers what is already counted for a skill.
    for (const id of interests) xp[id] = Math.max(xp[id] ?? 0, RANK_XP[levels[id] ?? 0]);
    set({ onboarded: true, interests, name: name.trim() || "دوست مهارت‌یار", city, phone: normalizePhone(phone) ?? "", email: account, xp });
    success();
    router.replace("/");
  };
  /** Leaves the "you" step: the phone number is optional, but a typed one must be a real mobile. */
  const afterYou = () => {
    if (phone.trim() && !normalizePhone(phone)) return setPhoneError("شمارهٔ موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود. می‌توانی خالی بگذاری.");
    if (verified) finish(verified);
    else setStep("email");
  };
  const sendCode = async () => {
    const address = normalizeEmail(email);
    if (!address) return setEmailError("نشانی ایمیل درست نیست. مثل name@example.com");
    setBusy(true);
    const result = await requestCode(address);
    setBusy(false);
    if (!result.ok) return setEmailError(result.message);
    setCode("");
    setCodeError("");
    setStep("code");
  };
  const checkCode = async () => {
    const address = normalizeEmail(email) ?? "";
    const typed = latin(code).replace(/\D/g, "");
    if (typed.length < 6) return setCodeError("کد را کامل وارد کن.");
    setBusy(true);
    const result = await verifyCode(address, typed);
    if (!result.ok) {
      setBusy(false);
      return setCodeError(result.message);
    }
    const saved = await loadProfile();
    setBusy(false);
    if (returning && saved) {
      // The account already has a profile: it is the truth for who this is.
      const xp = { ...get().xp };
      for (const [id, value] of Object.entries(saved.xp)) if (typeof value === "number") xp[id] = value;
      set({ onboarded: true, email: address, name: saved.displayName, city: saved.city || get().city, phone: saved.phone ?? "", interests: saved.interests, xp });
      success();
      return router.replace("/");
    }
    if (returning && get().onboarded) {
      // Already using the app on this phone: the account takes what is here.
      set({ email: address });
      success();
      return router.replace("/");
    }
    if (returning) {
      setVerified(address);
      return setStep("interests");
    }
    finish(address);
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
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setReturning(true);
              setStep("email");
            }}
            className="mt-stack min-h-[48px] items-center justify-center active:opacity-70"
          >
            <T className="font-fas text-[15px] text-white">حساب دارم، وارد می‌شوم</T>
          </Pressable>
        </View>
      </Screen>
    );
  }

  // The questions after a sign-in have no email steps left, so they are not counted.
  const stepNo = ORDER.indexOf(step);
  const title = returning && !verified ? "ورود" : verified ? `گام ${fa(stepNo)} از ${fa(3)}` : `گام ${fa(stepNo)} از ${fa(ORDER.length - 1)}`;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Screen>
        <TopBar onBack={back} title={title} />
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
              <T className="mb-item mt-group font-fab text-[17px]">شمارهٔ موبایل (اختیاری)</T>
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
                className="text-center font-fam text-[17px]"
                style={{ direction: "ltr" }}
              />
              {phoneError ? <T className="mt-stack text-[13px] text-destructive">{phoneError}</T> : null}
            </>
          ) : null}

          {step === "email" ? (
            <>
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                {returning ? "با ایمیلت وارد شو" : "ایمیلت"}
              </T>
              <T className="mt-stack text-muted-foreground">یک کد تأیید به ایمیلت می‌فرستیم.</T>
              <Input
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  setEmailError("");
                }}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="send"
                onSubmitEditing={sendCode}
                accessibilityLabel="ایمیل"
                className="mt-group text-center font-fam text-[19px]"
                style={{ direction: "ltr" }}
              />
              {emailError ? <T className="mt-stack text-[13px] text-destructive">{emailError}</T> : null}
            </>
          ) : null}

          {step === "code" ? (
            <>
              <T className="font-fax text-[28px]" style={{ lineHeight: 44 }}>
                کد تأیید
              </T>
              <T className="mt-stack text-muted-foreground">کدی را که به این نشانی فرستادیم وارد کن. اگر نیامد، پوشهٔ هرزنامه را هم ببین.</T>
              <T className="mt-inline font-fam text-[15px]" style={{ direction: "ltr", textAlign: "right" }}>
                {normalizeEmail(email) ?? ""}
              </T>
              <Input
                value={code}
                onChangeText={(v) => {
                  setCode(v);
                  setCodeError("");
                }}
                placeholder="— — — — — —"
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                maxLength={8}
                autoFocus
                accessibilityLabel="کد تأیید"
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
          {step === "you" ? <Btn label={verified ? "تمام" : "ادامه"} onPress={afterYou} /> : null}
          {step === "email" ? (
            <>
              <Btn label={busy ? "در حال فرستادن…" : "دریافت کد"} disabled={busy} onPress={sendCode} />
              {returning ? null : <Btn kind="quiet" label="فعلاً بدون حساب ادامه می‌دهم" onPress={() => finish("")} />}
            </>
          ) : null}
          {step === "code" ? (
            <>
              <Btn label={busy ? "در حال بررسی…" : "تأیید و ورود"} disabled={busy} onPress={checkCode} />
              <Btn kind="quiet" label="کد تازه بفرست" disabled={busy} onPress={sendCode} />
            </>
          ) : null}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
