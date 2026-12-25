import assert from "node:assert/strict";
import test from "node:test";
import { createTravelService } from "../src/travel-service.ts";
import { TRAVEL_ANIMATION_MS } from "../src/galaxy-model.ts";
import { hexCenter } from "../src/hex-grid.ts";
import { normalizeNavigation } from "../src/navigation-model.ts";

const player = { id: "player", name: "Player", isGM: false, active: true };
const gm = { id: "gm", name: "Navigator", isGM: true, active: true };

function fixture(t) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let id = 0;
  let arrivals = 0;
  const messages = [];
  const effects = [];
  const animations = [];
  const cues = [];
  const navigation = normalizeNavigation({
    mode: "hybrid", grid: { enabled: true },
    sectors: { "1,0": { encounterChance: 100, tableUuid: "RollTable.test", macroUuid: "Macro.test", macroEnabled: true } }
  });
  const a = { id: "a", name: "Alpha", visibility: "players", ...hexCenter({ q: 0, r: 0 }, navigation.grid) };
  const b = { id: "b", name: "Beta", visibility: "players", ...hexCenter({ q: 3, r: 0 }, navigation.grid) };
  const map = { id: "chart", schemaVersion: 4, title: "Test", navigation, currentSystemId: "a",
    currentLocation: { systemId: "a" }, systems: [a, b], travelApprovalMode: "gm" };
  globalThis.foundry = { utils: { randomID: () => String(++id) } };
  globalThis.game = { user: player, socket: { emit: (_, message) => messages.push(message) } };
  assert.equal(Object.hasOwn(navigation.sectors["1,0"], "tableUuid"), false);
  globalThis.fromUuid = async uuid => {
    assert.equal(uuid, "Macro.test");
    return { documentName: "Macro", execute: async ({ galaxyNavigation }) => { effects.push(["macro", galaxyNavigation]); } };
  };
  const service = createTravelService({
    onAnimation: event => animations.push(event),
    onTravelCue: (_, cue) => cues.push(cue),
    getRawMap: () => map, getOpenMapViews: () => [], getAppHtml: () => null,
    getActiveUsers: () => [player, gm], getPrimaryGM: () => gm, isPrimaryGM: () => game.user === gm,
    notifyInfo() {}, notifyError() {},
    setEncounter: async (_,systemId,encounter) => {
      map.currentSystemId = systemId;
      return map.currentLocation = JSON.parse(JSON.stringify({systemId,objectId:"",encounter}));
    },
    setCurrentSystem: async (_, destination) => {
      arrivals++;
      map.currentSystemId = destination;
      map.currentLocation = {systemId:destination,objectId:""};
      return map.systems.find(system => system.id === destination);
    },
    setCurrentObject: async () => assert.fail("Expected system travel")
  });
  const createRequest = () => {
    game.user = player;
    const request = service.requestTravelToSystem("chart", "b", { strategy: "direct" });
    game.user = gm;
    return request;
  };
  const approve = request => service.handleTravelVote({ requestId: request.requestId, userId: gm.id, accepted: true });
  const finishAnimation = async () => {
    t.mock.timers.tick(TRAVEL_ANIMATION_MS);
    for (let i = 0; i < 12; i++) await Promise.resolve();
  };
  return { map, service, messages, effects, animations, cues, createRequest, approve, finishAnimation, arrivals: () => arrivals };
}

test("players preview known costs, then the GM validates and runs each effect at most once", async t => {
  const f = fixture(t);
  const request = f.createRequest();
  const concurrent = f.createRequest();
  const ballot = f.service.trackTravelRequest(request);
  assert.match(ballot.estimate, /3 sectors/);
  assert.equal(ballot.fullEstimate, undefined);
  assert.equal(ballot.snapshot, undefined);
  assert.equal(f.service.trackTravelRequest(request), null);
  assert.equal(f.service.trackTravelRequest(concurrent), null);
  assert.deepEqual(f.effects, []);
  f.approve(request);
  f.approve(request);
  assert.equal(f.animations.length, 1);
  assert.deepEqual(f.animations[0].points, f.map.systems.map(({x, y}) => ({x, y})));
  assert.equal(f.arrivals(), 0);
  assert.deepEqual(f.cues, ["depart"]);
  await f.finishAnimation();
  assert.equal(f.arrivals(), 1);
  assert.deepEqual(f.cues, ["depart", "arrive"]);
  assert.equal(f.map.currentLocation.systemId, "b");
  assert.equal(f.effects.length, 1);
  const [[type, context]] = f.effects;
  assert.equal(type, "macro");
  assert.equal(context.requestId, request.requestId);
  assert.equal(context.stepIndex, 1);
  assert.equal(f.service.trackTravelRequest(request), null);
});

test("a player journey pauses on successive encounters and runs effects only on entry", async t => {
  const f = fixture(t);
  f.map.navigation.sectors["1,0"].pauseOnEncounter = true;
  f.map.navigation.sectors["2,0"] = { encounterChance:100, pauseOnEncounter:true };
  const request = f.createRequest();
  assert.ok(f.service.trackTravelRequest(request));
  f.approve(request);
  await f.finishAnimation();
  assert.equal(f.arrivals(),0);
  assert.equal(f.map.currentSystemId,"");
  assert.equal(f.map.currentLocation.encounter.step,1);
  assert.deepEqual(f.animations[0].points.at(-1),hexCenter({q:1,r:0}, f.map.navigation.grid));
  assert.deepEqual(f.effects.map(e=>e[0]),["macro"]);
  assert.equal(f.createRequest(),null);
  game.user = player;
  f.service.continueTravel("chart");
  assert.equal(f.animations.length,1);
  game.user = gm;
  f.service.continueTravel("chart");
  f.service.continueTravel("chart");
  await f.finishAnimation();
  assert.equal(f.map.currentLocation.encounter.step,2);
  assert.deepEqual(f.animations[1].points[0],f.animations[0].points.at(-1));
  assert.equal(f.arrivals(),0);
  f.service.continueTravel("chart");
  await f.finishAnimation();
  assert.equal(f.arrivals(),1);
  assert.equal(f.map.currentLocation.systemId,"b");
  assert.equal(f.map.currentLocation.encounter,undefined);
  assert.deepEqual(f.cues, ["depart", "encounter", "depart", "encounter", "depart", "arrive"]);
  const animation = f.messages.find(message => message.action === "travel-animation");
  const result = f.messages.find(message => message.action === "travel-result");
  game.user = player;
  f.service.handleTravelAnimation(animation);
  f.service.handleTravelAnimation(animation);
  f.service.handleTravelResult(result);
  f.service.handleTravelResult(result);
  assert.deepEqual(f.cues.slice(6), ["depart", "encounter"]);
  assert.equal(f.effects.length,1);
  assert.doesNotMatch(JSON.stringify(f.messages), /Macro.test|RollTable.test|itinerary/);
});

test("a changed course cannot resume from a different hex", async t => {
  const f = fixture(t);
  f.map.navigation.sectors["1,0"].pauseOnEncounter = true;
  const request = f.createRequest();
  f.service.trackTravelRequest(request);
  f.approve(request);
  await f.finishAnimation();
  f.map.systems[1].x += 10;
  f.service.continueTravel("chart");
  await f.finishAnimation();
  assert.equal(f.map.currentLocation.encounter.step,1);
  assert.equal(f.arrivals(),0);
  assert.equal(f.effects.length,1);
});

test("hidden blockers and stale calculations reject generically and never trigger effects", async t => {
  const f = fixture(t);
  f.map.navigation.sectors["1,0"].visibility = "gm";
  f.map.navigation.sectors["1,0"].name = "Hidden blockade";
  f.map.navigation.sectors["1,0"].blocked = true;
  const blockedRequest = f.createRequest();
  assert.ok(blockedRequest);
  assert.equal(f.service.trackTravelRequest(blockedRequest), null);
  assert.doesNotMatch(JSON.stringify(f.messages), /Hidden blockade/);
  delete f.map.navigation.sectors["1,0"].blocked;

  const staleRequest = f.createRequest();
  assert.ok(f.service.trackTravelRequest(staleRequest));
  f.map.navigation.sectors["1,0"].extraFuel = 7;
  f.approve(staleRequest);
  await f.finishAnimation();
  assert.deepEqual(f.effects, []);
  assert.equal(f.arrivals(), 0);
  assert.equal(f.map.currentLocation.systemId, "a");
});

test("moving the party during the animation prevents a stale arrival", async t => {
  const f = fixture(t);
  const request = f.createRequest();
  assert.ok(f.service.trackTravelRequest(request));
  f.approve(request);
  f.map.currentSystemId = "b";
  f.map.currentLocation.systemId = "b";
  await f.finishAnimation();
  assert.equal(f.arrivals(), 0);
  assert.deepEqual(f.effects, []);
});
