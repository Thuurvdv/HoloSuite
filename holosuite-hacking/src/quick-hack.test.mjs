import assert from "node:assert/strict";
import test from "node:test";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

globalThis.Application = class { render() {} async close() {} };
globalThis.FormApplication = Application;
globalThis.foundry = { utils: { deepClone: structuredClone } };
const source = buildSync({ stdin: { contents: `
  export * from './core/difficulty'; export * from './core/hacking-api'; export * from './core/minigame-runner'; export * from './core/chat'; export * from './ui/intrusion-hud';
  export {NodeIntrusionApp} from './minigames/node-intrusion/node-intrusion-app';
  export {SignalAlignmentApp} from './minigames/signal-alignment/signal-alignment-app';
  export {PacketSwitchboardApp} from './minigames/packet-switchboard/packet-switchboard-app';
  export {PrismLockApp} from './minigames/prism-lock/prism-lock-app';`,
  resolveDir: fileURLToPath(new URL('./', import.meta.url)), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' }).outputFiles[0].text;
const checks = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

function setup() {
  const values = { defaultStaticModifier: "invalid", difficultyProfileOverrides: JSON.stringify({ success: { nodeIntrusion: { nodeCount: 7 } } }) };
  globalThis.game = { settings: { get: (_module, key) => values[key] }, system: { id: 'unknown' } };
  globalThis.ui = { notifications: { warn() {} } };
  globalThis.document = { createElement: () => ({ set textContent(value) { this.innerHTML = String(value); } }) };
  return values;
}

test("Quick Hack selects each profile with tuning, independent of all dice settings and supplied roll data", () => {
  setup();
  checks.registerMinigame({ id: 'quick-test', create: options => ({ options, render() {}, close() {} }) });
  const api = checks.createHackingApi({ moduleId: 'holosuite-hacking' });
  for (const outcome of Object.keys(checks.DIFFICULTY_PROFILES)) {
    const app = api.startHack({ type: 'quick-test', quickOutcome: outcome, rollTotal: 999, dc: -999, naturalRoll: 20 });
    assert.equal(app.options.profile.profileId, outcome);
    assert.equal(app.options.rollTotal, null); assert.equal(app.options.dc, null); assert.equal(app.options.naturalRoll, null);
    assert.equal(app.options.rollSource, 'gm');
    if (outcome === 'success') assert.equal(app.options.profile.nodeCount, 7);
  }
  for (const invalid of ['constructor', 'invalid', false, 2, {}]) assert.throws(() => api.startHack({ type: 'quick-test', quickOutcome: invalid }), /valid Quick Hack/);
  const snapshotProfile = { ...checks.getDifficultyProfile(null, null, null, { quickOutcome: 'success' }), nodeCount: 19 };
  const spectator = api.startHack({ type: 'quick-test', readOnly: true, quickOutcome: 'success', profile: snapshotProfile });
  assert.equal(spectator.options.profile.nodeCount, 19, "Spectators preserve the running puzzle's tuning");
});

test("all four minigames and their spectator snapshots preserve GM difficulty without fabricating roll totals", () => {
  setup();
  for (const Class of [checks.NodeIntrusionApp, checks.SignalAlignmentApp, checks.PacketSwitchboardApp, checks.PrismLockApp]) {
    const app = new Class({ quickOutcome: 'strong_success', actorName: 'Hacker', seed: 'quick-test' });
    assert.equal(app.profile.profileId, 'strong_success');
    assert.equal(app.rollTotal, null); assert.equal(app.dc, null);
    const data = app.getData();
    assert.equal(data.quickOutcome, 'strong_success');
    assert.equal(data.rollTotal, null);
    const snapshot = app.getLiveSessionData();
    assert.equal(snapshot.options.quickOutcome, 'strong_success');
    const spectator = new Class({ ...snapshot.options, readOnly: true });
    assert.equal(spectator.getData().quickOutcome, 'strong_success');
    assert.equal(spectator.rollTotal, null);
  }
});

test("Quick Hack result cards report the selected difficulty and the actual puzzle result separately", async () => {
  setup(); let posted;
  globalThis.ChatMessage = { getSpeaker: () => ({}), create: data => { posted = data; } };
  await checks.postHackResultMessage({ title: 'Node Intrusion', result: 'failure', actorName: 'Hacker', quickOutcome: 'success', rollTotal: null, dc: null });
  assert.match(posted.content, /HACK FAILED/);
  assert.match(posted.content, /GM-selected difficulty: Success/);
  assert.doesNotMatch(posted.content, /Roll \d|vs DC/);
  await checks.postHackResultMessage({ title: 'Node Intrusion', result: 'success', rollTotal: 0, dc: 10 });
  assert.match(posted.content, /Roll 0 vs DC 10/);
});

test("trace presentation escalates without converting a high-trace success into failure", () => {
  const hud = (traceProgress, result = null, message) => checks.intrusionHud({ traceProgress, result }, message);
  assert.equal(hud(49).level, "stable");
  assert.equal(hud(50).level, "elevated");
  assert.equal(hud(75).level, "high");
  assert.equal(hud(90).level, "critical");
  assert.equal(hud(99.9).percent, 99);
  assert.equal(hud(100, "success", "Target node breached").resultTitle, "Access Granted");
  assert.equal(hud(100, "failure", "Trace complete").resultTitle, "Trace Complete");
  assert.equal(hud(75, "failure", "Manual disconnect").resultTitle, "Access Denied");
});

test("node glyphs and route highlights follow visible game state", () => {
  setup();
  const player = new checks.NodeIntrusionApp({ quickOutcome: "critical_failure", seed: "hud-node-test" });
  const { graph, state } = player;
  const forbidden = graph.nodes.find(node => node.type === "firewall" || node.type === "decoy");
  const target = graph.nodes.find(node => node.type === "target");
  assert.ok(forbidden && target);
  const displayNode = id => player.getData().nodes.find(node => node.id === id);
  assert.equal(displayNode(forbidden.id).visualType, "normal");
  assert.equal(displayNode(target.id).visualType, "normal");
  assert.equal(displayNode(forbidden.id).displayType, "unknown");
  assert.equal(displayNode(forbidden.id).type, undefined);
  forbidden.revealed = true;
  assert.equal(displayNode(forbidden.id).visualType, forbidden.type);
  for (const edge of player.getData().edges.filter(edge => edge.isAvailable)) {
    assert.ok(edge.from.isCurrent || edge.to.isCurrent);
  }
  state.claimingNodeId = target.id;
  assert.equal(player.getData().edges.filter(edge => edge.isAvailable).length, 0);
});

test("signal analyzer omits concealed target and tolerance geometry from player and spectator views", () => {
  setup();
  for (const readOnly of [false, true]) {
    const game = new checks.SignalAlignmentApp({ quickOutcome: "critical_failure", readOnly });
    const channel = game.channels[0];
    channel.target = 50;
    channel.value = 0;
    let display = game.getData().channels[0];
    assert.deepEqual([display.targetLabel, display.deltaRevealLabel, display.targetLeft, display.toleranceWidth], ["", "", 0, 0]);
    channel.value = channel.target;
    game.state.lockProgress = 0.5;
    display = game.getData().channels[0];
    assert.equal(display.targetStateLabel, "Holding");
    assert.equal(display.targetLeft, channel.target);
    assert.equal(display.toleranceWidth, channel.tolerance * 2);
  }
});

test("Abort publishes and reports one failure without queuing a render before close", async () => {
  setup();
  for (const Class of [checks.NodeIntrusionApp, checks.SignalAlignmentApp, checks.PacketSwitchboardApp, checks.PrismLockApp]) {
    const events = [];
    const app = new Class({
      quickOutcome: "success",
      chatOnResult: false,
      onLiveState: snapshot => events.push(snapshot.state.result),
      onFailure: result => events.push(result.message)
    });
    app.render = () => assert.fail("Closing must not queue a result render");
    app.close = async () => { events.push("closed"); };
    await app.abort();
    await app.abort();
    assert.deepEqual(events, ["failure", "Manual disconnect", "closed"]);
  }
});

test("intrusion diagnostics keep one rate-limited message and prefer actual threats", () => {
  const display = new checks.IntrusionFeedback();
  const standby = { hasStarted: false, result: null };
  const active = { ...standby, hasStarted: true };
  assert.equal(display.readout(standby).message, "Awaiting connection");
  assert.equal(display.readout(active).message, "Unauthorized session established");
  display.report("Carrier detected", "neutral", 100);
  display.report("Channel synchronized", "success", 300);
  assert.equal(display.readout(active).message, "Carrier detected");
  display.report("ICE energized", "threat", 400);
  display.report("Packet corrupted", "threat", 500);
  assert.equal(display.readout(active).message, "ICE energized");
  display.report("Channel synchronized", "success", 1100);
  assert.equal(display.readout(active).tone, "success");
  assert.equal(display.readout({ ...active, result: "failure" }, "Trace complete").message, "Trace Complete");
  assert.equal(display.readout({ ...active, result: "success" }).message, "Access Granted");
});
