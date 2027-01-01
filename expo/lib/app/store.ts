import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { CHALLENGES, coach, skill } from "./data";
import { earn, hold, refund, release, settle, tip, topUp, type Outcome, type Wallet } from "./escrow";
import { sessionXp } from "./levels";
import { sessionQuality } from "./matching";

export type Goal = { text: string; done: boolean };
export type SessionStatus = "scheduled" | "live" | "awaiting" | "done" | "cancelled";
export type Session = {
  id: string;
  partnerId: string;
  skillId: string;
  role: "learn" | "teach";
  status: SessionStatus;
  at: number;
  minutes: number;
  price: number;
  goals: Goal[];
  notes: string;
  code: string;
  board: string[];
  startedAt?: number;
  endedAt?: number;
  quality?: number;
  rating?: number;
  tip?: number;
  outcome?: Outcome;
  xp?: number;
  sample?: boolean;
};

export type Appearance = "dark" | "light" | "system";
export type State = {
  onboarded: boolean;
  appearance: Appearance;
  name: string;
  /** The signed-in account's email; empty while the person uses the app without an account. */
  email: string;
  phone: string;
  city: string;
  interests: string[];
  xp: Record<string, number>;
  available: boolean;
  wallet: Wallet;
  sessions: Session[];
  sample: boolean;
};

const DAY = 86_400_000;
const MIN = 60_000;

function seed(now: number): Pick<State, "xp" | "wallet" | "sessions"> {
  const past = (id: string, partnerId: string, skillId: string, daysAgo: number, minutes: number, quality: number, rating: number, role: "learn" | "teach" = "learn"): Session => {
    const at = now - daysAgo * DAY - 3 * 3_600_000;
    const price = role === "learn" ? Math.round(((coach(partnerId)?.price ?? 150000) * minutes) / 30) : 140000;
    return { id, partnerId, skillId, role, status: "done", at, minutes, price, goals: [{ text: "مرور تمرین جلسهٔ قبل", done: true }, { text: "تمرین تازه با بازخورد", done: quality > 75 }], notes: "", code: "", board: [], startedAt: at, endedAt: at + minutes * MIN, quality, rating, outcome: "released", xp: sessionXp(minutes, quality, role), sample: true };
  };
  const done = [
    past("s1", "c1", "en", 1, 30, 92, 5),
    past("s2", "c2", "py", 3, 45, 84, 5),
    past("s3", "c1", "en", 5, 30, 88, 5),
    past("s4", "l1", "en", 6, 30, 90, 5, "teach"),
    past("s5", "c10", "excel", 9, 30, 71, 4),
    past("s6", "c1", "en", 12, 30, 86, 5),
    past("s7", "c2", "py", 15, 45, 79, 4),
    past("s8", "c1", "en", 19, 30, 83, 5),
    past("s9", "c3", "math", 24, 45, 68, 4),
    past("s10", "c1", "en", 27, 30, 81, 4),
  ];
  const next = new Date(now + DAY);
  next.setHours(18, 30, 0, 0);
  const upcoming: Session = { id: "s11", partnerId: "c1", skillId: "en", role: "learn", status: "scheduled", at: next.getTime(), minutes: 30, price: 180000, goals: [{ text: "تمرین مصاحبهٔ کاری", done: false }, { text: "اصلاح تلفظ th", done: false }], notes: "", code: "", board: [], sample: true };

  let wallet: Wallet = { balance: 0, held: 0, tx: [] };
  wallet = topUp(wallet, 3_000_000, "شارژ کیف پول", now - 28 * DAY);
  for (const s of [...done].reverse()) {
    const title = skill(s.skillId)?.title ?? "";
    if (s.role === "teach") wallet = earn(wallet, s.price, `درآمد تدریس ${title}`, s.endedAt!, s.id);
    else {
      wallet = hold(wallet, s.price, `امانت جلسهٔ ${title}`, s.at, s.id) ?? wallet;
      wallet = release(wallet, s.price, `پرداخت به مربی، ${title}`, s.endedAt!, s.id);
    }
  }
  wallet = hold(wallet, upcoming.price, "امانت جلسهٔ مکالمهٔ انگلیسی", now - 2 * 3_600_000, upcoming.id) ?? wallet;

  // XP so far: the sample sessions plus what the placement gave.
  const xp: Record<string, number> = { en: 520, py: 210, excel: 60, math: 70 };
  return { xp, wallet, sessions: [upcoming, ...done] };
}

const fresh = (): State => ({
  onboarded: false,
  appearance: "dark",
  name: "",
  email: "",
  phone: "",
  city: "تهران",
  interests: [],
  available: false,
  sample: true,
  ...seed(Date.now()),
});

const KEY = "skillyar.state.v1";
let state: State = fresh();
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}
function persist() {
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  emit();
  persist();
}
export const get = () => state;

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (raw) state = { ...state, ...(JSON.parse(raw) as Partial<State>) };
  })
  .catch(() => {})
  .finally(() => {
    hydrated = true;
    emit();
  });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => pick(state), () => pick(state));
}
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => hydrated, () => hydrated);
}

const newId = () => `s${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
const patchSession = (id: string, patch: Partial<Session>) =>
  set((s) => ({ sessions: s.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

export const findSession = (s: State, id: string) => s.sessions.find((x) => x.id === id);

export type BookResult = { ok: true; id: string } | { ok: false; short: number };

/** Books a session. Learning holds the price in escrow first and fails when the balance is short; teaching holds nothing. */
export function book(input: { partnerId: string; skillId: string; role: "learn" | "teach"; at: number; minutes: number; price: number; goals: string[]; live: boolean }): BookResult {
  const id = newId();
  const now = Date.now();
  let wallet = state.wallet;
  if (input.role === "learn") {
    const held = hold(wallet, input.price, `امانت جلسهٔ ${skill(input.skillId)?.title ?? ""}`, now, id);
    if (!held) return { ok: false, short: input.price - wallet.balance };
    wallet = held;
  }
  const session: Session = { id, partnerId: input.partnerId, skillId: input.skillId, role: input.role, status: input.live ? "live" : "scheduled", at: input.at, minutes: input.minutes, price: input.price, goals: input.goals.filter((g) => g.trim()).map((text) => ({ text: text.trim(), done: false })), notes: "", code: "", board: [], startedAt: input.live ? now : undefined };
  set({ wallet, sessions: [session, ...state.sessions] });
  return { ok: true, id };
}

export function startSession(id: string) {
  const s = findSession(state, id);
  if (s && s.status === "scheduled") patchSession(id, { status: "live", startedAt: Date.now() });
}

export const updateSession = patchSession;

export function liveQuality(s: Session, now = Date.now()): number {
  const used = s.startedAt ? ((s.endedAt ?? now) - s.startedAt) / MIN : 0;
  return sessionQuality(s.goals.filter((g) => g.done).length, s.goals.length, used, s.minutes, s.notes.trim().length > 0 || s.code.trim().length > 0 || s.board.length > 0);
}

/** Ends the live part: the quality is fixed and the money waits for the person's confirmation. */
export function endSession(id: string) {
  const s = findSession(state, id);
  if (!s || s.status !== "live") return;
  const endedAt = Date.now();
  patchSession(id, { status: "awaiting", endedAt, quality: liveQuality({ ...s, endedAt }, endedAt) });
}

/** The person confirms or disputes; escrow settles by the rule in `settle`, XP is granted, and a tip is paid when the balance covers it. */
export function confirmSession(id: string, confirmed: boolean, rating: number, tipAmount: number): Outcome | null {
  const s = findSession(state, id);
  if (!s || s.status !== "awaiting") return null;
  const now = Date.now();
  const title = skill(s.skillId)?.title ?? "";
  const quality = s.quality ?? 0;
  let wallet = state.wallet;
  let outcome: Outcome = "released";
  if (s.role === "learn") {
    outcome = settle(quality, confirmed);
    if (outcome === "released") wallet = release(wallet, s.price, `پرداخت به مربی، ${title}`, now, id);
    else if (outcome === "refunded") wallet = refund(wallet, s.price, `بازگشت امانت، ${title}`, now, id);
    const tipped = outcome === "released" && tipAmount > 0 ? tip(wallet, tipAmount, `انعام به مربی، ${title}`, now, id) : null;
    if (tipped) wallet = tipped;
    else tipAmount = 0;
  } else {
    wallet = earn(wallet, s.price, `درآمد تدریس ${title}`, now, id);
    tipAmount = 0;
  }
  const minutes = Math.max(1, Math.round(((s.endedAt ?? now) - (s.startedAt ?? now)) / MIN));
  const xp = outcome === "refunded" ? 0 : sessionXp(minutes, quality, s.role);
  set({
    wallet,
    xp: { ...state.xp, [s.skillId]: (state.xp[s.skillId] ?? 0) + xp },
    sessions: state.sessions.map((x) => (x.id === id ? { ...x, status: "done", rating, tip: tipAmount, outcome, xp } : x)),
  });
  return outcome;
}

/** Cancels a session that has not started and returns its held money. */
export function cancelSession(id: string) {
  const s = findSession(state, id);
  if (!s || s.status !== "scheduled") return;
  const wallet = s.role === "learn" ? refund(state.wallet, s.price, `بازگشت امانت، ${skill(s.skillId)?.title ?? ""}`, Date.now(), id) : state.wallet;
  set({ wallet, sessions: state.sessions.map((x) => (x.id === id ? { ...x, status: "cancelled" } : x)) });
}

export function addCredit(amount: number, note: string) {
  set({ wallet: topUp(state.wallet, amount, note, Date.now()) });
}

export function clearSample() {
  set({ sample: false, sessions: state.sessions.filter((s) => !s.sample), xp: {}, wallet: { balance: 0, held: 0, tx: [] } });
}

export function resetAll() {
  state = fresh();
  emit();
  AsyncStorage.removeItem(KEY).catch(() => {});
}

// Derived figures the screens share.
const startOfDay = (t: number) => new Date(new Date(t).setHours(0, 0, 0, 0)).getTime();
export function stats(s: State, now = Date.now()) {
  const done = s.sessions.filter((x) => x.status === "done");
  const minutes = (role: "learn" | "teach") => done.filter((x) => x.role === role).reduce((a, x) => a + x.minutes, 0);
  const today = done.filter((x) => startOfDay(x.at) === startOfDay(now));
  const week = done.filter((x) => now - x.at < 7 * DAY);
  const totalXp = Object.values(s.xp).reduce((a, b) => a + b, 0);
  const rated = done.filter((x) => x.role === "teach" && x.rating);
  const avgQuality = done.length ? done.reduce((a, x) => a + (x.quality ?? 0), 0) / done.length : 0;
  const trust = done.length ? Math.round(Math.min(99, 55 + avgQuality * 0.35 + Math.min(10, done.length))) : 50;
  // Days in a row, ending today or yesterday, with a finished session.
  const days = new Set(done.map((x) => startOfDay(x.at)));
  let streak = 0;
  let d = days.has(startOfDay(now)) ? startOfDay(now) : startOfDay(now) - DAY;
  while (days.has(d)) {
    streak++;
    d -= DAY;
  }
  const progress: Record<string, number> = {
    d1: today.length,
    d2: today.reduce((a, x) => a + x.minutes, 0),
    w1: week.length,
    w2: 372 + Math.round(week.reduce((a, x) => a + x.minutes, 0) / 60),
  };
  return { done, learnMinutes: minutes("learn"), teachMinutes: minutes("teach"), totalXp, trust, streak, teachRating: rated.length ? rated.reduce((a, x) => a + (x.rating ?? 0), 0) / rated.length : 0, challenges: CHALLENGES.map((c) => ({ ...c, value: Math.min(c.goal, progress[c.id] ?? 0) })) };
}
