import { router } from "expo-router";
import { FlatList, View } from "react-native";

import { Btn, Icon, Row, Screen, T, TopBar } from "@/components/app/ui";
import type { Tx } from "@/lib/app/escrow";
import { clock, grouped, relativeDay, toman } from "@/lib/app/fa";
import { useStore } from "@/lib/app/store";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

const ICON: Record<Tx["type"], [string, string]> = {
  topup: ["plus.circle", "add_circle"],
  hold: ["lock", "lock"],
  release: ["checkmark.circle", "check_circle"],
  refund: ["arrow.uturn.backward", "undo"],
  earn: ["graduationcap", "school"],
  tip: ["gift", "redeem"],
  withdraw: ["building.columns", "account_balance"],
};

export default function WalletScreen() {
  const colors = useThemeColors();
  const wallet = useStore((s) => s.wallet);
  return (
    <Screen>
      <TopBar title="کیف پول" />
      <FlatList
        data={wallet.tx}
        keyExtractor={(t) => t.id}
        contentContainerStyle={[readable, { paddingBottom: 48 }]}
        ListHeaderComponent={
          <View className="px-margin pb-group pt-inset">
            <T className="text-[13px] text-muted-foreground">موجودی</T>
            <View className="flex-row items-baseline gap-stack" accessibilityLabel={`موجودی ${toman(wallet.balance)}`}>
              <T className="font-fax text-[44px]" style={{ lineHeight: 64, fontVariant: ["tabular-nums"] }}>
                {grouped(wallet.balance)}
              </T>
              <T className="font-fam text-[17px] text-muted-foreground">تومان</T>
            </View>
            {wallet.held > 0 ? (
              <View className="mt-stack flex-row items-center gap-stack">
                <Icon name="lock" size={16} color={colors.gold} />
                <T className="flex-1 text-[15px]">
                  <T className="font-fab">{toman(wallet.held)}</T> در امانت، تا جلسه خوب تمام شود
                </T>
              </View>
            ) : null}
            <Btn label="افزایش موجودی" icon="plus" className="mt-inset" onPress={() => router.push("/topup")} />
            <T className="mt-group font-fab text-[17px]">گردش حساب</T>
          </View>
        }
        ListEmptyComponent={<T className="px-margin text-muted-foreground">هنوز تراکنشی نداری. با افزایش موجودی، اولین ردیف این‌جا می‌آید.</T>}
        renderItem={({ item, index }) => (
          <Row
            leading={<Icon name={ICON[item.type][0]} android={ICON[item.type][1]} size={22} color={item.amount > 0 ? colors.live : colors.mutedForeground} />}
            title={item.note}
            detail={`${relativeDay(item.at)} ${clock(item.at)}`}
            last={index === wallet.tx.length - 1}
            trailing={
              item.amount === 0 ? (
                <T className="text-[13px] text-muted-foreground">از امانت</T>
              ) : (
                <T className="font-fab text-[15px]" style={{ color: item.amount > 0 ? colors.live : colors.foreground, fontVariant: ["tabular-nums"] }}>
                  {item.amount > 0 ? "+" : ""}
                  {grouped(item.amount)}
                </T>
              )
            }
          />
        )}
      />
    </Screen>
  );
}
