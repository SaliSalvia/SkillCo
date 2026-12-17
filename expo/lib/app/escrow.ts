export type TxType = "topup" | "hold" | "release" | "refund" | "earn" | "tip" | "withdraw";
export type Tx = { id: string; type: TxType; amount: number; at: number; note: string; sessionId?: string };
export type Wallet = { balance: number; held: number; tx: Tx[] };

/** The lowest session quality at which money may leave escrow for the coach. */
export const RELEASE_QUALITY = 60;

export type Outcome = "released" | "refunded" | "review";

/**
 * Where a session's held money goes. It reaches the coach only when the quality check passed AND the learner
 * confirmed; a failed check with an unhappy learner refunds; a disagreement between the two goes to review.
 */
export function settle(quality: number, learnerConfirmed: boolean): Outcome {
  const passed = quality >= RELEASE_QUALITY;
  if (passed && learnerConfirmed) return "released";
  if (!passed && !learnerConfirmed) return "refunded";
  return "review";
}

const tx = (type: TxType, amount: number, note: string, at: number, sessionId?: string): Tx => ({
  id: `${type}-${at}-${Math.round(amount)}-${sessionId ?? ""}`,
  type,
  amount,
  at,
  note,
  sessionId,
});

export function topUp(w: Wallet, amount: number, note: string, at: number): Wallet {
  if (!(amount > 0)) return w;
  return { ...w, balance: w.balance + amount, tx: [tx("topup", amount, note, at), ...w.tx] };
}

/** Moves the session price from the balance into escrow; null when the balance does not cover it. */
export function hold(w: Wallet, amount: number, note: string, at: number, sessionId: string): Wallet | null {
  if (!(amount > 0) || w.balance < amount) return null;
  return { balance: w.balance - amount, held: w.held + amount, tx: [tx("hold", -amount, note, at, sessionId), ...w.tx] };
}

/** Held money leaves for the coach. */
export function release(w: Wallet, amount: number, note: string, at: number, sessionId: string): Wallet {
  const a = Math.min(amount, w.held);
  return { ...w, held: w.held - a, tx: [tx("release", 0, note, at, sessionId), ...w.tx] };
}

/** Held money comes back to the balance. */
export function refund(w: Wallet, amount: number, note: string, at: number, sessionId: string): Wallet {
  const a = Math.min(amount, w.held);
  return { balance: w.balance + a, held: w.held - a, tx: [tx("refund", a, note, at, sessionId), ...w.tx] };
}

/** A tip is paid from the balance at once; null when the balance does not cover it. */
export function tip(w: Wallet, amount: number, note: string, at: number, sessionId: string): Wallet | null {
  if (!(amount > 0)) return w;
  if (w.balance < amount) return null;
  return { ...w, balance: w.balance - amount, tx: [tx("tip", -amount, note, at, sessionId), ...w.tx] };
}

/** What the person earned by teaching, after the platform's share. */
export const PLATFORM_FEE = 0.1;
export function earn(w: Wallet, price: number, note: string, at: number, sessionId: string): Wallet {
  const net = Math.round(price * (1 - PLATFORM_FEE));
  return { ...w, balance: w.balance + net, tx: [tx("earn", net, note, at, sessionId), ...w.tx] };
}
