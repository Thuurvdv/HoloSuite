import { MODULE_ID } from "./constants";
import { archiveEncryptionKey, decodeBytes, isBoxKey, publicBoxKey } from "./message-crypto";

declare const game: any;
declare const CONST: any;

export const LEGACY_ARCHIVE_PUBLIC_KEY = "messageArchivePublicKey";
export const isArchiveGM = (user = game.user) => user?.isGM === true && user.role === CONST.USER_ROLES.GAMEMASTER;
export const activeArchiveGM = () => game.socket?.connected !== false && isArchiveGM(game.users?.activeGM) ? game.users.activeGM : null;
export const isArchiveWriter = () => isArchiveGM() && activeArchiveGM()?.id === game.user.id;

/** Compatibility with archives created by the earlier encrypted build. */
export function legacyArchiveKeys() {
  if (!isArchiveGM()) return null;
  const publicKey = game.settings.get(MODULE_ID, LEGACY_ARCHIVE_PUBLIC_KEY);
  if (!isBoxKey(publicKey)) return null;
  try {
    const encoded = localStorage.getItem(`${MODULE_ID}.archive-key.${game.world.id}.${game.user.id}`);
    if (!isBoxKey(encoded)) return null;
    const secretKey = decodeBytes(encoded);
    return publicBoxKey(secretKey) === publicKey ? { secretKey, recordKey: archiveEncryptionKey(secretKey) } : null;
  } catch { return null; }
}
