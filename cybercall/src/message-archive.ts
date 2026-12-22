import { MODULE_ID, MESSAGE_FLAG_KIND, SOCKET_NAME } from "./constants";
import { normalizeMessage, type CyberCallMessage } from "./message-model";
import { escapeHTML } from "./dom-utils";
import { getExpiredCallEventIds, isCallHistoryEvent } from "./history-retention";
import { openMessage } from "./message-crypto";
import { ARCHIVE_PACK, archiveDocumentId, archiveRecord, archivedMessageDocuments, deleteArchiveRecords, findArchiveRecord,
  loadArchiveDocuments, messageFlags, migrateEncryptedRecords, readArchivePack, saveArchiveRecords } from "./message-vault";
import { activeArchiveGM, isArchiveGM, isArchiveWriter, legacyArchiveKeys } from "./archive-access";

declare const game: any;
declare const ui: any;
declare const Hooks: any;

const ARCHIVE = "conversationArchive";
export const OUTBOX = "pendingMessages";
export const MIGRATED = "messageArchiveMigrated";
export const CLEANED_CHAT = "messageArchiveChatCleaned";

const flags = messageFlags;
export const isArchive = (doc: any) => typeof flags(doc)[ARCHIVE] === "string";
const journals = (): any[] => (game.journal?.contents ?? []).filter(isArchive);
const audience = (message: CyberCallMessage) => [...new Set([message.senderUserId, ...message.recipientUserIds])].sort();
const documentId = archiveDocumentId;
const writer = isArchiveWriter;
const validMessageArrays = (message: any) => ["recipientActorIds", "recipientNumbers", "groupMemberUserIds", "groupMemberNames"]
  .every(field => message[field] == null || Array.isArray(message[field]));

function normalizeOutboxMessage(raw: any, senderId: string, key: string) {
  if (raw?.senderUserId !== senderId || typeof raw.id !== "string" || !raw.id || documentId(raw.id) !== key
    || !Array.isArray(raw.recipientUserIds) || !validMessageArrays(raw) || !raw.body || !raw.threadId) return null;
  return normalizeMessage({ ...raw, chatMessageId: "" });
}

function canDeliverToPlayers(message: CyberCallMessage) {
  return (message.messageType === "text" || message.eventType === "group-created")
    && (message.conversationType === "group" || Boolean(message.contactUserId))
    && message.recipientUserIds.some(id => {
      const recipient = game.users.get(id);
      return recipient?.isGM === false && id !== message.senderUserId;
    });
}

export function liveOutboxMessages(user: any, entries = user.getFlag(MODULE_ID, OUTBOX) ?? {}): CyberCallMessage[] {
  return Object.entries(entries).flatMap(([key, raw]) => {
    const message = normalizeOutboxMessage(raw, user.id, key);
    if (!message || !canDeliverToPlayers(message)) return [];
    return message.senderUserId === game.user.id || message.recipientUserIds.includes(game.user.id) ? [message] : [];
  });
}

export function legacyMessage(doc: any): CyberCallMessage | null {
  const data = flags(doc);
  const raw = data.kind === MESSAGE_FLAG_KIND ? data : data.message;
  if (raw?.kind !== MESSAGE_FLAG_KIND || data.archiveNotice) return null;
  const author = doc.author?.id ?? doc.user?.id ?? doc.user ?? doc._source?.author ?? doc._source?.user;
  if (!Array.isArray(doc.whisper)) return null;
  const whisper = new Set(doc.whisper.map((u: any) => u?.id ?? u));
  if (!author || author !== raw.senderUserId || !whisper.size || !Array.isArray(raw.recipientUserIds)) return null;
  const participants = new Set([author, ...raw.recipientUserIds]);
  if (raw.recipientUserIds.some((id: string) => id !== author && !whisper.has(id))
    || [...whisper].some(id => !participants.has(id))) return null;
  const timestamp = new Date(raw.createdAt || doc.timestamp);
  if (!Number.isFinite(timestamp.getTime()) || !raw.threadId || !raw.body) return null;
  if (!validMessageArrays(raw)) return null;
  return normalizeMessage({ ...raw, id: raw.id || doc.id, chatMessageId: doc.id, createdAt: timestamp.toISOString() });
}

export async function queueMessage(message: CyberCallMessage) {
  const key = documentId(message.id);
  const user = game.user;
  try {
    await user.setFlag(MODULE_ID, `${OUTBOX}.${key}`, message);
  } catch (error) {
    ui.notifications?.error?.("CyberCall could not save the message to your outbox.");
    throw error;
  }
  if (writer()) await serviceArchive();
  const pending = user.getFlag(MODULE_ID, OUTBOX)?.[key];
  if (pending && !activeArchiveGM() && !canDeliverToPlayers(message)
    && (message.messageType === "text" || message.eventType === "group-created")) {
    ui.notifications?.info?.("Message queued. A GM will deliver it when they connect.");
  }
  return message;
}

function legacyPageRecord(page: any) {
  const { origin, message: raw } = flags(page);
  if (typeof origin !== "string" || raw?.kind !== MESSAGE_FLAG_KIND || !raw.id || !raw.threadId || !raw.senderUserId
    || !Array.isArray(raw.recipientUserIds) || !validMessageArrays(raw) || !Number.isFinite(Date.parse(raw.createdAt))) return null;
  const message = normalizeMessage(raw);
  if (flags(page.parent)[ARCHIVE] !== JSON.stringify([message.threadId, audience(message)])) return null;
  return { origin, message };
}

async function migrateJournals(pack: any) {
  let migrated = false;
  for (const entry of journals()) {
    if (!writer()) break;
    const pages = entry.pages.contents;
    const verified = pages.map(page => ({ page, record: legacyPageRecord(page) })).filter(item => item.record);
    const records = verified.map(item => item.record);
    await saveArchiveRecords(pack, records);
    for (const record of records) {
      const saved = findArchiveRecord(record.origin);
      if (!saved || JSON.stringify(normalizeMessage(saved.message)) !== JSON.stringify(record.message)) {
        throw new Error("A migrated CyberCall message could not be verified.");
      }
    }
    if (!writer()) break;
    const removable = verified.filter(({ page, record }) => {
      const current = legacyPageRecord(entry.pages.get(page.id));
      return current?.origin === record.origin && JSON.stringify(current.message) === JSON.stringify(record.message);
    });
    if (removable.length) await entry.deleteEmbeddedDocuments("JournalEntryPage", removable.map(item => item.page.id));
    if (!writer()) break;
    if (!entry.pages.contents.length) await entry.delete();
    else {
      if (!warnedJournals.has(entry.id)) {
        warnedJournals.add(entry.id);
        console.warn("CyberCall preserved unrecognized pages in journal", entry.id);
        ui.notifications?.warn?.("CyberCall kept unrecognized legacy journal pages for GM review. The journal ID is in the console.");
      }
    }
    migrated ||= Boolean(removable.length);
  }
  return migrated;
}

function noticeContent(threadId: string) {
  return `<div class="cybercall-chat-card">New CyberCall activity. <button type="button" data-cybercall-open-thread data-cybercall-thread-id="${escapeHTML(threadId)}">Open CyberCall</button></div>`;
}

async function migrateChat(pack: any) {
  if (game.settings.get(MODULE_ID, CLEANED_CHAT)) return false;
  const Chat = game.messages.documentClass;
  const chat = Chat.database?.get ? await Chat.database.get(Chat, { query: {} }) : game.messages.contents;
  const previouslyMigrated = game.settings.get(MODULE_ID, MIGRATED);
  const skipped: string[] = [];
  const records = [];
  const candidates = [];
  for (const doc of chat) {
    const data = flags(doc);
    if (data.archiveNotice) {
      if (typeof data.archiveOrigin === "string") candidates.push({ doc, origin: data.archiveOrigin, legacy: false });
      continue;
    }
    if (data.kind !== MESSAGE_FLAG_KIND && data.message?.kind !== MESSAGE_FLAG_KIND) continue;
    const message = legacyMessage(doc);
    if (!message) { skipped.push(doc.id); continue; }
    const origin = `chat:${doc.id}`;
    if (!previouslyMigrated) records.push({ origin, message });
    candidates.push({ doc, origin, legacy: true });
  }
  if (!writer()) return false;
  const added = await saveArchiveRecords(pack, records);
  const updates = [];
  for (const { doc, origin, legacy } of candidates) {
    const saved = findArchiveRecord(origin);
    if (!saved) {
      if (!previouslyMigrated || !legacy || !isCallHistoryEvent(doc)) skipped.push(doc.id);
      continue;
    }
    if (legacy && JSON.stringify(normalizeMessage(saved.message)) !== JSON.stringify(legacyMessage(doc))) {
      skipped.push(doc.id);
      continue;
    }
    const update: Record<string, unknown> = {
      _id: doc.id, content: noticeContent(saved.message.threadId),
      [`flags.${MODULE_ID}.archiveNotice`]: true, [`flags.${MODULE_ID}.archiveOrigin`]: origin
    };
    for (const key of Object.keys(flags(doc))) {
      if (!["archiveNotice", "archiveOrigin"].includes(key)) update[`flags.${MODULE_ID}.-=${key}`] = null;
    }
    updates.push(update);
  }
  for (let offset = 0; offset < updates.length && writer(); offset += 40) {
    const batch = updates.slice(offset, offset + 40);
    const saved = await Chat.updateDocuments(batch, { diff: false, renderSheet: false });
    if (saved.length !== batch.length) throw new Error("CyberCall could not update all legacy chat cards.");
  }
  if (!writer()) return Boolean(added);
  await game.settings.set(MODULE_ID, MIGRATED, true);
  await game.settings.set(MODULE_ID, CLEANED_CHAT, true);
  if (skipped.length) {
    console.warn("CyberCall preserved legacy chat records awaiting review:", skipped);
    ui.notifications?.warn?.(`CyberCall kept ${skipped.length} unverified chat records for GM review. Their IDs are in the console.`);
  }
  return Boolean(added);
}

async function deliver(pack: any, user: any, key: string, pending: any) {
  let raw = pending;
  if (pending?.version === 1) {
    const secret = legacyArchiveKeys()?.secretKey;
    const decrypted = secret && openMessage(pending, pending.publicKey, secret) as any;
    if (decrypted?.kind !== "outbox") {
      if (!warnedLegacyOutbox) {
        warnedLegacyOutbox = true;
        ui.notifications?.warn?.("CyberCall kept messages queued by the encrypted build. Connect with the GM browser that originally opened that archive to deliver them.");
      }
      return;
    }
    raw = decrypted.message;
  }
  const message = normalizeOutboxMessage(raw, user.id, key);
  if (!message) return;
  const origin = JSON.stringify([user.id, message.id]);
  const created = await saveArchiveRecords(pack, [{ origin, message }]);
  try { await user.unsetFlag(MODULE_ID, `${OUTBOX}.${key}`); }
  catch (error) { console.warn("CyberCall saved the message and will retry clearing its outbox entry.", error); }
  if (!created) return;
  try {
    const Chat = game.messages.documentClass;
    await Chat.create({
      speaker: Chat.getSpeaker({ alias: "CyberCall" }), whisper: audience(message),
      content: noticeContent(message.threadId),
      flags: { [MODULE_ID]: { archiveNotice: true, archiveOrigin: origin } }
    });
  } catch (error) {
    console.warn("CyberCall saved the message but could not create its chat card.", error);
  }
  return message;
}

async function prune(pack: any) {
  const records = archivedMessageDocuments();
  const expired = getExpiredCallEventIds(records.map(doc => ({ id: doc.id, flags: { [MODULE_ID]: { message: archiveRecord(doc).message } } })));
  if (!expired.length) return false;
  const expiredIds = new Set(expired);
  const origins = new Set(records.filter(doc => expiredIds.has(doc.id)).map(doc => archiveRecord(doc).origin));
  const cards = game.messages.contents.filter((doc: any) => {
    const data = flags(doc);
    if (data.archiveNotice) return origins.has(data.archiveOrigin);
    return origins.has(`chat:${doc.id}`) && isCallHistoryEvent(doc) && legacyMessage(doc);
  });
  if (cards.length && writer()) await game.messages.documentClass.deleteDocuments(cards.map((doc: any) => doc.id));
  await deleteArchiveRecords(pack, expired);
  return true;
}

const warnedJournals = new Set<string>();
let warnedLegacyOutbox = false;
let loadedPack: any;
let active: Promise<void> | undefined;
let requested = false;
let reloadRequested = false;
export const ARCHIVE_CHANGE = "cybercall.archiveChanged";

export function waitForArchive() {
  return active ?? (loadedPack && loadedPack === game.packs.get(ARCHIVE_PACK) ? Promise.resolve() : serviceArchive());
}

export async function refreshGMArchive() {
  if (!isArchiveGM()) return;
  if (active) return active;
  await loadArchiveDocuments(await readArchivePack());
}

export function serviceArchive(reload = false): Promise<void> {
  if (!writer()) return Promise.resolve();
  reloadRequested ||= reload;
  requested = true;
  if (active) return active;
  active = Promise.resolve().then(async () => {
    const pack = await readArchivePack(true);
    if (!pack || !writer()) return;
    while (requested && writer()) {
      requested = false;
      let converted = false;
      if (pack !== loadedPack || reloadRequested) {
        reloadRequested = false;
        await loadArchiveDocuments(pack);
        converted = await migrateEncryptedRecords(pack);
        loadedPack = pack;
      }
      const migrated = await migrateJournals(pack);
      const migratedChat = await migrateChat(pack);
      const delivered: CyberCallMessage[] = [];
      for (const user of game.users.contents) {
        const pending = user.getFlag(MODULE_ID, OUTBOX) ?? {};
        for (const [key, raw] of Object.entries(pending)) {
          if (!writer()) return;
          try {
            const message = await deliver(pack, user, key, raw);
            if (message) delivered.push(message);
          }
          catch (error) { console.warn("CyberCall will retry the queued message.", error); }
        }
      }
      const pruned = await prune(pack);
      const changedHistory = converted || migrated || migratedChat || pruned;
      if (changedHistory || delivered.length) {
        const targets = changedHistory ? [] : [...new Set(delivered.flatMap(audience))];
        game.socket?.emit(SOCKET_NAME, { action: "archiveChanged", targetUserIds: targets });
        if (typeof Hooks !== "undefined") Hooks.callAll(ARCHIVE_CHANGE, delivered);
      }
    }
  }).catch(error => {
    loadedPack = undefined;
    console.warn("CyberCall archive maintenance will retry.", error);
  })
    .finally(() => { active = undefined; });
  return active;
}
