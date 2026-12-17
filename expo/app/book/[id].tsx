import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn, Chip, Icon, Screen, Segments, T } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { coach as findCoach, skill } from "@/lib/app/data";
import { fa, jalaliDay, relativeDay, toman } from "@/lib/app/fa";
import { book, useStore } from "@/lib/app/store";
import { success } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";

const HOURS = [9, 11, 14, 16, 18, 20, 21];

export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const c = findCoach(id);
  const balance = useStore((s) => s.wallet.balance);
  const now = useMemo(() => Date.now(), []);
  const days = useMemo(() => [0, 1, 2, 3, 4, 5, 6].map((n) => new Date(new Date(now + n * 86_400_000).setHours(0, 0, 0, 0)).getTime()), [now]);
  const [skillId, setSkillId] = useState(c ? Object.keys(c.skills)[0] : "");
  const [day, setDay] = useState(days[1]);
  const [hour, setHour] = useState(18);
  const [minutes, setMinutes] = useState<"15" | "30" | "45">("30");
  const [goal, setGoal] = useState("");
  if (!c) return <Screen />;

  const at = day + hour * 3_600_000;
  const price = Math.round((c.price * Number(minutes)) / 30);
  const pastSlot = at <= now;

  return (
    <Screen>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ paddingTop: 28, paddingBottom: insets.bottom + 20 }}>
        <View className="px-margin">
          <T className="font-fax text-[22px]">رزرو با {c.name}</T>
          {Object.keys(c.skills).length > 1 ? (
            <View className="mt-inset flex-row flex-wrap gap-stack">
              {Object.keys(c.skills).map((sid) => (
                <Chip key={sid} label={skill(sid)?.title ?? sid} selected={skillId === sid} onPress={() => setSkillId(sid)} />
              ))}
            </View>
          ) : (
            <T className="mt-inline text-muted-foreground">{skill(skillId)?.title}</T>
          )}
          <T className="mb-stack mt-inset font-fab">روز</T>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {days.map((d, i) => (
            <Chip key={d} label={i < 2 ? relativeDay(d, now) : jalaliDay(d)} selected={day === d} onPress={() => setDay(d)} />
          ))}
        </ScrollView>
        <View className="px-margin">
          <T className="mb-stack mt-inset font-fab">ساعت</T>
          <View className="flex-row flex-wrap gap-stack">
            {HOURS.map((h) => (
              <Chip key={h} label={fa(`${h}:00`)} selected={hour === h} onPress={() => setHour(h)} />
            ))}
          </View>
          {pastSlot ? <T className="mt-stack text-[13px] text-destructive">این ساعت گذشته است. ساعت دیرتری انتخاب کن.</T> : null}
          <T className="mb-stack mt-inset font-fab">مدت</T>
          <Segments options={[{ label: "۱۵ دقیقه", value: "15" }, { label: "۳۰ دقیقه", value: "30" }, { label: "۴۵ دقیقه", value: "45" }]} value={minutes} onChange={setMinutes} />
          <T className="mb-stack mt-inset font-fab">هدف این جلسه</T>
          <Input value={goal} onChangeText={setGoal} placeholder="مثلاً: تمرین مصاحبهٔ کاری" className="text-right font-fa text-[15px]" />

          <View className="mt-inset flex-row items-start gap-stack">
            <Icon name="lock" size={18} color={colors.gold} />
            <T className="flex-1 text-[13px] text-muted-foreground" style={{ lineHeight: 22 }}>
              {toman(price)} از کیف پولت در امانت می‌ماند و فقط بعد از سنجش کیفیت جلسه و تأیید خودت به مربی می‌رسد.
            </T>
          </View>
          <Btn
            label={balance < price ? `افزایش موجودی، ${toman(price - balance)} کم است` : `رزرو و امانت ${toman(price)}`}
            disabled={pastSlot}
            className="mt-inset"
            onPress={() => {
              if (balance < price) return router.push(`/topup?need=${price - balance}`);
              const res = book({ partnerId: c.id, skillId, role: "learn", at, minutes: Number(minutes), price, goals: [goal], live: false });
              if (!res.ok) return router.push(`/topup?need=${res.short}`);
              success();
              toast.show({ message: `رزرو شد، ${relativeDay(at, now)} ساعت ${fa(`${hour}:00`)}` });
              router.back();
            }}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}
