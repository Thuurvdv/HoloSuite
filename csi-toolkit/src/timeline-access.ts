import { isValidTiming } from "./timeline-time";
import { COLLECTIONS } from "./case-model";

const CARD_COLLECTIONS = COLLECTIONS.filter(collection => collection !== "connections");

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

function records(caseData: any, collection: string): any[] {
  const items = caseData[collection];
  return Array.isArray(items) ? items : [];
}

function isProtectedCard(card: any, collection: string, keepHiddenTimeline = false) {
  return card.visibility === "gm" || (!keepHiddenTimeline && collection === "timeline" && card.hidden);
}

function protectedCardIds(caseData: any, keepHiddenTimeline = false) {
  return new Set<string>(CARD_COLLECTIONS.flatMap(collection =>
    records(caseData, collection).filter(card => card && isProtectedCard(card, collection, keepHiddenTimeline)).map(card => card.id)));
}

function isProtectedConnection(link: any, ids: Set<string>) {
  return link.visibility === "gm" || ids.has(link.fromId) || ids.has(link.toId);
}

export function stripProtectedRecords(caseData: any, { keepHiddenTimeline = false } = {}) {
  const ids = protectedCardIds(caseData, keepHiddenTimeline);
  for (const collection of CARD_COLLECTIONS) {
    caseData[collection] = records(caseData, collection).filter(card => card && !ids.has(card.id));
  }
  const linkedIds = new Set(ids);
  if (!keepHiddenTimeline) {
    for (const collection of CARD_COLLECTIONS) {
      for (const card of caseData[collection]) if (card.hidden) linkedIds.add(card.id);
    }
  }
  for (const event of caseData.timeline) {
    if (Array.isArray(event.linkedItemIds)) event.linkedItemIds = event.linkedItemIds.filter((id: string) => !linkedIds.has(id));
  }
  caseData.connections = records(caseData, "connections").filter(link => link && !isProtectedConnection(link, ids));
  const positions = caseData.boardLayout?.cards;
  if (positions) for (const id of ids) delete positions[id];
}

export function canApplyPlayerRecords(incoming: any, stored: any) {
  if (!stored) return false;
  const ids = protectedCardIds(stored);
  const privateConnectionIds = new Set(stored.connections.filter(link => isProtectedConnection(link, ids)).map(link => link.id));
  return CARD_COLLECTIONS.every(collection => Array.isArray(incoming[collection]) &&
    incoming[collection].every(card => card && !ids.has(card.id) && !isProtectedCard(card, collection) &&
      (collection !== "timeline" || isValidTiming(card.timing)))) &&
    Array.isArray(incoming.connections) && incoming.connections.every(link =>
      link && !privateConnectionIds.has(link.id) && !isProtectedConnection(link, ids));
}

export function restoreProtectedCardPositions(positions: any, stored: any) {
  for (const id of protectedCardIds(stored)) {
    if (Object.hasOwn(stored.boardLayout.cards, id)) positions[id] = stored.boardLayout.cards[id];
    else delete positions[id];
  }
}

export function restoreProtectedRecords(incoming: any, stored: any) {
  const ids = protectedCardIds(stored);
  const privateRecords = new Set(CARD_COLLECTIONS.flatMap(collection =>
    stored[collection].filter(card => !isTimelineVisible(card)).map(card => card.id)));
  const priorById = new Map<string, any>(stored.timeline.map(event => [event.id, event]));
  for (const event of incoming.timeline) {
    const privateLinks = priorById.get(event.id)?.linkedItemIds.filter((id: string) => privateRecords.has(id)) ?? [];
    event.linkedItemIds = [...event.linkedItemIds.filter((id: string) => !privateRecords.has(id)), ...privateLinks];
  }
  for (const collection of CARD_COLLECTIONS) {
    stored[collection].forEach((card, index) => {
      if (ids.has(card.id)) incoming[collection].splice(index, 0, card);
    });
  }
  restoreProtectedCardPositions(incoming.boardLayout.cards, stored);

  const existingEndpoints = new Set(CARD_COLLECTIONS.flatMap(collection => incoming[collection].map(card => card.id)));
  const removedIds = new Set(CARD_COLLECTIONS.flatMap(collection => stored[collection].map(card => card.id))
    .filter(id => !existingEndpoints.has(id)));
  for (const event of incoming.timeline) {
    event.linkedItemIds = event.linkedItemIds.filter((id: string) => !removedIds.has(id));
  }
  stored.connections.forEach((link, index) => {
    if (isProtectedConnection(link, ids) && existingEndpoints.has(link.fromId) && existingEndpoints.has(link.toId)) {
      incoming.connections.splice(index, 0, link);
    }
  });
}
