import { describe, expect, test } from "bun:test";

import { hold, refund, release, settle, tip, topUp, earn, type Wallet } from "./escrow";
import { normalizeEmail, normalizePhone, grouped } from "./fa";
import { rankIndex, rankName, rankProgress } from "./levels";
import { matchScore, rankCandidates, sessionQuality, type Candidate } from "./matching";

const empty: Wallet = { balance: 0, held: 0, tx: [] };

describe("escrow", () => {
  test("money is released only after the quality check AND the learner's confirmation", () => {
    expect(settle(80, true)).toBe("released");
    expect(settle(80, false)).toBe("review");
    expect(settle(40, true)).toBe("review");
    expect(settle(40, false)).toBe("refunded");
  });
  test("holding moves money out of the balance and refuses when it is short", () => {
    const w = topUp(empty, 200_000, "", 1);
    expect(hold(w, 250_000, "", 2, "s")).toBeNull();
    const h = hold(w, 150_000, "", 2, "s")!;
    expect(h.balance).toBe(50_000);
    expect(h.held).toBe(150_000);
    expect(refund(h, 150_000, "", 3, "s").balance).toBe(200_000);
    const r = release(h, 150_000, "", 3, "s");
    expect(r.balance).toBe(50_000);
    expect(r.held).toBe(0);
  });
  test("a tip cannot exceed the balance; teaching pays the price minus 10%", () => {
    expect(tip(topUp(empty, 10_000, "", 1), 20_000, "", 2, "s")).toBeNull();
    expect(earn(empty, 100_000, "", 1, "s").balance).toBe(90_000);
  });
});

describe("ranks", () => {
  test("the five ranks in order", () => {
    expect([0, 300, 900, 2000, 4000].map(rankName)).toEqual(["مبتدی", "متوسط", "پیشرفته", "استاد", "اسطوره"]);
    expect(rankIndex(299)).toBe(0);
    expect(rankProgress(600)).toEqual({ rank: 1, share: 0.5, toNext: 300, next: "پیشرفته" });
    expect(rankProgress(9000).next).toBeNull();
  });
});

describe("matching", () => {
  const base: Candidate = { id: "a", skills: { en: 3 }, rating: 4.8, successRate: 0.9, languages: ["fa"], online: true };
  test("a coach below the learner or without the skill never matches", () => {
    expect(matchScore(base, { skillId: "py", learnerRank: 0, language: "fa" })).toBe(0);
    expect(matchScore({ ...base, skills: { en: 0 } }, { skillId: "en", learnerRank: 2, language: "fa" })).toBe(0);
  });
  test("online, better rated coaches come first, and instant matching skips offline ones", () => {
    const off = { ...base, id: "b", online: false };
    const weak = { ...base, id: "c", rating: 3 };
    const ask = { skillId: "en", learnerRank: 1 as const, language: "fa" };
    expect(rankCandidates([weak, off, base], ask, false).map((m) => m.coach.id)).toEqual(["a", "c", "b"]);
    expect(rankCandidates([off, base], ask, true).map((m) => m.coach.id)).toEqual(["a"]);
  });
  test("session quality rises with goals reached and time used", () => {
    expect(sessionQuality(3, 3, 30, 30, true)).toBe(100);
    expect(sessionQuality(0, 3, 3, 30, false)).toBeLessThan(60);
    // Every goal ticked in a session that did not really run must not release the money.
    expect(sessionQuality(3, 3, 1, 30, true)).toBeLessThan(60);
  });
});

describe("input", () => {
  test("phone numbers are taken the way people type them", () => {
    expect(normalizePhone("۰۹۱۲ ۱۲۳-۴۵۶۷")).toBe("09121234567");
    expect(normalizePhone("+98 912 123 4567")).toBe("09121234567");
    expect(normalizePhone("9121234567")).toBe("09121234567");
    expect(normalizePhone("0212345")).toBeNull();
  });
  test("sign-up emails are cleaned up, and things that are not emails are refused", () => {
    expect(normalizeEmail("  Ali@Example.IR ")).toBe("ali@example.ir");
    expect(normalizeEmail("ali@example")).toBeNull();
    expect(normalizeEmail("ali example@x.ir")).toBeNull();
    expect(normalizeEmail("09121234567")).toBeNull();
  });
  test("amounts are grouped in threes", () => {
    expect(grouped(1250000)).toBe("۱٬۲۵۰٬۰۰۰");
  });
});
