import assert from "node:assert/strict";
import test from "node:test";
import { createTravelService } from "../src/travel-service.ts";
import { TRAVEL_ANIMATION_MS } from "../src/galaxy-model.ts";
import { hexCenter } from "../src/hex-grid.ts";
import { normalizeNavigation } from "../src/navigation-model.ts";
import { fuelShortage, fuelStatus, getTravelShip, spendTravelFuel } from "../src/holodock-integration.ts";

const player = { id: "player", name: "Player", isGM: false, active: true };
const gm = { id: "gm", name: "Navigator", isGM: true, active: true };

/** Three hexes from Alpha to Beta, one fuel each unless a sector says otherwise. */
function fixture(t, { fuel = 10, sectors = {}, routes = [] } = {}) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let id = 0;
  const errors = [], infos = [], messages = [], spent = [];
  const navigation = normalizeNavigation({ mode: "hybrid", grid: { enabled: true }, sectors });
  const at = q => hexCenter({ q, r: 0 }, navigation.grid);
  const map = { id: "chart", schemaVersion: 4, title: "Test", navigation, routes, currentSystemId: "a", currentLocation: { systemId: "a" },
    systems: [{ id: "a", name: "Alpha", visibility: "players", ...at(0) }, { id: "b", name: "Beta", visibility: "players", ...at(3) }],
    travelApprovalMode: "gm" };
  const ship = { id: "ship", name: "Wayfarer", miniature: "", miniatureRotation: 0, fuel: fuel === null ? null : { value: fuel, max: 20 } };
  globalThis.foundry = { utils: { randomID: () => String(++id) } };
  globalThis.game = { user: gm, socket: { emit: (_, message) => messages.push(message) } };
  const service = createTravelService({
    getRawMap: () => map, getOpenMapViews: () => [], getAppHtml: () => null,
    getActiveUsers: () => [player, gm], getPrimaryGM: () => gm, isPrimaryGM: () => game.user === gm,
    notifyInfo: message => infos.push(message), notifyError: message => errors.push(message),
    getTravelShip: () => ship,
    spendTravelFuel: async amount => { spent.push(amount); if (ship.fuel) ship.fuel.value -= amount; return true; },
    setEncounter: async (_, systemId, encounter) => {
      map.currentSystemId = systemId;
      return map.currentLocation = JSON.parse(JSON.stringify({ systemId, objectId: "", encounter }));
    },
    setCurrentSystem: async (_, destination) => {
      map.currentSystemId = destination;
      return map.currentLocation = { systemId: destination, objectId: "" };
    }
  });
  const finish = async () => {
    t.mock.timers.tick(TRAVEL_ANIMATION_MS);
    for (let i = 0; i < 16; i++) await Promise.resolve();
  };
  const request = () => {
    game.user = player;
    const result = service.requestTravelToSystem("chart", "b", { strategy: "direct" });
    game.user = gm;
    return result;
  };
  return { map, ship, service, errors, infos, messages, spent, finish, request };
}

test("a trip burns its quoted fuel on arrival", async t => {
  const f = fixture(t, { fuel: 3 });
  f.service.initiateGMTravel("chart", "", "b", { strategy: "direct" });
  assert.equal(f.service.isTravelling("chart"), true);
  assert.deepEqual(f.spent, []);
  await f.finish();
  assert.deepEqual(f.spent, [3]);
  assert.equal(f.map.currentSystemId, "b");
  assert.equal(f.service.isTravelling("chart"), false);
});

test("a ship that cannot pay for the whole trip stays put, for players and the GM", async t => {
  const f = fixture(t, { fuel: 2 });
  assert.equal(f.request(), null);
  assert.match(f.errors[0], /Wayfarer needs 3 fuel for this trip but has 2/);
  f.service.initiateGMTravel("chart", "", "b", { strategy: "direct" });
  await f.finish();
  assert.match(f.infos.at(-1), /needs 3 fuel/);
  assert.equal(f.map.currentSystemId, "a");
  assert.deepEqual(f.spent, []);
});

test("a ship without fuel tracking travels freely", async t => {
  const f = fixture(t, { fuel: null });
  f.service.initiateGMTravel("chart", "", "b", { strategy: "direct" });
  await f.finish();
  assert.equal(f.map.currentSystemId, "b");
});

test("hidden sector costs stop a request without telling players the price", t => {
  const f = fixture(t, { fuel: 5, sectors: { "2,0": { extraFuel: 40, visibility: "gm" } } });
  assert.equal(f.service.trackTravelRequest(f.request()), null);
  assert.doesNotMatch(JSON.stringify(f.messages), /43/);
  assert.match(f.messages.at(-1).reason, /does not have enough fuel/);
  assert.match(f.infos.at(-1), /needs 43 fuel/);
});

test("an encounter charges each leg once and checks the rest before continuing", async t => {
  const f = fixture(t, { fuel: 10, sectors: { "1,0": { encounterChance: 100, pauseOnEncounter: true, extraFuel: 2 } } });
  f.service.initiateGMTravel("chart", "", "b", { strategy: "direct" });
  await f.finish();
  assert.deepEqual(f.spent, [3]);
  f.ship.fuel.value = 1;
  f.service.continueTravel("chart");
  await f.finish();
  assert.equal(f.map.currentLocation.encounter.step, 1);
  assert.match(f.infos.at(-1), /needs 2 fuel/);
  f.ship.fuel.value = 2;
  f.service.continueTravel("chart");
  await f.finish();
  assert.deepEqual(f.spent, [3, 2]);
  assert.equal(f.map.currentSystemId, "b");
});

test("a fixed route price is shared between the legs", async t => {
  const f = fixture(t, { fuel: 12, sectors: { "1,0": { encounterChance: 100, pauseOnEncounter: true } },
    routes: [{ id: "lane", fromSystemId: "a", toSystemId: "b", type: "safe", visibility: "players", calculation: "manual", fuelCost: 12, waypoints: [] }] });
  f.service.initiateGMTravel("chart", "", "b", { routeId: "lane" });
  await f.finish();
  f.service.continueTravel("chart");
  await f.finish();
  assert.deepEqual(f.spent, [4, 8]);
});

test("fuel lost while the ship is moving cancels the arrival", async t => {
  const f = fixture(t, { fuel: 3 });
  f.service.initiateGMTravel("chart", "", "b", { strategy: "direct" });
  f.ship.fuel.value = 1;
  await f.finish();
  assert.equal(f.map.currentSystemId, "a");
  assert.deepEqual(f.spent, []);
});

test("the integration is silent without an active HoloDock", async () => {
  const cost = { fuel: 3, fuelLabel: "cells" };
  for (const module of [undefined, { active: false, api: { getTravelShip: () => assert.fail() } }, { active: true, api: {} }]) {
    globalThis.game = { modules: new Map([["holodock", module]]) };
    assert.equal(getTravelShip(), null);
    assert.equal(await spendTravelFuel(3), false);
  }
  assert.equal(fuelStatus(null, cost), "");
  assert.equal(fuelShortage({ name: "Wayfarer", fuel: { value: 2.999, max: 5 } }, cost), "");
});
