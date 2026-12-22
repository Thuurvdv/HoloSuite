import assert from "node:assert/strict";
import test from "node:test";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";
import nacl from "tweetnacl";

globalThis.foundry = { utils: { escapeHTML: (value) => String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`) } };
globalThis.self = globalThis;
globalThis.CONST = { USER_ROLES: { GAMEMASTER: 4 } };
const browserStorage = new Map();
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
  getItem: key => browserStorage.get(key) ?? null, setItem: (key, value) => browserStorage.set(key, value)
} });

const source = buildSync({ stdin: { contents: ["message-model", "message-archive", "message-service", "message-history", "message-vault", "message-crypto", "archive-access"]
  .map(name => `export * from './${name}.ts';`).join("\n"), resolveDir: fileURLToPath(new URL(".", import.meta.url)) },
  bundle: true, write: false, format: "esm", platform: "browser" }).outputFiles[0].text;
const { createThreadIdForContact, prepareThreads, serviceArchive, sendMessageToContact, createMessageEvent, getStoredMessages, readableArchiveRecord,
  answerHistoryRequest, receiveHistoryResponse, refreshPlayerMessageHistory, resetPlayerMessageHistory, onMessageHistoryChanged,
  messageHistoryStatus, HISTORY_REQUEST, HISTORY_TRANSPORT, ARCHIVE_PACK, LEGACY_ARCHIVE_PUBLIC_KEY, createBoxKeyPair, openMessage,
  publishHistoryTransport, archiveRecord, archiveDocumentId, archiveEncryptionKey, encodeBytes, sealMessage } =
  await import(`data:text/javascript;base64,${Buffer.from(`${source}\n//# sourceURL=cybercall-test-bundle.js`).toString("base64")}`);

const gm = { id: "gm", name: "GM", isGM: true, role: 4, active: true };
const player = { id: "player", name: "Player", isGM: false, role: 1, active: true };
const newMember = { id: "new-member", name: "New Member", isGM: false, role: 1, active: true };
const users = [gm, player, newMember];
const pc = { id: "pc", name: "Player", userId: player.id, actorId: "pc-actor" };
const npcA = { id: "a", name: "Fixer", number: "NPC:a", actorId: "actor-a", isNpc: true, managedByGM: true };
const npcB = { ...npcA, id: "b", name: "Broker", number: "NPC:b", actorId: "actor-b" };
const identity = (npc) => ({ senderName: npc.name, senderNumber: npc.number, senderActorId: npc.actorId, contactName: npc.name, contactIsNpc: true, contactManagedByGM: true });

async function setup(initialize = true) {
  const documents = [];
  const entries = new Map();
  const packs = new Map();
  const messages = new Map();
  const settings = new Map([["minimumRole", 1]]);
  browserStorage.clear();
  foundry.documents = { collections: { CompendiumCollection: {
    async createCompendium(data) {
      const pack = { collection: ARCHIVE_PACK, documentName: data.type,
        ownership: data.ownership, async configure(config) { Object.assign(this, config); },
        async getDocuments() { assert.equal(game.user, gm); return [...messages.values()]; } };
      packs.set(ARCHIVE_PACK, pack);
      return pack;
    }
  } } };
  for (const user of users) {
    user.active = true;
    user.pending = {};
    user.request = null;
    user.transportKey = "";
    user.getFlag = (_scope, key) => {
      if (key === HISTORY_REQUEST) return user.request;
      if (key === HISTORY_TRANSPORT) return user.transportKey;
      return user.pending;
    };
    user.setFlag = async (_scope, path, value) => {
      if (path === HISTORY_TRANSPORT) { user.transportKey = value; return; }
      if (path !== HISTORY_REQUEST) { user.pending[path.split(".")[1]] = value; return; }
      const requestChanges = Object.fromEntries(Object.entries(value).filter(([key, next]) => user.request?.[key] !== next));
      user.request = value;
      const reader = game.user;
      game.user = gm;
      try { await answerHistoryRequest(user, { flags: { cybercall: { [HISTORY_REQUEST]: requestChanges } } }, reader.id); }
      finally { game.user = reader; }
      for (const packet of game.packets.splice(0)) receiveHistoryResponse(packet);
    };
    user.unsetFlag = async (_scope, path) => { delete user.pending[path.split(".")[1]]; };
  }
  globalThis.ui = { notifications: { info() {}, warn() {} } };
  globalThis.game = {
    user: gm,
    world: { id: "test-world" },
    users: { activeGM: gm, contents: users, get: (id) => users.find((user) => user.id === id) },
    packs,
    packets: [],
    socket: { emit(_topic, packet) { if (packet.action === "archiveHistory") game.packets.push(packet); } },
    journal: {
      get contents() { return [...entries.values()]; }, get: id => entries.get(id),
      documentClass: { async createDocuments(rows, operation) { return Promise.all(rows.map(row => this.create(row, operation))); },
      async updateDocuments(rows, operation) {
        assert.equal(operation.pack, ARCHIVE_PACK);
        return rows.map(({ _id, ...changes }) => {
          const doc = messages.get(_id);
          const record = doc.flags.cybercall.archiveRecord;
          for (const [key, value] of Object.entries(changes["flags.cybercall.archiveRecord"])) {
            if (key.startsWith("-=")) delete record[key.slice(2)];
            else record[key] = value;
          }
          return doc;
        });
      },
      async deleteDocuments(ids) { return ids.map(id => { const doc = messages.get(id); messages.delete(id); return doc; }); },
      async create(data, operation = {}) {
        if (operation.pack) {
          assert.equal(game.user, gm);
          assert.equal(data.pages, undefined);
          assert.ok(!messages.has(data._id));
          const doc = { ...structuredClone(data), id: data._id, pack: operation.pack };
          messages.set(data._id, doc);
          return doc;
        }
        assert.ok(!entries.has(data._id));
        const pages = new Map();
        const entry = { ...data, id: data._id, pages: {
          get contents() { return [...pages.values()]; }, get: id => pages.get(id)
        }, async delete() { entries.delete(this.id); }, async createEmbeddedDocuments(_type, rows) {
          return rows.map(row => {
            assert.ok(!pages.has(row._id));
            const page = { ...row, id: row._id, parent: entry, uuid: data._id + "." + row._id };
            pages.set(page.id, page);
            return page;
          });
        }, async deleteEmbeddedDocuments(_type, ids) { ids.forEach(id => pages.delete(id)); } };
        entries.set(data._id, entry);
        return entry;
      } }
    },
    messages: { contents: documents, documentClass: {
      async deleteDocuments(ids) { for (const id of ids) documents.splice(documents.findIndex(d => d.id === id), 1); },
      async updateDocuments(rows) { return rows.map(({ _id, content, ...changes }) => {
        const doc = documents.find(entry => entry.id === _id);
        doc.content = content;
        for (const [path, value] of Object.entries(changes)) {
          const key = path.split(".").at(-1);
          if (key.startsWith("-=")) delete doc.flags.cybercall[key.slice(2)];
          else doc.flags.cybercall[key] = value;
        }
        return doc;
      }); },
      getSpeaker: speaker => speaker, async create(data) { documents.push({ ...data, id: `chat-${documents.length}` }); return data; }
    } },
    settings: { get: (_scope, key) => settings.get(key), set: (_scope, key, value) => settings.set(key, value) }
  };
  await publishHistoryTransport();
  if (initialize) await serviceArchive();
  return documents;
}

async function asPlayer(user = player) {
  game.user = user;
  resetPlayerMessageHistory();
  await new Promise(resolve => {
    onMessageHistoryChanged(() => { onMessageHistoryChanged(() => {}); resolve(); });
    refreshPlayerMessageHistory();
  });
}

test("selected NPCs have separate IDs and match the player's contact IDs", async () => {
  await setup();
  const a = createThreadIdForContact(pc, gm.id, identity(npcA));
  assert.notEqual(a, createThreadIdForContact(pc, gm.id, identity(npcB)));
  assert.notEqual(a, createThreadIdForContact(pc, gm.id));
  assert.equal(a, createThreadIdForContact(npcA, player.id));
  assert.equal(createThreadIdForContact(pc, gm.id), "direct:user:gm:user:player");
  assert.equal(createThreadIdForContact({ userId: gm.id }, player.id), createThreadIdForContact(pc, gm.id));
});

test("sending as GM after sending as an assigned NPC keeps both identities and threads separate", async () => {
  await setup();
  gm.character = { id: npcA.actorId, name: npcA.name };
  try {
    const npcMessage = await sendMessageToContact(pc, "NPC greeting", identity(npcA));
    const gmMessage = await sendMessageToContact(pc, "GM greeting");
    assert.equal(npcMessage.senderName, npcA.name);
    assert.equal(npcMessage.senderActorId, npcA.actorId);
    assert.equal(gmMessage.senderName, gm.name);
    assert.equal(gmMessage.senderActorId, "");
    assert.notEqual(gmMessage.threadId, npcMessage.threadId);

    await asPlayer();
    const gmContact = { id: "gm-contact", userId: gm.id, name: gm.name };
    const threads = prepareThreads(getStoredMessages(), [gmContact]);
    const gmThread = threads.find(thread => thread.id === gmMessage.threadId);
    const npcThread = threads.find(thread => thread.id === npcMessage.threadId);
    assert.equal(gmThread.contact.userId, gm.id);
    assert.equal(gmThread.isNpcRouted, false);
    assert.equal(npcThread.contact.name, npcA.name);
    await sendMessageToContact(gmThread.contact, "Reply to the GM", { threadId: gmThread.id });
    game.user = gm;
    await serviceArchive();
    const gmThreads = prepareThreads(getStoredMessages(), [pc]);
    assert.deepEqual(gmThreads.find(thread => thread.id === gmThread.id).messages.map(message => message.body),
      ["GM greeting", "Reply to the GM"]);
    assert.equal(gmThreads.find(thread => thread.id === npcThread.id).messages.length, 1);
  } finally {
    delete gm.character;
  }
});

test("switching characters hides old messages, groups, and call events without losing them", async () => {
  await setup();
  const first = { id: "first-character", name: "First Character" };
  const replacement = { id: "replacement", name: "Replacement" };
  try {
    const legacy = await sendMessageToContact(pc, "Account inbox message");
    player.character = first;
    const firstMessage = await sendMessageToContact(pc, "Old character message");
    const call = await createMessageEvent(pc, "Old character call", { eventType: "missed" });
    const group = await sendMessageToContact(pc, "Old group", {
      threadId: "group:existing", conversationType: "group", groupId: "existing"
    });
    await asPlayer();
    assert.deepEqual(getStoredMessages().map(message => message.id), [firstMessage.id, call.id, group.id]);

    player.character = replacement;
    assert.deepEqual(getStoredMessages(), []);
    game.user = gm;
    const newMessage = await sendMessageToContact(pc, "Replacement character message");
    assert.notEqual(newMessage.threadId, firstMessage.threadId);
    const oldReply = await sendMessageToContact(pc, "Reply in the old thread", {
      threadId: group.threadId, conversationType: "group", groupId: group.groupId,
      participantActorIds: group.participantActorIds
    });
    await asPlayer();
    assert.deepEqual(getStoredMessages().map(message => message.id), [newMessage.id]);

    player.character = first;
    assert.deepEqual(getStoredMessages(), []);
    await asPlayer();
    assert.deepEqual(getStoredMessages().map(message => message.id), [firstMessage.id, call.id, group.id, oldReply.id]);

    delete player.character;
    await asPlayer();
    assert.deepEqual(getStoredMessages().map(message => message.id), [legacy.id]);
  } finally {
    delete player.character;
    game.user = gm;
  }
});

test("two NPC conversations and replies stay separate for both participants", async () => {
  const documents = await setup();
  await sendMessageToContact(pc, "Fixer greeting", identity(npcA));
  await sendMessageToContact(pc, "Broker greeting", identity(npcB));
  let threads = prepareThreads(getStoredMessages(), [pc]);
  assert.equal(threads.length, 2);
  for (const npc of [npcA, npcB]) {
    const thread = threads.find((entry) => entry.contact.name === npc.name);
    assert.ok(thread);
    assert.equal(thread.contact.actorId, npc.actorId);
    assert.equal(thread.title, pc.name);
    assert.equal(thread.routeLabel, `Replying as: ${npc.name}`);
    assert.equal(thread.contact.userId, "");
  }

  await asPlayer();
  threads = prepareThreads(getStoredMessages(), [pc]);
  assert.deepEqual(new Set(threads.map((thread) => thread.title)), new Set([npcA.name, npcB.name]));
  assert.ok(threads.every((thread) => thread.subtitle === "Direct message"));
  const fixerThread = threads.find((entry) => entry.contact.name === npcA.name);
  await sendMessageToContact(fixerThread.contact, "Player reply", { threadId: fixerThread.id });
  // A fresh message addressed to this NPC must join the same conversation.
  await sendMessageToContact(npcA, "Player follows up");
  game.user = gm;
  threads = prepareThreads(getStoredMessages(), [pc]);
  await serviceArchive();
  const fixerReply = threads.find((entry) => entry.id === fixerThread.id);
  await sendMessageToContact(fixerReply.contact, "Fixer answers", {
    ...identity(fixerReply.contact), threadId: fixerReply.id, recipientUserIds: [player.id]
  });
  for (const user of [gm, player]) {
    if (user === gm) game.user = gm;
    else await asPlayer();
    const result = prepareThreads(getStoredMessages(), [pc]);
    assert.equal(result.length, 2);
    assert.equal(result.find((entry) => entry.id === fixerThread.id).messages.length, 4);
    assert.equal(result.find((entry) => entry.id !== fixerThread.id).messages.length, 1);
  }
  assert.deepEqual(documents[0].whisper, [gm.id, player.id]);
  assert.deepEqual(documents[2].whisper, [gm.id, player.id]);
  assert.deepEqual(documents[4].whisper, [gm.id, player.id]);
});

test("explicit thread IDs preserve group conversations", async () => {
  await setup();
  const document = await sendMessageToContact(pc, "Group message", {
    ...identity(npcA), threadId: "group:existing", conversationType: "group", groupId: "existing"
  });
  assert.equal(document.threadId, "group:existing");
  assert.equal(prepareThreads(getStoredMessages())[0].isGroup, true);
});

test("NPC group members stay on the roster when a GM replies on their behalf", async () => {
  const chat = await setup();
  const group = { name: "Crew", userIds: [gm.id] };
  const groupNpcMembers = [npcA, npcB].map(({ actorId, name, number }) => ({ actorId, name, number }));
  const options = {
    threadId: "group:crew",
    groupId: "crew",
    groupName: group.name,
    conversationType: "group",
    groupMemberUserIds: [player.id],
    groupMemberNames: [player.name, npcA.name, npcB.name],
    groupNpcMembers
  };

  game.user = player;
  await sendMessageToContact(group, "Player created the group.", {
    ...options, messageType: "event", eventType: "group-created"
  });
  game.user = gm;
  await serviceArchive();
  const [thread] = prepareThreads(getStoredMessages());
  assert.equal(thread.subtitle, "3 members");
  assert.deepEqual(thread.groupMemberUserIds, [player.id]);
  assert.deepEqual(thread.groupNpcMembers, groupNpcMembers);

  await sendMessageToContact(thread.contact, "Fixer answers the group", {
    ...identity(npcA), ...options, recipientUserIds: [player.id]
  });
  await asPlayer();
  const [playerThread] = prepareThreads(getStoredMessages());
  assert.equal(playerThread.title, group.name);
  assert.equal(playerThread.routeLabel, "");
  assert.equal(playerThread.subtitle, "3 members");
  assert.deepEqual(playerThread.groupNpcMembers, groupNpcMembers);
  assert.equal(playerThread.lastMessage.senderName, npcA.name);
  assert.deepEqual(chat.map((message) => message.whisper), [[gm.id, player.id], [gm.id, player.id]]);
  game.user = { id: "bystander" };
  assert.deepEqual(getStoredMessages(), []);
});

test("GM NPC routes show the player's portrait before a reply, while players still see the NPC", async () => {
  await setup();
  await sendMessageToContact(pc, "NPC portrait test", { ...identity(npcA), senderImage: "npc.webp", contactImage: "npc.webp" });
  const contact = { ...pc, image: "player.webp" };
  const gmThread = prepareThreads(getStoredMessages(), [contact])[0];
  assert.equal(gmThread.image, "player.webp");
  assert.equal(gmThread.initials, "P");
  assert.equal(gmThread.contact.name, npcA.name);
  assert.equal(gmThread.contact.image, "npc.webp");
  assert.equal(prepareThreads(getStoredMessages(), [pc])[0].image, "");
  await asPlayer();
  assert.equal(prepareThreads(getStoredMessages(), [contact])[0].image, "npc.webp");
  const playerThread = prepareThreads(getStoredMessages(), [contact])[0];
  await sendMessageToContact(playerThread.contact, "Player reply", { threadId: playerThread.id, senderImage: "player-reply.webp" });
  game.user = gm;
  await serviceArchive();
  assert.equal(prepareThreads(getStoredMessages(), [contact])[0].image, "player-reply.webp");
});

test("players exchange messages without a GM and history archives once the GM reconnects", async () => {
  const chat = await setup(false);
  game.users.activeGM = null;
  gm.active = false;
  game.user = player;
  const contact = { id: "other-player", userId: newMember.id, name: newMember.name };
  const sent = await sendMessageToContact(contact, "Offline direct message");
  assert.deepEqual(getStoredMessages().map(message => message.id), [sent.id]);
  player.active = false;

  game.user = newMember;
  const sender = { id: "sender", userId: player.id, name: player.name };
  const [thread] = prepareThreads(getStoredMessages(), [sender]);
  assert.equal(thread.id, sent.threadId);
  const reply = await sendMessageToContact(thread.contact, "Offline reply", { threadId: thread.id });
  assert.deepEqual(getStoredMessages().map(message => message.id), [sent.id, reply.id]);
  assert.equal(chat.length, 0);
  assert.equal(game.packs.size, 0);
  game.user = { id: "bystander" };
  assert.deepEqual(getStoredMessages(), []);

  gm.active = true;
  game.users.activeGM = gm;
  game.user = gm;
  await serviceArchive();
  await serviceArchive(true);
  assert.equal(chat.length, 2);
  assert.deepEqual(player.pending, {});
  assert.deepEqual(newMember.pending, {});
  player.active = true;
  for (const user of [player, newMember]) {
    await asPlayer(user);
    assert.deepEqual(getStoredMessages().map(message => message.id), [sent.id, reply.id]);
  }
});

test("pending player send survives chat clearing and sender disconnect, then archives exactly once", async () => {
  const chat = await setup(false);
  game.users.activeGM = null;
  game.user = player;
  await Promise.all(["first", "second"].map(body => sendMessageToContact(npcA, body)));
  assert.equal(getStoredMessages().length, 0);
  assert.equal(Object.keys(player.pending).length, 2);
  const replay = structuredClone(player.pending);
  assert.deepEqual(Object.values(replay).map(value => value.body).sort(), ["first", "second"]);
  assert.equal(game.packs.size, 0);
  game.users.activeGM = gm;
  game.user = gm;
  await serviceArchive();
  assert.equal(chat.length, 2);
  assert.deepEqual(player.pending, {});
  chat.length = 0;
  Object.assign(player.pending, replay);
  await serviceArchive();
  assert.equal(chat.length, 0);
  await asPlayer();
  assert.deepEqual(getStoredMessages().map(m => m.body).sort(), ["first", "second"]);
  game.user = { id: "bystander" };
  assert.deepEqual(getStoredMessages(), []);
  assert.deepEqual(game.journal.contents, []);
  assert.deepEqual(game.packs.get(ARCHIVE_PACK).ownership, { PLAYER: "NONE", TRUSTED: "NONE", ASSISTANT: "NONE", GAMEMASTER: "OWNER" });
});

test("migration checks author and audience, keeps time and IDs, and cannot revive pruned events", async () => {
  const chat = await setup(false);
  const base = { kind: "phoneMessage", threadId: "old", body: "call", senderUserId: gm.id,
    recipientUserIds: [player.id], messageType: "event", eventType: "ended" };
  function add(id, changes = {}) {
    chat.push({ id, timestamp: chat.length + 100, whisper: [gm.id, player.id], author: gm,
      flags: { cybercall: { ...base, id: "message-" + id } }, ...changes });
  }
  for (let i = 0; i < 103; i++) add(String(i));
  add("spoof", { author: player });
  add("wrong-audience", { whisper: [gm.id] });
  add("text", { flags: { cybercall: { ...base, body: "kept", messageType: "text", id: "stable" } } });
  await serviceArchive();
  await serviceArchive();
  assert.equal(getStoredMessages().length, 101);
  chat.length = 0;
  const saved = getStoredMessages();
  assert.equal(saved.length, 101);
  assert.equal(saved.find(m => m.id === "stable").chatMessageId, "text");
  assert.ok(!saved.some(m => ["0", "1", "2", "spoof", "wrong-audience"].includes(m.chatMessageId)));
});

test("changing a group audience grants access only to the new messages", async () => {
  await setup();
  const options = { threadId: "group:crew", groupId: "crew", conversationType: "group" };
  await sendMessageToContact(pc, "before", options);
  await sendMessageToContact(pc, "after", { ...options, recipientUserIds: [player.id, "new-member"] });
  assert.equal(game.journal.contents.length, 0);
  await asPlayer(newMember);
  assert.deepEqual(getStoredMessages().map(m => m.body), ["after"]);
});

test("a failed archive write leaves the message queued and a forged sender cannot be delivered", async (t) => {
  t.mock.method(console, "warn", () => {});
  await setup();
  game.user = player;
  await sendMessageToContact(pc, "retry me");
  const [key, pending] = Object.entries(player.pending)[0];
  game.user = gm;
  player.pending[key] = { id: "forgery", senderUserId: gm.id };
  await serviceArchive();
  assert.equal(getStoredMessages().length, 0);
  player.pending[key] = pending;
  const create = game.journal.documentClass.create;
  game.journal.documentClass.create = async () => { throw new Error("simulated write failure"); };
  await serviceArchive();
  assert.deepEqual(player.pending[key], pending);
  assert.equal(game.messages.contents.length, 0);
  game.journal.documentClass.create = create;
  await serviceArchive();
  await asPlayer();
  assert.equal(getStoredMessages().length, 1);
  assert.deepEqual(player.pending, {});
});

test("journal migration verifies private records before removing the source and scrubs chat copies", async (t) => {
  t.mock.method(console, "warn", () => {});
  const chat = await setup(false);
  const message = { kind: "phoneMessage", id: "legacy-message", threadId: "direct:legacy", body: "private history",
    senderUserId: gm.id, recipientUserIds: [player.id], createdAt: "2026-01-02T03:04:05.000Z" };
  const origin = JSON.stringify([gm.id, message.id]);
  const legacy = await game.journal.documentClass.create({ _id: "world-journal", flags: { cybercall: { conversationArchive: '["direct:legacy",["gm","player"]]' } } });
  await legacy.createEmbeddedDocuments("JournalEntryPage", [{ _id: "world-page", flags: { cybercall: { origin, message } } }]);
  chat.push({ id: "old-card", content: message.body, flags: { cybercall: { archiveNotice: true, archiveOrigin: origin } } });
  const create = game.journal.documentClass.createDocuments;
  game.journal.documentClass.createDocuments = async () => { throw new Error("save interrupted"); };
  await serviceArchive();
  assert.equal(legacy.pages.contents.length, 1);
  assert.equal(chat[0].content, message.body);
  game.journal.documentClass.createDocuments = create;
  await serviceArchive();
  await serviceArchive();
  assert.deepEqual(game.journal.contents, []);
  assert.equal(getStoredMessages().length, 1);
  assert.equal(getStoredMessages()[0].createdAt, message.createdAt);
  assert.doesNotMatch(chat[0].content, /private history/);
  await asPlayer();
  assert.equal(getStoredMessages()[0].body, message.body);
});

test("history is encrypted for its requester and disappears when the active GM leaves", async () => {
  await setup();
  await sendMessageToContact(pc, "private payload");
  await asPlayer();
  assert.equal(getStoredMessages()[0].body, "private payload");
  game.users.activeGM = null;
  assert.deepEqual(getStoredMessages(), []);
  assert.match(messageHistoryStatus(), /Archived history loads when a GM connects/);
  resetPlayerMessageHistory();
  game.users.activeGM = gm;
  assert.deepEqual(getStoredMessages(), []);

  const unauthorized = createBoxKeyPair();
  game.user = gm;
  const request = { id: "A".repeat(24), gmId: gm.id, publicKey: unauthorized.publicKey };
  player.request = request;
  await answerHistoryRequest(player, { flags: { cybercall: { [HISTORY_REQUEST]: request } } }, newMember.id);
  assert.equal(game.packets.length, 0);
  await new Promise(resolve => setTimeout(resolve, 210));
  await answerHistoryRequest(player, { flags: { cybercall: { [HISTORY_REQUEST]: request } } }, player.id);
  const packets = game.packets.splice(0);
  assert.ok(packets.length > 0);
  const publicKey = gm.getFlag("cybercall", HISTORY_TRANSPORT);
  const otherKey = createBoxKeyPair();
  assert.equal(openMessage(packets[0].envelope, publicKey, otherKey.secretKey), null);
  assert.ok(openMessage(packets[0].envelope, publicKey, unauthorized.secretKey)?.chunk);
  assert.equal(readableArchiveRecord(getStoredMessages()[0], newMember), false);
  await asPlayer(newMember);
  assert.deepEqual(getStoredMessages(), []);
});

test("archive history works on a GM browser without any stored key", async () => {
  await setup();
  await sendMessageToContact(pc, "archive-only plaintext");
  const [stored] = await game.packs.get(ARCHIVE_PACK).getDocuments();
  assert.equal(stored.pages, undefined);
  assert.equal(archiveRecord(stored).message.body, "archive-only plaintext");
  assert.equal(browserStorage.size, 0);
  await serviceArchive(true);
  assert.equal(getStoredMessages()[0].body, "archive-only plaintext");
});

test("older encrypted records and queued messages are preserved until the original GM browser converts them", async () => {
  const chat = await setup();
  const keys = createBoxKeyPair();
  await game.settings.set("cybercall", LEGACY_ARCHIVE_PUBLIC_KEY, keys.publicKey);
  const message = { kind: "phoneMessage", id: "old-encrypted", threadId: "direct:old", body: "previous archive",
    senderUserId: gm.id, recipientUserIds: [player.id], createdAt: "2026-01-02T03:04:05.000Z" };
  const origin = JSON.stringify([gm.id, message.id]);
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  const ciphertext = nacl.secretbox(new TextEncoder().encode(JSON.stringify({ origin, message })), nonce, archiveEncryptionKey(keys.secretKey));
  const archived = await game.journal.documentClass.create({ _id: archiveDocumentId(origin), flags: { cybercall: {
    archiveRecord: { version: 1, nonce: encodeBytes(nonce), ciphertext: encodeBytes(ciphertext) }
  } } }, { pack: ARCHIVE_PACK });
  const sender = createBoxKeyPair();
  const queued = { ...message, id: "old-queued", senderUserId: player.id, recipientUserIds: [gm.id], body: "previous outbox" };
  player.pending[archiveDocumentId(queued.id)] = { version: 1, publicKey: sender.publicKey,
    ...sealMessage({ kind: "outbox", message: queued }, keys.publicKey, sender.secretKey) };
  await serviceArchive(true);
  assert.ok(archived.flags.cybercall.archiveRecord.ciphertext);
  assert.equal(Object.keys(player.pending).length, 1);
  assert.deepEqual(getStoredMessages(), []);

  browserStorage.set(`cybercall.archive-key.${game.world.id}.${gm.id}`, encodeBytes(keys.secretKey));
  await serviceArchive(true);
  assert.equal(archived.flags.cybercall.archiveRecord.ciphertext, undefined);
  assert.deepEqual(getStoredMessages().map(entry => entry.body).sort(), ["previous archive", "previous outbox"]);
  assert.deepEqual(player.pending, {});
  assert.doesNotMatch(chat[0].content, /previous outbox/);
});
