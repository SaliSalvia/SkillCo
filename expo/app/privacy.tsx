import { ScrollView, View } from "react-native";

import { Screen, T, TopBar } from "@/components/app/ui";
import { readable } from "@/lib/layout";

const PARTS: [string, string][] = [
  ["چه چیزی نگه می‌داریم", "نام، ایمیل، شهر، شمارهٔ موبایل (اگر خودت واردش کنی)، مهارت‌ها و سطح‌هایت، جلسه‌ها با هدف‌ها و یادداشت‌هایشان، و گردش کیف پول. وقتی با ایمیل وارد می‌شوی، نام، شهر، شماره، مهارت‌ها و امتیازهایت در حسابت هم ذخیره می‌شود؛ جلسه‌ها و کیف پول در این نسخه فقط روی همین گوشی می‌ماند."],
  ["برای چه", "برای پیدا کردن مربی یا یادگیرندهٔ مناسب، حساب کردن امتیاز و سطح، و نگه‌داشتن امانت هر جلسه تا وقتی که خودت تأییدش کنی."],
  ["چه کسی می‌بیند", "طرف جلسه فقط نام، شهر، سطح و امتیاز اعتمادت را می‌بیند. ایمیل، شماره و موجودی‌ات به کسی نشان داده نمی‌شود."],
  ["حذف", "از صفحهٔ «من»، بخش «حذف حساب»، می‌توانی همهٔ داده‌هایت را برای همیشه پاک کنی."],
];

export default function Privacy() {
  return (
    <Screen>
      <TopBar title="حریم خصوصی" />
      <ScrollView contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: 48 }]}>
        {PARTS.map(([title, body]) => (
          <View key={title} className="mb-group">
            <T className="mb-stack font-fab text-[17px]">{title}</T>
            <T className="text-muted-foreground" style={{ lineHeight: 28 }}>
              {body}
            </T>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
