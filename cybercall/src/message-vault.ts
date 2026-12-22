import { MESSAGE_FLAG_KIND, MODULE_ID } from "./constants";
import { openArchiveRecord } from "./message-crypto";
import { normalizeMessage, type CyberCallMessage } from "./message-model";
import { isArchiveGM, isArchiveWriter, legacyArchiveKeys } from "./archive-access";

declare const game: any;
declare const foundry: any;
declare const CompendiumCollection: any;
declare const ui: any;

export const ARCHIVE_PACK = "world.cybercall-archive";
const ROLES = { PLAYER: "NONE", TRUSTED: "NONE", ASSISTANT: "NONE", GAMEMASTER: "OWNER" };

export const messageFlags = (doc: any) => doc?.flags?.[MODULE_ID] ?? {};

// Foundry document IDs are 16 alphanumeric characters. The full origin is checked on every lookup.
export function archiveDocumentId(key: string) {
  let a = 2166136261, b = 5381;
  for (let index = 0; index < key.length; index++) {
    a = Math.imul(a ^ key.charCodeAt(index), 16777619);
    b = Math.imul(b, 33) ^ key.charCodeAt(index);
  }
  return [a, b].map(value => (value >>> 0).toString(16).padStart(8, "0")).join("");
}

type ArchiveRecord = { origin: string; message: CyberCallMessage };
function verifiedRecord(doc: any, record: any): ArchiveRecord | null {
  return typeof record?.origin === "string" && archiveDocumentId(record.origin) === doc.id
    && record.message?.kind === MESSAGE_FLAG_KIND ? record : null;
}

export function archiveRecord(doc: any): ArchiveRecord | null {
  if (!doc || !isArchiveGM()) return null;
  return verifiedRecord(doc, messageFlags(doc).archiveRecord);
}

export function readableArchiveRecord(message: CyberCallMessage, user: any): boolean {
  if (!user?.id) return false;
  if (message.senderUserId === user.id || message.recipientUserIds.includes(user.id)) return true;
  if (!isArchiveGM(user)) return false;
  if (!message.contactUserId && (message.contactManagedByGM || message.contactIsNpc)) return true;
  return game.settings.get(MODULE_ID, "gmViewPlayerMessages") === true;
}

let documents = new Map<string, any>();
let warnedLegacy = false;

export async function migrateEncryptedRecords(pack: any): Promise<boolean> {
  const legacy = [...documents.values()].filter(doc => messageFlags(doc).archiveRecord?.version === 1);
  if (!legacy.length || !isArchiveWriter()) return false;
  const key = legacyArchiveKeys()?.recordKey;
  const updates = [];
  for (const doc of legacy) {
    const record = key && verifiedRecord(doc, openArchiveRecord(messageFlags(doc).archiveRecord, key));
    if (!record) continue;
    updates.push({ _id: doc.id, [`flags.${MODULE_ID}.archiveRecord`]: {
      version: 2, origin: record.origin, message: record.message, "-=nonce": null, "-=ciphertext": null
    } });
  }
  if (legacy.length !== updates.length && !warnedLegacy) {
    warnedLegacy = true;
    ui.notifications?.warn?.("CyberCall kept archive records from the encrypted build. Connect with the GM browser that originally opened them to migrate them.");
  }
  for (let offset = 0; offset < updates.length && isArchiveWriter(); offset += 40) {
    const batch = updates.slice(offset, offset + 40);
    const saved = await game.journal.documentClass.updateDocuments(batch, { pack: pack.collection, diff: false });
    if (saved.length !== batch.length || saved.some(doc => !archiveRecord(doc))) throw new Error("Could not verify converted CyberCall archive records.");
    for (const doc of saved) documents.set(doc.id, doc);
  }
  return Boolean(updates.length);
}

export async function readArchivePack(create = false) {
  if (!isArchiveGM()) return null;
  let pack = game.packs.get(ARCHIVE_PACK);
  if (!pack && create && isArchiveWriter()) {
    const Compendium = foundry.documents?.collections?.CompendiumCollection
      ?? (typeof CompendiumCollection !== "undefined" ? CompendiumCollection : null);
    pack = await Compendium.createCompendium({ name: "cybercall-archive", label: "CyberCall Archive", type: "JournalEntry", ownership: ROLES });
    await pack.configure({ ownership: ROLES, locked: false });
  }
  if (pack && (pack.documentName !== "JournalEntry" || !Object.entries(ROLES).every(([role, level]) => pack.ownership?.[role] === level))) {
    throw new Error("Restore GM-only access to the CyberCall Archive in Compendium Packs.");
  }
  return pack;
}

export async function loadArchiveDocuments(pack: any) {
  if (!isArchiveGM()) return;
  const saved = await pack?.getDocuments() ?? [];
  documents = new Map(saved.map(doc => [doc.id, doc]));
}

export function archivedMessages(): CyberCallMessage[] {
  if (!isArchiveGM()) return [];
  return [...documents.values()].flatMap(doc => {
    const record = archiveRecord(doc);
    return record ? [record.message] : [];
  });
}

export function findArchiveRecord(origin: string) {
  const doc = documents.get(archiveDocumentId(origin));
  const record = archiveRecord(doc);
  if (doc && record?.origin !== origin) throw new Error("CyberCall archive record ID conflict.");
  return record;
}

export async function saveArchiveRecords(pack: any, records: { origin: string; message: CyberCallMessage }[]) {
  if (!isArchiveWriter()) throw new Error("CyberCall lost its active GM.");
  const missing = new Map<string, { origin: string; message: CyberCallMessage }>();
  for (const { origin, message } of records) {
    const existing = findArchiveRecord(origin);
    if (existing) continue;
    const id = archiveDocumentId(origin);
    if (missing.has(id) && missing.get(id).origin !== origin) throw new Error("CyberCall archive record ID conflict.");
    missing.set(id, { origin, message });
  }
  const items = [...missing];
  for (let offset = 0; offset < items.length; offset += 40) {
    if (!isArchiveWriter()) throw new Error("CyberCall lost its active GM.");
    const batch = items.slice(offset, offset + 40);
    const rows = batch.map(([id, record]) => ({
      _id: id, name: "CyberCall Message Record", ownership: { default: 0 },
      flags: { [MODULE_ID]: { archiveRecord: { version: 2, origin: record.origin, message: { ...record.message, kind: MESSAGE_FLAG_KIND } } } }
    }));
    const saved = await game.journal.documentClass.createDocuments(rows, { pack: pack.collection, keepId: true, renderSheet: false });
    for (const doc of saved) {
      const expected = missing.get(doc.id);
      const actual = archiveRecord(doc);
      if (!expected || doc.pack !== pack.collection || actual?.origin !== expected.origin
        || JSON.stringify(normalizeMessage(actual.message)) !== JSON.stringify(normalizeMessage(expected.message))) {
        throw new Error("Could not verify a saved CyberCall archive record.");
      }
      documents.set(doc.id, doc);
    }
    if (saved.length !== rows.length || batch.some(([id]) => !documents.has(id))) throw new Error("CyberCall archive write was incomplete.");
  }
  return missing.size;
}

export function archivedMessageDocuments() {
  return isArchiveGM() ? [...documents.values()].filter(archiveRecord) : [];
}

export async function deleteArchiveRecords(pack: any, ids: string[]) {
  if (!ids.length || !isArchiveWriter()) return;
  const removed = await game.journal.documentClass.deleteDocuments(ids, { pack: pack.collection });
  for (const doc of removed) documents.delete(doc.id);
}
