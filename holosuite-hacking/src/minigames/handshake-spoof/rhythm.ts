export const BEAT_MS = 600;
export const SLOT_MS = BEAT_MS / 2;
export const BAR_MS = BEAT_MS * 4;
export const RESPONSE_DOWNBEAT_MS = BAR_MS * 2;
export const MIN_HIT_WINDOW_MS = 40;
export const MAX_HIT_WINDOW_MS = BEAT_MS / 2 - 1;
export const DEFAULT_HIT_WINDOW_MS = 140;

export const RHYTHMS: readonly (readonly number[])[] = [
  [0, 3, 6],
  [0, 2, 5],
  [0, 4, 7],
  [1, 3, 6],
  [2, 4, 7]
];

export function normalizeHitWindow(value: unknown, fallback = DEFAULT_HIT_WINDOW_MS) {
  const parsed = typeof value === "number" || (typeof value === "string" && value.trim())
    ? Number(value)
    : fallback;
  const window = Number.isFinite(parsed) ? Math.round(parsed) : fallback;
  return Math.max(MIN_HIT_WINDOW_MS, Math.min(MAX_HIT_WINDOW_MS, window));
}

export function responseBounds(pattern: readonly number[], hitWindowMs: number) {
  return {
    opensAt: -hitWindowMs,
    closesAt: Math.max(BAR_MS, pattern[pattern.length - 1] * SLOT_MS + hitWindowMs)
  };
}

export function scoreRhythm(pattern: readonly number[], tapTimes: readonly number[], hitWindowMs: number) {
  const { opensAt, closesAt } = responseBounds(pattern, hitWindowMs);
  const targets = pattern.map(slot => slot * SLOT_MS);
  const hits = new Set<number>();
  const timingOffsets = new Map<number, number>();
  const extras: number[] = [];

  for (const tap of tapTimes.filter(time => time >= opensAt && time <= closesAt).sort((a, b) => a - b)) {
    const target = targets.findIndex(time => Math.abs(tap - time) <= hitWindowMs);
    if (target === -1) {
      const nearest = targets.reduce((best, time, index) =>
        Math.abs(tap - time) < Math.abs(tap - targets[best]) ? index : best, 0);
      const offset = tap - targets[nearest];
      if (Math.abs(offset) < Math.abs(timingOffsets.get(nearest) ?? Infinity)) timingOffsets.set(nearest, offset);
    }
    if (target === -1 || hits.has(target)) extras.push(tap);
    else hits.add(target);
  }

  const diagnostics = targets.flatMap((_, index) => {
    if (hits.has(index)) return [];
    const miss = `Note ${index + 1} missed`;
    const offset = timingOffsets.get(index);
    return [offset == null ? miss : `${miss} (${Math.round(Math.abs(offset))} ms ${offset < 0 ? "early" : "late"})`];
  });
  if (extras.length) diagnostics.push(`${extras.length} extra ${extras.length === 1 ? "tap" : "taps"}`);

  return { success: hits.size === targets.length && extras.length === 0, hits: hits.size, diagnostics };
}
