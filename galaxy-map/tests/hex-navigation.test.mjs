import assert from "node:assert/strict";
import test from "node:test";
import { hexCenter, hexDistance, hexKey, hexLine, hexNeighbours, hexPath, isMapHex, roundHex, snapPoint, toHex } from "../src/hex-grid.ts";
import { mountHexLayer } from "../src/hex-layer.ts";
import { GALAXY_SCHEMA_VERSION, normalizeMap } from "../src/galaxy-model.ts";
import { createGalaxyStore } from "../src/galaxy-store.ts";
import { needsSectorReset, normalizeNavigation, visibleSectors } from "../src/navigation-model.ts";
import { calculatePath, quoteTravel, travelScope } from "../src/travel-calculator.ts";
import { nearestRouteSegment, readWaypoints } from "../src/navigation-editor.ts";
import { prepareNavigationRoutes } from "../src/map-presenters.ts";
import { travelLeg } from "../src/travel-effects.ts";
import { findHexPath } from "../src/travel-pathfinding.ts";
import { gridGeometry, hexCorners, offsetHex } from "../src/hex-grid.ts";

let sequence = 0;
globalThis.foundry = { utils: { randomID: () => String(++sequence), deepClone: structuredClone } };
const path = hexLine({ q: 0, r: 0 }, { q: 4, r: 0 });

function navigation(overrides = {}) {
  const { grid, ...rest } = overrides;
  return normalizeNavigation({ grid: { enabled: true, size: 5, aspect: 1.8, distance: 5, unit: "LY", ...grid },
    profiles: [{ id: "default", fuelRate: 2, speed: 10, timeUnit: "days" }], ...rest });
}

test("fitted hex rectangles centre complete staggered cells at both orientations", () => {
  for (const orientation of ["flat", "point"]) for (const aspect of [.6, 2]) {
    for (const [columns,rows] of [[1,1],[1,8],[6,1],[13,7],[20,12]]) {
      const nav = navigation({grid:{orientation,aspect,columns,rows}});
      const grid = nav.grid;
      assert.deepEqual(normalizeNavigation(JSON.parse(JSON.stringify(nav))),nav);
      const cells = new Set(), corners=[];
      for(let x=0;x<columns;x++) for(let y=0;y<rows;y++) {
        const cell=offsetHex(x,y,grid);
        cells.add(hexKey(cell));
        assert.deepEqual(toHex(hexCenter(cell,grid),grid),cell);
        corners.push(...hexCorners(cell,grid));
      }
      assert.equal(cells.size,columns*rows);
      for(const axis of ["x","y"]) {
        const values=corners.map(p=>p[axis]);
        assert.ok(Math.min(...values)>-1e-8);
        assert.ok(Math.abs(Math.max(...values)+Math.min(...values)-100)<1e-8);
      }
    }
  }
});

test("axial geometry round-trips both orientations and traverses boundaries deterministically", () => {
  for (const orientation of ["flat", "point"]) {
    const grid = navigation({ grid: { orientation, originX: 35, originY: 41 } }).grid;
    for (const cell of [{ q: -5, r: 2 }, { q: 0, r: 0 }, { q: 3, r: -2 }]) {
      assert.deepEqual(toHex(hexCenter(cell, grid), grid), cell);
    }
    const a = { q: -4, r: 3 }, b = { q: 4, r: -1 };
    const line = hexLine(a, b);
    assert.deepEqual(hexLine(b, a), line.slice().reverse());
    assert.equal(line.length, hexDistance(a, b) + 1);
    line.slice(1).forEach((cell, index) => assert.equal(hexDistance(line[index], cell), 1));
  }
  assert.deepEqual(roundHex(-0.49, -0.49), { q: 0, r: -1 });
  assert.equal(hexDistance(path[0], path[0]), 0);
  assert.equal(hexDistance(path[0], path[1]), 1);
  assert.equal(hexPath([path[0], path[2], path[2], path[4]]).length, 5);
});

test("distance, fuel and duration charge entering cells, including repeat visits and flat fees", () => {
  const nav = navigation({ sectors: {
    "0,0": { extraFuel: 100 }, "1,0": { fuelMultiplier: 1.5 },
    "3,0": { timeMultiplier: 2 }
  } });
  assert.deepEqual(calculatePath(path, nav, nav.profiles[0]), { fuel: 45, hours: 60, steps: 4, distance: 20 });
  nav.sectors["1,0"].extraFuel = 0.125;
  nav.sectors["1,0"].extraHours = 0.25;
  const repeated = [path[0], path[1], path[2], path[1]];
  assert.deepEqual(calculatePath(repeated, nav, nav.profiles[0], {
    calculation: "modified", fuelMultiplier: 0.5, timeMultiplier: 2
  }), { fuel: 20.125, hours: 73, steps: 3, distance: 15 });
  assert.deepEqual(calculatePath([path[0]], nav, nav.profiles[0]), { fuel: 0, hours: 0, steps: 0, distance: 0 });
  assert.equal(calculatePath([path[0], path[2]], nav, nav.profiles[0]), null);
  const fractional = { ...nav.profiles[0], fuelRate: 0.25, speed: 2.5, timeUnit: "minutes" };
  assert.deepEqual(calculatePath([path[3], path[4]], nav, fractional),
    { fuel: 1.25, hours: 2 / 60, steps: 1, distance: 5 });
});

test("bounded pathfinding detours around obstacles and minimizes actual costs, including zero-cost entries", () => {
  const grid = navigation().grid;
  const expensive = new Set(["1,0", "2,0", "3,0"]);
  const cheap = findHexPath(path[0], path[4], grid, key => expensive.has(key) ? 100 : 0);
  assert.ok(cheap.length > path.length);
  assert.ok(cheap.every(cell => !expensive.has(hexKey(cell))));
  const detour = findHexPath(path[0], path[4], grid, key => key === "2,0" ? Infinity : 1);
  assert.ok(detour.length > path.length);
  assert.deepEqual(detour[0], path[0]);
  assert.deepEqual(detour.at(-1), path[4]);
  assert.ok(detour.every(cell => isMapHex(cell, grid)));
  assert.equal(findHexPath(path[0], path[4], grid, key => key === "4,0" ? Infinity : 1), null);
  assert.equal(findHexPath(path[0], { q: 100, r: 100 }, grid, () => 1), null);
});

test("fuel and time optimizers use the same charged entries as the preview", () => {
  const nav = navigation({ mode: "hex", sectors: {
    "1,0": { extraFuel: 100 }, "2,0": { extraFuel: 100, extraHours: 100 }
  } });
  const a = { id: "a", ...hexCenter(path[0], nav.grid) };
  const b = { id: "b", ...hexCenter(path[4], nav.grid) };
  const owner = { navigation: nav, routes: [] };
  const shortest = quoteTravel(owner, a, b, { strategy: "shortest" });
  const fuel = quoteTravel(owner, a, b, { strategy: "fuel" });
  const fastest = quoteTravel(owner, a, b, { strategy: "fastest" });
  assert.equal(shortest.steps, 4);
  assert.ok(fuel.fuel < shortest.fuel);
  assert.ok(fastest.hours < shortest.hours);
  assert.equal(fuel.fuel, calculatePath(fuel.path, nav, nav.profiles[0]).fuel);
  assert.equal(fastest.hours, calculatePath(fastest.path, nav, nav.profiles[0]).hours);
});

test("an authored route follows ordered waypoints in both directions and keeps manual prices", () => {
  const nav = navigation({ mode: "hybrid", sectors: { "2,1": { extraFuel: 30, visibility: "gm" } } });
  const a = { id: "a", ...hexCenter(path[0], nav.grid) };
  const b = { id: "b", ...hexCenter(path[4], nav.grid) };
  const route = { id: "r", fromSystemId: a.id, toSystemId: b.id, waypoints: [hexCenter({ q: 2, r: 1 }, nav.grid)],
    calculation: "calculated", profileId: "default", visibility: "players", travelTime: "two jumps past the beacon", fuelCost: 17 };
  const owner = { navigation: nav, routes: [route] };
  const course = { routeId: "r" };
  const gm = quoteTravel(owner, a, b, course);
  const known = quoteTravel(owner, a, b, course, { player: true });
  assert.equal(gm.steps, 5);
  assert.equal(gm.fuel, 80);
  assert.equal(known.fuel, 50);
  assert.deepEqual(quoteTravel(owner, b, a, course).path, gm.path.slice().reverse());
  route.calculation = "manual";
  assert.equal(quoteTravel(owner, a, b, course).fuel, 17);
  nav.sectors["2,1"].blocked = true;
  const unavailable = [];
  const onUnavailable = message => unavailable.push(message);
  assert.equal(quoteTravel(owner, a, b, course, { onUnavailable }), null);
  assert.deepEqual(unavailable.splice(0), ["This course crosses a blocked sector."]);
  assert.ok(quoteTravel(owner, a, b, course, { player: true, onUnavailable }));
  assert.deepEqual(unavailable, []);
  nav.grid.enabled = false;
  assert.equal(quoteTravel(owner, a, b, course).travelTime, "two jumps past the beacon");
  route.calculation = "calculated";
  assert.equal(quoteTravel(owner, a, b, course, { onUnavailable }), null);
  assert.deepEqual(unavailable, ["Enable grid features to calculate travel costs."]);
});

test("route insertion finds the displayed segment and snaps the click onto it", () => {
  const vertices = [{x:10,y:15}, {x:40,y:15}, {x:40,y:75}, {x:90,y:75}];
  assert.deepEqual(nearestRouteSegment(vertices,{x:26,y:16},800,400), {index:0,x:26,y:15});
  assert.deepEqual(nearestRouteSegment(vertices,{x:40.5,y:45},800,400), {index:1,x:40,y:45});
  assert.deepEqual(nearestRouteSegment(vertices,{x:65,y:74},800,400), {index:2,x:65,y:75});
  assert.equal(nearestRouteSegment(vertices,{x:65,y:70},800,400), undefined);
});

test("three exact stops survive drawing, quoting and return travel, including two in one hex", () => {
  const waypoints = readWaypoints("22.7,63.4\n22.71,63.41\n76,18");
  assert.equal(readWaypoints("20,\n40,55"), null);
  const a = { id: "a", x: 10, y: 30 }, b = { id: "b", x: 86, y: 71 };
  const expected = [{x:10,y:30}, ...waypoints, {x:86,y:71}];
  const route = { id:"r", from:a, to:b, fromSystemId:a.id, toSystemId:b.id, waypoints, calculation:"manual", fuelCost:7 };
  for (const enabled of [true,false]) {
    const owner = { navigation:navigation({ mode:"hybrid", grid:{enabled} }), routes:[route] };
    prepareNavigationRoutes([route], owner, undefined, false);
    assert.equal(route.navigationPoints, "10,30 22.7,63.4 22.71,63.41 76,18 86,71");
    assert.deepEqual(quoteTravel(owner,a,b,{routeId:"r"}).points,expected);
    assert.deepEqual(quoteTravel(owner,b,a,{routeId:"r"}).points,expected.slice().reverse());
    if (enabled) {
      assert.deepEqual(quoteTravel(owner,a,b,{waypoints}).points,expected);
      const course = {waypoints,strategy:"shortest"};
      const quote = quoteTravel(owner,a,b,course);
      assert.deepEqual(quote.points.filter(p => waypoints.some(w => w.x===p.x && w.y===p.y)), waypoints);
      assert.deepEqual(quoteTravel(owner,a,b,course,{approvedPath:quote.path}).points,quote.points);
    }
  }
});

test("an encounter splits a route without dropping or revisiting off-centre stops", () => {
  const nav = navigation({ mode:"hybrid" });
  const point = i => ({ ...hexCenter(path[i],nav.grid) });
  const before = point(1), during = point(2), after = point(3);
  before.x += .2;
  during.y += .5;
  after.x -= .2;
  const quote = {path,points:[point(0),before,during,after,point(4)]};
  assert.deepEqual(travelLeg(nav,quote,0,2),[point(0),before,point(2)]);
  assert.deepEqual(travelLeg(nav,quote,2,0),[point(2),during,after,point(4)]);
});

test("off-centre destinations in the same hex are free and invalid requested waypoints are rejected", () => {
  const nav = navigation({ mode: "hex" });
  const owner = { navigation: nav, routes: [] };
  const a = { id: "a", ...hexCenter(path[2], nav.grid) };
  const b = { id: "b", x: a.x + 0.2, y: a.y + 0.1 };
  assert.equal(quoteTravel(owner, a, b, {}).steps, 0);
  assert.equal(quoteTravel(owner, a, b, { waypoints: [{ x: 101, y: 1 }] }), null);
  assert.equal(quoteTravel(owner, a, b, { profileId: "deleted" }), null);
});

test("system courses use stored orbit phase with the chart aspect, never the animated position", () => {
  const nav = navigation({ mode: "hex", grid: { aspect: 2 } });
  const map = normalizeMap({ schemaVersion: 4, id: "map", currentLocation: { systemId: "s", objectId: "moon" },
    systems: [{ id: "s", navigation: nav, objects: [
      { id: "sun", x: 50, y: 50, orbits: [{ id: "inner", radius: 20 }] },
      { id: "moon", x: 5, y: 5, orbit: { centerId: "sun", orbitId: "inner", angle: 90, period: 10, epoch: 12345 } }
    ] }] });
  const scope = travelScope(map, "s", "sun", true);
  const quote = quoteTravel(scope.owner, scope.from, scope.to, {}, scope);
  assert.deepEqual(quote.points[0], { x: 50, y: 70 });
  assert.deepEqual(quote.path[0], toHex({ x: 50, y: 70 }, nav.grid));
});

test("legacy charts keep routes, markers and planet links without implicit grids", () => {
  const map = normalizeMap({ schemaVersion: 3, id: "old", title: "Existing",
    currentLocation: { systemId: "a", objectId: "moon" },
    systems: [{ id: "a", x: 42, objects: [{ id: "moon", sceneIds: ["scene"] }] },
      { id: "b", navigation: { grid: { enabled: true, aspect: 1.25 }, sectors: { "1,0": { name: "Saved" } } } }],
    routes: [{ id: "r", fromSystemId: "a", toSystemId: "b", travelTime: "An afternoon", fuelCost: 2.75 }] });
  assert.equal(map.schemaVersion, GALAXY_SCHEMA_VERSION);
  assert.equal(map.navigation.grid.enabled, false);
  assert.equal(map.systems[0].navigation.grid.enabled, false);
  assert.equal(map.systems[1].navigation.grid.enabled, true);
  assert.equal(map.systems[1].navigation.grid.aspect, 1.25);
  assert.equal(map.systems[1].navigation.sectors["1,0"].name, "Saved");
  assert.equal(normalizeNavigation(undefined, true).grid.enabled, true);
  assert.equal(normalizeNavigation({ grid: { enabled: false } }, true).grid.enabled, false);
  assert.equal(map.systems[0].x, 42);
  assert.deepEqual(map.systems[0].objects[0].sceneIds, ["scene"]);
  assert.deepEqual(map.currentLocation, { systemId: "a", objectId: "moon" });
  assert.equal(map.routes[0].calculation, "manual");
  assert.equal(map.routes[0].travelTime, "An afternoon");
  assert.equal(map.routes[0].fuelCost, 2.75);
});

test("fitted grid and painted outlines enclose the same cells, including territory holes", t => {
  const originalDocument = globalThis.document;
  t.after(() => { globalThis.document = originalDocument; });
  globalThis.document = { createElement: () => ({ get innerHTML() { return this.textContent; } }) };
  const svg = { querySelector() {} };
  const stage = { addEventListener() {} };
  const root = { querySelector: selector => ({
    ".gmf-hex-layer": svg, ".gmf-map-stage": stage, ".gmf-map-viewport": {}
  })[selector] };
  const area = vertices => vertices.reduce((sum, [x, y], i) => {
    const [a, b] = vertices[(i + 1) % vertices.length];
    return sum + x * b - a * y;
  }, 0) / 2;
  const pathArea = path => path.split("Z").filter(Boolean).reduce((sum, loop) =>
    sum + area(loop.slice(1).split("L").map(vertex => vertex.split(/[ ,]/).map(Number))), 0);
  for (const orientation of ["flat", "point"]) {
    for (const [columns, rows] of [[1, 1], [1, 4], [4, 1], [100, 100]]) {
      const nav = navigation({grid:{orientation, columns, rows}});
      const hexArea = area(hexCorners({q:0,r:0}, nav.grid).map(({x,y})=>[x,y]));
      mountHexLayer(root, {navigation:nav,showGrid:true,factions:[]});
      const footprint = svg.innerHTML.match(/<path d="(M[^"]+Z)"\/>/)[1];
      assert.ok(Math.abs(pathArea(footprint) - hexArea * columns * rows) < 1e-4);
    }
    const sectors = Object.fromEntries(hexNeighbours({q:0,r:0}).map(cell=>[hexKey(cell),{factionId:"a"}]));
    const nav = navigation({grid:{orientation, originX:50, originY:50},territory:"hex",sectors});
    const hexArea = area(hexCorners({q:0,r:0}, nav.grid).map(({x,y})=>[x,y]));
    mountHexLayer(root, {navigation:nav,showTerritories:true,factions:[{id:"a",color:"#58d8ff"}]});
    const painted = svg.innerHTML.match(/<path d="([^"]+)" fill="#58d8ff"/)[1];
    assert.equal(painted.split("Z").filter(Boolean).length,2);
    assert.ok(Math.abs(pathArea(painted) - 6 * hexArea) < 1e-4);
  }
});

test("bulk sector edit is one persisted patch and geometry reset requires confirmation", async () => {
  const nav = navigation({ sectors: { "1,0": { factionId: "alliance", encounterChance: 50, notes: "GM only" } } });
  const map = normalizeMap({ schemaVersion: 4, id: "m", navigation: nav, systems: [{ id: "s" }] });
  let maps = { m: map };
  let saves = 0;
  let refreshes = 0;
  globalThis.game = {
    settings: { get: () => maps, set: async (_module, _setting, value) => { saves++; maps = value; } },
    socket: { emit() {} }
  };
  const store = createGalaxyStore({
    notifyError() {}, notifyInfo() {}, requireGM: () => true, refreshOpenApps() { refreshes++; }
  });
  const geometry = gridGeometry(nav.grid);
  await store.editSectors("m", "", geometry, ["1,0", "2,0"], { color: "#123456" });
  assert.equal(saves, 1);
  assert.equal(refreshes, 1);
  assert.equal(maps.m.navigation.sectors["1,0"].encounterChance, 50);
  assert.equal(maps.m.navigation.sectors["1,0"].factionId, "alliance");
  assert.equal(maps.m.navigation.sectors["2,0"].color, "#123456");
  assert.equal(visibleSectors(maps.m.navigation, true)["1,0"].notes, "");
  const changed = { ...maps.m.navigation, grid: { ...nav.grid, size: 7 } };
  const hidden = { ...maps.m.navigation, grid: { ...nav.grid, enabled: false, opacity: 0.1, distance: 9 } };
  assert.ok(needsSectorReset(maps.m.navigation, changed));
  assert.ok(!needsSectorReset(maps.m.navigation, hidden));
  await store.updateMapMetadata("m", { ...maps.m, navigation: hidden });
  const copy = await store.duplicateMap("m");
  assert.deepEqual(copy.navigation, maps.m.navigation);
  assert.deepEqual(normalizeMap(JSON.parse(JSON.stringify(copy))).navigation, copy.navigation);
  assert.equal(await store.updateMap("m", { ...maps.m, navigation: changed }), null);
  assert.equal(await store.updateMapMetadata("m", { ...maps.m, navigation: changed }), null);
  assert.equal(Object.keys(maps.m.navigation.sectors).length, 2);
  await store.updateMapMetadata("m", { ...maps.m, navigation: changed, confirmedGridGeometry: geometry });
  assert.deepEqual(maps.m.navigation.sectors, {});
});

test("invalid imported data stays finite and snapping is opt-in", () => {
  const nav = navigation({ grid: { size: Infinity, distance: null, opacity: -10 },
    sectors: { "00,01": { fuelMultiplier: Infinity, extraHours: -3, blocked: true }, invalid: { blocked: true } } });
  assert.ok(nav.grid.size > 0 && nav.grid.distance > 0 && nav.grid.opacity > 0);
  assert.deepEqual(Object.keys(nav.sectors), ["0,1"]);
  assert.equal(nav.sectors["0,1"].fuelMultiplier, 1);
  assert.equal(nav.sectors["0,1"].extraHours, 0);
  const point = { x: 30, y: 32 };
  assert.equal(snapPoint(point, nav.grid), point);
  assert.deepEqual(snapPoint(point, { ...nav.grid, snap: true }), hexCenter(toHex(point, nav.grid), nav.grid));
});
