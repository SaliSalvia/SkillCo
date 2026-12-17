export const RANKS = ["مبتدی", "متوسط", "پیشرفته", "استاد", "اسطوره"] as const;
export type RankIndex = 0 | 1 | 2 | 3 | 4;

/** XP at which each rank starts. */
export const RANK_XP = [0, 300, 900, 2000, 4000] as const;

export function rankIndex(xp: number): RankIndex {
  let r = 0;
  for (let i = 0; i < RANK_XP.length; i++) if (xp >= RANK_XP[i]) r = i;
  return r as RankIndex;
}

export function rankName(xp: number): string {
  return RANKS[rankIndex(xp)];
}

/** Where the person stands inside their rank: share done and XP left to the next one (0 at the top rank). */
export function rankProgress(xp: number): { rank: RankIndex; share: number; toNext: number; next: string | null } {
  const rank = rankIndex(xp);
  if (rank === 4) return { rank, share: 1, toNext: 0, next: null };
  const from = RANK_XP[rank];
  const to = RANK_XP[rank + 1];
  return { rank, share: (xp - from) / (to - from), toNext: to - xp, next: RANKS[rank + 1] };
}

/** XP a finished session earns: a point a minute, scaled by its quality, with a small bonus for teaching. */
export function sessionXp(minutes: number, quality: number, role: "learn" | "teach"): number {
  const base = Math.max(0, minutes) * (0.5 + Math.min(100, Math.max(0, quality)) / 100);
  return Math.round(base * (role === "teach" ? 1.2 : 1));
}
