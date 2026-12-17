# مهارت‌یار (SkillYar)

اپلیکیشن اندروید مهارت‌یار: کشف مهارت‌ها، همتاسازی، جلسهٔ زنده، کیف پول امانی (Escrow) و پیشرفت.

- Expo (Expo Router + NativeWind)، رابط کاربری فارسی و راست‌به‌چپ (RTL)
- منطق کسب‌وکار به‌صورت ماژول‌های خالص با تست در `expo/lib/app/`
- بیلد خودکار APK با GitHub Actions: `/.github/workflows/android-build.yml`

## بیلد APK

از تب **Actions**، ورک‌فلو «Build Android APK» را اجرا کنید (هر push به `main` هم آن را اجرا می‌کند) و فایل APK را از بخش Artifacts همان اجرا دانلود کنید.

## توسعهٔ محلی

پیش‌نیاز: Node.js و Bun.

    git clone <repository-url>
    cd skillyar/expo
    bun install
    bunx expo start

## تست

    cd expo
    bun test lib/app
