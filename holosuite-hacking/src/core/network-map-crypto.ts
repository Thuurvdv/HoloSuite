const encode = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));
const decode = (value: ArrayBuffer) => JSON.parse(new TextDecoder().decode(value));
const base64 = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(Array.from(new Uint8Array(bytes), byte => String.fromCharCode(byte)).join(""));
const unbase64 = (value: string) => Uint8Array.from(atob(value), byte => byte.charCodeAt(0));

export interface SealedData { iv: string; data: string }
export interface Publication extends SealedData {
  scene: string;
  author: string;
  recipients: Record<string, { fingerprint: string; key: string }>;
}

export function supportsMapSharing() {
  return Boolean(globalThis.crypto?.subtle && globalThis.indexedDB);
}

async function seal(value: unknown, key: CryptoKey, context: string): Promise<SealedData> {
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, additionalData: encode(context) }, key, encode(value));
  return { iv: base64(nonce), data: base64(data) };
}

async function open(envelope: SealedData, key: CryptoKey, context: string) {
  return decode(await crypto.subtle.decrypt({
    name: "AES-GCM", iv: unbase64(envelope.iv), additionalData: encode(context)
  }, key, unbase64(envelope.data)));
}

type Identity = { publicKey: JsonWebKey; privateKey: CryptoKey; fingerprint: string };

export async function recipientIdentity(id: string): Promise<Identity> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("holosuite-network-map", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("keys");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const read = () => new Promise<Identity | undefined>((resolve, reject) => {
    const request = db.transaction("keys").objectStore("keys").get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    const stored = await read();
    if (stored) return stored;
    const pair = await crypto.subtle.generateKey({
      name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256"
    }, false, ["encrypt", "decrypt"]);
    const publicKey = await crypto.subtle.exportKey("jwk", pair.publicKey);
    const identity = { publicKey, privateKey: pair.privateKey, fingerprint: await keyFingerprint(publicKey) };
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction("keys", "readwrite");
        transaction.objectStore("keys").add(identity, id);
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
      });
      return identity;
    } catch (error) {
      // Another tab may have registered the key while this one generated it.
      const saved = await read();
      if (saved) return saved;
      throw error;
    }
  } finally { db.close(); }
}

async function keyFingerprint(publicKey: JsonWebKey): Promise<string> {
  return base64(await crypto.subtle.digest("SHA-256", encode([publicKey.n, publicKey.e])));
}

export async function sealPublication(scene: string, author: string, projection: unknown,
  viewers: { id: string; publicKey: JsonWebKey }[]): Promise<Publication> {
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const raw = await crypto.subtle.exportKey("raw", key);
  const sealed = await seal(projection, key, scene + ":" + author);
  const recipients = await Promise.all(viewers.map(async ({id, publicKey}) => {
    try {
      if (publicKey.kty !== "RSA" || publicKey.n?.length !== 342 || publicKey.e !== "AQAB") return null;
      const rsa = await crypto.subtle.importKey("jwk", publicKey, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["encrypt"]);
      const wrapped = await crypto.subtle.encrypt("RSA-OAEP", rsa, raw);
      return [id, { key: base64(wrapped), fingerprint: await keyFingerprint(publicKey) }] as const;
    } catch { return null; }
  }));
  return { ...sealed, scene, author, recipients: Object.fromEntries(recipients.filter(entry => entry !== null)) };
}

export async function openPublication(envelope: Publication, id: string, identity: Identity) {
  const reader = envelope.recipients[id];
  if (!reader || reader.fingerprint !== identity.fingerprint) return null;
  const raw = await crypto.subtle.decrypt("RSA-OAEP", identity.privateKey, unbase64(reader.key));
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  return open(envelope, key, envelope.scene + ":" + envelope.author);
}
