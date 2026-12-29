import assert from "node:assert/strict";
import test from "node:test";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

const js = buildSync({
  stdin: { contents: "export * from './core/network-map';",
    resolveDir: fileURLToPath(new URL(".", import.meta.url)) },
  bundle: true, write: false, format: "esm", platform: "node"
}).outputFiles[0].text;
const map = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

function fixture() {
  const graph = map.emptyMap();
  graph.name = "Kestrel Station";
  for (const [id, name, type, revealed, x, y] of [
    ["entry", "Entry Jack", "entry", true, 150, 300],
    ["relay", "Service Relay", "relay", true, 350, 300],
    ["hub", "Security Hub", "relay", true, 560, 300],
    ["firewall", "Firewall", "firewall", true, 760, 160],
    ["private-id", "PRIVATE HUB", "firewall", false, 901, 491],
    ["totally-private-id", "OFF MAP", "generic", false, 333, 333]
  ]) {
    map.addNode(graph, id, x, y);
    Object.assign(graph.nodes.at(-1), { name, type, revealed });
  }
  for (const [id, from, to, visibility, locked] of [
    ["a", "entry", "relay", "public", false], ["b", "relay", "hub", "public", false],
    ["c", "hub", "firewall", "public", true], ["private-link", "hub", "private-id", "hint", true],
    ["invisible-route", "relay", "totally-private-id", "private", false]
  ]) {
    assert.ok(map.connectNodes(graph, id, from, to));
    Object.assign(graph.routes.at(-1), { visibility, locked });
  }
  return graph;
}

test("public projection exposes only revealed nodes and public routes", () => {
  const graph = fixture();
  const projection = map.projectMap(graph);
  const data = JSON.stringify(projection);
  assert.doesNotMatch(data, /PRIVATE HUB|private-id|OFF MAP|private-link|invisible-route|901|491/);
  assert.equal(projection.nodes.length, 4);
  assert.equal(projection.routes.length, 3);
  Object.assign(graph.nodes.find(node => node.id === "private-id"), { x: 800, y: 80, name: "Changed secret" });
  assert.deepEqual(map.projectMap(graph), projection);
  graph.routes.find(route => route.id === "a").visibility = "private";
  assert.ok(!map.projectMap(graph).routes.some(route => route.id === "a"));
});

test("crew movement, locks and deletion preserve travel history through serialization", () => {
  const graph = fixture();
  assert.equal(map.connectNodes(graph, "duplicate", "relay", "entry"), false);
  assert.equal(map.connectNodes(graph, "self", "relay", "relay"), false);
  assert.ok(map.moveCrew(graph, "entry"));
  assert.equal(map.moveCrew(graph, "hub"), false);
  assert.ok(map.moveCrew(graph, "relay"));
  assert.ok(map.moveCrew(graph, "hub"));
  assert.equal(map.moveCrew(graph, "firewall"), false);
  assert.equal(map.moveCrew(graph, "private-id"), false);
  assert.deepEqual(map.projectMap(graph).routes.filter(route => route.traveled).map(route => route.id), ["a", "b"]);
  graph.nodes.find(node => node.id === "private-id").revealed = true;
  graph.routes.find(route => route.id === "private-link").visibility = "public";
  assert.ok(map.projectMap(graph).nodes.some(node => node.name === "PRIVATE HUB"));
  graph.routes.find(route => route.id === "c").locked = false;
  assert.ok(map.moveCrew(graph, "firewall"));
  const reloaded = map.readMap(JSON.parse(JSON.stringify(graph)));
  assert.equal(reloaded.crew, "firewall");
  assert.equal(reloaded.routes.find(route => route.id === "c").traveled, true);
  map.deleteNode(reloaded, "firewall");
  assert.equal(reloaded.crew, null);
  assert.ok(!reloaded.routes.some(route => route.id === "c"));
});

function breakIn() {
  const graph = fixture();
  graph.nodes.find(node => node.id === "relay").hack = { minigameType: "prism-lock" };
  graph.nodes.find(node => node.id === "hub").hack = { minigameType: "handshake-spoof" };
  return graph;
}

test("maps saved by older versions start with no operator and three alarm chances", () => {
  const old = JSON.parse(JSON.stringify(fixture()));
  for (const key of ["target", "alarm", "alarmLimit", "operator", "start"]) delete old[key];
  for (const node of old.nodes) { delete node.hack; delete node.breached; }
  const graph = map.readMap(old);
  assert.equal(graph.target, "holosuite");
  assert.equal(graph.operator, null);
  assert.equal(graph.alarmLimit, 3);
  const view = map.projectMap(graph);
  assert.equal(view.alarm, null);
  assert.ok(view.nodes.every(node => !node.lock));
  assert.ok(map.canPlayersEnter(graph, "entry"));
});

test("players break in one node at a time, and only learn which game guards the node in front of them", () => {
  const graph = breakIn();
  const open = () => map.projectMap(graph).nodes.filter(node => node.canEnter).map(node => node.id);
  assert.deepEqual(open(), ["entry"]);
  assert.equal(map.enterNode(graph, "hub"), false);
  assert.ok(map.enterNode(graph, "entry"));
  assert.deepEqual(open(), ["relay"]);
  const view = map.projectMap(graph);
  assert.equal(view.nodes.find(node => node.id === "relay").game, "prism-lock");
  assert.equal(view.nodes.find(node => node.id === "hub").lock, "closed");
  assert.doesNotMatch(JSON.stringify(view), /handshake-spoof/);
  map.winNode(graph, "relay");
  assert.equal(graph.crew, "relay");
  assert.equal(map.projectMap(graph).nodes.find(node => node.id === "relay").lock, "open");
});

test("legacy hints become GM-only, including when a break-in restarts", () => {
  const old = breakIn();
  map.enterNode(old, "entry");
  const graph = map.readMap(old);
  assert.equal(graph.routes.find(route => route.id === "private-link").visibility, "private");
  for (const id of ["entry", "relay", "hub"]) map.winNode(graph, id);
  const names = map.projectMap(graph).nodes.map(node => node.name);
  assert.ok(!names.includes("PRIVATE HUB"));
  assert.ok(!names.includes("OFF MAP"));
  assert.equal(graph.routes.find(route => route.id === "c").locked, true);
  assert.equal(map.canPlayersEnter(graph, "firewall"), false);
  map.restartBreakIn(graph);
  assert.equal(graph.routes.find(route => route.id === "private-link").visibility, "private");
});

test("three alarms lock the players out, and restarting puts the break-in back", () => {
  const graph = breakIn();
  const before = JSON.parse(JSON.stringify(graph));
  for (const id of ["entry", "relay", "hub"]) map.winNode(graph, id);
  for (let failure = 0; failure < 4; failure += 1) map.raiseAlarm(graph);
  assert.equal(graph.alarm, 3);
  assert.ok(map.projectMap(graph).nodes.every(node => !node.canEnter));
  map.addNode(graph, "added-later", 500, 500);
  graph.nodes.at(-1).revealed = true;
  map.restartBreakIn(graph);
  assert.equal(graph.nodes.pop().revealed, true);
  assert.deepEqual(graph, before);
});

test("a saved alarm limit sets the lockout threshold and caps the alarm count", () => {
  const graph = map.readMap({ ...breakIn(), alarmLimit: 5 });
  assert.equal(map.projectMap(graph).alarmLimit, 5);
  for (let count = 0; count < 4; count++) map.raiseAlarm(graph);
  assert.ok(map.canPlayersEnter(graph, "entry"));
  map.raiseAlarm(graph);
  map.raiseAlarm(graph);
  assert.equal(graph.alarm, 5);
  assert.equal(map.canPlayersEnter(graph, "entry"), false);
  assert.equal(map.readMap({ ...graph, alarmLimit: 2 }).alarm, 2);
  assert.equal(map.readMap({ ...graph, alarmLimit: 0 }).alarmLimit, 3);
});

/** A world with a compendium store that behaves like Foundry's: every read returns fresh documents. */
function world(t, { browserMaps = null, role = 4 } = {}) {
  const storage = new Map();
  if (browserMaps) storage.set("holosuite-hacking:maps:world:gm", JSON.stringify({ maps: browserMaps }));
  const settings = {}, registered = {}, packs = new Map(), hooks = {}, notices = [], writes = [], sent = [], sockets = [];
  const scenes = { viewed: { id: "scene-a" }, active: { id: "scene-a" }, get: id => id === "deleted" ? undefined : { id, name: `Name of ${id}` } };
  const createCompendium = async ({ name, type, ownership }) => {
    const entries = [];
    const document = data => ({
      name: data.name,
      getFlag: (scope, key) => structuredClone(data.flags[scope]?.[key]),
      async update(changes, options) { writes.push(options); Object.assign(data, structuredClone(changes)); }
    });
    const pack = {
      collection: `world.${name}`, type, ownership, locked: false,
      async configure(changes) { Object.assign(pack, changes); },
      getDocuments: async () => entries.map(document),
      documentClass: { async create(data, options) { writes.push(options); entries.push(structuredClone(data)); } }
    };
    packs.set(pack.collection, pack);
    return pack;
  };
  const game = {
    user: { id: "gm", isGM: true, role }, world: { id: "world" }, scenes, packs,
    socket: { emit: (_name, data) => sent.push(data), on: (_name, listener) => sockets.push(listener) },
    settings: {
      register: (_module, key, data) => { registered[key] = data; },
      get: (_module, key) => settings[key] ?? null,
      set: async (_module, key, value) => { settings[key] = structuredClone(value); registered[key]?.onChange?.(); }
    }
  };
  const globals = {
    game, innerWidth: 1200, innerHeight: 800, window: { removeEventListener() {} },
    foundry: { documents: { collections: { CompendiumCollection: { createCompendium } } } },
    ui: { notifications: { warn: text => notices.push(text), info: text => notices.push(text) } },
    Hooks: { on: (name, listener) => { (hooks[name] ??= []).push(listener); } },
    Application: class { rendered = false; render() { this.rendered = true; } async close() { this.rendered = false; } },
    localStorage: { getItem: id => storage.get(id) ?? null, setItem: (id, value) => storage.set(id, value) }
  };
  for (const [name, value] of Object.entries(globals)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { value, configurable: true });
    t.after(() => descriptor ? Object.defineProperty(globalThis, name, descriptor) : delete globalThis[name]);
  }
  return { game, storage, settings, packs, hooks, notices, writes, sent, sockets };
}

const sessionSource = "data:text/javascript;base64," + Buffer.from(buildSync({
  stdin: { contents: "export * from './core/network-map-session';", resolveDir: fileURLToPath(new URL(".", import.meta.url)) },
  bundle: true, write: false, format: "esm", platform: "node"
}).outputFiles[0].text).toString("base64");
let sessions = 0;
const openSession = () => import(`${sessionSource}#${sessions++}`);
const settled = () => new Promise(resolve => setTimeout(resolve, 5));

test("the GM editor saves each scene's map in a compendium players cannot open", async t => {
  const { game, packs, writes } = world(t);
  const session = await openSession();
  session.registerNetworkMapSettings();
  session.startNetworkMap();
  await session.openNetworkMap().config.edit(graph => { graph.name = "Scene A map"; });
  game.scenes.viewed = { id: "scene-b" };
  const second = session.openNetworkMap();
  assert.equal(second.getData().subtitle, "Untitled Network");
  await second.config.edit(graph => { graph.name = "Scene B map"; });
  await second.config.edit(graph => { graph.name = "Scene B map, renamed"; });

  const pack = packs.get("world.holosuite-hacking-network-maps");
  assert.equal(pack.ownership.PLAYER, "NONE");
  assert.equal(pack.ownership.TRUSTED, "NONE");
  assert.equal((await pack.getDocuments()).length, 2);
  assert.ok(writes.length === 3 && writes.every(options => options.broadcast === false), "Saves never travel to player clients");

  const reloaded = await openSession();
  reloaded.startNetworkMap();
  await settled();
  assert.equal(reloaded.openNetworkMap().getData().subtitle, "Scene B map, renamed");
  game.scenes.viewed = { id: "scene-a" };
  assert.equal(reloaded.openNetworkMap().getData().subtitle, "Scene A map");
});

test("two GMs editing the same map keep each other's changes", async t => {
  const { sockets, sent } = world(t);
  const [first, second] = [await openSession(), await openSession()];
  for (const session of [first, second]) { session.registerNetworkMapSettings(); session.startNetworkMap(); }
  await settled();
  const [mine, theirs] = [first.openNetworkMap(), second.openNetworkMap()];
  await mine.config.edit(graph => map.addNode(graph, "one", 200, 200));
  await theirs.config.edit(graph => map.addNode(graph, "two", 400, 200));
  sockets[0](sent.at(-1));
  await settled();
  assert.deepEqual(mine.getData().nodes.map(node => node.id), ["one", "two"]);
});

test("sharing publishes only the revealed map, needs no encryption support, and ends with the scene", async t => {
  const { game, settings, hooks } = world(t);
  const subtle = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  Object.defineProperty(globalThis, "crypto", { value: {}, configurable: true });
  t.after(() => Object.defineProperty(globalThis, "crypto", subtle));
  const session = await openSession();
  session.registerNetworkMapSettings();
  session.startNetworkMap();
  const editor = session.openNetworkMap();
  await editor.config.edit(graph => { Object.assign(graph, fixture()); });
  assert.equal(settings.networkMapPublication, undefined);
  await editor.config.share();
  assert.match(JSON.stringify(settings.networkMapPublication), /Entry Jack/);
  assert.doesNotMatch(JSON.stringify(settings.networkMapPublication), /PRIVATE HUB|private-id|OFF MAP|invisible-route/);

  const player = await openSession();
  game.user = { id: "player", isGM: false };
  player.registerNetworkMapSettings();
  player.startNetworkMap();
  const view = player.openNetworkMap();
  assert.equal(view.getData().subtitle, "Kestrel Station");
  assert.equal(view.getData().editing, false);

  game.user = { id: "gm", isGM: true, role: 4 };
  await editor.config.edit(graph => { graph.nodes.find(node => node.id === "hub").name = "Renamed Hub"; });
  assert.match(JSON.stringify(settings.networkMapPublication), /Renamed Hub/);
  game.scenes.active = { id: "scene-b" };
  hooks.canvasReady[0]();
  await settled();
  assert.equal(settings.networkMapPublication, null);
});

test("a map shared by an older, encrypted version is treated as not shared", async t => {
  const { game, settings } = world(t);
  settings.networkMapPublication = { scene: "scene-a", author: "gm", iv: "x", data: "y", recipients: {} };
  game.user = { id: "player", isGM: false };
  const session = await openSession();
  session.startNetworkMap();
  assert.equal(session.openNetworkMap().getData().hasMap, false);
});

test("maps from this browser move into the world once and never replace a newer one", async t => {
  const old = name => ({ ...map.emptyMap(), name });
  const setup = world(t, { browserMaps: { "scene-a": old("Old A"), deleted: old("Gone") } });
  const session = await openSession();
  session.startNetworkMap();
  await settled();
  assert.equal(session.openNetworkMap().getData().subtitle, "Old A");
  assert.match(setup.notices.join(), /Moved 1 Network Map /);
  await session.openNetworkMap().config.edit(graph => { graph.name = "New A"; });
  const again = await openSession();
  again.startNetworkMap();
  await settled();
  assert.equal(again.openNetworkMap().getData().subtitle, "New A");
  assert.ok(setup.storage.has("holosuite-hacking:maps:world:gm"), "The browser copy stays as a backup");
});

test("an Assistant GM gets a clear message when no Gamemaster has created the store", async t => {
  world(t, { role: 3 });
  const session = await openSession();
  await assert.rejects(() => session.openNetworkMap().config.edit(() => {}), /Gamemaster needs to save the first/);
});

test("the assigned player and actor can confirm moves while other owners can only watch", async t => {
  const setup = world(t);
  const { game, settings, sockets, sent, hooks } = setup;
  const users = [game.user, { id: "ana", name: "Ana", isGM: false, active: true }, { id: "cy", name: "Cy", isGM: false, active: true }];
  game.users = { activeGM: users[0], contents: users, get: id => users.find(user => user.id === id) };
  const hacker = { id: "hacker", name: "Hacker", ownership: { ana: 3, cy: 3 } };
  const other = { id: "backup", name: "Backup", ownership: { ana: 3 } };
  game.actors = { contents: [hacker, other], get: id => game.actors.contents.find(actor => actor.id === id) };
  users[1].character = other;
  game.system = { id: "unknown" };
  const flags = new Map(), dialogs = [];
  let confirmsMove = false, nonce = 0;
  foundry.utils = { randomID: () => `move${++nonce}` };
  foundry.applications = { api: { DialogV2: { confirm: async options => { dialogs.push(options); return confirmsMove; } } } };
  const restoreDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  globalThis.document = { createElement: () => ({ set textContent(value) { this.innerHTML = String(value); } }) };
  t.after(() => restoreDocument ? Object.defineProperty(globalThis, "document", restoreDocument) : delete globalThis.document);
  for (const user of users) {
    user.getFlag = () => flags.get(user.id);
    user.setFlag = async (_module, _key, request) => flags.set(user.id, request);
  }
  const deliver = (user, author = user.id) => {
    const changes = { flags: { "holosuite-hacking": { networkMapMoveRequest: { id: user.getFlag()?.id } } } };
    for (const listener of hooks.updateUser) listener(user, changes, {}, author);
  };
  const launches = [];
  game.holosuiteHacking = { sendHackToPlayer: options => { launches.push(options); return true; } };
  const gm = await openSession();
  gm.registerNetworkMapSettings();
  gm.startNetworkMap();
  const editor = gm.openNetworkMap();
  await editor.config.edit(graph => { Object.assign(graph, breakIn(), { target: "ship", crew: "entry", alarmLimit: 5 }); });
  await editor.config.share();
  const view = () => settings.networkMapPublication.view;
  const ask = async (node, user = users[1], request = {}, author = user.id) => {
    flags.set(user.id, { id: `test${++nonce}`, node, scene: "scene-a", from: view().crew, actorId: hacker.id, ...request });
    deliver(user, author);
    await settled();
  };

  assert.equal(editor.getData().alarmLimit, 5);
  assert.ok(editor.getData().operators.some(option => option.value === "cy:hacker"));
  await ask("relay");
  assert.equal(launches.length, 0, "A shared map with no operator is read-only");
  await editor.config.edit(graph => { graph.operator = { userId: "ana", actorId: hacker.id }; });

  await ask("hub");
  await ask("relay", users[0]);
  await ask("relay", users[2]);
  await ask("relay", users[1], {}, "cy");
  await ask("relay", users[1], { scene: "scene-b" });
  await ask("relay", users[1], { actorId: other.id });
  await ask("relay", users[1], { from: "hub" });
  sockets[0]({ type: "network-map-enter", scene: "scene-a", node: "relay", userId: "ana" });
  await settled();
  assert.equal(launches.length, 0, "Only the assigned player and actor can request a reachable move");

  await ask("relay");
  assert.equal(launches.length, 1);
  assert.equal(launches[0].actorId, hacker.id, "Use the operator's selected actor, not the assigned character");
  assert.deepEqual([launches[0].userId, launches[0].minigameType, launches[0].target, launches[0].targetName, launches[0].skipPrompt],
    ["ana", "prism-lock", "ship", "Service Relay", true]);
  assert.deepEqual(view().active, { node: "relay", user: "Ana" });
  await ask("relay", users[2]);
  assert.equal(launches.length, 1, "One hack at a time");

  launches[0].onFailure();
  await settled();
  assert.equal(view().alarm, 1);
  assert.equal(view().active, null);
  assert.equal(view().crew, "entry");

  await ask("relay");
  launches[1].onCancel();
  await settled();
  assert.equal(view().alarm, 1, "Backing out before the start is free");

  await ask("relay");
  for (const listener of hooks.userConnected) listener(users[1], false);
  await settled();
  assert.equal(view().active, null, "A player who drops out does not block the others");
  launches[2].onSuccess();
  await settled();
  assert.equal(view().crew, "entry", "A late result from a released hack is ignored");

  await ask("relay");
  launches[3].onSuccess();
  await settled();
  assert.equal(view().crew, "relay");
  assert.equal(view().nodes.find(node => node.id === "relay").lock, "open");

  const player = await openSession();
  game.user = users[2];
  player.registerNetworkMapSettings();
  player.startNetworkMap();
  const app = player.openNetworkMap();
  assert.ok(app.getData().nodes.every(node => !node.canEnter));
  await app.config.enter("hub");
  assert.equal(dialogs.length, 0);

  game.user = users[1];
  sent.length = 0;
  flags.clear();
  assert.ok(app.getData().nodes.find(node => node.id === "hub").canEnter);
  await app.config.enter("hub");
  assert.match(dialogs[0].content, /Security Hub/);
  assert.equal(dialogs[0].no.default, true);
  assert.equal(flags.size, 0, "Cancel sends no request");
  confirmsMove = true;
  await app.config.enter("hub");
  assert.equal(sent.length, 0);
  assert.deepEqual(flags.get("ana"), { id: `move${nonce}`, scene: "scene-a", from: "relay", node: "hub", actorId: hacker.id });
  game.user = users[0];
  deliver(users[1]);
  await settled();
  assert.equal(launches.at(-1).targetName, "Security Hub");

  await editor.config.edit(graph => { graph.operator = { userId: "cy", actorId: hacker.id }; });
  launches.at(-1).onSuccess();
  await settled();
  assert.equal(view().active, null);
  assert.equal(view().crew, "relay", "Reassigning the operator releases the old attempt");
  await ask("entry", users[2]);
  assert.equal(view().crew, "entry", "The new operator can move without a hack on an open node");
});
