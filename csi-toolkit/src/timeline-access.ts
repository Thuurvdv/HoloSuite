import { isValidTiming } from "./timeline-time";

// The legacy Board treats hidden records as dimmed. Apply this boundary before
// preparing the dedicated timeline, including the records it can navigate to.
export function isTimelineVisible(record: { visibility?: string; hidden?: boolean }) {
  return record.visibility !== "gm" && !record.hidden;
}

export function reorderTimeline<Event extends { id: string; visibility?: string; hidden?: boolean }>(
  events: Event[], id: string, direction: string, isGM: boolean
) {
  const indexes = events.flatMap((event, index) => isGM || isTimelineVisible(event) ? [index] : []);
  const current = indexes.findIndex(index => events[index].id === id);
  const offset = direction === "up" ? -1 : direction === "down" ? 1 : 0;
  const target = indexes[current + offset];
  if (current < 0 || !offset || target === undefined) return false;
  const index = indexes[current];
  [events[index], events[target]] = [events[target], events[index]];
  return true;
}

function protectedRecordIds(caseData: any) {
  return new Set<string>(["evidence", "suspects", "locations", "timeline"].flatMap(collection =>
    caseData[collection].filter((record: any) => !isTimelineVisible(record)).map((record: any) => record.id)));
}

function touchesProtectedEvent(link: { fromId: string; toId: string }, ids: Set<string>) {
  return ids.has(link.fromId) || ids.has(link.toId);
}

export function stripProtectedTimeline(caseData: any) {
  const protectedIds = new Set<string>(caseData.timeline.filter((event: any) => !isTimelineVisible(event)).map((event: any) => event.id));
  const privateRecords = protectedRecordIds(caseData);
  caseData.timeline = caseData.timeline.filter(isTimelineVisible);
  for (const event of caseData.timeline) event.linkedItemIds = event.linkedItemIds.filter((id: string) => !privateRecords.has(id));
  caseData.connections = caseData.connections.filter((link: any) => !touchesProtectedEvent(link, protectedIds));
  for (const id of protectedIds) delete caseData.boardLayout.cards[id];
}

export function canApplyPlayerTimeline(incoming: any, stored: any) {
  if (!stored || !Array.isArray(incoming.timeline)) return false;
  const privateIds = new Set(stored.timeline.filter((event: any) => !isTimelineVisible(event)).map((event: any) => event.id));
  return incoming.timeline.every((event: any) =>
    event && !privateIds.has(event.id) && isTimelineVisible(event) && isValidTiming(event.timing));
}

export function restoreProtectedTimeline(incoming: any, stored: any) {
  const protectedEvents = stored.timeline.filter((event: any) => !isTimelineVisible(event));
  const ids = new Set<string>(protectedEvents.map((event: any) => event.id));
  const privateRecords = protectedRecordIds(stored);
  const priorById = new Map<string, any>(stored.timeline.map((event: any) => [event.id, event]));
  for (const event of incoming.timeline) {
    const privateLinks = priorById.get(event.id)?.linkedItemIds.filter((id: string) => privateRecords.has(id)) ?? [];
    event.linkedItemIds = [...event.linkedItemIds.filter((id: string) => !privateRecords.has(id)), ...privateLinks];
  }
  stored.timeline.forEach((event: any, index: number) => {
    if (!ids.has(event.id)) return;
    incoming.timeline.splice(index, 0, event);
    if (stored.boardLayout.cards[event.id]) incoming.boardLayout.cards[event.id] = stored.boardLayout.cards[event.id];
    else delete incoming.boardLayout.cards[event.id];
  });
  const existingEndpoints = new Set(["evidence", "suspects", "locations", "timeline"]
    .flatMap(collection => incoming[collection].map((record: any) => record.id)));
  const removedIds = new Set(["evidence", "suspects", "locations", "timeline"]
    .flatMap(collection => stored[collection].map((record: any) => record.id))
    .filter(id => !existingEndpoints.has(id)));
  for (const event of incoming.timeline) {
    event.linkedItemIds = event.linkedItemIds.filter((id: string) => !removedIds.has(id));
  }
  const privateLinks = stored.connections.filter((link: any) => touchesProtectedEvent(link, ids));
  const privateLinkIds = new Set(privateLinks.map((link: any) => link.id));
  incoming.connections = incoming.connections.filter((link: any) =>
    !privateLinkIds.has(link.id) && !touchesProtectedEvent(link, ids));
  incoming.connections.push(...privateLinks.filter((link: any) => existingEndpoints.has(link.fromId) && existingEndpoints.has(link.toId)));
}
