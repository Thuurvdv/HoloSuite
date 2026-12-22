export const DEFAULT_CALL = {
  callerName: "UNKNOWN CALLER",
  subtitle: "Unidentified Signal",
  image: "",
  message: "Incoming transmission...",
  signal: 100,
  variant: "standard",
  fullscreen: false,
  ringing: true,
  accepted: false,
  canAccept: true,
  canDecline: true,
  allowBroadcast: true,
  outgoing: false
};

const VARIANTS = new Set(["standard", "emergency", "corrupted"]);

export function clampSignal(value: unknown) {
  const number = Number(value);
  if (Number.isNaN(number)) return DEFAULT_CALL.signal;
  return Math.min(100, Math.max(0, Math.round(number)));
}

export function getSignalInterference(value: unknown) {
  const signal = clampSignal(value);
  const loss = (100 - signal) / 100;
  return {
    signalQuality: signal >= 90 ? "clear" : signal >= 65 ? "weak" : signal >= 35 ? "poor" : "critical",
    glitchShift: Math.round(loss * 7 * 100) / 100,
    glitchInterval: Math.round((1.4 + 6.6 * (1 - loss)) * 100) / 100
  };
}

export function getInitials(name: unknown) {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
}

export function createCallId() {
  if (foundry?.utils?.randomID) return foundry.utils.randomID();
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function normalizeCallData(data: any = {}) {
  const targetUserIds = Array.isArray(data.targetUserIds)
    ? data.targetUserIds.map((id: any) => String(id)).filter(Boolean)
    : [];
  const targetUserNames = Array.isArray(data.targetUserNames)
    ? data.targetUserNames.map((name: any) => String(name)).filter(Boolean)
    : [];
  const call: any = {
    ...DEFAULT_CALL,
    ...data,
    id: String(data.id ?? createCallId()),
    callerName: String(data.callerName ?? DEFAULT_CALL.callerName),
    subtitle: String(data.subtitle ?? DEFAULT_CALL.subtitle),
    image: String(data.image ?? DEFAULT_CALL.image),
    message: String(data.message ?? DEFAULT_CALL.message),
    signal: clampSignal(data.signal ?? DEFAULT_CALL.signal),
    variant: VARIANTS.has(data.variant) ? data.variant : DEFAULT_CALL.variant,
    fullscreen: Boolean(data.fullscreen ?? DEFAULT_CALL.fullscreen),
    ringing: data.ringing !== false && data.accepted !== true,
    accepted: data.accepted === true,
    canAccept: data.canAccept !== false,
    canDecline: data.canDecline !== false,
    allowBroadcast: data.allowBroadcast !== false,
    outgoing: data.outgoing === true,
    callerUserId: String(data.callerUserId ?? ""),
    contactNumber: String(data.contactNumber ?? ""),
    targetUserIds,
    targetUserNames
  };
  call.initials = getInitials(call.callerName);
  Object.assign(call, getSignalInterference(call.signal));
  call.showBroadcast = Boolean(game?.user?.isGM && call.allowBroadcast);
  call.isStandard = call.variant === "standard";
  call.isEmergency = call.variant === "emergency";
  call.isCorrupted = call.variant === "corrupted";
  call.isIncoming = !call.accepted;
  call.hasTargets = call.targetUserIds.length > 0;
  call.recipientLabel = call.hasTargets ? call.targetUserNames.join(", ") : "All players";
  call.directionLabel = call.outgoing ? `Calling ${call.recipientLabel}` : `From ${call.callerName}`;
  call.kicker = call.outgoing ? "Calling" : call.isEmergency ? "Emergency transmission"
    : call.isCorrupted ? "Unstable transmission"
    : call.fullscreen ? "Incoming broadcast" : "Incoming transmission";
  return call;
}

export function normalizeContact(contact: any = {}) {
  const userIds = Array.isArray(contact.userIds)
    ? contact.userIds.map((id: any) => String(id)).filter(Boolean)
    : contact.userId
      ? [String(contact.userId)]
      : [];
  return {
    id: String(contact.id ?? createCallId()),
    name: String(contact.name ?? "").trim(),
    number: String(contact.number ?? "").trim(),
    image: String(contact.image ?? contact.img ?? "").trim(),
    actorId: String(contact.actorId ?? "").trim(),
    userId: String(contact.userId ?? userIds[0] ?? "").trim(),
    userIds,
    managedByGM: contact.managedByGM === true,
    isNpc: contact.isNpc === true || Boolean(contact.actorId) || contact.managedByGM === true,
    initials: getInitials(contact.name)
  };
}

function getTokenImage(token: any) {
  const document = token?.document ?? token;
  const source = String(
    document?.getTextureSrc?.()
    || document?.texture?.src
    || document?.img
    || token?.texture?.src
    || ""
  ).trim();
  return source.includes("*") ? "" : source;
}

function isDefaultIdentityImage(source: string) {
  return !source || /(?:^|\/)mystery-man(?:-[^/.]+)?\.svg(?:$|\?)/i.test(source);
}

export function getUserTokenImage(user: any) {
  if (!user) return "";
  const globalGame = typeof game !== "undefined" ? game : (globalThis as any).game;
  const globalCanvas = typeof canvas !== "undefined" ? canvas : (globalThis as any).canvas;
  const userAvatar = String(user.avatar ?? user._source?.avatar ?? "").trim();
  if (user.isGM === true) return isDefaultIdentityImage(userAvatar) ? "" : userAvatar;
  const actor = getUserCharacter(user);
  const characterId = String(actor?.id ?? actor?._id ?? "");
  const placeables = Array.isArray(globalCanvas?.tokens?.placeables) ? globalCanvas.tokens.placeables : [];
  const controlled = String(globalGame?.user?.id ?? "") === String(user.id ?? "")
    ? (globalCanvas?.tokens?.controlled ?? [])
    : [];
  const activeTokens = actor?.getActiveTokens?.(true, true) ?? [];
  const actorToken = placeables.find((token: any) => {
    const tokenActorId = String(token?.actor?.id ?? token?.document?.actorId ?? token?.actorId ?? "");
    return characterId && tokenActorId === characterId;
  });
  const ownedToken = placeables.find((token: any) => {
    const tokenActor = token?.actor ?? token?.document?.actor;
    return Number(tokenActor?.ownership?.[user.id] ?? 0) >= 3;
  });
  const controlledCharacterTokens = actor ? controlled.filter((token: any) =>
    String(token?.actor?.id ?? token?.document?.actorId ?? token?.actorId ?? "") === characterId
  ) : controlled;
  const tokenImage = [...controlledCharacterTokens, ...activeTokens, actorToken, ...(actor ? [] : [ownedToken])]
    .filter(Boolean)
    .map(getTokenImage)
    .find(Boolean) ?? "";
  if (tokenImage) return tokenImage;

  const prototypeTokenImage = String(
    actor?.prototypeToken?.texture?.src
    || actor?._source?.prototypeToken?.texture?.src
    || ""
  ).trim();
  if (prototypeTokenImage && !prototypeTokenImage.includes("*") && !isDefaultIdentityImage(prototypeTokenImage)) {
    return prototypeTokenImage;
  }
  const actorImage = String(actor?.img ?? actor?._source?.img ?? "").trim();
  if (!isDefaultIdentityImage(actorImage)) return actorImage;
  return isDefaultIdentityImage(userAvatar) ? "" : userAvatar;
}

export function getUserCharacter(user: any) {
  if (!user) return null;
  const globalGame = typeof game !== "undefined" ? game : (globalThis as any).game;
  const references = [user.character, user.characterId, user._source?.character];
  for (const reference of references) {
    const id = typeof reference === "string" ? reference : reference?.id ?? reference?._id;
    const actor = id ? globalGame?.actors?.get?.(id) : null;
    if (actor) return actor;
    if (reference && typeof reference === "object" && reference.name) return reference;
  }
  return null;
}

export function getUserDisplayName(user: any, fallback = "") {
  const characterName = user?.isGM === true ? "" : String(getUserCharacter(user)?.name ?? "").trim();
  if (characterName) return characterName;
  return String(user?.name ?? "").trim() || fallback;
}

export function getCyberCallCharacterId(user: any): string {
  if (!user || user.isGM) return "";
  const reference = user.character ?? user._source?.character ?? user.characterId;
  return String(typeof reference === "string" ? reference : reference?.id ?? getUserCharacter(user)?.id ?? "");
}

export function createUserContact(user: any, fallbackName = "Player") {
  const name = getUserDisplayName(user, fallbackName);
  const userId = String(user?.id ?? "");
  const characterId = getCyberCallCharacterId(user);
  return {
    id: characterId ? `user-${userId}-${characterId}` : `user-${userId}`,
    name,
    number: `@${String(user?.name ?? "").trim() || name}`,
    image: getUserTokenImage(user),
    userId,
    userIds: userId ? [userId] : [],
    isNpc: false,
    managedByGM: false
  };
}
