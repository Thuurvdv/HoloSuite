import { MESSAGE_SCHEMA_VERSION } from "./constants";
import { liveOutboxMessages, queueMessage } from "./message-archive";
import { playerMessageHistory } from "./message-history";
import { archivedMessages, readableArchiveRecord } from "./message-vault";
import { isArchiveGM } from "./archive-access";
import { createThreadIdForContact, CyberCallMessage, normalizeMessage } from "./message-model";
import { getCyberCallCharacterId, getUserDisplayName, getUserTokenImage, normalizeContact } from "./call-model";

declare const game: any;

function getGMUserIds() {
  return (game.users?.contents ?? [])
    .filter((user: any) => user.isGM)
    .map((user: any) => user.id);
}

function uniqueStrings(values: any[]) {
  return [...new Set(values.map((value) => String(value ?? "").trim()).filter(Boolean))];
}

function getRecipientUserIds(contact: any) {
  const explicit = Array.isArray(contact?.userIds)
    ? contact.userIds
    : contact?.userId
      ? [contact.userId]
      : [];
  const normalized = uniqueStrings(explicit);
  if (normalized.length) return normalized;
  return getGMUserIds();
}

function hasExplicitUserRecipient(contact: any) {
  return Boolean(contact?.userId || (Array.isArray(contact?.userIds) && contact.userIds.length));
}

export function getStoredMessages(): CyberCallMessage[] {
  if (isArchiveGM()) return archivedMessages().filter(message => readableArchiveRecord(message, game.user));
  const messages = new Map<string, CyberCallMessage>();
  for (const user of game.users.contents) {
    for (const message of liveOutboxMessages(user)) messages.set(message.id, message);
  }
  for (const message of playerMessageHistory()) messages.set(message.id, message);
  return [...messages.values()];
}

export async function sendMessageToContact(contactSource: any, bodySource: any, options: any = {}) {
  const contact = normalizeContact(contactSource);
  const body = String(bodySource ?? "").trim();
  if (!body) return null;

  const senderUser = game.user;
  const recipientUserIds = options.recipientUserIds
    ? uniqueStrings(options.recipientUserIds)
    : getRecipientUserIds(contactSource);
  const routesToGMManagedContact = !hasExplicitUserRecipient(contactSource);
  const isGroup = options.conversationType === "group";
  const participantActorIds = Object.fromEntries(uniqueStrings([senderUser?.id, ...recipientUserIds]).map(id => [
    id, options.participantActorIds?.[id] ?? getCyberCallCharacterId(game.users?.get?.(id))
  ]));
  const threadId = String(options.threadId ?? createThreadIdForContact(contactSource, senderUser?.id, { ...options, participantActorIds }));
  const senderName = String(options.senderName ?? "").trim() || getUserDisplayName(senderUser, "Unknown Sender");
  const defaultActorId = senderUser?.isGM === true ? "" : senderUser?.character?.id;
  const senderActorId = String(options.senderActorId ?? defaultActorId ?? "").trim();
  const senderNumber = String(options.senderNumber ?? "").trim();
  const message = normalizeMessage({
    threadId,
    senderUserId: senderUser?.id ?? "",
    senderActorId,
    senderName,
    senderNumber,
    senderImage: String(options.senderImage ?? getUserTokenImage(senderUser)).trim(),
    recipientUserIds,
    participantActorIds,
    recipientActorIds: contact.actorId ? [contact.actorId] : [],
    recipientNumbers: options.recipientNumbers ?? (contact.number ? [contact.number] : []),
    contactName: String(options.contactName ?? contact.name ?? ""),
    contactImage: String(options.contactImage ?? contact.image ?? ""),
    contactUserId: String(options.contactUserId ?? contact.userId ?? ""),
    contactManagedByGM: !isGroup && (options.contactManagedByGM ?? (contact.managedByGM === true || routesToGMManagedContact)),
    contactIsNpc: !isGroup && (options.contactIsNpc ?? (contact.isNpc === true || routesToGMManagedContact)),
    body,
    messageType: String(options.messageType ?? "text"),
    eventType: String(options.eventType ?? ""),
    conversationType: String(options.conversationType ?? "direct"),
    groupId: String(options.groupId ?? ""),
    groupName: String(options.groupName ?? ""),
    groupMemberUserIds: options.groupMemberUserIds ?? [],
    groupMemberNames: options.groupMemberNames ?? [],
    groupNpcMembers: options.groupNpcMembers ?? [],
    schemaVersion: MESSAGE_SCHEMA_VERSION
  });
  return queueMessage(message);
}

export async function createMessageEvent(contactSource: any, bodySource: any, options: any = {}) {
  return sendMessageToContact(contactSource, bodySource, {
    ...options,
    messageType: options.messageType ?? "event"
  });
}
