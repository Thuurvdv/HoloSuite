import nacl from "tweetnacl";

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

export type MessageEnvelope = { nonce: string; ciphertext: string };

export function encodeBytes(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

export function decodeBytes(value: string): Uint8Array {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

export function isBoxKey(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9+/]{43}=$/.test(value) && decodeBytes(value).some(byte => byte !== 0);
}

export function createBoxKeyPair() {
  const keys = nacl.box.keyPair();
  return { publicKey: encodeBytes(keys.publicKey), secretKey: keys.secretKey };
}

export function publicBoxKey(secretKey: Uint8Array) {
  return encodeBytes(nacl.box.keyPair.fromSecretKey(secretKey).publicKey);
}

export function randomRequestId() {
  return encodeBytes(nacl.randomBytes(18));
}

export function sealMessage(value: unknown, recipientKey: string, senderKey: Uint8Array): MessageEnvelope {
  const nonce = nacl.randomBytes(nacl.box.nonceLength);
  const ciphertext = nacl.box(encoder.encode(JSON.stringify(value)), nonce, decodeBytes(recipientKey), senderKey);
  return { nonce: encodeBytes(nonce), ciphertext: encodeBytes(ciphertext) };
}

export function openMessage(envelope: any, senderKey: string, recipientKey: Uint8Array): unknown {
  try {
    if (!isBoxKey(senderKey) || typeof envelope?.nonce !== "string" || envelope.nonce.length !== 32
      || typeof envelope.ciphertext !== "string") return null;
    const plaintext = nacl.box.open(decodeBytes(envelope.ciphertext), decodeBytes(envelope.nonce), decodeBytes(senderKey), recipientKey);
    return plaintext ? JSON.parse(decoder.decode(plaintext)) : null;
  } catch { return null; }
}

export function archiveEncryptionKey(secretKey: Uint8Array): Uint8Array {
  const publicKey = nacl.box.keyPair.fromSecretKey(secretKey).publicKey;
  const shared = nacl.box.before(publicKey, secretKey);
  const purpose = encoder.encode("CyberCall archive records v1");
  const material = new Uint8Array(purpose.length + shared.length);
  material.set(purpose);
  material.set(shared, purpose.length);
  const key = nacl.hash(material).slice(0, nacl.secretbox.keyLength);
  material.fill(0);
  shared.fill(0);
  return key;
}

export function openArchiveRecord(envelope: any, key: Uint8Array): unknown {
  try {
    if (typeof envelope?.nonce !== "string" || envelope.nonce.length !== 32 || typeof envelope.ciphertext !== "string") return null;
    const plaintext = nacl.secretbox.open(decodeBytes(envelope.ciphertext), decodeBytes(envelope.nonce), key);
    return plaintext ? JSON.parse(decoder.decode(plaintext)) : null;
  } catch { return null; }
}
