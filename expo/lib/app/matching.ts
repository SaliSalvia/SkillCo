import type { RankIndex } from "./levels";

export type Candidate = {
  id: string;
  skills: Record<string, RankIndex>;
  rating: number; // 0..5
  successRate: number; // 0..1
  languages: string[];
  online: boolean;
};

export type Ask = { skillId: string; learnerRank: RankIndex; language: string };

/** 0..100: how well a coach fits an ask. A coach who does not teach the skill, or is below the learner, scores 0. */
export function matchScore(c: Candidate, ask: Ask): number {
  const rank = c.skills[ask.skillId];
  if (rank === undefined || rank < ask.learnerRank) return 0;
  // One or two ranks above the learner teaches best; far above is still fine, equal is weak.
  const gap = rank - ask.learnerRank;
  const level = gap === 0 ? 0.5 : gap <= 2 ? 1 : 0.8;
  const score =
    30 * level + 25 * (c.rating / 5) + 20 * c.successRate + 10 * (c.languages.includes(ask.language) ? 1 : 0) + 15 * (c.online ? 1 : 0);
  return Math.round(score);
}

/** Coaches that fit, best first. With `instant`, only those online now. */
export function rankCandidates<T extends Candidate>(all: readonly T[], ask: Ask, instant: boolean): { coach: T; score: number }[] {
  return all
    .filter((c) => !instant || c.online)
    .map((coach) => ({ coach, score: matchScore(coach, ask) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** The quality of a session, 0..100, from what happened in it: goals reached, time used, and notes kept. Ticking every goal in a session that barely ran stays under the release line. */
export function sessionQuality(goalsDone: number, goalsTotal: number, minutesUsed: number, minutesPlanned: number, hasNotes: boolean): number {
  const goals = goalsTotal > 0 ? goalsDone / goalsTotal : 0.5;
  const time = minutesPlanned > 0 ? Math.min(1, minutesUsed / minutesPlanned) : 0;
  return Math.round(45 * goals + 45 * time + (hasNotes ? 10 : 0));
}
