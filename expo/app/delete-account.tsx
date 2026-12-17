import { router } from "expo-router";
import { View } from "react-native";

import { Btn, Dock, Screen, T, TopBar } from "@/components/app/ui";
import { toman } from "@/lib/app/fa";
import { resetAll, useStore } from "@/lib/app/store";
import { readable } from "@/lib/layout";

export default function DeleteAccount() {
  const wallet = useStore((s) => s.wallet);
  const left = wallet.balance + wallet.held;
  return (
    <Screen>
      <TopBar title="حذف حساب" />
      <View className="flex-1 px-margin" style={readable}>
        <T className="font-fax text-[22px]" style={{ lineHeight: 36 }}>
          همه چیز برای همیشه پاک می‌شود
        </T>
        <T className="mt-item text-muted-foreground" style={{ lineHeight: 28 }}>
          نام و شماره، سطح‌ها و امتیازها، تاریخچهٔ جلسه‌ها و گردش کیف پول از این گوشی حذف می‌شود و برنمی‌گردد.
        </T>
        {left > 0 ? <T className="mt-item font-fas text-destructive">{toman(left)} موجودی و امانت هم از بین می‌رود.</T> : null}
      </View>
      <Dock>
        <Btn label="انصراف" kind="quiet" className="flex-1" onPress={() => router.back()} />
        <Btn
          label="حذف حساب"
          kind="danger"
          className="flex-1"
          onPress={() => {
            resetAll();
            router.replace("/welcome");
          }}
        />
      </Dock>
    </Screen>
  );
}
