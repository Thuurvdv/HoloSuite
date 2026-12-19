import { EventReliability, EventTiming } from "./timeline-time";

export type TimelineEvent = {
  id: string;
  title: string;
  time: string;
  description: string;
  timing?: EventTiming;
  reliability?: EventReliability;
};

export function nearestTimelineIndex(center: number, first: number, spacing: number, count: number) {
  if (!count) return -1;
  return Math.max(0, Math.min(count - 1, Math.round((center - first) / Math.max(1, spacing))));
}

export function filterTimelineEvents(events: TimelineEvent[], query: string, reliability: string) {
  const term = query.trim().toLocaleLowerCase();
  return events.filter(event => event.title.toLocaleLowerCase().includes(term) &&
    (!reliability || (event.reliability || "unspecified") === reliability));
}
