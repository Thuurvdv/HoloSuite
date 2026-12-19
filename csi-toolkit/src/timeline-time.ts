export const TIME_PRECISIONS = ["unknown", "exact", "approximate"] as const;
export const EVENT_RELIABILITIES = ["confirmed", "unverified", "disputed"] as const;
export const CASE_MINUTES = "Case minutes";
export type TimePrecision = typeof TIME_PRECISIONS[number];
export type EventReliability = typeof EVENT_RELIABILITIES[number] | "";
export type EventTiming = { precision: TimePrecision; domain: string; start: number | null; end: number | null };

function readMinute(value: unknown): number | null {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
  const minute = Number(value);
  return Number.isFinite(minute) && Math.abs(minute) <= 1e12 ? minute : null;
}

export function normalizeTiming(value: any): EventTiming {
  const precision = TIME_PRECISIONS.includes(value?.precision) ? value.precision : "unknown";
  const start = precision === "unknown" ? null : readMinute(value?.start);
  const end = readMinute(value?.end);
  return {
    precision,
    domain: typeof value?.domain === "string" && value.domain.trim() ? value.domain.trim().slice(0, 100) : CASE_MINUTES,
    start,
    end: start !== null && end !== null && end >= start ? end : null
  };
}

export function isValidTiming(value: any): boolean {
  if (value == null) return true;
  if (!TIME_PRECISIONS.includes(value.precision)) return false;
  const present = (field: unknown) => field !== null && field !== undefined && field !== "";
  const timing = normalizeTiming(value);
  return (!present(value.start) || timing.start !== null) && (!present(value.end) || timing.end !== null);
}

export function normalizeReliability(value: any): EventReliability {
  return EVENT_RELIABILITIES.includes(value) ? value : "";
}

// Days are explicit, with Day 0 at the case's chosen midnight.
export function fromCaseClock(day: string, clock: string): number | null {
  if (!/^[+-]?\d+$/.test(day.trim()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) return null;
  const [hours, minutes] = clock.split(":").map(Number);
  return readMinute(Number(day) * 1440 + hours * 60 + minutes);
}

export function readTimingForm(get: (name: string) => string) {
  const draft: { precision: string; domain: string; start: string | number | null; end: string | number | null } = {
    precision: get("precision"), domain: get("timeDomain"), start: get("timeStart"), end: get("timeEnd")
  };
  if (get("timeEntry") === "clock") {
    for (const [part, dayName, clockName] of [["start", "timeDay", "timeClock"], ["end", "timeEndDay", "timeEndClock"]] as const) {
      const day = get(dayName);
      const clock = get(clockName);
      draft[part] = day || clock ? fromCaseClock(day, clock) : "";
      if (draft[part] === null) return { error: "Enter an explicit day and a valid 24-hour time for each clock entry." };
    }
    draft.domain = CASE_MINUTES;
  }
  if (!isValidTiming(draft)) return { error: "Use exact or approximate timing for coordinates. Enter a finite start and an optional end at or after the start." };
  return { timing: normalizeTiming(draft) };
}

export function timingLabel(timing: EventTiming): string {
  if (timing.start === null) return "";
  const minutes = timing.end === null ? String(timing.start) : `${timing.start}–${timing.end}`;
  return `${minutes} min · ${timing.domain}`;
}
