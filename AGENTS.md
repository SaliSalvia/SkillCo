<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## SkillYar architecture
- The product is the Android phone app in `expo/` (Expo Router + NativeWind). The web app at the root is only its backend (Lovable Cloud + routes under `src/routes/api/public/`); it has no pages of its own. Why: the brief is Android-only.
- All UI text is Persian and every screen root is `Screen` from `expo/components/app/ui.tsx`, which sets `direction: "rtl"`; text uses `T` with the Vazirmatn families (`font-fa`, `font-fam`, `font-fas`, `font-fab`, `font-fax`). Why: RTL and weights must hold on first launch, before `I18nManager.forceRTL` applies.
- Numbers shown to people go through `expo/lib/app/fa.ts` (Persian digits, grouped toman); stored values stay Latin.
- App state lives in `expo/lib/app/store.ts` (one persisted on-device store); screens never write AsyncStorage themselves. Sessions and the wallet are still on-device only. Why: one store is the single place to swap for server calls.
- Accounts: sign-in is by emailed code, and all account and profile calls go through `expo/lib/app/account.ts` (screens never call the auth client or `api.gen` themselves). The store holds the signed-in `email`; profile fields sync to the server from the store via `useProfileSync`. Why: the app must stay usable without an account.
- Business rules are pure modules with tests in `expo/lib/app/` (`escrow.ts`, `levels.ts`, `matching.ts`, `logic.test.ts`, run with `bun test lib/app` from `expo/`). Escrow release must go through `settle()`.
- Brand tokens `gold` (earned: XP, ranks, money) and `live` (online, passed) sit beside the semantic tokens in `global.css`, `lib/theme.ts` and `tailwind.config.ts`.
