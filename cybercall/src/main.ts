import { createCyberCallAppClasses } from "./apps";
import { bindComposerConfiguration } from "./composer-configuration";
import { readComposerForm, updateComposerPreview } from "./composer-preview";
import {
  DEFAULT_CALL,
  clampSignal,
  createCallId,
  createUserContact,
  getInitials,
  getUserDisplayName,
  getCyberCallCharacterId,
  getUserTokenImage,
  normalizeCallData,
  normalizeContact
} from "./call-model";
import {
  COMPOSER_TEMPLATE_PATH,
  CONTACTS_TEMPLATE_PATH,
  MESSAGE_FLAG_KIND,
  MESSAGES_TEMPLATE_PATH,
  MODULE_ID,
  PHONE_TEMPLATE_PATH,
  RINGTONE_CHOICES,
  DEFAULT_RINGTONE,
  SOCKET_NAME,
  TEMPLATE_PATH
} from "./constants";
import { getFilePickerClass, normalizeCustomRingtones, RingtoneSettingsApp } from "./ringtone-settings";
import { getMessageSoundOptions, getMessageSoundPath, MessageSoundLibrarySettingsApp, setMessageSoundPath } from "./message-sound-settings";
import { escapeHTML } from "./dom-utils";
import { mountDeviceHardware } from "./device-shell";
import { refreshDeviceEmblems } from "./device-branding";
import { ARCHIVE_CHANGE, CLEANED_CHAT, isArchive, liveOutboxMessages, MIGRATED, OUTBOX, refreshGMArchive, serviceArchive } from "./message-archive";
import { answerHistoryRequest, HISTORY_REQUEST, HISTORY_TRANSPORT, messageHistoryStatus, onMessageHistoryChanged, publishHistoryTransport, receiveHistoryResponse,
  refreshPlayerMessageHistory, resetPlayerMessageHistory } from "./message-history";
import { isArchiveGM, isArchiveWriter, LEGACY_ARCHIVE_PUBLIC_KEY } from "./archive-access";
import { readableArchiveRecord } from "./message-vault";
import { createGroupThreadId, createThreadIdForContact, getAvatarTone, prepareThreads } from "./message-model";
import type { CyberCallThread, GroupNpcMember } from "./message-model";
import { ensurePersonalContactDirectories, getAssignedContacts, getPlayerContacts, getSyncedPersonalContacts, isPlayerContactDirectory, savePersonalContacts, writeAssignedContact, writePersonalContact } from "./player-contacts";
import { bindPhoneNumberInputs, getPhoneNumberFormat, matchesPhoneNumberFormat } from "./phone-format";
import { createMessageEvent, getStoredMessages, sendMessageToContact } from "./message-service";

let activeCall = null;
let activePhone = null;
let activeComposer = null;
let activeContacts = null;
let activeMessages = null;
let activeContactsTab = "personal";
let selectedContactsPlayerId = "";
let activeMessageThreadId = "";
let composingNewMessage = false;
let composingNewGroup = false;
let messageConversationRevision = 0;
let ringingAudio = null;
let ringingPlayback = 0;
let groupContactsCache = null;

function setMessageConversation(threadId = "", composer: "message" | "group" | null = null) {
  activeMessageThreadId = threadId;
  composingNewMessage = composer === "message";
  composingNewGroup = composer === "group";
  messageConversationRevision += 1;
}

function getDefaultComposerData() {
  return normalizeCallData({
    callerName: activeCall?.callData?.callerName ?? DEFAULT_CALL.callerName,
    subtitle: activeCall?.callData?.subtitle ?? DEFAULT_CALL.subtitle,
    image: activeCall?.callData?.image ?? "",
    message: activeCall?.callData?.message ?? DEFAULT_CALL.message,
    signal: activeCall?.callData?.signal ?? game.settings.get(MODULE_ID, "defaultSignal"),
    variant: activeCall?.callData?.variant ?? "standard",
    fullscreen: activeCall?.callData?.fullscreen ?? false,
    ringing: activeCall?.callData?.ringing ?? true
  });
}

function getActorChoices() {
  return (game.actors?.contents ?? [])
    .map((actor) => ({
      id: actor.id,
      name: actor.name,
      img: actor.img ?? ""
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function getPlayerChoices() {
  return (game.users?.contents ?? [])
    .filter((user) => !user.isGM)
    .map((user) => ({
      id: user.id,
      name: getUserDisplayName(user, "Unknown Player"),
      active: user.active === true
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function getGroupMessageMemberChoices() {
  return (game.users?.contents ?? [])
    .filter((user) => !user.isGM && user.id !== game.user?.id)
    .map((user) => ({
      id: String(user.id),
      name: getUserDisplayName(user, "Unknown Player"),
      active: user.active === true
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function getGroupNpcMemberChoices(contacts: any[], threads: CyberCallThread[]) {
  const choices = new Map<string, GroupNpcMember>();
  const bindings = getNpcThreadBindings();
  const candidates = [...contacts, ...threads
    .filter((thread) => !thread.isGroup && !thread.contact.userId && (thread.contact.isNpc || thread.isNpcRouted))
    .map((thread) => ({
      ...thread.contact,
      actorId: bindings[thread.id]?.actorId
    }))];
  for (const contact of candidates) {
    const { actorId, name, number } = contact;
    if (!actorId || !name || contact.userId || choices.has(actorId)) continue;
    if (game.user?.isGM && !game.actors?.get?.(actorId)) continue;
    choices.set(actorId, { actorId, name, number });
  }
  return [...choices.values()].sort((left, right) => left.name.localeCompare(right.name));
}

function getUserMessageContacts() {
  return (game.users?.contents ?? [])
    .filter((user) => user.id !== game.user?.id)
    .map((user) => createUserContact(user, "Unknown Player"))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function getWorldContactsKey() {
  return String(game.world?.id ?? game.world?.title ?? "default");
}

function getPersonalContactsKey() {
  const world = getWorldContactsKey();
  const actorId = getCyberCallCharacterId(game.user);
  return actorId ? `${world}:actor:${actorId}` : world;
}

function getContactsStore() {
  const contacts = game.settings.get(MODULE_ID, "contacts");
  if (Array.isArray(contacts)) return { [getWorldContactsKey()]: contacts };
  if (!contacts || typeof contacts !== "object") return {};
  return contacts;
}

function getPersonalContacts() {
  if (!game.user?.isGM) {
    const synced = getSyncedPersonalContacts(game.user?.id);
    if (synced !== null) return synced;
  }
  const contacts = getContactsStore()[getPersonalContactsKey()];
  if (!Array.isArray(contacts)) return [];

  return contacts
    .map(normalizeContact)
    .filter((contact) => contact.name && contact.number)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function getContacts() {
  const managed = game.user?.isGM ? [] : getAssignedContacts(game.user?.id);
  return [
    ...getPersonalContacts(),
    ...managed.map((contact) => ({ ...contact, assignedToPlayer: true }))
  ].sort((left, right) => left.name.localeCompare(right.name));
}

function getContactsPlayerChoices() {
  if (!game.user?.isGM) return [];
  const players = getPlayerChoices();
  const selected = players.find((player) => player.id === selectedContactsPlayerId) ?? players[0];
  return players.map((player) => ({ ...player, selected: player.id === selected?.id }));
}

function getSelectedContactsPlayerId() {
  return getContactsPlayerChoices().find((player) => player.selected)?.id ?? "";
}

function getContactsForScope(scope: string) {
  if (scope === "player") return getPlayerContacts(getSelectedContactsPlayerId());
  return scope === "group" ? getGroupContacts() : getContacts();
}

function getGroupContacts() {
  if (Array.isArray(groupContactsCache)) {
    return groupContactsCache
      .map(normalizeContact)
      .filter((contact) => contact.name && contact.number)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  const contacts = game.settings.get(MODULE_ID, "groupContacts");
  if (!Array.isArray(contacts)) return [];

  return contacts
    .map(normalizeContact)
    .filter((contact) => contact.name && contact.number)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function getAllMessageContacts() {
  const contactsByKey = new Map<string, any>();
  for (const contact of [...getUserMessageContacts(), ...getGroupContacts(), ...getContacts()]) {
    const key = contact.userId ? `user:${contact.userId}` : `number:${contact.number || contact.id}`;
    if (!contactsByKey.has(key)) contactsByKey.set(key, contact);
  }
  return [...contactsByKey.values()].sort((a, b) => a.name.localeCompare(b.name));
}

async function saveContacts(contacts) {
  const key = getPersonalContactsKey();
  if (!game.user?.isGM) await savePersonalContacts(game.user.id, contacts);
  await game.settings.set(MODULE_ID, "contacts", {
    ...getContactsStore(),
    [key]: contacts.map(normalizeContact)
  });
}

let personalContactSync: Promise<unknown> | null = null;
async function synchronizePersonalContacts() {
  if (game.user?.isGM || personalContactSync || getSyncedPersonalContacts(game.user?.id) !== null) return;
  const legacy = getContactsStore()[getPersonalContactsKey()];
  personalContactSync = savePersonalContacts(game.user.id, Array.isArray(legacy) ? legacy : []);
  try { await personalContactSync; }
  finally { personalContactSync = null; }
}

async function saveGroupContacts(contacts) {
  groupContactsCache = contacts.map(normalizeContact);
  await game.settings.set(MODULE_ID, "groupContacts", groupContactsCache);
  game.socket.emit(SOCKET_NAME, {
    action: "groupContactsChanged",
    contacts: groupContactsCache
  });
}

function getMessageReadState() {
  const state = game.settings.get(MODULE_ID, "messageReadState");
  if (!state || typeof state !== "object" || Array.isArray(state)) return {};
  return state;
}

function getMessageDeletedBeforeState() {
  const state = game.settings.get(MODULE_ID, "messageDeletedBefore");
  if (!state || typeof state !== "object" || Array.isArray(state)) return {};
  return state;
}

function getNpcThreadBindings() {
  const bindings = game.settings.get(MODULE_ID, "npcThreadBindings");
  if (!bindings || typeof bindings !== "object" || Array.isArray(bindings)) return {};
  return bindings;
}

async function updateNpcThreadBinding(threadId, update) {
  if (!game.user?.isGM || !threadId) return;
  const bindings = { ...getNpcThreadBindings() };
  if (update === null) delete bindings[threadId];
  else bindings[threadId] = { ...(bindings[threadId] ?? {}), ...update };
  await game.settings.set(MODULE_ID, "npcThreadBindings", bindings);
}

function getVisibleStoredMessages() {
  const deletedBefore = getMessageDeletedBeforeState();
  return getStoredMessages().filter((message) => {
    const deletedAt = deletedBefore[message.threadId];
    return !deletedAt || message.createdAt > deletedAt;
  });
}

function getUnreadMessageCount() {
  return prepareThreads(getVisibleStoredMessages(), getAllMessageContacts(), "", getMessageReadState())
    .reduce((total, thread) => total + Number(thread.unreadCount ?? 0), 0);
}

async function setThreadRead(threadId, timestamp = new Date().toISOString()) {
  if (!threadId) return;
  await game.settings.set(MODULE_ID, "messageReadState", {
    ...getMessageReadState(),
    [threadId]: timestamp
  });
}

async function markActiveThreadRead() {
  if (!activeMessageThreadId || !getVisibleStoredMessages().some(message => message.threadId === activeMessageThreadId)) return;
  await setThreadRead(activeMessageThreadId);
}

async function deleteMessageThread(threadId) {
  if (!threadId) return;
  await game.settings.set(MODULE_ID, "messageDeletedBefore", {
    ...getMessageDeletedBeforeState(),
    [threadId]: new Date().toISOString()
  });
  if (activeMessageThreadId === threadId) {
    setMessageConversation();
    if (activeMessages) activeMessages.contact = null;
    if (activePhone?.mode === "messages") activePhone.contact = null;
  }
  await refreshMessages();
  await refreshContacts();
}

async function saveContact(name: any, number: any, scope = "personal", image: any = "", metadata: any = {}) {
  if (scope === "player" && !game.user?.isGM) return false;
  const actor = metadata.actorId ? game.actors?.get(metadata.actorId) : null;
  const contact = normalizeContact({
    id: metadata.id || undefined,
    name: String(name ?? "").trim() || actor?.name,
    number,
    image: canEditContactImages() ? (String(image ?? "").trim() || actor?.img || "") : "",
    actorId: canEditContactImages() ? metadata.actorId : "",
    managedByGM: canEditContactImages() ? metadata.managedByGM === true : false,
    isNpc: canEditContactImages() ? metadata.isNpc === true || metadata.managedByGM === true || Boolean(metadata.actorId) : false
  });
  if (!contact.name || !contact.number) {
    ui.notifications?.warn?.("Contact name and number are required.");
    return false;
  }
  if (!matchesPhoneNumberFormat(contact.number, getPhoneNumberFormat())) {
    ui.notifications?.warn?.(`Enter a phone number matching ${getPhoneNumberFormat()} (# = digit, A = letter, * = letter or digit).`);
    return false;
  }

  if (scope === "player") {
    const playerId = getSelectedContactsPlayerId();
    if (!playerId) return false;
    const personal = getSyncedPersonalContacts(playerId) ?? [];
    const isAssigned = getAssignedContacts(playerId).some((entry) => entry.id === contact.id);
    if (!isAssigned && personal.some((entry) => entry.id === contact.id)) await writePersonalContact(playerId, contact.id, contact);
    else await writeAssignedContact(playerId, contact.id, contact);
    return true;
  }

  if (scope === "group" && !game.user.isGM) {
    if (metadata.id) return false;
    if (!hasActiveGM()) {
      ui.notifications?.warn?.("A GM must be connected to update group contacts.");
      return false;
    }

    game.socket.emit(SOCKET_NAME, {
      action: "groupContactAdd",
      contact
    });
    ui.notifications?.info?.("Group contact update sent to the GM.");
    return true;
  }

  const contacts = scope === "group" ? getGroupContacts() : getPersonalContacts();
  const previous = contacts.findIndex((entry) => entry.id === contact.id);
  if (previous === -1) contacts.push(contact);
  else contacts[previous] = { ...contacts[previous], ...contact };
  if (scope === "group") await saveGroupContacts(contacts);
  else await saveContacts(contacts);
  await refreshContacts();
  return true;
}

async function removeContact(contactId, scope = "personal") {
  if (scope === "player") {
    const playerId = getSelectedContactsPlayerId();
    const isAssigned = getAssignedContacts(playerId).some((entry) => entry.id === contactId);
    const isPersonal = (getSyncedPersonalContacts(playerId) ?? []).some((entry) => entry.id === contactId);
    if (!isAssigned && isPersonal) {
      await writePersonalContact(playerId, contactId);
    } else await writeAssignedContact(playerId, contactId);
    return;
  } else if (scope === "group") {
    if (!game.user.isGM) {
      if (!hasActiveGM()) {
        ui.notifications?.warn?.("A GM must be connected to update group contacts.");
        return;
      }

      game.socket.emit(SOCKET_NAME, {
        action: "groupContactRemove",
        contactId
      });
      ui.notifications?.info?.("Group contact removal sent to the GM.");
      return;
    }

    await saveGroupContacts(getGroupContacts().filter((contact) => contact.id !== contactId));
  } else {
    await saveContacts(getPersonalContacts().filter((contact) => contact.id !== contactId));
  }
  await refreshContacts();
}

function hasActiveGM() {
  return game.users?.some((user) => user.isGM && user.active) ?? false;
}

function canUseCyberCall(user = game.user) {
  if (user?.isGM) return true;
  let requiredRole = CONST.USER_ROLES.PLAYER;
  try {
    requiredRole = game.settings.get(MODULE_ID, "minimumRole");
  } catch (error) {
    console.warn(`${MODULE_ID} | Permission setting unavailable, using Player role fallback.`, error);
  }
  return Number(user?.role ?? 0) >= Number(requiredRole);
}

function canEditContactImages(user = game.user) {
  return Boolean(user?.isGM);
}

function getElement(app: any, html: any = null) {
  if (html?.[0]) return html[0];
  if (html instanceof HTMLElement) return html;
  if (app?.element?.[0]) return app.element[0];
  return app?.element ?? null;
}

const MESSAGE_LOG_BOTTOM_THRESHOLD = 24;

function captureMessageScrollState(app: any) {
  const element = getElement(app);
  const messageLog = element?.querySelector?.(".cybercall-message-log");
  if (!(messageLog instanceof HTMLElement)) return null;
  const root = element.querySelector?.("[data-cybercall-active-thread]");
  const distanceFromBottom = messageLog.scrollHeight - messageLog.clientHeight - messageLog.scrollTop;
  return {
    threadId: String(root?.dataset?.cybercallActiveThread ?? ""),
    scrollTop: messageLog.scrollTop,
    stickToBottom: distanceFromBottom <= MESSAGE_LOG_BOTTOM_THRESHOLD
  };
}

function restoreMessageScrollState(app: any, element: HTMLElement) {
  const messageLog = element.querySelector(".cybercall-message-log");
  if (!(messageLog instanceof HTMLElement)) return;
  const state = app?._cybercallMessageScrollState;
  const root = element.querySelector("[data-cybercall-active-thread]") as HTMLElement | null;
  const threadId = String(root?.dataset?.cybercallActiveThread ?? "");
  const scrollToBottom = !state
    || state.scrollToBottom === true
    || state.stickToBottom === true
    || state.threadId !== threadId;

  delete app._cybercallMessageScrollState;

  const restoreToken = {};
  app._cybercallMessageScrollRestoreToken = restoreToken;
  const applyScrollPosition = () => {
    if (app._cybercallMessageScrollRestoreToken !== restoreToken || !messageLog.isConnected) return;
    const maximumScrollTop = Math.max(0, messageLog.scrollHeight - messageLog.clientHeight);
    messageLog.scrollTop = scrollToBottom
      ? maximumScrollTop
      : Math.min(state.scrollTop, maximumScrollTop);
  };

  // ApplicationV2 calls _onRender before the replacement content has completed
  // layout. Reapply after two frames so scrollHeight reflects the rendered log.
  applyScrollPosition();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      applyScrollPosition();
      if (app._cybercallMessageScrollRestoreToken === restoreToken) {
        delete app._cybercallMessageScrollRestoreToken;
      }
    });
  });
}

function getMessageComposerStateKey(element: HTMLElement) {
  const root = element.querySelector("[data-cybercall-active-thread]") as HTMLElement | null;
  const threadId = String(root?.dataset?.cybercallActiveThread ?? "");
  if (threadId) return `thread:${threadId}`;
  if (element.querySelector("form[data-cybercall-group-form]")) return "new-group";
  return "new-message";
}

function captureMessageComposerState(app: any) {
  const element = getElement(app);
  if (!(element instanceof HTMLElement)) return null;
  const characterId = element.querySelector<HTMLElement>("[data-cybercall-active-thread]")?.dataset.cybercallCharacterId ?? "";

  const groupForm = element.querySelector("form[data-cybercall-group-form]") as HTMLFormElement | null;
  if (groupForm) {
    const groupName = groupForm.elements.namedItem("groupName") as HTMLInputElement | null;
    return {
      key: getMessageComposerStateKey(element),
      characterId,
      groupName: groupName?.value ?? "",
      groupMembers: [...groupForm.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:checked')]
        .map((input) => `${input.name}:${input.value}`)
    };
  }

  const form = element.querySelector("form[data-cybercall-message-form]") as HTMLFormElement | null;
  if (!form) return null;
  const body = form.elements.namedItem("body") as HTMLTextAreaElement | null;
  const getValue = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null)?.value ?? "";
  return {
    key: getMessageComposerStateKey(element),
    characterId,
    body: body?.value ?? "",
    contactId: getValue("contactId"),
    replyAs: getValue("replyAs"),
    sendAs: getValue("sendAs"),
    bodyWasFocused: document.activeElement === body,
    selectionStart: body?.selectionStart ?? null,
    selectionEnd: body?.selectionEnd ?? null
  };
}

function restoreMessageComposerState(app: any, element: HTMLElement) {
  const state = app?._cybercallMessageComposerState;
  delete app._cybercallMessageComposerState;
  if (!state || state.key !== getMessageComposerStateKey(element) || state.characterId !== getCyberCallCharacterId(game.user)) return;

  const groupForm = element.querySelector("form[data-cybercall-group-form]") as HTMLFormElement | null;
  if (groupForm) {
    const groupName = groupForm.elements.namedItem("groupName") as HTMLInputElement | null;
    if (groupName) groupName.value = state.groupName ?? "";
    const selectedMembers = new Set(state.groupMembers ?? []);
    groupForm.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((input) => {
      input.checked = selectedMembers.has(`${input.name}:${input.value}`);
    });
    return;
  }

  const form = element.querySelector("form[data-cybercall-message-form]") as HTMLFormElement | null;
  if (!form) return;
  const restoreValue = (name: string, value: string) => {
    const control = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
    if (control && [...(control instanceof HTMLSelectElement ? control.options : [])].some((option) => option.value === value)) {
      control.value = value;
    }
  };
  restoreValue("contactId", state.contactId);
  restoreValue("replyAs", state.replyAs);
  restoreValue("sendAs", state.sendAs);

  const body = form.elements.namedItem("body") as HTMLTextAreaElement | null;
  if (!body) return;
  body.value = state.body ?? "";
  if (state.bodyWasFocused) {
    requestAnimationFrame(() => {
      if (!body.isConnected) return;
      body.focus({ preventScroll: true });
      if (state.selectionStart !== null && state.selectionEnd !== null) {
        body.setSelectionRange(state.selectionStart, state.selectionEnd);
      }
    });
  }
}

function bindCallControls(app: any, html: any = null) {
  const element = getElement(app, html);
  if (!element) return;
  const windowElement = element.closest(".cybercall-app, .cybercall-phone-app") ?? getElement(app);
  windowElement?.classList.toggle("cybercall-fullscreen", app.callData.fullscreen);
  mountDeviceHardware(windowElement);
  windowElement?.classList.toggle("cybercall-ringing", app.callData.ringing && !app.callData.accepted);
  windowElement?.classList.toggle("cybercall-connected", app.callData.accepted);

  element.querySelectorAll("[data-cybercall-action]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const action = event.currentTarget.dataset.cybercallAction;
      if (action === "accept") {
        await acceptCallForEveryone(app.callData.id);
        return;
      }

      if (action === "broadcast") {
        broadcastCall({
          ...app.callData,
          fullscreen: true,
          ringing: true
        });
        return;
      }

      if (action === "decline" || action === "end") {
        await endCallForEveryone(app.callData.id);
      }
    });
  });
}

function getComposerForm(element) {
  const selector = "form[data-cybercall-composer]";
  return element?.matches?.(selector) ? element : element?.querySelector?.(selector);
}

function bindComposerControls(app: any, html: any = null) {
  const element = getElement(app, html);
  const form = getComposerForm(element);
  if (!element || !form) return;
  mountDeviceHardware(element.closest(".cybercall-composer-app"));

  function selectConsoleTab(tab) {
    app._cybercallConsoleTab = tab;
    element.querySelectorAll("[data-cybercall-console-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.cybercallConsolePanel !== tab;
    });
    element.querySelectorAll("[data-cybercall-console-tab]").forEach((button) => {
      button.setAttribute("aria-selected", String(button.dataset.cybercallConsoleTab === tab));
    });
  }
  element.querySelectorAll("[data-cybercall-console-tab]").forEach((button) => {
    button.addEventListener("click", () => selectConsoleTab(button.dataset.cybercallConsoleTab));
  });
  selectConsoleTab(app._cybercallConsoleTab ?? "transmission");
  bindComposerConfiguration(element, form);

  updateComposerPreview(form);

  const ringtoneSelect = element.querySelector("[data-cybercall-ringtone]");
  if (ringtoneSelect) {
    ringtoneSelect.addEventListener("change", async (event) => {
      await setSoundPath(event.currentTarget.value);
    });
  }

  form.addEventListener("input", () => updateComposerPreview(form));
  form.elements.actorId?.addEventListener("change", () => {
    const actor = game.actors?.get(form.elements.actorId.value);
    if (!actor) return;
    form.elements.callerName.value = actor.name;
    form.elements.image.value = actor.img ?? "";
  });

  form.addEventListener("change", () => updateComposerPreview(form));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (app._cybercallConsoleTab === "configuration") {
      element.querySelector("[data-cybercall-save-configuration]")?.click();
      return;
    }
    openCall(readComposerForm(form));
  });

  element.querySelectorAll("[data-cybercall-compose-action]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const action = event.currentTarget.dataset.cybercallComposeAction;
      const callData = readComposerForm(form);

      if (action === "preview") {
        await openCall(callData);
        return;
      }

      if (action === "broadcast") {
        await broadcastCall(callData);
        return;
      }

      if (action === "close-active") {
        endCallForEveryone(activeCall?.callData?.id);
        return;
      }

      if (action === "browse-image") {
        const input = form.elements.image;
        const Picker = getFilePickerClass();
        if (!input || !Picker) {
          ui.notifications?.warn?.("Foundry FilePicker is unavailable.");
          return;
        }
        const picker = new Picker({
          type: "image",
          current: input.value,
          callback: (path) => {
            input.value = path;
            input.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        if (typeof picker.browse === "function") picker.browse();
        else picker.render?.(true);
        return;
      }

      if (action === "reset") {
        form.reset();
        updateComposerPreview(form);
        return;
      }

      if (action === "open-messages") await openMessages();
      if (action === "open-contacts") {
        activeContactsTab = "group";
        await openContacts();
      }
    });
  });
}

function getContactsForm(element) {
  return element?.querySelector?.("form[data-cybercall-contacts-form]");
}

function bindContactsControls(app: any, html: any = null) {
  const element = getElement(app, html);
  const form = getContactsForm(element);
  if (!element) return;
  const ringtoneSelect = element.querySelector("[data-cybercall-ringtone]");
  if (ringtoneSelect) {
    ringtoneSelect.addEventListener("change", async (event) => {
      await setSoundPath(event.currentTarget.value);
    });
  }

  element.querySelector("[data-cybercall-message-sound]")?.addEventListener("change", async (event) => {
    await setMessageSoundPath(event.currentTarget.value);
  });

  if (!form) return;

  bindPhoneNumberInputs(element);
  form.querySelector("[data-cybercall-contact-browse]")?.addEventListener("click", () => {
    if (!game.user?.isGM) return;
    const input = form.elements.image;
    const Picker = getFilePickerClass();
    if (!input || !Picker) return;
    const picker = new Picker({
      type: "image", current: input.value,
      callback: (path) => { input.value = path; input.dispatchEvent(new Event("change", { bubbles: true })); }
    });
    if (typeof picker.browse === "function") picker.browse();
    else picker.render?.(true);
  });

  const selectContact = (selected) => {
    element.querySelectorAll("[data-cybercall-contact-row]").forEach((row) => {
      row.classList.toggle("selected", row.dataset.cybercallContactRow === selected);
    });
  };
  selectContact(app.selectedContactId);
  const search = element.querySelector("[data-cybercall-contact-search]");
  if (search) {
    search.value = app.contactSearch ?? "";
    const filterContacts = () => {
      app.contactSearch = search.value;
      const query = search.value.trim().toLocaleLowerCase();
      element.querySelectorAll("[data-cybercall-contact-panel]").forEach((panel) => {
        const rows = [...panel.querySelectorAll("[data-cybercall-contact-row]")];
        for (const row of rows) {
          const text = row.querySelector(".cybercall-contact-id").textContent;
          row.hidden = !text.toLocaleLowerCase().includes(query);
        }
        const emptySearch = panel.querySelector("[data-cybercall-empty-search]");
        if (emptySearch) emptySearch.hidden = !rows.length || rows.some((row) => !row.hidden);
      });
    };
    search.addEventListener("input", filterContacts);
    filterContacts();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const scope = String(formData.get("scope") ?? activeContactsTab);
    submit.disabled = true;
    try {
      const saved = await saveContact(formData.get("name"), formData.get("number"), scope, formData.get("image"), {
        id: formData.get("contactId"),
        actorId: formData.get("actorId"),
        managedByGM: formData.get("managedByGM") === "on",
        isNpc: formData.get("managedByGM") === "on" || Boolean(formData.get("actorId"))
      });
      if (saved) {
        resetContactEditor();
        form.elements.name?.focus();
      }
    } catch (error) {
      console.warn(`${MODULE_ID} | Could not save contact.`, error);
      ui.notifications?.error?.("CyberCall could not save this contact.");
    } finally {
      submit.disabled = false;
    }
  });

  const targetPlayer = element.querySelector("[data-cybercall-contact-player]");
  targetPlayer?.addEventListener("change", () => {
    selectedContactsPlayerId = targetPlayer.value;
    refreshContacts();
  });

  const editor = form.closest("details");
  const submit = form.querySelector('button[type="submit"]');
  function resetContactEditor() {
    form.reset();
    form.elements.scope.value = activeContactsTab;
    submit.textContent = "Add Contact";
    if (editor) editor.querySelector("summary").textContent = "Add contact";
  }

  form.querySelector("[data-cybercall-cancel-contact]")?.addEventListener("click", () => {
    resetContactEditor();
    if (editor) editor.open = false;
  });

  form.elements.actorId?.addEventListener("change", () => {
    const actor = game.actors?.get(form.elements.actorId.value);
    if (!actor) return;
    if (!form.elements.name.value) form.elements.name.value = actor.name;
    if (form.elements.image && !form.elements.image.value) form.elements.image.value = actor.img ?? "";
    if (form.elements.managedByGM) form.elements.managedByGM.checked = true;
  });

  element.querySelectorAll("[data-cybercall-contact-tab]").forEach((button) => {
    button.addEventListener("click", (event) => {
      const scope = event.currentTarget.dataset.cybercallContactTab;
      if (scope === "player" && !game.user?.isGM) return;
      if (scope === activeContactsTab) return;
      activeContactsTab = scope;
      resetContactEditor();
      if (editor) editor.open = false;
      const addAvailable = scope !== "player" || Boolean(getSelectedContactsPlayerId());
      if (editor) editor.hidden = !addAvailable;
      element.querySelectorAll("[data-cybercall-contact-tab]").forEach((tabButton) => {
        tabButton.classList.toggle("active", tabButton.dataset.cybercallContactTab === activeContactsTab);
      });
      element.querySelectorAll("[data-cybercall-contact-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.cybercallContactPanel !== activeContactsTab;
      });
    });
  });

  element.querySelectorAll("[data-cybercall-contact-action]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const action = event.currentTarget.dataset.cybercallContactAction;
      const contactId = event.currentTarget.dataset.contactId;
      const scope = event.currentTarget.dataset.contactScope ?? "personal";
      const contactList = getContactsForScope(scope);
      const contact = contactList.find((entry) => entry.id === contactId);

      if (action === "edit" && contact && game.user?.isGM) {
        if (!editor || !form.elements.contactId) return;
        form.elements.contactId.value = contact.id;
        form.elements.name.value = contact.name;
        form.elements.number.value = contact.number;
        form.elements.actorId.value = contact.actorId;
        form.elements.image.value = contact.image;
        form.elements.managedByGM.checked = contact.managedByGM;
        editor.querySelector("summary").textContent = "Edit contact";
        submit.textContent = "Save Contact";
        editor.open = true;
        form.elements.name.focus();
        return;
      }

      if (action === "remove" && contact && !("assignedToPlayer" in contact)) {
        try {
          await removeContact(contactId, scope);
        } catch (error) {
          console.warn(`${MODULE_ID} | Could not remove contact.`, error);
          ui.notifications?.error?.("CyberCall could not remove this contact.");
        }
        return;
      }

      if (contact && (action === "call" || action === "message")) {
        app.selectedContactId = contactId;
        selectContact(contactId);
      }

      if (action === "call" && contact) {
        await requestCallToGM(contact);
        return;
      }

      if (action === "message" && contact) {
        await openMessages(contact);
      }
    });
  });

  element.querySelector("[data-cybercall-open-messages]")?.addEventListener("click", async () => {
    await openMessages();
  });
}

function formatMessageTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

function decorateThreadNpcBinding(thread) {
  const binding = getNpcThreadBindings()[thread.id] ?? null;
  const isGm = game.user?.isGM === true;
  const isNpcRoute = Boolean(
    !thread.isGroup
    && thread.contact
    && !thread.contact.userId
    && (thread.contact.isNpc || thread.contact.managedByGM || thread.isNpcRouted)
  );
  const actor = binding?.actorId ? game.actors?.get?.(binding.actorId) : null;
  const actorName = String(actor?.name ?? binding?.actorName ?? "").trim();
  const bindingImage = String(binding?.image ?? actor?.prototypeToken?.texture?.src ?? actor?.img ?? "").trim();
  const portraitRevealed = binding?.revealPortrait === true;
  const controlsRoutedPortrait = thread.isNpcRouted === true;
  const contact = binding || controlsRoutedPortrait ? {
    ...thread.contact,
    actorId: binding && isGm ? String(binding.actorId ?? thread.contact.actorId ?? "") : thread.contact.actorId,
    image: binding && portraitRevealed ? bindingImage : ""
  } : thread.contact;

  return {
    ...thread,
    contact,
    image: !isGm && controlsRoutedPortrait
      ? binding && portraitRevealed ? bindingImage : ""
      : thread.image,
    canLinkNpc: isGm && isNpcRoute,
    showNpcLinkPanel: isGm && (isNpcRoute || Boolean(binding)),
    hasNpcBinding: Boolean(binding),
    npcBindingName: actorName || thread.contact?.name || "Linked NPC",
    npcBindingImage: bindingImage,
    npcBindingInitials: getInitials(actorName || thread.contact?.name || "NPC"),
    npcPortraitRevealed: portraitRevealed,
    npcBindingStatusLabel: binding ? `Linked to ${actorName || "Actor"}` : "Unlinked NPC contact"
  };
}

function getMessageContext(contact = null) {
  const savedContacts = getAllMessageContacts();
  let allContacts = savedContacts;
  const selectedContact = contact ?? allContacts[0] ?? null;
  if (selectedContact && !allContacts.some((entry) => entry.id === selectedContact.id || entry.number === selectedContact.number)) {
    allContacts = [...allContacts, normalizeContact(selectedContact)].sort((left, right) => left.name.localeCompare(right.name));
  }
  const contextActiveThreadId = composingNewMessage || composingNewGroup ? "" : activeMessageThreadId;
  const threads = prepareThreads(getVisibleStoredMessages(), allContacts, contextActiveThreadId, getMessageReadState())
    .map((thread) => ({
      ...decorateThreadNpcBinding(thread),
      groupRoster: thread.groupMemberNames.join(", "),
      messages: thread.messages.map((message) => ({
        ...message,
        createdAtLabel: formatMessageTimestamp(message.createdAt)
      }))
    }));
  const activeThread = composingNewMessage || composingNewGroup ? null : threads.find((thread) => thread.id === activeMessageThreadId) ?? null;
  if (activeThread?.contact && !allContacts.some((entry) => entry.id === activeThread.contact.id || entry.number === activeThread.contact.number)) {
    allContacts = [...allContacts, activeThread.contact].sort((left, right) => left.name.localeCompare(right.name));
  }
  const selectedContactId = activeThread?.contact?.id ?? selectedContact?.id ?? "";
  const unreadCount = getUnreadMessageCount();
  const activeThreadRecipientUserIds = getThreadRecipientUserIds(activeThread, { excludeGMs: false });
  const replyAsChoices = getReplyAsChoices(activeThread);
  const sendAsChoices = getSendAsChoices();
  const canSendAs = game.user?.isGM === true && !activeThread && sendAsChoices.length > 1;
  const groupMemberChoices = getGroupMessageMemberChoices();
  const groupNpcMemberChoices = composingNewGroup ? getGroupNpcMemberChoices(savedContacts, threads) : [];

  return {
    threads,
    hasThreads: threads.length > 0,
    historyStatus: messageHistoryStatus(),
    pendingCount: Object.values(game.user.getFlag(MODULE_ID, OUTBOX) ?? {}).filter((entry: any) =>
      (entry?.participantActorIds?.[game.user.id] ?? "") === getCyberCallCharacterId(game.user)
    ).length,
    unreadCount,
    hasUnreadMessages: unreadCount > 0,
    activeThread,
    activeThreadId: activeThread?.id ?? contextActiveThreadId,
    characterId: getCyberCallCharacterId(game.user),
    allContacts: allContacts.map((entry) => ({
      ...entry,
      selected: entry.id === selectedContactId
    })),
    hasContacts: allContacts.length > 0,
    selectedContactId,
    isThreadReply: Boolean(activeThread),
    showConversation: Boolean(activeThread || composingNewMessage || composingNewGroup || contact),
    isComposingNewMessage: !activeThread && !composingNewGroup,
    isComposingNewGroup: composingNewGroup,
    groupMemberChoices,
    groupNpcMemberChoices,
    hasGroupMemberChoices: groupMemberChoices.length > 0 || groupNpcMemberChoices.length > 0,
    canDeleteThread: Boolean(activeThread),
    threadReplyLabel: activeThread ? `${activeThread.title}${activeThread.subtitle ? ` (${activeThread.subtitle})` : ""}` : "",
    canReplyAs: replyAsChoices.length > 1,
    replyAsChoices,
    canSendAs,
    sendAsChoices,
    activeThreadRecipientUserIds,
    showMessageTimestamps: game.settings.get(MODULE_ID, "showMessageTimestamps") === true,
    gmViewPlayerMessagesEnabled: game.settings.get(MODULE_ID, "gmViewPlayerMessages") === true,
    isFoundryV13Plus: Number(game.release?.generation ?? 0) >= 13
  };
}

function getSelectedMessageContact(form, context = getMessageContext()) {
  const contactId = String(new FormData(form).get("contactId") ?? "");
  return context.allContacts.find((contact) => contact.id === contactId) ?? null;
}

function getThreadRecipientUserIds(thread, options: any = {}) {
  if (!thread?.messages?.length) return [];
  const currentUserId = String(game.user?.id ?? "");
  const gmIds = new Set((game.users?.contents ?? []).filter((user) => user.isGM).map((user) => String(user.id)));
  const ids = new Set<string>();
  const messages = thread.isGroup ? thread.messages.slice(-1) : thread.messages;
  for (const message of messages) {
    if (message.senderUserId && message.senderUserId !== currentUserId && !(options.excludeGMs && gmIds.has(message.senderUserId))) {
      ids.add(message.senderUserId);
    }
    for (const id of message.recipientUserIds ?? []) {
      if (id && id !== currentUserId && !(options.excludeGMs && gmIds.has(id))) ids.add(id);
    }
  }
  return [...ids];
}

function getThreadParticipantActorIds(thread: CyberCallThread) {
  const actorIds: Record<string, string> = {};
  for (const message of thread.messages) {
    for (const id of [message.senderUserId, ...message.recipientUserIds]) {
      actorIds[id] = message.participantActorIds?.[id] ?? "";
    }
  }
  return actorIds;
}

function getGMUserIds() {
  return (game.users?.contents ?? [])
    .filter((user) => user.isGM)
    .map((user) => String(user.id))
    .filter(Boolean);
}

function getReplyAsChoices(thread) {
  const contactReplyDefault = Boolean(game.user?.isGM && thread?.contact && !thread.contact.userId && (thread.contact.isNpc || thread.contact.managedByGM));
  const choices = [{
    id: "self",
    label: getUserDisplayName(game.user, "Me"),
    selected: !contactReplyDefault
  }];
  if (!game.user?.isGM || !thread?.contact || thread.contact.userId) return choices;
  if (thread.isGroup) {
    for (const npc of thread.groupNpcMembers) {
      if (!game.actors?.get?.(npc.actorId)) continue;
      choices.push({ id: `npc:${npc.actorId}`, label: npc.name, selected: false });
    }
    return choices;
  }
  choices.push({
    id: "contact",
    label: thread.contact.name,
    selected: contactReplyDefault
  });
  return choices;
}

function getSendAsChoices() {
  const choices = [{
    id: "self",
    label: getUserDisplayName(game.user, "Me"),
    selected: true,
    contact: null
  }];
  if (!game.user?.isGM) return choices;

  const seen = new Set<string>();
  for (const contact of [...getGroupContacts(), ...getContacts()].map(normalizeContact)) {
    if (!contact.name || contact.userId) continue;
    if (!contact.managedByGM && !contact.actorId && !contact.isNpc) continue;
    const key = contact.actorId || contact.number || contact.id;
    if (seen.has(key)) continue;
    seen.add(key);
    choices.push({
      id: key,
      label: contact.name,
      selected: false,
      contact
    });
  }

  for (const actor of game.actors?.contents ?? []) {
    const key = `actor-${actor.id}`;
    if (seen.has(actor.id) || seen.has(key)) continue;
    seen.add(key);
    choices.push({
      id: key,
      label: actor.name,
      selected: false,
      contact: normalizeContact({
        id: key,
        name: actor.name,
        number: `NPC:${actor.id}`,
        image: actor.img ?? "",
        actorId: actor.id,
        managedByGM: true,
        isNpc: true
      })
    });
  }

  return choices;
}

function getIdentityFromContact(contact) {
  if (!contact) return {};
  return {
    senderName: contact.name,
    senderNumber: contact.number,
    senderActorId: contact.actorId,
    senderImage: contact.image,
    contactName: contact.name,
    contactImage: contact.image,
    contactManagedByGM: true,
    contactIsNpc: true
  };
}

function getMessageIdentity(form, activeThread) {
  const formData = new FormData(form);
  if (activeThread) {
    const mode = String(formData.get("replyAs") ?? "self");
    if (activeThread.isGroup) {
      const npc = activeThread.groupNpcMembers.find((member) => `npc:${member.actorId}` === mode);
      if (game.user?.isGM && npc && game.actors?.get?.(npc.actorId)) {
        return { senderName: npc.name, senderNumber: npc.number, senderActorId: npc.actorId, senderImage: "" };
      }
      return {};
    }
    if (mode === "contact" && game.user?.isGM && activeThread.contact) {
      return getIdentityFromContact(activeThread.contact);
    }
    return {};
  }

  const mode = String(formData.get("sendAs") ?? "self");
  if (mode === "self" || !game.user?.isGM) return {};
  const choice = getSendAsChoices().find((entry) => entry.id === mode);
  return getIdentityFromContact(choice?.contact);
}

function getCyberCallDropData(event) {
  const TextEditorClass = (globalThis as any).TextEditor ?? (globalThis as any).foundry?.applications?.ux?.TextEditor;
  try {
    const data = TextEditorClass?.getDragEventData?.(event);
    if (data && Object.keys(data).length) return data;
  } catch (_error) {
    // Fall through to the raw transfer payload used by older Foundry versions.
  }
  try {
    return JSON.parse(event.dataTransfer?.getData("text/plain") || "{}");
  } catch (_error) {
    return {};
  }
}

function getDocumentImage(document) {
  const source = String(
    document?.getTextureSrc?.()
    || document?.texture?.src
    || document?.document?.texture?.src
    || document?.prototypeToken?.texture?.src
    || document?.img
    || ""
  ).trim();
  return source.includes("*") ? String(document?.img ?? "").trim() : source;
}

async function resolveDroppedNpcIdentity(event) {
  const data = getCyberCallDropData(event);
  const fromUuidFunction = (globalThis as any).fromUuid;
  let document = data.uuid && fromUuidFunction ? await fromUuidFunction(data.uuid) : null;
  if (!document && data.sceneId && data.tokenId) {
    document = game.scenes?.get?.(data.sceneId)?.tokens?.get?.(data.tokenId) ?? null;
  }
  const actorId = String(
    document?.actor?.id
    || document?.actorId
    || (document?.documentName === "Actor" ? document.id : "")
    || data.actorId
    || (data.type === "Actor" ? data.id : "")
    || ""
  ).trim();
  const actor = document?.documentName === "Actor"
    ? document
    : document?.actor ?? (actorId ? game.actors?.get?.(actorId) : null);
  if (!actor) return null;
  return {
    actorId: String(actor.id ?? actorId),
    actorUuid: String(actor.uuid ?? `Actor.${actor.id ?? actorId}`),
    actorName: String(actor.name ?? "Linked NPC"),
    image: getDocumentImage(document) || getDocumentImage(actor),
    revealPortrait: false,
    linkedAt: new Date().toISOString()
  };
}

async function linkNpcThreadFromDrop(event, threadId) {
  if (!game.user?.isGM || !threadId) return;
  event.preventDefault();
  event.stopPropagation();
  const binding = await resolveDroppedNpcIdentity(event);
  if (!binding) {
    ui.notifications?.warn?.("Drop an Actor or an Actor-backed Token to link this NPC contact.");
    return;
  }
  await updateNpcThreadBinding(threadId, binding);
  ui.notifications?.info?.(`Linked this NPC conversation to ${binding.actorName}.`);
  await refreshMessages();
}

async function createMessageGroup(form, app) {
  const formData = new FormData(form);
  const groupName = String(formData.get("groupName") ?? "").trim();
  const context = getMessageContext();
  const selectedPlayers = new Set(formData.getAll("memberUserIds"));
  const selectedActors = new Set(formData.getAll("memberActorIds"));
  const selectedUserIds = context.groupMemberChoices.filter((member) => selectedPlayers.has(member.id)).map((member) => member.id);
  const groupNpcMembers = context.groupNpcMemberChoices.filter((member) => selectedActors.has(member.actorId));
  if (!groupName) {
    ui.notifications?.warn?.("Enter a name for the group chat.");
    return;
  }
  if (!selectedUserIds.length && !groupNpcMembers.length) {
    ui.notifications?.warn?.("Select at least one player or linked NPC for the group chat.");
    return;
  }

  const senderUserId = String(game.user?.id ?? "");
  const groupMemberUserIds = [...new Set([senderUserId, ...selectedUserIds].filter(Boolean))];
  const groupMemberNames = [
    ...groupMemberUserIds.map((id) => getUserDisplayName(game.users?.get?.(id))),
    ...groupNpcMembers.map((member) => member.name)
  ].filter(Boolean);
  const recipientUserIds = [...new Set([...selectedUserIds, ...(groupNpcMembers.length ? getGMUserIds() : [])])]
    .filter((id) => id !== senderUserId);
  const groupId = createCallId();
  const threadId = createGroupThreadId(groupId);
  const creatorName = getUserDisplayName(game.user, "A player");
  const groupContact = {
    id: `group-${groupId}`,
    name: groupName,
    number: `${groupMemberUserIds.length + groupNpcMembers.length} members`,
    userIds: recipientUserIds,
    isGroup: true
  };
  const document = await sendMessageToContact(groupContact, `${creatorName} created the group.`, {
    threadId,
    recipientUserIds,
    recipientNumbers: [],
    messageType: "event",
    eventType: "group-created",
    conversationType: "group",
    groupId,
    groupName,
    groupMemberUserIds,
    groupMemberNames,
    groupNpcMembers
  });
  if (!document) return;

  setMessageConversation(threadId);
  if (app) app.contact = groupContact;
  if (activePhone?.mode === "messages") activePhone.contact = groupContact;
  await markActiveThreadRead();
  await refreshMessages();
}

function bindMessagesControls(app: any, html: any = null) {
  const element = getElement(app, html);
  if (!element) return;
  const characterId = element.querySelector("[data-cybercall-active-thread]")?.dataset.cybercallCharacterId ?? "";

  restoreMessageScrollState(app, element);
  restoreMessageComposerState(app, element);

  element.querySelectorAll("[data-cybercall-npc-link-drop]").forEach((dropTarget) => {
    dropTarget.addEventListener("dragover", (event) => {
      if (!game.user?.isGM) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "link";
      dropTarget.classList.add("drag-over");
    });
    dropTarget.addEventListener("dragleave", () => dropTarget.classList.remove("drag-over"));
    dropTarget.addEventListener("drop", async (event) => {
      dropTarget.classList.remove("drag-over");
      const threadId = dropTarget.dataset.cybercallNpcThreadId
        || dropTarget.dataset.cybercallThreadId
        || activeMessageThreadId;
      await linkNpcThreadFromDrop(event, threadId);
    });
  });

  element.querySelectorAll("[data-cybercall-npc-action]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      const action = event.currentTarget.dataset.cybercallNpcAction;
      const threadId = event.currentTarget.dataset.cybercallNpcThreadId || activeMessageThreadId;
      const binding = getNpcThreadBindings()[threadId];
      if (action === "toggle-reveal" && binding) {
        await updateNpcThreadBinding(threadId, { revealPortrait: binding.revealPortrait !== true });
        await refreshMessages();
        return;
      }
      if (action === "unlink" && binding) {
        await updateNpcThreadBinding(threadId, null);
        ui.notifications?.info?.("NPC identity link removed.");
        await refreshMessages();
        return;
      }
      if (action === "change") {
        event.currentTarget.closest("[data-cybercall-npc-link-drop]")?.classList.add("awaiting-drop");
        ui.notifications?.info?.("Drag a different Actor or Token onto the NPC identity panel.");
      }
    });
  });

  element.querySelectorAll("[data-cybercall-thread-id]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      setMessageConversation(event.currentTarget.dataset.cybercallThreadId);
      await markActiveThreadRead();
      await refreshMessages();
    });
  });

  element.querySelectorAll("[data-cybercall-message-action]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      const action = event.currentTarget.dataset.cybercallMessageAction;
      if (action === "back") {
        setMessageConversation();
        app.contact = null;
        await refreshMessages();
        return;
      }
      if (action === "refresh") {
        syncMessageHistory();
        await refreshMessages();
        return;
      }
      if (action === "open-calls") {
        await openCallPanel();
        return;
      }
      if (action === "new") {
        setMessageConversation("", "message");
        app.contact = null;
        await refreshMessages({ composerState: null });
        return;
      }
      if (action === "new-group") {
        setMessageConversation("", "group");
        if (activeMessages) activeMessages.contact = null;
        if (activePhone?.mode === "messages") activePhone.contact = null;
        await refreshMessages();
        return;
      }
      if (action === "delete-thread") {
        event.preventDefault();
        event.stopPropagation();
        const root = element.querySelector("[data-cybercall-active-thread]");
        const threadId = activeMessageThreadId || root?.dataset?.cybercallActiveThread || "";
        if (!threadId) return;
        if (app._cybercallPendingDeleteThreadId !== threadId) {
          app._cybercallPendingDeleteThreadId = threadId;
          event.currentTarget.classList.add("confirming");
          event.currentTarget.textContent = "Confirm Delete";
          event.currentTarget.setAttribute("aria-label", "Confirm delete thread");
          event.currentTarget.title = "Click again to delete this thread";
          return;
        }
        app._cybercallPendingDeleteThreadId = "";
        await deleteMessageThread(threadId);
      }
    });
  });

  const groupForm = element.querySelector("form[data-cybercall-group-form]");
  groupForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (characterId !== getCyberCallCharacterId(game.user)) return;
    await createMessageGroup(groupForm, app);
  });

  const form = element.querySelector("form[data-cybercall-message-form]");
  const formRevision = messageConversationRevision;
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (formRevision !== messageConversationRevision || characterId !== getCyberCallCharacterId(game.user)) return;
    const context = getMessageContext();
    const isReply = !form.elements.namedItem("contactId");
    const activeThread = isReply ? context.activeThread : null;
    if (isReply && (!activeThread || getMessageComposerStateKey(element) !== `thread:${activeThread.id}`)) return;
    const contact = activeThread?.contact ?? getSelectedMessageContact(form, context);
    const body = form.elements.body?.value ?? "";
    const replyAs = activeThread?.isGroup ? form.elements.replyAs?.value : "";
    const composerState = replyAs ? {
      key: getMessageComposerStateKey(element), characterId, replyAs
    } : null;
    const messageIdentity = getMessageIdentity(form, activeThread);
    const preserveGMs = activeThread?.isGroup || Boolean(activeThread?.contact && !activeThread.contact.userId && (activeThread.contact.managedByGM || activeThread.contact.isNpc));
    const recipientUserIds = activeThread
      ? getThreadRecipientUserIds(activeThread, { excludeGMs: game.user?.isGM === true && !preserveGMs })
      : null;
    if (!contact) {
      ui.notifications?.warn?.("Select a contact before sending a message.");
      return;
    }
    const threadId = activeThread?.id ?? createThreadIdForContact(contact, game.user?.id, messageIdentity);
    const document = await sendMessageToContact(contact, body, {
      ...messageIdentity,
      threadId,
      participantActorIds: activeThread ? getThreadParticipantActorIds(activeThread) : undefined,
      recipientUserIds: activeThread?.isGroup || recipientUserIds?.length ? recipientUserIds : undefined,
      recipientNumbers: messageIdentity.senderNumber ? [] : undefined,
      conversationType: activeThread?.isGroup ? "group" : "direct",
      groupId: activeThread?.groupId ?? "",
      groupName: activeThread?.groupName ?? "",
      groupMemberUserIds: activeThread?.groupMemberUserIds ?? [],
      groupMemberNames: activeThread?.groupMemberNames ?? [],
      groupNpcMembers: activeThread?.groupNpcMembers ?? []
    });
    if (!document) return;
    if (game.user?.isGM && !activeThread && messageIdentity.senderActorId && !getNpcThreadBindings()[threadId]) {
      const actor = game.actors?.get?.(messageIdentity.senderActorId);
      if (actor) await updateNpcThreadBinding(threadId, {
        actorId: actor.id,
        actorUuid: actor.uuid ?? `Actor.${actor.id}`,
        actorName: actor.name,
        image: messageIdentity.senderImage || actor.prototypeToken?.texture?.src || actor.img || "",
        revealPortrait: false,
        linkedAt: new Date().toISOString()
      });
    }
    // A send may finish after the GM opens a different conversation or draft.
    if (formRevision !== messageConversationRevision) return;
    setMessageConversation(threadId);
    if (app) app.contact = contact;
    if (activePhone?.mode === "messages") activePhone.contact = contact;
    form.elements.body.value = "";
    await markActiveThreadRead();
    await refreshMessages({ scrollToBottom: true, composerState });
  });

  markActiveThreadRead();
}

function getCallHistory() {
  const callEvents = new Set(["outgoing", "connected", "ended", "missed"]);
  const timestamps = game.settings.get(MODULE_ID, "showMessageTimestamps") === true;
  return getVisibleStoredMessages()
    .filter((message) => message.messageType === "event" && callEvents.has(message.eventType))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map((message) => ({
      body: message.body,
      eventType: message.eventType,
      createdAtLabel: timestamps ? formatMessageTimestamp(message.createdAt) : ""
    }));
}

function bindPhoneNavigation(app, html = null) {
  const element = getElement(app, html);
  mountDeviceHardware(element?.closest(".cybercall-phone-app"));
  element?.querySelectorAll("[data-cybercall-screen]").forEach((button) => {
    button.addEventListener("click", () => {
      const screen = button.dataset.cybercallScreen;
      if (screen === app.mode) return;
      if (screen === "messages") openMessages();
      else openPhone(screen);
    });
  });
}

const { CyberCallApplication, CyberCallComposer, CyberCallPhone } = createCyberCallAppClasses({
  moduleId: MODULE_ID,
  templatePath: TEMPLATE_PATH,
  composerTemplatePath: COMPOSER_TEMPLATE_PATH,
  contactsTemplatePath: CONTACTS_TEMPLATE_PATH,
  messagesTemplatePath: MESSAGES_TEMPLATE_PATH,
  phoneTemplatePath: PHONE_TEMPLATE_PATH,
  escapeHTML,
  getDefaultComposerData,
  getActorChoices,
  getPlayerChoices,
  getContacts,
  getGroupContacts,
  getMessageContext,
  getCallHistory,
  messageHistoryStatus,
  bindPhoneNavigation,
  getRingtoneChoices,
  getMessageSoundOptions,
  getSoundPath,
  getActiveContactsTab: () => activeContactsTab,
  getContactsPlayerChoices,
  getSelectedContactsPlayerId,
  getPlayerContacts,
  canEditContactImages,
  bindCallControls,
  bindComposerControls,
  bindContactsControls,
  bindMessagesControls,
  stopRinging,
  clearActiveCall: (app) => {
    if (activeCall === app) activeCall = null;
  },
  clearActiveComposer: (app) => {
    if (activeComposer === app) activeComposer = null;
  },
  clearActiveContacts: (app) => {
    if (activeContacts === app) activeContacts = null;
  },
  clearActiveMessages: (app) => {
    if (activeMessages === app) activeMessages = null;
  },
  clearActivePhone: (app) => {
    if (activeCall === app) {
      activeCall = null;
      stopRinging();
    }
    if (activePhone === app) {
      activePhone = null;
      activeContacts = null;
      activeMessages = null;
    }
  }
});

async function openCall(callData: any = {}) {
  if (!canUseCyberCall()) {
    ui.notifications?.warn?.("You do not have permission to open CyberCall transmissions.");
    return null;
  }

  await closeCall();
  const call = normalizeCallData(callData);
  if (!call.fullscreen && !game.user.isGM) {
    activePhone ??= new CyberCallPhone();
    savePhoneMessageState(activePhone);
    activePhone.callData = call;
    activeCall = activePhone;
  } else {
    activeCall = new CyberCallApplication(call, call.fullscreen ? { classes: ["cybercall-app", "cybercall-fullscreen"] } : {});
  }
  const app = activeCall;
  await app.render(true);
  if (activeCall === app && app.callData?.id === call.id) {
    applyFullscreenPosition(app);
    app.bringToFront?.();
    playRinging(app.callData);
  }
  return app;
}

async function closeCall() {
  if (!activeCall) return;
  const call = activeCall;
  activeCall = null;
  if (call === activePhone) {
    stopRinging();
    call.callData = null;
    activeContacts = call.mode === "calls" ? call : null;
    activeMessages = call.mode === "messages" ? call : null;
    await call.render(true);
    return;
  }
  await call.close();
}

function isActiveCallId(callId) {
  return Boolean(activeCall?.callData?.id) && activeCall.callData.id === callId;
}

async function refreshActiveCall() {
  if (!activeCall) return;
  await activeCall.render(true);
  applyFullscreenPosition(activeCall);
}

async function acceptCall(callId) {
  if (!isActiveCallId(callId)) return;
  activeCall.callData.accepted = true;
  activeCall.callData.ringing = false;
  stopRinging();
  await refreshActiveCall();
}

async function acceptCallForEveryone(callId) {
  if (!callId) return;
  const callData = activeCall?.callData;
  game.socket.emit(SOCKET_NAME, {
    action: "acceptCall",
    callId
  });
  const updatingCall = acceptCall(callId);
  recordCallHistoryInBackground(callData, "connected");
  await updatingCall;
}

async function endCall(callId) {
  if (callId && activeCall?.callData?.id && activeCall.callData.id !== callId) return;
  await closeCall();
}

async function endCallForEveryone(callId) {
  const callData = activeCall?.callData;
  const eventType = callData?.accepted ? "ended" : "missed";
  game.socket.emit(SOCKET_NAME, {
    action: "endCall",
    callId
  });
  const closingCall = endCall(callId);
  recordCallHistoryInBackground(callData, eventType);
  await closingCall;
}

function getUserContact(userId, fallbackName = "Player") {
  const user = game.users?.get?.(userId) ?? game.users?.contents?.find?.((entry) => entry.id === userId);
  return createUserContact(user ?? { id: userId }, fallbackName);
}

function getCallHistoryContact(callData) {
  if (!callData) return null;
  if (callData.contactNumber) {
    const contact = getAllMessageContacts().find((entry) => entry.number === callData.contactNumber);
    return contact ?? {
      id: `contact-${callData.contactNumber}`,
      name: callData.contactName || callData.callerName,
      number: callData.contactNumber,
      image: callData.contactImage || callData.image,
      actorId: callData.contactActorId ?? "",
      managedByGM: true,
      isNpc: true
    };
  }
  if (game.user?.isGM && callData.callerUserId) {
    return { ...getUserContact(callData.callerUserId, callData.callerName), name: callData.callerName };
  }
  return null;
}

function getCallHistoryRecipientUserIds(callData, contact) {
  const ids = new Set<string>();
  for (const id of contact?.userIds ?? []) ids.add(String(id));
  if (contact?.userId) ids.add(String(contact.userId));
  if (callData?.callerUserId) ids.add(String(callData.callerUserId));
  if (!contact?.userId && (contact?.managedByGM || contact?.isNpc || callData?.contactNumber)) {
    for (const id of getGMUserIds()) ids.add(id);
  }
  ids.delete(String(game.user?.id ?? ""));
  return [...ids].filter(Boolean);
}

async function recordCallHistoryEvent(callData, eventType) {
  const contact = getCallHistoryContact(callData);
  if (!contact) return null;
  const threadOwnerUserId = callData?.callerUserId || game.user?.id;
  const participantActorIds = callData?.callerUserId && typeof callData.callerActorId === "string"
    ? { [callData.callerUserId]: callData.callerActorId } : undefined;
  const labels = {
    outgoing: `Outgoing call to ${contact.name}.`,
    connected: `Call connected with ${contact.name}.`,
    ended: `Call ended with ${contact.name}.`,
    missed: `Call missed or declined with ${contact.name}.`
  };
  return createMessageEvent(contact, labels[eventType] ?? "Call event.", {
    threadId: createThreadIdForContact(contact, threadOwnerUserId, { participantActorIds }),
    participantActorIds,
    eventType,
    senderName: "CyberCall",
    senderNumber: contact.number,
    senderActorId: contact.actorId,
    recipientUserIds: getCallHistoryRecipientUserIds(callData, contact),
    recipientNumbers: contact.userId ? [] : [contact.number]
  });
}

function recordCallHistoryInBackground(callData, eventType) {
  void recordCallHistoryEvent(callData, eventType).catch((error) => {
    console.warn(`${MODULE_ID} | Could not save call history for ${eventType}.`, error);
  });
}

async function requestCallToGM(contact) {
  if (game.user.isGM) {
    const call = {
      callerName: contact.name,
      subtitle: `Comms ${contact.number}`,
      image: contact.image,
      message: `Opening channel ${contact.number}...`,
      signal: game.settings.get(MODULE_ID, "defaultSignal"),
      variant: "standard",
      contactNumber: contact.number,
      ringing: false
    };
    await recordCallHistoryEvent(call, "outgoing");
    return openCall(call);
  }

  if (!hasActiveGM()) {
    ui.notifications?.warn?.("No GM is connected to receive the CyberCall.");
    return null;
  }

  const callId = createCallId();
  const callerImage = getUserTokenImage(game.user);
  const callerDisplayName = getUserDisplayName(game.user, "Unknown Caller");
  const baseCall = {
    id: callId,
    signal: game.settings.get(MODULE_ID, "defaultSignal"),
    variant: "standard",
    fullscreen: false,
    accepted: false,
    allowBroadcast: false,
    callerUserId: game.user.id,
    callerActorId: getCyberCallCharacterId(game.user),
    contactNumber: contact.number,
    contactName: contact.name,
    contactImage: contact.image,
    contactActorId: contact.actorId,
    contactManagedByGM: contact.managedByGM === true,
    contactIsNpc: contact.isNpc === true
  };
  const callerCall = normalizeCallData({
    ...baseCall,
    callerName: contact.name,
    subtitle: `Comms ${contact.number}`,
    image: contact.image,
    message: `Awaiting connection to ${contact.name} on ${contact.number}...`,
    canAccept: false,
    canDecline: false,
    outgoing: true,
    ringing: true
  });
  const gmCall = normalizeCallData({
    ...baseCall,
    callerName: callerDisplayName,
    subtitle: `Call request from ${callerDisplayName}`,
    image: callerImage,
    message: `${callerDisplayName} is calling ${contact.name} on ${contact.number}.`,
    canAccept: true,
    ringing: true
  });

  game.socket.emit(SOCKET_NAME, {
    action: "playerCallRequest",
    callData: gmCall
  });

  await recordCallHistoryEvent(callerCall, "outgoing");
  return openCall(callerCall);
}

async function openComposer() {
  if (!game.user.isGM) {
    ui.notifications?.warn?.("Only the GM can open the CyberCall composer.");
    return null;
  }
  if (!activeComposer) activeComposer = new CyberCallComposer();
  if (!activeComposer.rendered) await activeComposer.render(true);
  activeComposer.bringToFront?.();
  return activeComposer;
}

async function openContacts() {
  if (!canUseCyberCall()) {
    ui.notifications?.warn?.("You do not have permission to use CyberCall contacts.");
    return null;
  }

  if (activeCall && !game.user?.isGM) {
    activeCall.bringToFront?.();
    return activeCall;
  }
  return openPhone("calls");
}

async function refreshContacts() {
  if (!activePhone || activePhone.callData || activePhone.mode === "messages") return;
  await activePhone.render(true);
}

async function openMessages(contact = null) {
  if (!canUseCyberCall()) {
    ui.notifications?.warn?.("You do not have permission to use CyberCall messages.");
    return null;
  }

  if (contact) {
    setMessageConversation(createThreadIdForContact(contact));
  }

  syncMessageHistory();
  const phone = await openPhone("messages", contact);
  if (!phone?.callData) await markActiveThreadRead();
  return phone;
}

async function openMessagesThread(threadId) {
  if (threadId) {
    setMessageConversation(String(threadId));
  }
  return openMessages();
}

async function openCallPanel() {
  return game.user?.isGM ? openComposer() : openContacts();
}

async function refreshMessages(options: any = {}) {
  if (!activePhone || activePhone.callData || activePhone.mode !== "messages") return;
  activePhone._cybercallMessageComposerState = options.composerState === undefined
    ? captureMessageComposerState(activePhone)
    : options.composerState;
  activePhone._cybercallMessageScrollState = {
    ...captureMessageScrollState(activePhone),
    scrollToBottom: options.scrollToBottom === true
  };
  await activePhone.render(true);
}

function savePhoneMessageState(app) {
  if (app.mode !== "messages" || app.callData) return;
  const draft = captureMessageComposerState(app);
  if (draft) app._cybercallMessageComposerState = draft;
  const scroll = captureMessageScrollState(app);
  if (scroll) app._cybercallMessageScrollState = scroll;
}

async function openPhone(mode = "calls", contact = null) {
  if (mode === "history") syncMessageHistory();
  if (activePhone) {
    savePhoneMessageState(activePhone);
    if (mode !== activePhone.mode || contact) activePhone.contact = contact ?? activePhone.contact;
    activePhone.mode = mode;
  } else {
    activePhone = new CyberCallPhone(mode, contact);
  }

  activeContacts = mode === "calls" ? activePhone : null;
  activeMessages = mode === "messages" ? activePhone : null;
  const phone = activePhone;
  if (!phone.callData) await phone.render(true);
  phone.bringToFront?.();
  return phone;
}

async function broadcastCall(callData: any = {}) {
  if (!game.user.isGM) {
    ui.notifications?.warn?.("Only the GM can broadcast CyberCalls to all players.");
    return null;
  }

  const call = normalizeCallData({
    ...callData,
    fullscreen: callData.fullscreen ?? true,
    ringing: callData.ringing ?? true
  });

  game.socket.emit(SOCKET_NAME, {
    action: "openCall",
    callData: call,
    targetUserIds: call.targetUserIds
  });

  return openCall({ ...call, outgoing: true });
}

async function handleSocketMessage(message) {
  if (!message || receiveHistoryResponse(message)) return;
  if (message.action === "archiveChanged") {
    if (isArchiveGM() || !message.targetUserIds?.length || message.targetUserIds.includes(game.user.id)) syncMessageHistory();
    return;
  }
  if (message.action === "personalContactDirectories") {
    if (game.user?.isGM) await ensurePersonalContactDirectories();
    return;
  }
  if (Array.isArray(message.targetUserIds) && message.targetUserIds.length && !message.targetUserIds.includes(game.user?.id)) {
    return;
  }
  if (Array.isArray(message.callData?.targetUserIds) && message.callData.targetUserIds.length && !message.callData.targetUserIds.includes(game.user?.id)) {
    return;
  }

  if (message.action === "openCall") {
    if (!canUseCyberCall()) return;
    openCall(message.callData);
    return;
  }

  if (message.action === "playerCallRequest") {
    if (!game.user.isGM) return;
    openCall(message.callData);
    return;
  }

  if (message.action === "acceptCall") {
    acceptCall(message.callId);
    return;
  }

  if (message.action === "endCall") {
    endCall(message.callId);
    return;
  }

  if (message.action === "groupContactAdd") {
    if (!game.user.isGM) return;
    const contact = normalizeContact({
      ...message.contact,
      image: ""
    });
    if (!contact.name || !contact.number) return;
    const contacts = getGroupContacts();
    contacts.push(contact);
    await saveGroupContacts(contacts);
    await refreshContacts();
    return;
  }

  if (message.action === "groupContactRemove") {
    if (!game.user.isGM) return;
    await saveGroupContacts(getGroupContacts().filter((contact) => contact.id !== message.contactId));
    await refreshContacts();
    return;
  }

  if (message.action === "groupContactsChanged") {
    groupContactsCache = Array.isArray(message.contacts) ? message.contacts.map(normalizeContact) : null;
    await refreshContacts();
  }
}

function applyFullscreenPosition(app: any) {
  if (!app?.callData?.fullscreen) return;
  app.setPosition?.({
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight
  });
}

function getRingtoneSelectionStore() {
  const value = game.settings.get(MODULE_ID, "ringSoundsByWorld");
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function getAvailableRingtonePaths() {
  return new Set([
    ...Object.keys(RINGTONE_CHOICES),
    ...normalizeCustomRingtones(game.settings.get(MODULE_ID, "customRingtones")).map((ringtone) => ringtone.path)
  ]);
}

function getSoundPath() {
  const worldKey = getWorldContactsKey();
  const selections = getRingtoneSelectionStore();
  const hasWorldSelection = Object.prototype.hasOwnProperty.call(selections, worldKey);
  const selected = String(hasWorldSelection ? selections[worldKey] : game.settings.get(MODULE_ID, "ringSound") ?? "").trim();
  return getAvailableRingtonePaths().has(selected) ? selected : DEFAULT_RINGTONE;
}

async function setSoundPath(path: any) {
  const worldKey = getWorldContactsKey();
  await game.settings.set(MODULE_ID, "ringSoundsByWorld", {
    ...getRingtoneSelectionStore(),
    [worldKey]: String(path ?? "").trim()
  });
}

function getRingtoneChoices() {
  const current = getSoundPath();
  const customChoices = normalizeCustomRingtones(game.settings.get(MODULE_ID, "customRingtones"));
  const choices = new Map(Object.entries(RINGTONE_CHOICES));
  for (const ringtone of customChoices) {
    if (!choices.has(ringtone.path)) choices.set(ringtone.path, ringtone.label);
  }
  return [...choices].map(([value, label]) => ({
    value,
    label,
    selected: value === current
  }));
}

function stopRinging() {
  ringingPlayback += 1;
  if (!ringingAudio) return;
  const handle = ringingAudio;
  ringingAudio = null;
  if (typeof handle.stop === "function") {
    handle.stop();
  } else {
    handle.pause();
    handle.currentTime = 0;
  }
}

function playRinging(callData) {
  stopRinging();
  if (!callData.ringing) return;

  const soundPath = getSoundPath();
  if (!soundPath) return;

  const ringtoneVolume = Math.max(0, Math.min(100, Number(game.settings.get(MODULE_ID, "ringVolume") ?? 100)));
  const volume = 0.65 * (ringtoneVolume / 100);
  const AudioHelperClass = foundry?.audio?.AudioHelper ?? (globalThis as any).AudioHelper;
  if (AudioHelperClass?.play) {
    const playback = ringingPlayback;
    AudioHelperClass.play({ src: soundPath, volume, autoplay: true, loop: true, channel: "interface" }, false)
      .then((handle) => {
        if (playback === ringingPlayback) ringingAudio = handle;
        else if (typeof handle?.stop === "function") handle.stop();
        else handle?.pause?.();
      })
      .catch((error) => {
        console.warn(`${MODULE_ID} | Unable to play ringing sound.`, error);
      });
  } else {
    const interfaceVolume = Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5);
    ringingAudio = new Audio(soundPath);
    ringingAudio.loop = true;
    ringingAudio.volume = volume * interfaceVolume;
    ringingAudio.play().catch((error) => {
      console.warn(`${MODULE_ID} | Unable to play ringing sound.`, error);
    });
  }
}

function playIncomingMessageSound() {
  const customPath = getMessageSoundPath();
  if (customPath) {
    const AudioHelperClass = foundry?.audio?.AudioHelper ?? (globalThis as any).AudioHelper;
    if (AudioHelperClass?.play) {
      Promise.resolve(AudioHelperClass.play({ src: customPath, volume: 0.65, loop: false }, false))
        .catch((error) => console.warn(`${MODULE_ID} | Unable to play message notification sound.`, error));
    } else {
      const audio = new Audio(customPath);
      audio.volume = 0.65 * Math.max(0, Math.min(1, Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5)));
      audio.play().catch((error) => console.warn(`${MODULE_ID} | Unable to play message notification sound.`, error));
    }
    return;
  }
  const AudioContextClass = (globalThis as any).AudioContext ?? (globalThis as any).webkitAudioContext;
  if (!AudioContextClass) return;

  const context = new AudioContextClass();
  const interfaceVolume = Number(game.settings.get("core", "globalInterfaceVolume") ?? 0.5);
  const peakVolume = Math.max(0.0001, Math.min(0.18, 0.18 * interfaceVolume));
  const playTone = (frequency, startOffset, duration) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startsAt = context.currentTime + startOffset;
    const endsAt = startsAt + duration;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startsAt);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.18, endsAt);
    gain.gain.setValueAtTime(0.0001, startsAt);
    gain.gain.exponentialRampToValueAtTime(peakVolume, startsAt + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, endsAt);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startsAt);
    oscillator.stop(endsAt);
  };

  const start = async () => {
    if (context.state === "suspended") await context.resume();
    playTone(620, 0, 0.16);
    playTone(930, 0.11, 0.2);
    window.setTimeout(() => context.close?.(), 500);
  };
  start().catch(() => context.close?.());
}

function getIncomingMessagePortrait(flag) {
  if (flag.senderImage) return String(flag.senderImage);
  if (flag.contactIsNpc && flag.senderNumber) return "";
  const sender = game.users?.get?.(flag.senderUserId)
    ?? game.users?.contents?.find?.((user) => user.id === flag.senderUserId);
  if (sender?.isGM === true) return "";
  return getUserTokenImage(sender);
}

function dismissIncomingMessageNotification(notification) {
  if (!notification?.isConnected) return;
  notification.classList.add("leaving");
  window.setTimeout(() => notification.remove(), 220);
}

function showIncomingMessageNotification(flag) {
  let container = document.querySelector("[data-cybercall-message-notifications]") as HTMLElement | null;
  if (!container) {
    container = document.createElement("div");
    container.className = "cybercall-message-notifications";
    container.dataset.cybercallMessageNotifications = "";
    container.setAttribute("aria-live", "polite");
    document.body.append(container);
  }

  const senderName = String(flag.senderName || "New message").trim();
  const groupName = String(flag.groupName || "").trim();
  const notification = document.createElement("button");
  notification.type = "button";
  notification.className = "cybercall-incoming-message";
  notification.title = "Open CyberCall conversation";

  const avatar = document.createElement("span");
  avatar.className = `cybercall-incoming-avatar ${getAvatarTone(flag.senderUserId || senderName)}`;
  const portrait = getIncomingMessagePortrait(flag);
  if (portrait) {
    const image = document.createElement("img");
    image.src = portrait;
    image.alt = "";
    avatar.append(image);
  } else {
    avatar.textContent = getInitials(senderName);
  }
  const badge = document.createElement("i");
  badge.className = "fa-solid fa-message cybercall-incoming-badge";
  badge.setAttribute("aria-hidden", "true");
  avatar.append(badge);

  const copy = document.createElement("span");
  copy.className = "cybercall-incoming-copy";
  const title = document.createElement("strong");
  title.textContent = groupName ? `${senderName} · ${groupName}` : senderName;
  const preview = document.createElement("small");
  preview.textContent = "New CyberCall message";
  copy.append(title, preview);
  notification.append(avatar, copy);

  notification.addEventListener("click", () => {
    dismissIncomingMessageNotification(notification);
    openMessagesThread(String(flag.threadId || ""));
  });
  container.append(notification);
  playIncomingMessageSound();
  window.setTimeout(() => dismissIncomingMessageNotification(notification), 4200);
}

const notifiedMessageIds = new Set<string>();

function updateMessageViews(messages = [], previous = null) {
  if (previous && game.settings.get(MODULE_ID, "messageNotifications") !== false) {
    const seen = new Set(previous.map(message => message.id));
    for (const message of messages) {
      if (seen.has(message.id) || notifiedMessageIds.has(message.id)
        || message.senderUserId === game.user.id || !readableArchiveRecord(message, game.user)) continue;
      const routesToNpcManager = isArchiveGM() && !message.contactUserId && (message.contactManagedByGM || message.contactIsNpc);
      if (!message.recipientUserIds.includes(game.user.id) && !routesToNpcManager) continue;
      if (message.messageType === "text" || message.eventType === "group-created") {
        notifiedMessageIds.add(message.id);
        if (notifiedMessageIds.size > 500) notifiedMessageIds.delete(notifiedMessageIds.values().next().value);
        showIncomingMessageNotification(message);
      }
    }
  }
  void refreshMessages();
  void refreshContacts();
}

let gmArchiveRefresh: Promise<void> | null = null;
function syncMessageHistory() {
  if (!canUseCyberCall()) return;
  if (!isArchiveGM()) { refreshPlayerMessageHistory(); return; }
  if (isArchiveWriter()) { void serviceArchive(); return; }
  if (gmArchiveRefresh) return;
  const previous = getStoredMessages();
  gmArchiveRefresh = refreshGMArchive().then(() => updateMessageViews(getStoredMessages(), previous))
    .catch(error => console.warn("CyberCall could not read its archive.", error))
    .finally(() => { gmArchiveRefresh = null; });
}

function resetMessageHistoryConnection() {
  if (isArchiveGM()) void publishHistoryTransport().catch(error => console.warn("CyberCall could not initialize private history delivery.", error));
  if (isArchiveWriter()) {
    void serviceArchive(true);
    return;
  }
  if (!isArchiveGM()) {
    document.querySelectorAll("[data-cybercall-message-notifications]").forEach(element => element.remove());
    resetPlayerMessageHistory();
  }
  syncMessageHistory();
}

function getCyberCallMessageFlag(message) {
  const flag = message?.flags?.[MODULE_ID] ?? message?.getFlag?.(MODULE_ID, "message");
  if (flag?.kind === MESSAGE_FLAG_KIND) return flag;
  if (flag?.message?.kind === MESSAGE_FLAG_KIND) return flag.message;
  return null;
}

function setChatCardElementVisibility(element, visible) {
  if (!element) return;
  const messageElement = element.matches?.(".chat-message")
    ? element
    : element.closest?.(".chat-message") ?? element.querySelector?.(".chat-message") ?? element;
  messageElement.classList?.toggle?.("cybercall-chat-message-hidden", !visible);
  if (visible) messageElement.removeAttribute?.("aria-hidden");
  else messageElement.setAttribute?.("aria-hidden", "true");
}

function applyCyberCallChatCardVisibility(message, html) {
  if (!message?.flags?.[MODULE_ID]?.archiveNotice && !getCyberCallMessageFlag(message)) return;
  const element = html instanceof HTMLElement ? html : html?.[0] ?? html?.element ?? null;
  setChatCardElementVisibility(element, game.settings.get(MODULE_ID, "showChatCards") === true);
}

function refreshRenderedCyberCallChatCards() {
  const visible = game.settings.get(MODULE_ID, "showChatCards") === true;
  document.querySelectorAll(".cybercall-chat-card").forEach((card) => {
    setChatCardElementVisibility(card, visible);
  });
}

function registerApi() {
  const module = game.modules.get(MODULE_ID);
  if (!module) return;

  module.api = {
    openCall,
    closeCall,
    broadcastCall,
    openComposer,
    openContacts,
    openMessages,
    openMessagesThread,
    openCallPanel,
    getUnreadMessageCount,
    get activeCall() {
      return activeCall;
    },
    get activeComposer() {
      return activeComposer;
    },
    get activeContacts() {
      return activeContacts;
    },
    get activeMessages() {
      return activeMessages;
    }
  };
}

function registerWithHoloSuite() {
  const holosuite = game.modules.get("holosuite-core");
  const api = holosuite?.active ? holosuite.api : null;
  if (!api?.registerApp) return false;

  api.registerApp({
    brandingInApp: true,
    brandingHeader: { textFields: {
      composerHeading: { label: "Composer heading", placeholder: "CyberCall Composer" },
      contactsHeading: { label: "Contacts heading", placeholder: "CyberCall Contacts" },
      messagesHeading: { label: "Messages heading", placeholder: "Messages" },
      transmissionSubtitle: { label: "Composer subtitle", placeholder: "Transmission Console" }
    } },
    id: MODULE_ID,
    title: "CyberCall",
    icon: "fa-solid fa-satellite-dish",
    premium: false,
    description: "Compose calls, contacts, and holographic broadcasts.",
    open: () => game.user?.isGM ? openComposer() : openContacts()
  });
  api.registerWhatsNew?.({
    moduleId: MODULE_ID,
    title: "CyberCall",
    tier: "free",
    version: "1.0.11",
    updated: "2026-10-03",
    icon: "fa-solid fa-satellite-dish",
    entries: [
      {
        title: "Keep writing while messages update",
        summary: "CyberCall now keeps your unfinished message, selected contact, and cursor position when the conversation refreshes, so an incoming update no longer clears what you were typing.",
        tags: ["Foundry v12-v14"]
      }
    ]
  });
  return true;
}

function registerSettings() {
  game.settings.register(MODULE_ID, MIGRATED, { scope: "world", config: false, type: Boolean, default: false });
  game.settings.register(MODULE_ID, CLEANED_CHAT, { scope: "world", config: false, type: Boolean, default: false });
  game.settings.register(MODULE_ID, LEGACY_ARCHIVE_PUBLIC_KEY, { scope: "world", config: false, type: String, default: "" });
  game.settings.register(MODULE_ID, "deviceEmblem", {
    name: "Device emblem", scope: "world", config: false, type: String, default: "",
    onChange: () => refreshDeviceEmblems(document)
  });
  game.settings.register(MODULE_ID, "phoneNumberFormat", {
    name: "Phone number format",
    hint: "Use # for digits, A for letters, or * for letters or digits. Other characters are fixed text. Leave blank for unrestricted numbers.",
    scope: "world", config: false, type: String, default: "",
    onChange: () => bindPhoneNumberInputs(document)
  });
  const roles = CONST.USER_ROLES;
  const roleChoices = {};
  for (const [key, label] of [
    ["NONE", "None"],
    ["LIMITED", "Limited"],
    ["OBSERVER", "Observer"],
    ["PLAYER", "Player"],
    ["TRUSTED", "Trusted Player"],
    ["ASSISTANT", "Assistant GM"]
  ]) {
    if (Number.isFinite(Number(roles[key]))) roleChoices[roles[key]] = label;
  }

  game.settings.register(MODULE_ID, "defaultSignal", {
    name: "Default Signal Strength",
    hint: "Signal percentage used when a call does not provide one.",
    scope: "client",
    config: true,
    type: Number,
    default: DEFAULT_CALL.signal,
    range: {
      min: 0,
      max: 100,
      step: 1
    }
  });

  game.settings.register(MODULE_ID, "ringSound", {
    name: "Incoming Call Ringtone",
    hint: "Ringtone played locally while a CyberCall is ringing. This is a client setting, so each user can choose their own ringtone.",
    scope: "client",
    config: false,
    type: String,
    default: DEFAULT_RINGTONE,
    choices: RINGTONE_CHOICES
  });

  game.settings.register(MODULE_ID, "ringSoundsByWorld", {
    name: "CyberCall Ringtone Selections",
    hint: "Stores this client's ringtone choice separately for each world.",
    scope: "client",
    config: false,
    type: Object,
    default: {}
  });

  game.settings.register(MODULE_ID, "ringVolume", {
    name: "Incoming Call Volume",
    hint: "Personal CyberCall ringtone volume. This is multiplied by Foundry's Interface volume, so the global audio control still applies.",
    scope: "client",
    config: true,
    type: Number,
    default: 100,
    range: {
      min: 0,
      max: 100,
      step: 5
    }
  });

  game.settings.register(MODULE_ID, "customRingtones", {
    name: "Additional CyberCall Ringtones",
    hint: "GM-managed ringtone audio files available to everyone in this world.",
    scope: "world",
    config: false,
    type: Object,
    default: [],
    onChange: () => {
      if (activePhone?.mode === "settings") refreshContacts();
      const select = getElement(activeComposer)?.querySelector("[data-cybercall-ringtone]");
      if (select instanceof HTMLSelectElement) {
        select.replaceChildren(...getRingtoneChoices().map(({ label, value, selected }) =>
          new Option(label, value, selected, selected)
        ));
      }
    }
  });

  game.settings.registerMenu(MODULE_ID, "customRingtonesMenu", {
    name: "Additional Ringtones",
    label: "Manage Ringtones",
    hint: "Add one or more audio files to the ringtone list for this world.",
    icon: "fa-solid fa-bell",
    type: RingtoneSettingsApp,
    restricted: true
  });

  game.settings.register(MODULE_ID, "minimumRole", {
    name: "Minimum Player Role",
    hint: "Minimum role allowed to open CyberCall overlays and receive GM broadcasts.",
    scope: "world",
    config: true,
    type: Number,
    default: roles.PLAYER,
    choices: roleChoices
  });

  game.settings.register(MODULE_ID, "contacts", {
    name: "CyberCall Contacts",
    hint: "Player contact directory stored locally for this client and isolated per world.",
    scope: "client",
    config: false,
    type: Object,
    default: {}
  });

  game.settings.register(MODULE_ID, "groupContacts", {
    name: "CyberCall Group Contacts",
    hint: "Shared group contact directory for all players in this world.",
    scope: "world",
    config: false,
    type: Object,
    default: []
  });

  game.settings.register(MODULE_ID, "npcThreadBindings", {
    name: "CyberCall NPC Conversation Links",
    hint: "Stores GM-managed links between pseudo-NPC conversations and Foundry Actors.",
    scope: "world",
    config: false,
    type: Object,
    default: {},
    onChange: () => {
      refreshMessages();
      refreshContacts();
    }
  });

  game.settings.register(MODULE_ID, "messageNotifications", {
    name: "Incoming Message Alerts",
    hint: "Show a brief sender notification and play a short tone when a new CyberCall message arrives.",
    scope: "client",
    config: true,
    type: Boolean,
    default: true
  });

  game.settings.register(MODULE_ID, "customMessageSounds", {
    name: "GM Message Notification Sounds",
    scope: "world",
    config: false,
    type: Object,
    default: [],
    onChange: () => { if (activePhone?.mode === "settings") refreshContacts(); }
  });

  game.settings.register(MODULE_ID, "shareMessageSounds", {
    name: "Allow Uploaded Notification Sounds to Be Used by Players",
    hint: "Let players select sounds from the GM message notification sound library. Turning this off restores the built-in tone for players using a shared sound. Personal uploads follow Foundry's file permissions.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => { if (activePhone?.mode === "settings") refreshContacts(); }
  });

  game.settings.registerMenu(MODULE_ID, "messageSoundMenu", {
    name: "Message Notification Sound",
    label: "Manage Notification Sounds",
    hint: "Add one or more audio files to the notification list for this world.",
    icon: "fa-solid fa-music",
    type: MessageSoundLibrarySettingsApp,
    restricted: true
  });

  game.settings.register(MODULE_ID, "showChatCards", {
    name: "Show CyberCall Chat Cards",
    hint: "Show CyberCall activity notices in Foundry's standard chat log.",
    scope: "client",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => refreshRenderedCyberCallChatCards()
  });

  game.settings.register(MODULE_ID, "showMessageTimestamps", {
    name: "Show Message Timestamps",
    hint: "Display the sent date and time beneath messages in CyberCall conversations.",
    scope: "client",
    config: true,
    type: Boolean,
    default: false
  });

  game.settings.register(MODULE_ID, "gmViewPlayerMessages", {
    name: "GM: View Player Conversations",
    hint: "Allow GMs to see private CyberCall conversations where no GM or GM-managed NPC is a participant. Disabled by default.",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => {
      refreshMessages();
      refreshContacts();
    }
  });

  game.settings.register(MODULE_ID, "messageReadState", {
    name: "CyberCall Message Read State",
    hint: "Tracks which message threads this client has read.",
    scope: "client",
    config: false,
    type: Object,
    default: {}
  });

  game.settings.register(MODULE_ID, "messageDeletedBefore", {
    name: "CyberCall Deleted Message Threads",
    hint: "Tracks locally deleted message threads for this client.",
    scope: "client",
    config: false,
    type: Object,
    default: {}
  });
}

async function migrateLegacyContactsSetting() {
  const contacts = game.settings.get(MODULE_ID, "contacts");
  if (!Array.isArray(contacts)) return;
  await game.settings.set(MODULE_ID, "contacts", {
    [getWorldContactsKey()]: contacts.map(normalizeContact)
  });
}

function addSceneControl(controls) {
  if (!canUseCyberCall()) return;

  const openDemoCall = () => game.user.isGM ? openComposer() : openContacts();

  const tool = {
    name: "cybercall",
    title: game.user.isGM ? "Compose CyberCall" : "CyberCall Contacts",
    icon: "fas fa-satellite-dish",
    button: true,
    visible: true,
    onClick: openDemoCall,
    onChange: openDemoCall
  };

  if (!Array.isArray(controls)) {
    const tokenControls = controls.tokens ?? controls.token;
    if (!tokenControls?.tools) return;
    const order = Object.keys(tokenControls.tools).length;
    tokenControls.tools.cybercall = { ...tool, order };
    return;
  }

  const tokenControls = controls.find((control) => control.name === "token");
  if (!tokenControls?.tools) return;
  tokenControls.tools.push(tool);
}

Hooks.once("init", () => {
  registerSettings();
  registerApi();
});

// HoloSuite Core is the suite launcher; keep this module out of the scene-control toolbar.

Hooks.once("ready", async () => {
  game.socket.on(SOCKET_NAME, handleSocketMessage);
  game.socket.on("disconnect", () => { if (!isArchiveGM()) resetMessageHistoryConnection(); });
  game.socket.on("connect", resetMessageHistoryConnection);
  onMessageHistoryChanged(updateMessageViews);
  if (isArchiveGM()) {
    window.setInterval(() => serviceArchive(true), 60000);
    resetMessageHistoryConnection();
  } else syncMessageHistory();
  await migrateLegacyContactsSetting();
  registerApi();
  registerWithHoloSuite();
  await ensurePersonalContactDirectories();
  await synchronizePersonalContacts();
  if (!game.user?.isGM) game.socket.emit(SOCKET_NAME, { action: "personalContactDirectories" });
  refreshRenderedCyberCallChatCards();
  console.log(`${MODULE_ID} | Ready. Use game.modules.get("${MODULE_ID}").api.openCall({...})`);
});

Hooks.on("renderChatMessage", (message, html) => {
  applyCyberCallChatCardVisibility(message, html);
});

Hooks.on("createUser", () => ensurePersonalContactDirectories());
Hooks.on("holosuite-core.brandingChanged", () => refreshDeviceEmblems(document));

Hooks.on("renderJournalDirectory", (app, html) => {
  const root = getElement(app, html);
  root?.querySelectorAll("[data-document-id], [data-entry-id]").forEach((row) => {
    const entry = game.journal?.get?.(row.dataset.documentId ?? row.dataset.entryId);
    if (isArchive(entry) || entry?.getFlag(MODULE_ID, "playerPersonalContactDirectory")) row.hidden = true;
  });
});

Hooks.on("renderChatMessageHTML", (message, html) => {
  applyCyberCallChatCardVisibility(message, html);
});

for (const action of ["create", "update", "delete"]) {
  Hooks.on(`${action}JournalEntry`, (entry) => {
    if (!isPlayerContactDirectory(entry)) return;
    if (action === "create") synchronizePersonalContacts();
    refreshContacts();
    refreshMessages();
  });
}

Hooks.on("userConnected", (user) => {
  if (isArchiveGM(user)) resetMessageHistoryConnection();
  else if (isArchiveWriter()) void serviceArchive();
});

Hooks.on("updateUser", (user, changes, _options, authorId) => {
  if (Object.hasOwn(changes, "character")) {
    if (user.id === game.user.id) {
      setMessageConversation();
      if (activePhone) activePhone.contact = null;
      resetMessageHistoryConnection();
      void synchronizePersonalContacts();
    }
    void refreshMessages();
    void refreshContacts();
  }
  const cybercall = changes.flags?.[MODULE_ID];
  if (!isArchiveGM() && isArchiveGM(user) && Object.hasOwn(cybercall ?? {}, HISTORY_TRANSPORT)) resetMessageHistoryConnection();
  if (cybercall?.[HISTORY_REQUEST]) void answerHistoryRequest(user, changes, authorId).catch(error => console.warn("CyberCall history request failed.", error));
  if (cybercall?.[OUTBOX] || Object.hasOwn(cybercall ?? {}, `-=${OUTBOX}`)) {
    if (authorId === user.id && isArchiveWriter() && user.id !== game.user.id) void serviceArchive();
    if (!isArchiveGM() && canUseCyberCall()) {
      const incoming = authorId === user.id ? liveOutboxMessages(user, cybercall?.[OUTBOX] ?? {}) : [];
      updateMessageViews(incoming, []);
    } else if (user.id === game.user.id) void refreshMessages();
  }
});
Hooks.on(ARCHIVE_CHANGE, messages => updateMessageViews(messages, []));

document.addEventListener("click", (event) => {
  const target = event.target as Element | null;
  const button = target?.closest?.("[data-cybercall-open-thread]") as HTMLElement | null;
  if (!button) return;
  event.preventDefault();
  openMessagesThread(button.dataset.cybercallThreadId);
});
