
## SkillYar architecture
- The product is the Android phone app in `expo/` (Expo Router + NativeWind); there is no web app. Why: the brief is Android-only.
- All UI text is Persian and every screen root is `Screen` from `expo/components/app/ui.tsx`, which sets `direction: "rtl"`; text uses `T` with the Vazirmatn families (`font-fa`, `font-fam`, `font-fas`, `font-fab`, `font-fax`). Why: RTL and weights must hold on first launch, before `I18nManager.forceRTL` applies.
- Numbers shown to people go through `expo/lib/app/fa.ts` (Persian digits, grouped toman); stored values stay Latin.
- App state lives in `expo/lib/app/store.ts` (one persisted on-device store); screens never write AsyncStorage themselves. Why: no backend is connected yet, and one store is the single place to swap for server calls later.
- Business rules are pure modules with tests in `expo/lib/app/` (`escrow.ts`, `levels.ts`, `matching.ts`, `logic.test.ts`, run with `bun test lib/app` from `expo/`). Escrow release must go through `settle()`.
- Brand tokens `gold` (earned: XP, ranks, money) and `live` (online, passed) sit beside the semantic tokens in `global.css`, `lib/theme.ts` and `tailwind.config.ts`.
