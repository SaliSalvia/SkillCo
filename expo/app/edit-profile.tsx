import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { Btn, Chip, Dock, Screen, T, TopBar } from "@/components/app/ui";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { CITIES } from "@/lib/app/data";
import { normalizePhone } from "@/lib/app/fa";
import { get, set } from "@/lib/app/store";
import { readable } from "@/lib/layout";

export default function EditProfile() {
  const toast = useToast();
  const [name, setName] = useState(get().name);
  const [city, setCity] = useState(get().city);
  const [phone, setPhone] = useState(get().phone);
  const [error, setError] = useState("");

  const save = () => {
    if (!name.trim()) return setError("نام نمی‌تواند خالی باشد.");
    // The number is optional; a typed one must be a real Iranian mobile.
    if (phone.trim() && !normalizePhone(phone)) return setError("شمارهٔ موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود. می‌توانی خالی بگذاری.");
    set({ name: name.trim(), city, phone: normalizePhone(phone) ?? "" });
    toast.show({ message: "پروفایل ذخیره شد" });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Screen>
        <TopBar title="ویرایش پروفایل" />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[readable, { paddingHorizontal: 20, paddingBottom: 32 }]}>
          <T className="mb-item font-fab text-[17px]">نام</T>
          <Input
            value={name}
            onChangeText={(v) => {
              setName(v);
              setError("");
            }}
            placeholder="نام و نام خانوادگی"
            autoComplete="name"
            textContentType="name"
            accessibilityLabel="نام"
            className="text-right font-fa text-[17px]"
          />
          <T className="mb-item mt-group font-fab text-[17px]">شهر</T>
          <View className="flex-row flex-wrap gap-stack">
            {CITIES.map((c) => (
              <Chip key={c} label={c} selected={city === c} onPress={() => setCity(c)} />
            ))}
          </View>
          <T className="mb-item mt-group font-fab text-[17px]">شمارهٔ موبایل (اختیاری)</T>
          <T className="mb-item text-[13px] text-muted-foreground">به کسی نشان داده نمی‌شود.</T>
          <Input
            value={phone}
            onChangeText={(v) => {
              setPhone(v);
              setError("");
            }}
            placeholder="۰۹۱۲ ۱۲۳ ۴۵۶۷"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            accessibilityLabel="شمارهٔ موبایل"
            className="text-center font-fam text-[17px]"
            style={{ direction: "ltr" }}
          />
          {error ? <T className="mt-stack text-[13px] text-destructive">{error}</T> : null}
        </ScrollView>
        <Dock>
          <Btn label="ذخیره" className="flex-1" onPress={save} />
        </Dock>
      </Screen>
    </KeyboardAvoidingView>
  );
}
