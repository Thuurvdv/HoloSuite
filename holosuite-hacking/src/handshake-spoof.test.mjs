import assert from "node:assert/strict";
import test from "node:test";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

globalThis.Application = class {
  constructor(options) { this.options = options; }
  render() {}
  async close() {}
};
globalThis.FormApplication = Application;
globalThis.window = { setTimeout: () => 1, clearTimeout() {} };
globalThis.foundry = { utils: { deepClone: structuredClone } };
const settings = {};
globalThis.game = { settings: { get: (_module, key) => settings[key] } };
const source = buildSync({
  stdin: { contents: `
    export * from "./minigames/handshake-spoof/badge-code";
    export * from "./minigames/handshake-spoof/handshake-spoof-app";
    export * from "./core/difficulty";
    export * from "./core/hacking-api";
    export * from "./core/minigame-runner";`,
  resolveDir: fileURLToPath(new URL(".", import.meta.url)), loader: "ts" },
  bundle: true, write: false, format: "esm", platform: "node"
}).outputFiles[0].text;
const {
  SYMBOLS, DIFFICULTY_PROFILES, HandshakeSpoofApp, createCode, knownMarks, markGuess, normalizeBadgeTuning,
  createHackingApi, registerMinigame
} = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);

function play(options = {}) {
  const results = [];
  const app = new HandshakeSpoofApp({ quickOutcome: "success", chatOnResult: false,
    onSuccess: ({ result }) => results.push(result), onFailure: ({ message }) => results.push(message), ...options });
  app.startRun();
  return { app, results };
}

function present(app, symbols) {
  for (let slot = app.state.draft.length - 1; slot >= 0; slot -= 1) app.clearSlot(slot);
  for (const symbol of symbols) if (!app.state.draft.includes(symbol)) app.pickSymbol(symbol);
  app.presentBadge();
}

const wrongGuess = app => [...app.code.slice(1), app.code[0]];

test("the reader marks right spots, wrong spots and unused symbols", () => {
  assert.deepEqual(markGuess([0, 1, 2, 3], [0, 2, 9, 1]), ["exact", "misplaced", "absent", "misplaced"]);
  const known = knownMarks([
    { symbols: [0, 2], marks: ["exact", "absent"] },
    { symbols: [1, 0], marks: ["misplaced", "misplaced"] }
  ]);
  assert.deepEqual([...known], [[0, "exact"], [2, "absent"], [1, "misplaced"]]);
});

test("codes never repeat a symbol and every difficulty's settings are valid", () => {
  for (const { handshakeSpoof } of Object.values(DIFFICULTY_PROFILES)) {
    assert.deepEqual(normalizeBadgeTuning(handshakeSpoof), handshakeSpoof);
    for (let run = 0; run < 200; run += 1) {
      const code = createCode(handshakeSpoof);
      assert.equal(new Set(code).size, handshakeSpoof.codeLength);
      assert.ok(code.every(symbol => symbol >= 0 && symbol < handshakeSpoof.symbolCount));
    }
  }
});

test("impossible settings are corrected and profiles saved for the old rhythm game keep working", () => {
  assert.deepEqual(normalizeBadgeTuning({ codeLength: 5, symbolCount: 2, tries: 99, freeSymbols: 9 }),
    { codeLength: 5, symbolCount: 6, tries: 8, freeSymbols: 3 });
  assert.equal(normalizeBadgeTuning({ symbolCount: 50 }).symbolCount, SYMBOLS.length);
  registerMinigame({ id: "handshake-spoof", create: options => new HandshakeSpoofApp(options) });
  const api = createHackingApi({ moduleId: "holosuite-hacking" });
  settings.difficultyProfileOverrides = JSON.stringify({
    success: { handshakeSpoof: { hitWindowMs: 140 } },
    critical_failure: { handshakeSpoof: { hitWindowMs: 85, tries: 7 } }
  });
  assert.deepEqual(api.startHandshakeSpoof({ quickOutcome: "success" }).tuning, DIFFICULTY_PROFILES.success.handshakeSpoof);
  assert.deepEqual(api.startHandshakeSpoof({ quickOutcome: "critical_failure" }).tuning,
    { ...DIFFICULTY_PROFILES.critical_failure.handshakeSpoof, tries: 7 });
});

test("only a full badge counts as a try, and matching the code wins once", async () => {
  const { app, results } = play();
  app.presentBadge();
  app.pickSymbol(app.code[1]);
  app.pickSymbol(app.code[1]);
  app.presentBadge();
  assert.equal(app.state.guesses.length, 0);
  assert.equal(app.state.traceProgress, 0);
  present(app, wrongGuess(app));
  assert.ok(app.state.traceProgress > 0);
  present(app, app.code);
  assert.deepEqual(results, ["success"]);
  app.presentBadge();
  await app.close();
  assert.deepEqual(results, ["success"]);
});

test("running out of tries completes the trace and reveals the code", () => {
  const { app, results } = play({ quickOutcome: "critical_failure" });
  for (let index = 0; index < app.tuning.tries; index += 1) {
    assert.deepEqual(results, []);
    assert.equal(app.serializeLiveState().state.code, null);
    present(app, wrongGuess(app));
  }
  assert.deepEqual(results, ["Trace complete"]);
  assert.equal(app.state.traceProgress, 100);
  assert.match(app.getData().resultDetail, new RegExp(app.code.map(symbol => SYMBOLS[symbol].name).join(", ")));
});

test("symbols in the right spot stay on the badge, and free symbols cannot be removed", () => {
  const { app } = play({ quickOutcome: "critical_success" });
  const [first, second, third, fourth] = app.code;
  assert.deepEqual(app.state.draft, [first, null, null, null]);
  app.clearSlot(0);
  assert.equal(app.state.draft[0], first);
  present(app, [second, fourth, third]);
  assert.deepEqual(app.state.guesses[0].marks, ["exact", "exact", "misplaced", "misplaced"]);
  assert.deepEqual(app.state.draft, [first, second, null, null]);
  app.clearSlot(1);
  assert.equal(app.state.draft[1], null);
});

test("spectators follow every step but never receive the code early or change the badge", () => {
  const { app } = play({ quickOutcome: "failure_but_playable" });
  const live = app.getLiveSessionData();
  const spectator = new HandshakeSpoofApp({ ...live.options, readOnly: true });
  const sync = () => spectator.applyLiveState(structuredClone(app.serializeLiveState()));
  sync();
  present(app, wrongGuess(app));
  sync();
  assert.deepEqual(spectator.getData().answers, app.getData().answers);
  assert.equal("code" in live.options || live.state.state.code !== null || spectator.state.code !== null, false);
  spectator.pickSymbol(0);
  spectator.clearSlot(0);
  spectator.presentBadge();
  assert.deepEqual(spectator.state, app.serializeLiveState().state);
  assert.ok(spectator.getData().keys.every(key => key.disabled));
  assert.equal(spectator.getData().showControls, false);
  present(app, app.code);
  sync();
  assert.equal(spectator.state.result, "success");
});

test("leaving after the first try, or straight after starting, is one failed hack", async () => {
  for (const tries of [0, 1]) {
    const ended = [];
    const { app, results } = play({ onLiveEnd: ({ state }) => ended.push(state.result) });
    if (tries) present(app, wrongGuess(app));
    await app.close();
    await app.close();
    assert.deepEqual(results, ["Connection dropped"]);
    assert.deepEqual(ended, ["failure"]);
  }
});
