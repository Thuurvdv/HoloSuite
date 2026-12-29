export type Mark = "exact" | "misplaced" | "absent";
export interface Guess { symbols: number[]; marks: Mark[] }

export interface BadgeTuning {
  codeLength: number;
  symbolCount: number;
  tries: number;
  freeSymbols: number;
}

/** Line art on a 24 × 24 grid. A code stores positions in this list. */
export const SYMBOLS = [
  { name: "Key", path: "M11 12A4 4 0 1 1 3 12A4 4 0 1 1 11 12H21V16M17 12V15" },
  { name: "Eye", path: "M2 12Q12 2 22 12Q12 22 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z" },
  { name: "Bolt", path: "M14 2L5 13H11L10 22L19 10H13Z" },
  { name: "Shield", path: "M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5Z" },
  { name: "Moon", path: "M20 15A9 9 0 1 1 10 3A7 7 0 0 0 20 15Z" },
  { name: "Wave", path: "M2 9Q5 4 8.5 9T15.5 9T22 9M2 17Q5 12 8.5 17T15.5 17T22 17" },
  { name: "Crown", path: "M3 19H21L22 7L16.5 12L12 4L7.5 12L2 7Z" },
  { name: "Star", path: "M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" },
  { name: "Drop", path: "M12 2Q5 11 5 15A7 7 0 0 0 19 15Q19 11 12 2Z" },
  { name: "Hourglass", path: "M6 3H18M6 21H18M7 3Q7 9 12 12Q17 9 17 3M7 21Q7 15 12 12Q17 15 17 21" }
] as const;

export const TUNING_LIMITS = {
  codeLength: { min: 3, max: 5 },
  symbolCount: { min: 4, max: SYMBOLS.length },
  tries: { min: 3, max: 8 },
  freeSymbols: { min: 0, max: 3 }
} as const;

const STANDARD: BadgeTuning = { codeLength: 4, symbolCount: 7, tries: 6, freeSymbols: 0 };

/** Symbols never repeat in a code, so there must be more of them than slots, and at least two slots left to guess. */
export function normalizeBadgeTuning(value: any = {}, fallback: BadgeTuning = STANDARD): BadgeTuning {
  const read = (key: keyof BadgeTuning, min: number = TUNING_LIMITS[key].min, max: number = TUNING_LIMITS[key].max) => {
    const raw = value?.[key];
    const parsed = raw === null || raw === undefined || raw === "" ? NaN : Number(raw);
    return Math.max(min, Math.min(max, Math.round(Number.isFinite(parsed) ? parsed : fallback[key])));
  };
  const codeLength = read("codeLength");
  return {
    codeLength,
    symbolCount: read("symbolCount", codeLength + 1),
    tries: read("tries"),
    freeSymbols: read("freeSymbols", 0, codeLength - 2)
  };
}

export function createCode({ codeLength, symbolCount }: BadgeTuning, random = Math.random): number[] {
  const symbols = Array.from({ length: symbolCount }, (_, index) => index);
  for (let index = symbols.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [symbols[index], symbols[other]] = [symbols[other], symbols[index]];
  }
  return symbols.slice(0, codeLength);
}

export function markGuess(code: readonly number[], guess: readonly number[]): Mark[] {
  return guess.map((symbol, slot) => symbol === code[slot] ? "exact" : code.includes(symbol) ? "misplaced" : "absent");
}

/** The most useful thing the reader has said about each symbol so far. */
export function knownMarks(guesses: readonly Guess[]): Map<number, Mark> {
  const rank = { absent: 0, misplaced: 1, exact: 2 };
  const known = new Map<number, Mark>();
  for (const { symbols, marks } of guesses) {
    symbols.forEach((symbol, slot) => {
      const previous = known.get(symbol);
      if (!previous || rank[marks[slot]] > rank[previous]) known.set(symbol, marks[slot]);
    });
  }
  return known;
}
