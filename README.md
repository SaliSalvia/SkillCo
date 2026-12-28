<div align="center">

# SkillYar — مهارت‌یار
### Persian-First Skill Discovery, Matching & Growth Platform

**An Expo/React Native app for finding skills, matching with the right people, scheduling sessions and tracking progress — fully RTL, TypeScript-strict.**

![Expo](https://img.shields.io/badge/Expo-React%20Native-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20Modules-3178C6?logo=typescript&logoColor=white)
![RTL](https://img.shields.io/badge/UI-Persian%20RTL-0A7F5A)
![License](https://img.shields.io/badge/License-MIT-0A7F5A)

</div>

---

## What is this?

**SkillYar (مهارت‌یار)** is a Persian-language mobile product for discovering and developing skills: browse skills, match with people who complement yours, coordinate sessions, and track progress — in a fully right-to-left experience.

This repository contains the app's modular domain logic (Expo + Expo Router + NativeWind + TypeScript), separated from UI components so business rules can be tested and evolved independently (`bun test lib/app`), plus an Android APK build workflow.

> **Prototype status:** the presence of a build workflow or UI flows (escrow wallet, live sessions) does not mean an operational payment or live-call service exists. Each subsystem's status must be verified against its implementation for a given version.

## Run locally

```bash
git clone https://github.com/SaliSalvia/SkillCo.git
cd SkillCo/expo
bun install
bunx expo start
```

## Test the domain logic

```bash
cd expo
bun test lib/app
```

## Build the APK

Actions tab → **Build Android APK** → the APK lands in that run's Artifacts. Before public release, test installation, navigation and state management on a real device.

## Product scope

Skill discovery & browsing · user matching by need/skill · session coordination (conceptual) · escrow wallet (conceptual model) · goals & progress tracking · Persian RTL UI

## Status & limitations

Before presenting any capability as a live service, these must be separately verified: authentication flow, real matching/ranking algorithm, live-session infrastructure, legal and financial escrow machinery, persistent storage & data protection, UX testing on real devices. Handling real money requires appropriate financial infrastructure, licenses and security controls.

## Privacy

Use synthetic data during development. Identity, financial and contact data must never appear in logs, test fixtures or public issues.

## License

MIT — see [LICENSE](LICENSE).

---

<div dir="rtl">

# مهارت‌یار (SkillYar)
### پلتفرم کشف مهارت، همتاسازی و پیشرفت فردی

**محیطی فارسی و راست‌به‌چپ برای کشف مهارت‌ها، اتصال افراد مناسب، برگزاری جلسه و پیگیری مسیر پیشرفت.**

## معرفی

**مهارت‌یار** یک پروژهٔ اپلیکیشن Expo/React Native با TypeScript اکید است. منطق دامنه در ماژول‌های مستقل (`expo/lib/app`) نگه‌داری می‌شود و از اجزای UI جدا است؛ همین تفکیک امکان آزمون و توسعهٔ مستقل قوانین کسب‌وکار را فراهم می‌کند.

> **وضعیت نمونهٔ اولیه:** وجود Workflow ساخت یا طراحی جریان‌های Escrow و جلسه به‌تنهایی به معنی راه‌اندازی سرویس عملیاتی پرداخت یا تماس زنده نیست؛ وضعیت هر بخش باید با پیاده‌سازی همان نسخه تأیید شود.

## راه‌اندازی و آزمون

```bash
git clone https://github.com/SaliSalvia/SkillCo.git
cd SkillCo/expo
bun install
bunx expo start
bun test lib/app
```

## ساخت APK

از تب Actions، Workflow «Build Android APK» را اجرا کنید؛ APK در بخش Artifacts همان اجرا در دسترس است.

## وضعیت و محدودیت‌ها

پیش از معرفی قابلیت‌ها به‌عنوان سرویس فعال، این‌ها باید جداگانه تأیید شوند: جریان احراز هویت، الگوریتم واقعی همتاسازی، زیرساخت جلسهٔ زنده، سازوکار حقوقی/مالی/امنیتی Escrow، ذخیره‌سازی پایدار و حفاظت داده، و آزمون تجربهٔ کاربر روی دستگاه واقعی. نگهداری پول واقعی نیازمند زیرساخت مالی، مجوزها و کنترل‌های امنیتی متناسب است.

## حریم خصوصی و مجوز

در توسعه از دادهٔ ساختگی استفاده کنید؛ اطلاعات هویتی و مالی هرگز در Log یا Issue عمومی ثبت نشود. مجوز: MIT — فایل [LICENSE](LICENSE).

</div>
