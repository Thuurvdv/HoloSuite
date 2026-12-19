import assert from "node:assert/strict";
import test from "node:test";
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

const source = buildSync({
  stdin: {
    contents: `
      export * from "./src/timeline-time";
      export * from "./src/timeline-layout";
      export * from "./src/timeline-notes";
      export * from "./src/timeline-access";
      export * from "./src/settings";
      export { normalizeTimelineItem, normalizeCase } from "./src/case-model";
    `,
    resolveDir: fileURLToPath(new URL("../", import.meta.url))
  },
  bundle: true,
  format: "esm",
  write: false
}).outputFiles[0].text;
const api = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const event = (id, start, end = null, domain = api.CASE_MINUTES) => api.normalizeTimelineItem({
  id, title: `Event ${id}`, time: `Label ${id}`,
  timing: start === null ? undefined : { precision: "exact", domain, start, end }
});
const visibleEvents = events => api.filterTimelineEvents(events, "", "");

test("legacy text and sequence remain canonical", () => {
  const first = api.normalizeTimelineItem({ id: "p", time: "Third of Frostfall", linkedItemIds: ["w"] });
  assert.equal(first.time, "Third of Frostfall");
  assert.deepEqual(first.linkedItemIds, ["w"]);
  assert.equal(first.timing, undefined);
  const legacy = ["23:59", "00:01"].map((time, index) => ({ ...first, id: String(index), time }));
  assert.deepEqual(visibleEvents(legacy).map(item => item.time), ["23:59", "00:01"]);
  assert.deepEqual(visibleEvents(legacy).map(item => item.id), ["0", "1"]);
});

test("events use Case File order regardless of coordinates or duration", () => {
  const events = [event("a", 0), event("b", 4), event("c", 10, 14), event("d", 20)];
  const sequence = visibleEvents(events.slice().reverse());
  assert.deepEqual(sequence.map(node => node.id), ["d", "c", "b", "a"]);
  assert.equal(sequence[1].timing.end, 14);
});

test("horizontal scrolling chooses the nearest event within the track", () => {
  const indexAt = center => api.nearestTimelineIndex(center, 450, 214, 100);
  assert.equal(indexAt(440), 0);
  assert.equal(indexAt(556), 0);
  assert.equal(indexAt(558), 1);
  assert.equal(indexAt(450 + 214 * 72), 72);
  assert.equal(indexAt(1e6), 99);
  assert.equal(api.nearestTimelineIndex(450, 450, 214, 0), -1);
  assert.equal(api.nearestTimelineIndex(0, 450, 214, 1), 0);
});

test("all dates and time scales appear in the same timeline", () => {
  const events = [event("local", 4), event("remote", 99999, null, "Another calendar"), event("unknown", null)];
  assert.deepEqual(visibleEvents(events).map(node => node.id), ["local", "remote", "unknown"]);
});

test("timeline notes are isolated by world, user, case, and event", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const storage = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) }
  });
  try {
    const notes = api.timelineNotes("world", "player", "case");
    assert.equal(notes.write("event", "First observation"), true);
    assert.deepEqual(api.timelineNotes("world", "player", "case").read("event"), { value: "First observation", saved: true });
    assert.equal(notes.read("other").value, "");
    assert.equal(api.timelineNotes("world", "other", "case").read("event").value, "");
    assert.equal(api.timelineNotes("world", "player", "other").read("event").value, "");
    assert.equal(api.timelineNotes("other", "player", "case").read("event").value, "");
    assert.equal(notes.write("event", ""), true);
    assert.equal(notes.read("event").value, "");
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  }
});

test("world settings enable the view by default and let the GM opt in to filters", () => {
  const previous = globalThis.game;
  const registrations = new Map();
  globalThis.game = { settings: { register: (module, key, options) => registrations.set(key, { ...options, module }) } };
  try {
    let refreshes = 0;
    api.registerSettings(() => { refreshes++; });
    const view = registrations.get(api.ENABLE_TIMELINE_VIEW);
    const filters = registrations.get(api.TOGGLE_TIMELINE_FILTER_BAR);
    assert.equal(view.default, true);
    assert.equal(filters.default, false);
    for (const setting of [view, filters]) {
      assert.equal(setting.scope, "world");
      assert.equal(setting.config, true);
      setting.onChange();
    }
    assert.equal(refreshes, 2);
  } finally {
    globalThis.game = previous;
  }
});

test("clock conversion requires an explicit day and validates interval order", () => {
  assert.equal(api.fromCaseClock("", "00:01"), null);
  assert.equal(api.fromCaseClock("0", "23:59"), 1439);
  assert.equal(api.fromCaseClock("1", "00:01"), 1441);
  const clock = { precision: "approximate", timeEntry: "clock", timeDay: "0", timeClock: "23:59", timeEndDay: "1", timeEndClock: "00:01" };
  assert.equal(api.readTimingForm(name => clock[name] ?? "").timing.end, 1441);
  assert.ok(api.readTimingForm(name => ({ ...clock, timeEndDay: "0" })[name] ?? "").error);
  for (const start of [Infinity, NaN, "junk", {}, 1e16]) assert.equal(api.isValidTiming({ precision: "exact", start }), false);
  assert.equal(api.isValidTiming({ precision: "unknown", start: 5 }), false);
});

test("reliability filters and player reorder preserve timing and hidden slots", () => {
  const events = [event("a", 8), { ...event("private", -400), hidden: true }, { ...event("b", 1), reliability: "disputed" }];
  assert.deepEqual(api.filterTimelineEvents(events, " EVENT B ", "disputed").map(item => item.id), ["b"]);
  assert.equal(api.reorderTimeline(events, "b", "up", false), true);
  assert.deepEqual(events.map(item => [item.id, item.timing.start]), [["b", 1], ["private", -400], ["a", 8]]);
  assert.equal(api.reorderTimeline(events, "private", "up", false), false);
});

test("player views and saves omit GM-only cards, links, and positions", () => {
  const hidden = { ...event("hidden", -900), visibility: "gm" };
  const legacyHidden = { ...event("legacy", -100), hidden: true };
  const publicEvent = { ...event("public", 0), linkedItemIds: ["secret", "hidden"] };
  const gmCase = api.normalizeCase({
    id: "case",
    evidence: [{ id: "open" }, { id: "secret", title: "Hidden evidence", visibility: "gm" }],
    timeline: [publicEvent, hidden, legacyHidden],
    connections: [{ id: "edge", fromId: "public", toId: "secret" }],
    boardLayout: { cards: { hidden: { x: 12, y: 7 }, secret: { x: 8, y: 16 } } }
  });
  const view = structuredClone(gmCase);
  api.stripProtectedRecords(view, { keepHiddenTimeline: true });
  assert.deepEqual(view.timeline.map(item => item.id), ["public", "legacy"]);
  assert.deepEqual(view.evidence.map(item => item.id), ["open"]);
  assert.deepEqual(view.timeline[0].linkedItemIds, []);
  assert.deepEqual(view.connections, []);
  assert.deepEqual(view.boardLayout.cards, {});

  const update = structuredClone(gmCase);
  api.stripProtectedRecords(update);
  assert.deepEqual(update.timeline.map(item => item.id), ["public"]);
  assert.equal(api.canApplyPlayerRecords(update, gmCase), true);
  assert.equal(api.canApplyPlayerRecords({ ...update, timeline: [{ ...hidden, visibility: "players" }] }, gmCase), false);
  assert.equal(api.canApplyPlayerRecords({ ...update, evidence: [{ id: "secret", visibility: "players" }] }, gmCase), false);
  assert.equal(api.canApplyPlayerRecords({ ...update, evidence: [{ id: "open", visibility: "gm" }] }, gmCase), false);
  assert.equal(api.canApplyPlayerRecords({ ...update, connections: gmCase.connections }, gmCase), false);

  api.restoreProtectedRecords(update, gmCase);
  assert.deepEqual(update, gmCase);
});

test("publishing a player layout preserves private card positions", () => {
  const gmCase = api.normalizeCase({
    id: "case", locations: [{ id: "secret", visibility: "gm" }, { id: "public" }],
    suspects: [{ id: "unplaced", visibility: "gm" }],
    boardLayout: { cards: { secret: { x: 12, y: 7 } } }
  });
  const positions = { secret: { x: 5, y: 5 }, public: { x: 21, y: 44 }, unplaced: { x: 4, y: 6 } };
  api.restoreProtectedCardPositions(positions, gmCase);
  assert.deepEqual(positions, { secret: { x: 12, y: 7 }, public: { x: 21, y: 44 } });
});
