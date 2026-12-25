import test from "node:test";
import assert from "node:assert/strict";
import { buildTerritories } from "../src/territories.ts";

const factions = [{ id: "a", name: "Alliance", color: "#58d8ff" }];
test("unknown contacts and unavailable factions do not create influence regions", () => {
  assert.deepEqual(buildTerritories([{ factionId: "a", x: 40, y: 50, obscured: true }], factions), []);
  assert.deepEqual(buildTerritories([{ factionId: "secret", x: 40, y: 50 }], factions), []);
  const known = { factionId: "a", x: 20, y: 20 };
  assert.deepEqual(buildTerritories([known, { factionId: "a", x: 90, y: 90, obscured: true }], factions), buildTerritories([known], factions));
});
test("regions handle single systems, duplicate positions, and map edges", () => {
  for (const positions of [[[0, 0]], [[100, 100]], [[50, 50], [50, 50]]]) {
    const regions = buildTerritories(positions.map(([x, y]) => ({ factionId: "a", x, y })), factions);
    assert.equal(regions.length, 1);
    const points = regions[0].caps[0];
    assert.ok(points.length >= 3);
    assert.equal(new Set(points.map(point => point.join(","))).size, points.length);
    assert.ok(points.flat().every(n => Number.isFinite(n) && n >= 1 && n <= 99));
  }
});

test("galaxy colonies form deterministic separate regions with a bounded span", () => {
  const members = [[8, 10], [18, 10], [28, 10], [40, 10], [90, 90]]
    .map(([x, y]) => ({ factionId: "a", x, y }));
  const regions = buildTerritories(members, factions);
  assert.equal(regions.length, 3);
  assert.deepEqual(buildTerritories([...members].reverse(), factions), regions);
  assert.equal(buildTerritories(members, factions, { cluster: false }).length, 1);
  for (const region of regions) {
    const xs = region.caps.flat().map(([x]) => x);
    assert.ok(Math.max(...xs) - Math.min(...xs) <= 32);
  }
});

test("automatic rivals share a border and keep territory outside the overlap", () => {
  const rivals = [...factions, { id: "b", name: "Coalition", color: "#cc8800" }];
  const locations = [{ factionId: "a", x: 45, y: 50 }, { factionId: "b", x: 51, y: 50 }];
  const [a, b] = buildTerritories(locations, rivals, { cluster: false });
  // The right side of the border is clipped only where the other faction claims it.
  assert.ok(a.edges.some(([[x1], [x2]]) => Math.abs(x1 - 48) < 1e-8 && Math.abs(x2 - 48) < 1e-8));
  assert.ok(b.edges.some(([[x1], [x2]]) => Math.abs(x1 - 48) < 1e-8 && Math.abs(x2 - 48) < 1e-8));
  assert.ok(a.caps.flat().some(([x]) => x < 42));
  assert.ok(b.caps.flat().some(([x]) => x > 54));
  const inside = (caps, x, y) => caps.some(polygon => polygon.every(([ax, ay], index) => {
    const [bx, by] = polygon[(index + 1) % polygon.length];
    return (bx - ax) * (y - ay) - (by - ay) * (x - ax) > 1e-8;
  }));
  assert.ok(inside(a.caps, 47, 50));
  assert.ok(!inside(b.caps, 47, 50));
  assert.ok(inside(b.caps, 49, 50));
  assert.ok(!inside(a.caps, 49, 50));
  assert.ok(!inside(a.caps, 40, 35) && !inside(b.caps, 40, 35));
});

test("an enclosed rival keeps its territory and an identical claim has one winner", () => {
  const rivals = [...factions, { id: "b", name: "Coalition", color: "#cc8800" }];
  const locations = [
    { factionId: "a", x: 30, y: 50 }, { factionId: "a", x: 70, y: 50 }, { factionId: "b", x: 50, y: 50 }
  ];
  const [a, b] = buildTerritories(locations, rivals, { cluster: false });
  assert.ok(a.caps.length > 1 && a.visible && b.visible);
  assert.ok(b.edges.some(([a1, a2]) => a.edges.some(([b1, b2]) =>
    Math.hypot(a1[0] - b2[0], a1[1] - b2[1]) < 1e-7 && Math.hypot(a2[0] - b1[0], a2[1] - b1[1]) < 1e-7)));

  const coincident = [{ factionId: "a", x: 50, y: 50 }, { factionId: "b", x: 50, y: 50 }];
  for (const order of [rivals, [...rivals].reverse()]) {
    const active = buildTerritories(coincident, order).filter(region => region.visible);
    assert.deepEqual(active.map(region => region.id), ["a"]);
  }
});
