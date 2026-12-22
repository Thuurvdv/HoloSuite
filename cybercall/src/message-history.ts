import { MODULE_ID, SOCKET_NAME } from "./constants";
import { waitForArchive } from "./message-archive";
import { createBoxKeyPair, decodeBytes, encodeBytes, isBoxKey, openMessage, randomRequestId, sealMessage } from "./message-crypto";
import type { CyberCallMessage } from "./message-model";
import { activeArchiveGM, isArchiveGM, isArchiveWriter } from "./archive-access";
import { archivedMessages, readableArchiveRecord } from "./message-vault";

declare const game: any;

export const HISTORY_REQUEST = "messageHistoryRequest";
export const HISTORY_TRANSPORT = "messageHistoryTransport";
const CHUNK_LENGTH = 24_000;
const REQUEST_TIMEOUT = 15_000;
const RESPONSE_ACTION = "archiveHistory";

type HistoryRequest = { id: string; gmId: string; publicKey: string };
type Pending = {
  request: HistoryRequest;
  gmPublicKey: string;
  secretKey: Uint8Array;
  chunks: Map<number, string>;
  total?: number;
  timeout?: ReturnType<typeof setTimeout>;
};

let snapshot: { gmId: string; publicKey: string; messages: CyberCallMessage[] } | null = null;
let pending: Pending | null = null;
let changed: (messages: CyberCallMessage[], previous: CyberCallMessage[] | null) => void = () => {};
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
let followUp = false;
let failed = false;
const answeredAt = new Map<string, number>();
let transportKeys: ReturnType<typeof createBoxKeyPair> | undefined;

function publishedKey() {
  return activeArchiveGM()?.getFlag(MODULE_ID, HISTORY_TRANSPORT);
}

export async function publishHistoryTransport() {
  if (!isArchiveGM()) return;
  transportKeys ??= createBoxKeyPair();
  if (game.user.getFlag(MODULE_ID, HISTORY_TRANSPORT) !== transportKeys.publicKey) {
    await game.user.setFlag(MODULE_ID, HISTORY_TRANSPORT, transportKeys.publicKey);
  }
}

export function playerMessageHistory(): CyberCallMessage[] {
  if (!snapshot || snapshot.gmId !== activeArchiveGM()?.id || snapshot.publicKey !== publishedKey()) return [];
  return snapshot.messages.filter(message => readableArchiveRecord(message, game.user));
}

export function messageHistoryStatus(): string {
  if (isArchiveGM()) return "";
  if (!activeArchiveGM()) return "You can message other players. Archived history loads when a GM connects.";
  if (failed) return "CyberCall could not load messages. Use Refresh to try again.";
  if (!snapshot || snapshot.gmId !== activeArchiveGM()?.id) return "Loading CyberCall messages…";
  return "";
}

export function onMessageHistoryChanged(listener: typeof changed) {
  changed = listener;
}

function cancelPending() {
  if (pending) {
    clearTimeout(pending.timeout);
    pending.secretKey.fill(0);
  }
  pending = null;
}

export function resetPlayerMessageHistory() {
  if (isArchiveGM()) return;
  clearTimeout(refreshTimer);
  refreshTimer = undefined;
  cancelPending();
  snapshot = null;
  followUp = false;
  failed = false;
  changed([], null);
}

export function refreshPlayerMessageHistory() {
  if (isArchiveGM() || !activeArchiveGM() || !isBoxKey(publishedKey())) return;
  if (pending) { followUp = true; return; }
  if (!refreshTimer) refreshTimer = setTimeout(() => { refreshTimer = undefined; void requestHistory(); }, 250);
}

async function requestHistory() {
  const gmId = activeArchiveGM()?.id;
  const gmPublicKey = publishedKey();
  if (!gmId || !isBoxKey(gmPublicKey) || isArchiveGM()) return;
  const playerKeys = createBoxKeyPair();
  const request = { id: randomRequestId(), gmId, publicKey: playerKeys.publicKey };
  const operation: Pending = { request, gmPublicKey, secretKey: playerKeys.secretKey, chunks: new Map() };
  pending = operation;
  operation.timeout = setTimeout(() => rejectRequest(operation), REQUEST_TIMEOUT);
  try {
    // Foundry authenticates this User document update. Module socket payloads alone do not authenticate a requester.
    await game.user.setFlag(MODULE_ID, HISTORY_REQUEST, request);
  } catch { rejectRequest(operation); }
}

function rejectRequest(operation: Pending) {
  if (pending !== operation) return;
  cancelPending();
  failed = true;
  changed(playerMessageHistory(), null);
  if (followUp) {
    followUp = false;
    refreshPlayerMessageHistory();
  }
}

export async function answerHistoryRequest(user: any, changes: any, authorId: string) {
  if (!isArchiveWriter() || authorId !== user.id || !user.active || isArchiveGM(user)
    || Number(user.role) < Number(game.settings.get(MODULE_ID, "minimumRole"))) return;
  const changedRequest = changes.flags?.[MODULE_ID]?.[HISTORY_REQUEST];
  const request: HistoryRequest = user.getFlag(MODULE_ID, HISTORY_REQUEST);
  if (request?.gmId !== game.user.id || typeof request.id !== "string" || !/^[A-Za-z0-9+/]{24}$/.test(request.id)
    || !isBoxKey(request.publicKey) || changedRequest?.id !== request.id) return;
  const now = Date.now();
  if (now - (answeredAt.get(user.id) ?? 0) < 200) return;
  answeredAt.set(user.id, now);
  await waitForArchive();
  const keys = transportKeys;
  if (!keys || keys.publicKey !== publishedKey() || !user.active || user.getFlag(MODULE_ID, HISTORY_REQUEST)?.id !== request.id) return;
  const history = archivedMessages().filter(message => readableArchiveRecord(message, user));
  const serialized = encodeBytes(new TextEncoder().encode(JSON.stringify(history)));
  const total = Math.ceil(serialized.length / CHUNK_LENGTH);
  for (let index = 0; index < total; index++) {
    if (!isArchiveWriter() || !user.active || user.getFlag(MODULE_ID, HISTORY_REQUEST)?.id !== request.id) return;
    const chunk = serialized.slice(index * CHUNK_LENGTH, (index + 1) * CHUNK_LENGTH);
    const envelope = sealMessage({ kind: "history", requestId: request.id, index, total, chunk }, request.publicKey, keys.secretKey);
    game.socket.emit(SOCKET_NAME, { action: RESPONSE_ACTION, userId: user.id, requestId: request.id, envelope });
  }
}

export function receiveHistoryResponse(packet: any): boolean {
  if (packet?.action !== RESPONSE_ACTION) return false;
  if (packet.userId !== game.user.id || !pending || packet.requestId !== pending.request.id
    || pending.request.gmId !== activeArchiveGM()?.id || pending.gmPublicKey !== publishedKey()
    || typeof packet.envelope?.ciphertext !== "string" || packet.envelope.ciphertext.length > 34_000) return true;
  const decoded = openMessage(packet.envelope, pending.gmPublicKey, pending.secretKey) as any;
  if (decoded?.kind !== "history" || decoded.requestId !== pending.request.id || !Number.isSafeInteger(decoded.index)
    || !Number.isSafeInteger(decoded.total) || decoded.index < 0 || decoded.index >= decoded.total
    || typeof decoded.chunk !== "string" || decoded.chunk.length > CHUNK_LENGTH
    || (pending.total !== undefined && pending.total !== decoded.total)) return true;
  pending.total = decoded.total;
  pending.chunks.set(decoded.index, decoded.chunk);
  if (pending.chunks.size !== pending.total) return true;
  const chunks = Array.from({ length: pending.total }, (_, index) => pending.chunks.get(index));
  try {
    const messages = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(decodeBytes(chunks.join(""))));
    if (!Array.isArray(messages)) throw new Error("Invalid CyberCall history.");
    const previous = snapshot?.messages ?? null;
    snapshot = { gmId: pending.request.gmId, publicKey: pending.gmPublicKey, messages };
    cancelPending();
    failed = false;
    changed(messages, previous);
    if (followUp) {
      followUp = false;
      refreshPlayerMessageHistory();
    }
  } catch { if (pending) rejectRequest(pending); }
  return true;
}
