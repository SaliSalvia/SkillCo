import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar, Icon, RankTag, Row, Screen, SectionTitle, Segments, T } from "@/components/app/ui";
import { useTabBarClearance } from "@/components/floating-tab-bar";
import { ProgressRing } from "@/components/native";
import { useToast } from "@/components/ui/Toast";
import { skill } from "@/lib/app/data";
import { signOutAccount } from "@/lib/app/account";
import { fa, grouped } from "@/lib/app/fa";
import { rankIndex } from "@/lib/app/levels";
import { clearSample, set, stats, useStore, type Appearance } from "@/lib/app/store";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

const hours = (minutes: number) => fa((minutes / 60).toFixed(1).replace(".0", "").replace(".", "٫"));

export default function Profile() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const colors = useThemeColors();
  const toast = useToast();
  const state = useStore((s) => s);
  const st = stats(state);
  const skills = Object.entries(state.xp)
    .filter(([id]) => skill(id))
    .sort((a, b) => b[1] - a[1]);
  const chevron = <Icon name="chevron.left" size={18} color={colors.mutedForeground} />;
  const taught = st.done.filter((s) => s.role === "teach");
  const style =
    taught.length === 0
      ? "بعد از اولین جلسهٔ تدریس، خلاصه‌ای از سبک درس‌دادنت این‌جا نوشته می‌شود."
      : `در ${fa(taught.length)} جلسهٔ تدریس، میانگین کیفیت ${fa(Math.round(taught.reduce((a, s) => a + (s.quality ?? 0), 0) / taught.length))} بوده و ${fa(Math.round((taught.filter((s) => s.goals.every((g) => g.done)).length / taught.length) * 100))}٪ جلسه‌ها به همهٔ هدف‌هایشان رسیده‌اند.`;

  return (
    <Screen>
      <ScrollView contentContainerStyle={[readable, { paddingTop: insets.top + 12, paddingBottom: clearance + 32 }]}>
        <View className="flex-row items-center gap-inset px-margin">
          <Avatar name={state.name || "من"} size={72} online={state.available} />
          <View className="flex-1">
            <T className="font-fax text-[22px]" style={{ lineHeight: 36 }}>
              {state.name}
            </T>
            <T className="text-[13px] text-muted-foreground" numberOfLines={1}>
              {state.email || "بدون حساب"}
            </T>
            <T className="text-[13px] text-muted-foreground">{state.city}</T>
          </View>
          <ProgressRing progress={st.trust / 100} size={64} label={fa(st.trust)} color={colors.live} accessibilityLabel={`امتیاز اعتماد ${st.trust} از ۱۰۰`} />
        </View>
        <T className="mt-stack px-margin text-left text-[13px] text-muted-foreground">امتیاز اعتماد</T>

        <View className="mt-inset flex-row px-margin">
          {[
            [fa(st.done.length), "جلسه"],
            [hours(st.learnMinutes), "ساعت یادگیری"],
            [hours(st.teachMinutes), "ساعت تدریس"],
          ].map(([value, label]) => (
            <View key={label} className="flex-1">
              <T className="font-fax text-[22px]" style={{ fontVariant: ["tabular-nums"] }}>
                {value}
              </T>
              <T className="text-[13px] text-muted-foreground">{label}</T>
            </View>
          ))}
        </View>

        <View className="mt-group">
          <Row onPress={() => router.push("/wallet")} leading={<Icon name="wallet" size={22} color={colors.gold} />} title="کیف پول" detail={state.wallet.held > 0 ? `${grouped(state.wallet.held)} تومان در امانت` : undefined} trailing={<T className="font-fab">{grouped(state.wallet.balance)}</T>} last />
        </View>

        <View className="mt-group">
          <SectionTitle title="مهارت‌های من" />
          {skills.length === 0 ? <T className="px-margin text-muted-foreground">هنوز مهارتی ثبت نشده است.</T> : null}
          {skills.map(([id, xp], i) => (
            <Row key={id} onPress={() => router.push(`/skill/${id}`)} title={skill(id)!.title} trailing={<RankTag rank={rankIndex(xp)} />} last={i === skills.length - 1} />
          ))}
        </View>

        <View className="mt-group px-margin">
          <T className="mb-item font-fab text-[17px]">سبک تدریس من</T>
          <T className="text-muted-foreground" style={{ lineHeight: 26 }}>
            {style}
          </T>
        </View>

        <View className="mt-group px-margin">
          <T className="mb-item font-fab text-[17px]">ظاهر</T>
          <Segments<Appearance> options={[{ label: "تیره", value: "dark" }, { label: "روشن", value: "light" }, { label: "مثل گوشی", value: "system" }]} value={state.appearance} onChange={(appearance) => set({ appearance })} />
        </View>

        <View className="mt-group">
          {state.sample ? (
            <Row
              onPress={() => {
                clearSample();
                toast.show({ message: "داده‌های نمونه پاک شد" });
              }}
              leading={<Icon name="trash" size={22} color={colors.mutedForeground} />}
              title="پاک کردن داده‌های نمونه"
              detail="جلسه‌ها، امتیازها و موجودی فعلی نمونه‌اند"
            />
          ) : null}
          <Row onPress={() => router.push("/edit-profile")} leading={<Icon name="pencil" android="edit" size={22} color={colors.mutedForeground} />} title="ویرایش پروفایل" detail="نام، شهر و شمارهٔ موبایل" trailing={chevron} />
          {state.email ? (
            <Row
              onPress={() => {
                void signOutAccount();
                toast.show({ message: "از حساب خارج شدی" });
              }}
              leading={<Icon name="rectangle.portrait.and.arrow.right" android="logout" size={22} color={colors.mutedForeground} />}
              title="خروج از حساب"
              detail="داده‌های روی این گوشی می‌ماند"
            />
          ) : (
            <Row onPress={() => router.push("/welcome?signin=1")} leading={<Icon name="envelope" android="mail" size={22} color={colors.primary} />} title="ورود یا ثبت‌نام با ایمیل" detail="تا پروفایلت در حسابت بماند" trailing={chevron} />
          )}
          <Row onPress={() => router.push("/privacy")} leading={<Icon name="shield" size={22} color={colors.mutedForeground} />} title="حریم خصوصی" trailing={chevron} />
          <Row onPress={() => router.push("/delete-account")} leading={<Icon name="person.circle" android="person_remove" size={22} color={colors.destructive} />} title="حذف حساب" trailing={chevron} last />
        </View>
      </ScrollView>
    </Screen>
  );
}
