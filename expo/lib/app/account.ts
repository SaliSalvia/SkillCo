import { useEffect } from "react";

import { supabase } from "@/integrations/supabase/client";
import { ApiError, deleteMyAccount, getMyProfile, saveMyProfile, type GetMyProfileOutput } from "@/lib/api.gen";
import { signOut } from "@/lib/supabase-auth";

import { get, set, useStore } from "./store";

// The account lives on the server; the store only remembers which email is signed in on this phone.

export type AccountProfile = NonNullable<GetMyProfileOutput["profile"]>;
export type CodeResult = { ok: true } | { ok: false; message: string };

/** What a failed request means for the person, in their language; never the raw error. */
function explain(error: { status?: number; code?: string; message?: string }): string {
  const code = error.code ?? "";
  if (error.status === 429 || code.includes("rate_limit")) return "زیاد تلاش کردی. کمی صبر کن و دوباره امتحان کن.";
  if (code === "otp_expired" || code === "invalid_credentials" || error.status === 403) return "کد درست نیست یا وقتش گذشته. کد تازه بگیر.";
  if (code === "email_address_invalid" || code === "validation_failed") return "این نشانی ایمیل پذیرفته نشد.";
  return "ارتباط برقرار نشد. اینترنت را بررسی کن و دوباره امتحان کن.";
}

/** Emails a sign-in code; the same call signs up a new address. */
export async function requestCode(email: string): Promise<CodeResult> {
  try {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    return error ? { ok: false, message: explain(error) } : { ok: true };
  } catch {
    return { ok: false, message: explain({}) };
  }
}

/** Checks the emailed code and, when it is right, signs this phone in. */
export async function verifyCode(email: string, code: string): Promise<CodeResult> {
  try {
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
    return error ? { ok: false, message: explain(error) } : { ok: true };
  } catch {
    return { ok: false, message: explain({}) };
  }
}

/** The profile saved in the signed-in account, or null when there is none yet or it cannot be read now. */
export async function loadProfile(): Promise<AccountProfile | null> {
  try {
    return (await getMyProfile()).profile;
  } catch {
    return null;
  }
}

/** Saves the store's profile fields to the account. Quietly does nothing without an account or a name. */
export async function pushProfile(): Promise<boolean> {
  const s = get();
  if (!s.email || !s.name.trim()) return false;
  try {
    await saveMyProfile({ displayName: s.name.trim(), city: s.city, phone: s.phone || null, interests: s.interests, xp: s.xp });
    return true;
  } catch (e) {
    // The account is gone or signed out elsewhere: this phone is no longer signed in.
    if (e instanceof ApiError && e.status === 401) set({ email: "" });
    return false;
  }
}

/** Signs this phone out. What is on the phone stays. */
export async function signOutAccount(): Promise<void> {
  await signOut().catch(() => {});
  set({ email: "" });
}

/** Deletes the account on the server. False when it could not be deleted, so nothing on the phone should be cleared. */
export async function removeAccount(): Promise<boolean> {
  try {
    await deleteMyAccount();
  } catch {
    return false;
  }
  await signOut().catch(() => {});
  return true;
}

/** Keeps the account's profile in step with the phone: saves a moment after a profile field changes. */
export function useProfileSync(ready: boolean) {
  const email = useStore((s) => s.email);
  const name = useStore((s) => s.name);
  const city = useStore((s) => s.city);
  const phone = useStore((s) => s.phone);
  const interests = useStore((s) => s.interests);
  const xp = useStore((s) => s.xp);
  useEffect(() => {
    if (!ready || !email) return;
    const timer = setTimeout(() => void pushProfile(), 800);
    return () => clearTimeout(timer);
  }, [ready, email, name, city, phone, interests, xp]);
}
