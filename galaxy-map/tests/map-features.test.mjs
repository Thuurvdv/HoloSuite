import test from "node:test";
import assert from "node:assert/strict";
import { Matrix4, Scene } from "three";
import { normalizeMap } from "../src/galaxy-model.ts";
import { createOrbitLayout, createOrbitClock, orbitAngle, normalizeOrbits } from "../src/orbits.ts";
import { mountOrbitLayer } from "../src/orbit-layer.ts";
import { beltParticles } from "../src/orbit-belts.ts";
import { MAP_SOUND_CUES, migrateNavigationSounds, playMapSound, saveWorldNavigationSounds } from "../src/navigation-sounds.ts";
import { beltMeshes } from "../src/immersive/belts.ts";
import { plane } from "../src/immersive/projection.ts";

test("the viewer holds the current orbit phase and resumes without advancing through the pause", () => {
  let now = 5_000;
  const local = createOrbitClock(() => now);
  const remote = createOrbitClock(() => now);
  const orbit = { angle: 0, epoch: 0, clockwise: true, period: 20 };
  const angle = clock => orbitAngle(orbit, clock.time());
  assert.equal(angle(local), 90);
  local.toggle();
  now = 10_000;
  assert.equal(angle(local), 90);
  assert.equal(angle(remote), 180);
  assert.equal(local.time(now + 4_000), 5_000);
  local.toggle();
  assert.equal(angle(local), 90);
  now = 15_000;
  assert.equal(angle(local), 180);
});

test("saved belts have bounded deterministic layouts and follow their center in Three.js", () => {
  const [ring] = normalizeOrbits([{ id: "r", radius: 16, belt: { kind: "debris", width: 4, density: 999 } }]);
  assert.deepEqual(ring.belt, { kind: "debris", width: 4, density: 240, angle: 0, period: 0, clockwise: true, epoch: 0 });
  const points = beltParticles(ring);
  assert.deepEqual(points, beltParticles(ring));
  assert.equal(points.length, 240);
  assert.ok(points.every(point => Math.hypot(point.x, point.y) >= 14 && Math.hypot(point.x, point.y) <= 18));
  const scene = new Scene();
  const belts = beltMeshes(scene);
  belts.sync({ layout: { rings: [{ ...ring, centerId: "star" }] } });
  const positions = new Map([["star", { x: 51, y: 50, elevation: 3 }]]);
  const world = plane(2).world;
  belts.update(positions, 2, world, true, 0, true);
  assert.equal(scene.children.length, 1);
  const mesh = scene.children[0];
  assert.equal(mesh.count, 240);
  assert.equal(mesh.visible, true);
  const first = new Matrix4();
  mesh.getMatrixAt(0, first);
  mesh.updateMatrixWorld(true);
  first.premultiply(mesh.matrixWorld);
  assert.ok(first.elements.every(Number.isFinite));
  positions.set("star", { x: 54, y: 56, elevation: 4 });
  belts.update(positions, 2, world, true, 0, true);
  const moved = new Matrix4();
  mesh.getMatrixAt(0, moved);
  mesh.updateMatrixWorld(true);
  moved.premultiply(mesh.matrixWorld);
  for (const [axis, distance] of [[12, 6], [13, 1], [14, 6]]) {
    assert.ok(Math.abs(moved.elements[axis] - first.elements[axis] - distance) < 1e-5);
  }
  belts.update(positions, 2, world, false, 0, true);
  assert.equal(mesh.visible, false);
  belts.dispose();
  assert.equal(scene.children.length, 0);
});

test("route names and navigation sounds are optional saved map data", () => {
  const endpoints = { fromSystemId: "a", toSystemId: "b" };
  const map = normalizeMap({
    id: "map", schemaVersion: 3, systems: [{ id: "a" }, { id: "b" }],
    routes: [{ ...endpoints, id: "blue", name: "  Blue Run  ", type: "smuggler" }, { ...endpoints, id: "unnamed", name: "  " }],
    sounds: { select: " /audio/select.ogg ", enterSystem: "", returnGalaxy: null, other: "unknown" }
  });
  assert.equal(map.routes[0].name, "Blue Run");
  assert.equal(map.routes[0].type, "smuggler");
  assert.equal(map.routes[1].name, undefined);
  assert.deepEqual(map.sounds, { select: "/audio/select.ogg", returnGalaxy: null });
  assert.deepEqual(normalizeMap(JSON.parse(JSON.stringify(map))), map);
});

test("configured navigation cues are local and obey the client mute setting", async t => {
  const plays = [];
  let enabled = true, world = {};
  const gameBefore = globalThis.game, foundryBefore = globalThis.foundry;
  t.after(() => { globalThis.game = gameBefore; globalThis.foundry = foundryBefore; });
  globalThis.game = { user: { isGM: true }, settings: {
    get: (_module, key) => key === "navigationSounds" ? world : enabled,
    set: async (_module, key, value) => { assert.equal(key, "navigationSounds"); world = value; }
  } };
  globalThis.foundry = { audio: { AudioHelper: { play: (...args) => plays.push(args) } } };
  for (const { key } of MAP_SOUND_CUES) await playMapSound(key);
  assert.deepEqual(plays, [], "a cue without a chosen sound stays silent");
  await migrateNavigationSounds([
    { sounds: { select: "one.ogg", enterSystem: "entry.ogg" } },
    { sounds: { select: "two.ogg", returnGalaxy: null } }
  ]);
  assert.deepEqual(world.cues, { enterSystem: "entry.ogg", returnGalaxy: null });
  await playMapSound("enterSystem");
  await playMapSound("returnGalaxy");
  game.user.isGM = false;
  assert.equal(await saveWorldNavigationSounds({ depart: null }), false);
  enabled = false;
  await playMapSound("enterSystem");
  assert.deepEqual(plays.map(([options, broadcast]) => [options.src, broadcast]), [
    ["entry.ogg", false]
  ]);
});

test("a belt spins by itself in both views and resumes from its held phase", t => {
  let now = 1000;
  let nextFrame;
  const reducedMotion = { matches: false, addEventListener() {}, removeEventListener() {} };
  t.mock.method(Date, "now", () => now);
  for (const [name, value] of Object.entries({
    matchMedia: () => reducedMotion,
    requestAnimationFrame: callback => { nextFrame = callback; return 1; },
    cancelAnimationFrame: () => { nextFrame = undefined; },
    document: {
      createElementNS() {
        const attrs = new Map();
        return { getAttribute: name => attrs.get(name), setAttribute: (name, value) => attrs.set(name, value) };
      }
    }
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => original ? Object.defineProperty(globalThis, name, original) : delete globalThis[name]);
  }

  const [ring] = normalizeOrbits([{
    id: "ring", radius: 16, belt: { kind: "asteroids", angle: 30, rotationSpeed: -45, epoch: 1000 }
  }]);
  assert.equal(ring.belt.period, 8);
  assert.equal(ring.belt.clockwise, false);
  assert.deepEqual(normalizeOrbits([ring]), [ring]);
  const layout = createOrbitLayout([{ id: "star", x: 50, y: 50, orbits: [ring] }]);
  assert.equal(layout.animated, false);
  assert.equal(layout.spinningBelts, true);

  const items = [];
  const viewport = {
    isConnected: true,
    querySelector: selector => selector === ".gmf-orbits" ? { append: item => items.push(item) } : null,
    querySelectorAll: () => []
  };
  const clock = createOrbitClock();
  const layer = mountOrbitLayer(viewport, layout, undefined, clock);
  const scene = new Scene();
  const meshes = beltMeshes(scene);
  meshes.sync({ layout });
  t.after(() => { layer.dispose(); meshes.dispose(); });

  const positions = new Map([["star", { x: 50, y: 50 }]]);
  const world = plane(2).world;
  const checkAngle = expected => {
    const path = items.find(item => item.getAttribute("class") === "gmf-orbit-belt");
    assert.equal(path.getAttribute("transform"), `translate(50 50) scale(0.5 1) rotate(${expected})`);
    meshes.update(positions, 2, world, true, clock.time(), !reducedMotion.matches);
    assert.ok(Math.abs(scene.children[0].rotation.y + expected * Math.PI / 180) < 1e-8);
  };

  layer.setAspect(2);
  checkAngle(30);
  now = 3000;
  nextFrame();
  checkAngle(300);
  clock.toggle();
  now = 5000;
  layer.refresh();
  assert.equal(nextFrame, undefined);
  checkAngle(300);
  clock.toggle();
  layer.refresh();
  checkAngle(300);
  now = 6000;
  nextFrame();
  checkAngle(255);
  reducedMotion.matches = true;
  layer.refresh();
  checkAngle(30);
  assert.equal(nextFrame, undefined);
  assert.equal(orbitAngle({ ...ring.belt, clockwise: true }, 3000), 120);
  assert.equal(orbitAngle({ ...ring.belt, period: 0 }, 3000), 30);
});
