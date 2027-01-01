import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { Btn, Dock, Screen, T, TopBar } from "@/components/app/ui";
import { removeAccount } from "@/lib/app/account";
import { toman } from "@/lib/app/fa";
import { resetAll, useStore } from "@/lib/app/store";
import { readable } from "@/lib/layout";

export default function DeleteAccount() {
  const wallet = useStore((s) => s.wallet);
  const email = useStore((s) => s.email);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const left = wallet.balance + wallet.held;
  return (
    <Screen>
      <TopBar title="حذف حساب" />
      <View className="flex-1 px-margin" style={readable}>
        <T className="font-fax text-[22px]" style={{ lineHeight: 36 }}>
          همه چیز برای همیشه پاک می‌شود
        </T>
        <T className="mt-item text-muted-foreground" style={{ lineHeight: 28 }}>
          {email ? `حساب ${email} و پروفایلش برای همیشه حذف می‌شود. ` : ""}نام و شماره، سطح‌ها و امتیازها، تاریخچهٔ جلسه‌ها و گردش کیف پول از این گوشی حذف می‌شود و برنمی‌گردد.
        </T>
        {left > 0 ? <T className="mt-item font-fas text-destructive">{toman(left)} موجودی و امانت هم از بین می‌رود.</T> : null}
        {failed ? <T className="mt-item font-fas text-destructive">حساب حذف نشد. اینترنت را بررسی کن و دوباره امتحان کن.</T> : null}
      </View>
      <Dock>
        <Btn label="انصراف" kind="quiet" className="flex-1" onPress={() => router.back()} />
        <Btn
          label={busy ? "در حال حذف…" : "حذف حساب"}
          kind="danger"
          className="flex-1"
          disabled={busy}
          onPress={async () => {
            if (email) {
              setBusy(true);
              setFailed(false);
              const removed = await removeAccount();
              setBusy(false);
              // The account is still there: keep the phone as it is so they can try again.
              if (!removed) return setFailed(true);
            }
            resetAll();
            router.replace("/welcome");
          }}
        />
      </Dock>
    </Screen>
  );
}
