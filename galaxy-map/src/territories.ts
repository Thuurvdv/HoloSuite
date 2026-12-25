import { boundsOf, boundsOverlap, clipPolygon, nearerTo, outlineOf, partitionPolygon } from "./territory-polygons";
import type { GalaxyFaction } from "./galaxy-types";
import type { Navigation } from "./navigation-model";

/** Resolve the overlay against the factions and sectors the viewer can see. */
export function usesPaintedTerritories(navigation: Navigation | undefined, factions: Pick<GalaxyFaction, "id">[]) {
  if (!navigation?.grid.enabled || navigation.territory !== "hex") return false;
  const ids = new Set(factions.map(faction => faction.id));
  return Object.values(navigation.sectors).some(sector => ids.has(sector.factionId));
}

interface TerritoryMember {
  factionId: string;
  x: number;
  y: number;
  obscured?: boolean;
}

type Point = [number, number];
type Placement = { x: number; y: number; elevation?: number };

export function territoryPositionsChanged(members: (TerritoryMember & { id: string })[],
  previous: Map<string, Placement>, next: Map<string, Placement>) {
  return members.some(member => {
    if (!member.factionId || member.obscured) return false;
    const before = previous.get(member.id), after = next.get(member.id);
    return before?.x !== after?.x || before?.y !== after?.y || before?.elevation !== after?.elevation;
  });
}

// Bound the span of each galaxy region even when a chain of nearby systems
// connects opposite ends of the map. Input is sorted before grouping.
const GALAXY_REGION_SPAN = 22;

function clusterPoints(points: Point[]) {
  const clusters: Point[][] = [];
  for (const point of points) {
    const cluster = clusters.find(group => group.every(other =>
      Math.hypot(point[0] - other[0], point[1] - other[1]) <= GALAXY_REGION_SPAN));
    if (cluster) cluster.push(point);
    else clusters.push([point]);
  }
  return clusters;
}

const comparePoints = (a: Point, b: Point) => a[0] - b[0] || a[1] - b[1];

function uniquePoints(points: Point[]) {
  return points.sort(comparePoints).filter((point, index) =>
    index === 0 || comparePoints(point, points[index - 1]) !== 0);
}

function convexHull(points: Point[]) {
  const cross = (o: Point, a: Point, b: Point) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Point[]) => {
    const hull: Point[] = [];
    for (const point of list) {
      while (hull.length > 1 && cross(hull[hull.length - 2], hull[hull.length - 1], point) <= 0) hull.pop();
      hull.push(point);
    }
    return hull.slice(0, -1);
  };
  return [...half(points), ...half([...points].reverse())];
}

// Display-only influence regions. Call with visibility-filtered map data.
export function buildTerritories(
  systems: TerritoryMember[],
  factions: (Pick<GalaxyFaction, "id" | "name" | "color"> & Partial<Pick<GalaxyFaction, "kind">>)[],
  { cluster = true } = {}
) {
  const members = new Map<string, Point[]>();
  for (const system of systems) {
    if (!system.factionId || system.obscured || !Number.isFinite(system.x) || !Number.isFinite(system.y)) continue;
    const points = members.get(system.factionId) ?? [];
    points.push([Math.max(0, Math.min(100, system.x)), Math.max(0, Math.min(100, system.y))]);
    members.set(system.factionId, points);
  }
  const radiusX = cluster ? 5 : 7;
  const radiusY = cluster ? 7 : 9;
  const toMap = (value: number) => Math.round(Math.max(1, Math.min(99, value)) * 100) / 100;
  const claims = factions.filter(faction => faction.kind !== "minor").flatMap(({ id, name, color }) => {
    const points = uniquePoints(members.get(id) ?? []);
    if (!points.length) return [];
    return (cluster ? clusterPoints(points) : [points]).map(region => {
      const padding = uniquePoints(region.flatMap(([x, y]) => Array.from({ length: 12 }, (_, i): Point => {
        const angle = i * Math.PI / 6;
        return [toMap(x + Math.cos(angle) * radiusX), toMap(y + Math.sin(angle) * radiusY)];
      })));
      const hull = convexHull(padding);
      return { id, name, color, hull, members: region, bounds: boundsOf(hull) };
    });
  });
  return claims.map((claim, index) => {
    const rivals = claims.filter(other => other !== claim && boundsOverlap(claim.bounds, other.bounds));
    // Partition a claim into nearest-site cells only when a rival could
    // intersect it. A rival site competes only inside its own claim.
    const caps = rivals.length ? claim.members.flatMap(site => {
      let cell = claim.hull;
      for (const other of claim.members) {
        if (other !== site) cell = clipPolygon(cell, nearerTo(site, other));
        if (!cell.length) return [];
      }
      const bounds = boundsOf(cell);
      let pieces = [cell];
      for (const rival of rivals) {
        if (!boundsOverlap(bounds, rival.bounds)) continue;
        const winsTie = claim.id < rival.id || (claim.id === rival.id && index < claims.indexOf(rival));
        pieces = pieces.flatMap(piece => {
          if (!boundsOverlap(boundsOf(piece), rival.bounds)) return [piece];
          const { outside, inside } = partitionPolygon(piece, rival.hull);
          let retained = inside;
          for (const other of rival.members) {
            if (!retained.length) break;
            if (comparePoints(site, other) !== 0) retained = clipPolygon(retained, nearerTo(site, other));
            else if (!winsTie) retained = [];
          }
          if (retained.length) return retained === inside ? [piece] : [...outside, retained];
          return outside;
        });
        if (!pieces.length) return [];
      }
      return pieces;
    }) : [claim.hull];
    const edges = outlineOf(caps);
    const bounds = caps.length ? boundsOf(caps.flat()) : claim.bounds;
    const { id, name, color, members } = claim;
    return {
      id, name, color, members, caps, edges, visible: caps.length > 0,
      get fillPath() { return caps.map(polygon => "M" + polygon.join("L") + "Z").join(""); },
      get edgePath() { return edges.map(([a, b]) => `M${a}L${b}`).join(""); },
      labelX: Math.max(12, Math.min(88, (bounds.left + bounds.right) / 2)),
      labelY: Math.max(3, bounds.top + 1)
    };
  });
}
