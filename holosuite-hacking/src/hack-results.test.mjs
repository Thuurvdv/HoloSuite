import assert from "node:assert/strict";
import test from "node:test";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

const bundle = contents => "data:text/javascript;base64," + Buffer.from(buildSync({
  stdin: { contents, resolveDir: fileURLToPath(new URL("./", import.meta.url)), loader: "ts" },
  bundle: true, write: false, format: "esm", platform: "node", loader: { ".html": "text" }
}).outputFiles[0].text).toString("base64");

const hooks = {};
const settings = {};
const users = [
  { id: "gm", name: "Morgan", isGM: true, active: true },
  { id: "ana", name: "Ana", isGM: false, active: true },
  { id: "bo", name: "Bo", isGM: false, active: false },
  { id: "cy", name: "Cy", isGM: false, active: true }
];
const notices = [];
const sent = [];
const dialogs = [];
let chat = async () => {};
let receive;
Object.assign(globalThis, {
  // Foundry's long timers must not keep the test process running.
  window: {
    setTimeout: (...args) => setTimeout(...args).unref(), clearTimeout,
    setInterval: (...args) => setInterval(...args).unref(), clearInterval,
    addEventListener() {}, removeEventListener() {}
  },
  requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  document: { addEventListener() {}, createElement: () => ({ set textContent(value) { this.innerHTML = String(value); } }) },
  Application: class { static defaultOptions = {}; async render() { return this; } async close() {} },
  Dialog: class { constructor(data) { this.data = data; dialogs.push(this); } render() {} },
  canvas: {},
  Handlebars: { registerPartial() {} },
  Hooks: { once: (name, listener) => { hooks[name] = listener; }, on() {} },
  ChatMessage: { getSpeaker: () => ({}), create: () => chat() },
  foundry: { utils: { mergeObject: (a, b) => ({ ...a, ...b }), randomID: () => Math.random().toString(36).slice(2) } },
  ui: { notifications: { warn: text => notices.push(text), info() {}, error: text => notices.push(text) } },
  game: {
    user: users[0], users: { contents: users, get: id => users.find(user => user.id === id) },
    actors: { contents: [] }, modules: { get: () => null }, system: { id: "unknown" }, i18n: { localize: value => value },
    socket: { emit: (_name, message) => sent.push(structuredClone(message)), on: (_name, listener) => { receive = listener; } },
    settings: { registerMenu() {}, register: (_module, key, data) => { settings[key] = data.default; }, get: (_module, key) => settings[key] }
  }
});
globalThis.FormApplication = Application;
await import(bundle("import './main';"));
hooks.init();
hooks.ready();
const api = game.holosuiteHacking;
const GAMES = ["node-intrusion", "signal-alignment", "packet-switchboard", "prism-lock", "handshake-spoof"];
const attached = minigameType => ({ minigameType, quickOutcome: "success", liveAudience: "none" });
const quietly = t => t.mock.method(console, "error", () => {});

function underway(app) {
  Object.assign(app.state, { hasStarted: true, isRunning: true });
}

test("a win unlocks even if the window closes before the chat card is posted, or the card is refused", async t => {
  quietly(t);
  for (const post of [() => new Promise(resolve => setTimeout(resolve, 30)), async () => { throw new Error("denied"); }]) {
    chat = post;
    for (const type of GAMES) {
      const outcome = api.runConfiguredHack(attached(type));
      const app = api.getActiveApp(type);
      underway(app);
      app.finish("success", "Done");
      await app.close();
      assert.equal(await outcome, true, type);
    }
  }
  chat = async () => {};
});

test("closing a running puzzle is one reported failure; closing it in standby is not", async () => {
  for (const type of GAMES) {
    for (const started of [true, false]) {
      const results = [];
      let cards = 0;
      chat = async () => { cards += 1; };
      const app = api.startHack({ type, quickOutcome: "success", onSuccess: () => results.push("success"), onFailure: ({ message }) => results.push(message) });
      if (started) underway(app);
      await app.close();
      await app.close();
      assert.deepEqual(results, started ? ["Connection dropped"] : [], type);
      assert.equal(cards, started ? 1 : 0, type);
    }
  }
  chat = async () => {};
});

test("every minigame builds a new puzzle for the same difficulty, and spectators still get the player's one", () => {
  const targets = app => app.channels.map(channel => channel.target).join();
  const apps = Array.from({ length: 8 }, () => api.startSignalAlignment({ quickOutcome: "success" }));
  assert.ok(new Set(apps.map(targets)).size > 1);
  const { options } = apps[0].getLiveSessionData();
  assert.equal(targets(api.startSignalAlignment({ ...options, readOnly: true, liveSessionId: "s" })), targets(apps[0]));
});

test("only Critical Success shows the Node Intrusion target and hazards up front", () => {
  for (const outcome of Object.keys(api.difficultyProfiles)) {
    const shown = api.startNodeIntrusion({ quickOutcome: outcome }).getData().nodes.map(node => node.displayType);
    const easiest = outcome === "critical_success";
    assert.equal(shown.includes("target"), easiest, outcome);
    assert.equal(shown.includes("firewall") || shown.includes("decoy"), easiest, outcome);
  }
});

function send(options = {}) {
  sent.length = notices.length = 0;
  const results = [];
  const callbacks = Object.fromEntries(["onSuccess", "onFailure", "onCancel"].map(name => [name, () => results.push(name)]));
  const ok = api.sendHackToPlayer({ minigameType: "prism-lock", quickOutcome: "success", userId: "ana", ...callbacks, ...options });
  return { ok, results, launch: sent.find(message => message.type === "launch-request") };
}

test("hacks are not sent to offline or unknown players", () => {
  for (const quickOutcome of ["success", null]) {
    for (const userId of ["bo", "nobody"]) {
      const { ok, launch } = send({ userId, quickOutcome, dc: 10 });
      assert.equal(ok, false);
      assert.equal(launch, undefined);
      assert.equal(notices.length, 1);
    }
  }
  assert.equal(send({ quickOutcome: null, dc: 10 }).ok, true);
});

function onClient(id, task) {
  game.user = users.find(user => user.id === id);
  try { return task(); } finally { game.user = users[0]; }
}

test("a GM-selected puzzle profile preserves the player's real roll and visible check result", async t => {
  const rolls = [];
  t.after(() => { delete globalThis.Roll; });
  globalThis.Roll = class {
    constructor(formula) {
      assert.equal(formula, "1d20 + 0");
      this.total = 17;
      this.dice = [{ faces: 20, results: [{ result: 17 }] }];
    }
    async evaluate() { return this; }
    async toMessage(message) { rolls.push(message); }
  };
  const { launch, results } = send({
    quickOutcome: null, predeterminedOutcome: "critical_failure",
    rollSource: "custom", dieSides: 20, rollDirection: "high", dc: 15
  });
  dialogs.length = sent.length = 0;
  game.user = users[1];
  let app;
  try {
    receive(launch, "gm");
    const prompt = dialogs[0].data;
    assert.equal(prompt.buttons.start.label, "Accept and roll");
    assert.doesNotMatch(prompt.content, /critical failure/i);
    app = await prompt.buttons.start.callback();
  } finally { game.user = users[0]; }
  assert.equal(rolls.length, 1);
  assert.equal(app.rollTotal, 17);
  assert.equal(app.dc, 15);
  assert.equal(app.profile.profileId, "critical_failure");
  assert.equal(app.getData().profile.rollOutcomeLabel, "Success");
  const spectator = api.startPrismLock({ ...app.getLiveSessionData().options, readOnly: true, liveSessionId: "predetermined" });
  assert.equal(spectator.getData().profile.rollOutcomeLabel, "Success");
  assert.equal(spectator.profile.profileId, "critical_failure");
  underway(app);
  app.finish("failure", "Trace complete");
  await app.close();
  receive(sent.find(message => message.type === "result-report"), "ana");
  assert.deepEqual(results, ["onFailure"]);
  await spectator.close();
});

test("the GM hears when a player declines or never starts, and only once", async () => {
  for (const decline of [true, false]) {
    const { launch, results } = send();
    dialogs.length = sent.length = 0;
    onClient("ana", () => receive(launch, "gm"));
    const [{ data }] = dialogs;
    if (!decline) {
      const app = await onClient("ana", () => data.buttons.start.callback());
      data.close();
      await app.close();
    } else data.close();
    const reports = sent.filter(message => message.type === "result-report");
    assert.equal(reports.length, 1);
    receive(reports[0], "ana");
    receive(reports[0], "ana");
    assert.deepEqual(results, ["onCancel"]);
    assert.match(notices.at(-1), decline ? /^Ana declined Prism Lock/ : /^Ana closed Prism Lock/);
  }
});

test("a finished hack reports its result and no cancellation", async () => {
  const { launch, results } = send();
  dialogs.length = sent.length = 0;
  onClient("ana", () => receive(launch, "gm"));
  const app = await onClient("ana", () => dialogs[0].data.buttons.start.callback());
  dialogs[0].data.close();
  underway(app);
  app.finish("success", "Done");
  await app.close();
  const reports = sent.filter(message => message.type === "result-report");
  assert.equal(reports.length, 1);
  receive(reports[0], "ana");
  assert.deepEqual(results, ["onSuccess"]);
});

test("messages are ignored when Foundry says somebody else sent them", () => {
  const { launch, results } = send();
  const report = { type: "result-report", payload: { requestId: launch.payload.requestId, gmUserId: "gm", result: { result: "success" } } };
  receive(report, "cy");
  assert.deepEqual(results, []);
  receive(report, "ana");
  assert.deepEqual(results, ["onSuccess"]);
  dialogs.length = 0;
  onClient("ana", () => receive(launch, "cy"));
  assert.equal(dialogs.length, 0);
});

test("the target look reaches the player, spectators and saved hacks, and defaults to the standard look", () => {
  const { launch } = send({ target: "cassette", targetName: "  North gate " });
  assert.deepEqual([launch.payload.target, launch.payload.targetName], ["cassette", "North gate"]);
  assert.equal(send().launch.payload.target, "holosuite");
  assert.equal(send({ target: "constructor" }).launch.payload.target, "holosuite");
  const saved = api.createHackConfiguration({ minigameType: "prism-lock", target: "ship" });
  assert.equal(api.createHackConfiguration(saved).target, "ship");
  const { target, targetName, ...older } = saved;
  settings.defaultTarget = "street";
  assert.equal(api.createHackConfiguration(older).target, "holosuite", "Hacks saved before targets existed keep their look");
  assert.equal(api.createHackConfiguration({}).target, "street");
  settings.defaultTarget = "holosuite";

  sent.length = dialogs.length = 0;
  onClient("ana", () => receive({ ...launch, payload: { ...launch.payload, liveAudience: "everyone" } }, "gm"));
  assert.match(dialogs[0].data.content, /North gate/);
  onClient("ana", () => dialogs[0].data.buttons.start.callback());
});

test("a hack started from the Network Map opens without a second prompt", () => {
  const { launch } = send({ skipPrompt: true });
  dialogs.length = 0;
  onClient("ana", () => receive(launch, "gm"));
  assert.equal(dialogs.length, 0);
  assert.ok(api.getActiveApp("prism-lock"));
});
