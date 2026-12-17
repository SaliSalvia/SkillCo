import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Btn, Chip, Icon, Screen, T } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { TOPUPS } from "@/lib/app/data";
import { grouped, latin, toman } from "@/lib/app/fa";
import { addCredit } from "@/lib/app/store";
import { success } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";

export default function TopUp() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  const { need } = useLocalSearchParams<{ need?: string }>();
  const needed = Number(need) || 0;
  const [amount, setAmount] = useState(needed > 0 ? Math.max(TOPUPS[0], Math.ceil(needed / 50000) * 50000) : TOPUPS[1]);
  const [custom, setCustom] = useState("");
  const typed = Number(latin(custom).replace(/[^\d]/g, ""));
  const value = custom ? typed : amount;
  const valid = value >= 10000 && value <= 50_000_000;

  return (
    <Screen>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 20, paddingTop: 28, paddingBottom: insets.bottom + 20 }}>
        <T className="font-fax text-[22px]">افزایش موجودی</T>
        {needed > 0 ? <T className="mt-stack text-muted-foreground">برای این جلسه {toman(needed)} کم داری.</T> : null}
        <View className="mt-inset flex-row flex-wrap gap-stack">
          {TOPUPS.map((a) => (
            <Chip
              key={a}
              label={grouped(a)}
              selected={!custom && amount === a}
              onPress={() => {
                setCustom("");
                setAmount(a);
              }}
            />
          ))}
        </View>
        <Input value={custom} onChangeText={setCustom} placeholder="مبلغ دلخواه به تومان" keyboardType="number-pad" className="mt-item text-right font-fa text-[17px]" accessibilityLabel="مبلغ دلخواه" />
        {custom && !valid ? <T className="mt-stack text-[13px] text-destructive">مبلغ باید بین ۱۰٬۰۰۰ و ۵۰٬۰۰۰٬۰۰۰ تومان باشد.</T> : null}

        <View className="mt-inset flex-row items-start gap-stack rounded-control bg-secondary p-item">
          <Icon name="info.circle" size={18} color={colors.mutedForeground} />
          <T className="flex-1 text-[13px] text-muted-foreground" style={{ lineHeight: 22 }}>
            درگاه پرداخت (زرین‌پال، آیدی‌پی) هنوز وصل نشده است. این مبلغ به‌صورت اعتبار آزمایشی و بدون پرداخت واقعی اضافه می‌شود.
          </T>
        </View>
        <Btn
          label={valid ? `افزودن ${grouped(value)} تومان اعتبار آزمایشی` : "مبلغ را وارد کن"}
          disabled={!valid}
          className="mt-inset"
          onPress={() => {
            addCredit(value, "اعتبار آزمایشی");
            success();
            toast.show({ message: `${toman(value)} اعتبار آزمایشی اضافه شد` });
            router.back();
          }}
        />
      </ScrollView>
    </Screen>
  );
}
