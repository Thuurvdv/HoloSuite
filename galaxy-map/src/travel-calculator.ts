import { getEffectiveObjectVisibility } from "./galaxy-model";
import { hexCenter, hexDistance, hexKey, hexPath, isMapHex, isMapPoint, toHex, type Hex, type Point } from "./hex-grid";
import type { GalaxyRoute } from "./galaxy-types";
import { MAX_WAYPOINTS, type HexSector, type Navigation, type TravelProfile } from "./navigation-model";
import { createOrbitLayout } from "./orbits";
import { findHexPath, MAX_TRAVEL_STEPS } from "./travel-pathfinding";

export type CourseStrategy = "direct" | "shortest" | "fuel" | "fastest";
export interface Course {
  routeId?: string;
  profileId?: string;
  strategy?: CourseStrategy;
  waypoints?: Point[];
}
export interface TravelQuote {
  path: Hex[];
  points: Point[];
  distance: number;
  fuel: number;
  hours: number | null;
  steps: number;
  travelTime: string;
  routeType: string;
  distanceUnit: string;
  fuelLabel: string;
  hex: boolean;
  manual: boolean;
  timeUnit: TravelProfile["timeUnit"];
}
export const HOURS_PER_UNIT = { minutes: 1 / 60, hours: 1, days: 24 };

interface QuoteOptions {
  objects?: any[];
  player?: boolean;
  approvedPath?: Hex[];
  onUnavailable?: (message: string) => void;
}

function visibleSector(sector: HexSector | undefined, player?: boolean) {
  return player && sector?.visibility !== "players" ? undefined : sector;
}

export function entryCost(distance: number, profile: TravelProfile, sector?: HexSector) {
  return {
    fuel: distance * profile.fuelRate * (sector?.fuelMultiplier ?? 1) + (sector?.extraFuel ?? 0),
    hours: distance / profile.speed * HOURS_PER_UNIT[profile.timeUnit] * (sector?.timeMultiplier ?? 1) + (sector?.extraHours ?? 0)
  };
}

export function calculatePath(path: Hex[], navigation: Navigation, profile: TravelProfile, route?: GalaxyRoute,
  { player, onUnavailable }: QuoteOptions = {}) {
  let fuel = 0, hours = 0;
  if (!path.length || path.length > MAX_TRAVEL_STEPS + 1) return null;
  for (let index = 0; index < path.length; index++) {
    if (!isMapHex(path[index], navigation.grid)) return null;
    if (!index) continue;
    if (hexDistance(path[index - 1], path[index]) !== 1) return null;
    const sector = visibleSector(navigation.sectors[hexKey(path[index])], player);
    if (sector?.blocked) {
      onUnavailable?.("This course crosses a blocked sector.");
      return null;
    }
    const cost = entryCost(navigation.grid.distance, profile, sector);
    fuel += cost.fuel;
    hours += cost.hours;
  }
  if (route?.calculation === "modified") {
    fuel *= route.fuelMultiplier;
    hours *= route.timeMultiplier;
  }
  const steps = path.length - 1;
  const distance = steps * navigation.grid.distance;
  return [fuel, hours, distance].every(value => Number.isFinite(value) && value >= 0)
    ? { fuel, hours, steps, distance } : null;
}

/** Fuel burned from the start of a trip up to one of its steps. A fixed price is spread evenly over the hexes. */
export function fuelToStep(owner: any, quote: TravelQuote, course: Course, step: number) {
  if (step <= 0) return 0;
  if (step >= quote.steps) return quote.fuel;
  if (quote.manual) return quote.fuel * step / quote.steps;
  const { profiles }: Navigation = owner.navigation;
  const route = owner.routes?.find((candidate: GalaxyRoute) => candidate.id === course.routeId);
  const profile = profiles.find(profile => profile.id === (route?.profileId ?? course.profileId ?? "default")) ?? profiles[0];
  return calculatePath(quote.path.slice(0, step + 1), owner.navigation, profile, route)?.fuel ?? 0;
}

export function formatEstimate(quote: TravelQuote) {
  const format = (number: number) => new Intl.NumberFormat(undefined, { maximumSignificantDigits: 7 }).format(number);
  const distance = quote.hex ? `${format(quote.steps)} ${quote.steps === 1 ? "sector" : "sectors"} · ` : "";
  const time = quote.hours === null ? quote.travelTime || "Unknown time" : `${format(quote.hours / HOURS_PER_UNIT[quote.timeUnit])} ${quote.timeUnit}`;
  return `${distance}${format(quote.fuel)} ${quote.fuelLabel} · ${time}`;
}

export function routeConnects(route: GalaxyRoute, fromId: string, toId: string) {
  return (route.fromSystemId === fromId && route.toSystemId === toId)
    || (route.toSystemId === fromId && route.fromSystemId === toId);
}

export function referencePositions(owner: any, objects: any[] | undefined) {
  return objects ? createOrbitLayout(objects).positions(owner.navigation.grid.aspect, 0, false) : new Map<string, Point>();
}

export function routePoints(route: GalaxyRoute, from: Point, to: Point, reverse = false) {
  return [{ x: from.x, y: from.y }, ...(reverse ? [...route.waypoints].reverse() : route.waypoints), { x: to.x, y: to.y }];
}

export function quoteTravel(owner: any, from: any, to: any, course: Course, options: QuoteOptions = {}): TravelQuote | null {
  function unavailable(message: string) {
    options.onUnavailable?.(message);
    return null;
  }
  if (!from || !to || from.id === to.id) return null;
  const nav: Navigation = owner.navigation;
  const grid = nav.grid;
  const route = course.routeId ? owner.routes.find((candidate: GalaxyRoute) => candidate.id === course.routeId
    && routeConnects(candidate, from.id, to.id) && (!options.player || candidate.visibility === "players")) as GalaxyRoute | undefined : undefined;
  if ((course.routeId && !route) || (!route && (!grid.enabled || nav.mode === "classic")))
    return unavailable("No saved route is available for this journey.");
  const manual = route?.calculation === "manual";
  if (!grid.enabled && !manual) return unavailable("Enable grid features to calculate travel costs.");
  const profile = nav.profiles.find(profile => profile.id === (route?.profileId ?? course.profileId ?? "default"));
  if (!profile && !manual) return unavailable("The selected ship profile is missing.");
  const activeProfile = profile ?? nav.profiles[0];
  const base = {
    manual, hex: grid.enabled, fuelLabel: manual ? "fuel" : activeProfile.fuelLabel, timeUnit: activeProfile.timeUnit,
    distanceUnit: grid.unit, routeType: route?.type ?? "Hex course", travelTime: manual ? route!.travelTime : ""
  };
  if (!grid.enabled) {
    return { ...base, path: [], points: routePoints(route!, from, to, route!.fromSystemId !== from.id),
      steps: 0, distance: 0, fuel: route!.fuelCost, hours: null };
  }

  const references = referencePositions(owner, options.objects);
  const source = references.get(from.id) ?? { x: from.x, y: from.y };
  const target = references.get(to.id) ?? { x: to.x, y: to.y };
  const waypointValues = course.waypoints ?? [];
  if (!Array.isArray(waypointValues) || waypointValues.length > MAX_WAYPOINTS
    || waypointValues.some(point => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y) || !isMapPoint(point))) return null;
  const points = route ? routePoints(route, source, target, route.fromSystemId !== from.id) : [source, ...waypointValues.map(({x, y}) => ({x, y})), target];
  const stops = points.map(point => {
    // An authored orbit can extend beyond the chart. Use the nearest chart edge.
    return toHex({ x: Math.max(0, Math.min(100, point.x)), y: Math.max(0, Math.min(100, point.y)) }, grid);
  });
  const direct = !!route || !course.strategy || course.strategy === "direct";
  const path = options.approvedPath?.slice() ?? [];
  if (!options.approvedPath) {
    if (direct) path.push(...hexPath(stops));
    else {
      if (!["shortest", "fuel", "fastest"].includes(course.strategy)) return null;
      path.push(stops[0]);
      const enter = (key: string) => {
        const sector = visibleSector(nav.sectors[key], options.player);
        if (sector?.blocked) return Infinity;
        const cost = entryCost(grid.distance, activeProfile, sector);
        return course.strategy === "fuel" ? cost.fuel : course.strategy === "fastest" ? cost.hours : 1;
      };
      for (let index = 1; index < stops.length; index++) {
        const segment = findHexPath(stops[index - 1], stops[index], grid, enter);
        if (!segment || path.length + segment.length - 1 > MAX_TRAVEL_STEPS + 1) return null;
        path.push(...segment.slice(1));
      }
    }
  }
  if (!path.length || hexKey(path[0]) !== hexKey(stops[0]) || hexKey(path.at(-1)!) !== hexKey(stops.at(-1)!)) return null;
  const costs = calculatePath(path, nav, activeProfile, route, options);
  if (!costs) return null;
  // Charge for hex crossings separately from the precise line the ship follows.
  const vertices = [source];
  if (direct) vertices.push(...points.slice(1));
  else {
    let index = 0;
    for (let stop = 1; stop < stops.length; stop++) {
      while (index < path.length && hexKey(path[index]) !== hexKey(stops[stop])) {
        index++;
        if (index < path.length && hexKey(path[index]) !== hexKey(stops[stop])) vertices.push(hexCenter(path[index], grid));
      }
      if (index === path.length) return null;
      vertices.push(points[stop]);
    }
  }
  return {
    ...base, ...costs, path, points: vertices,
    fuel: manual ? route!.fuelCost : costs.fuel, hours: manual ? null : costs.hours
  };
}

export function travelScope(map: any, systemId: string, destinationId: string, player: boolean) {
  if (map.currentLocation?.encounter) return null;
  const system = systemId ? map.systems.find((candidate: any) => candidate.id === systemId) : null;
  if (systemId && (!system || map.currentLocation.systemId !== systemId)) return null;
  const owner = system ?? map;
  const markers = system?.objects ?? map.systems;
  const from = markers.find((marker: any) => marker.id === (system ? map.currentLocation.objectId : map.currentSystemId));
  const to = markers.find((marker: any) => marker.id === destinationId);
  if (!from || !to || from.id === to.id) return null;
  const visible = (marker: any) => (system ? getEffectiveObjectVisibility(system, marker) : marker.visibility) === "players";
  if (player && (map.visibility !== "players" || (system && system.visibility !== "players") || !visible(from) || !visible(to))) return null;
  // Resolve only the orbit anchors the player can see for a known-information quote.
  const objects = system ? markers.filter((marker: any) => !player || visible(marker)) : undefined;
  return { owner, from, to, objects, player };
}

export function quoteSignature(quote: TravelQuote) {
  return JSON.stringify([quote.path.map(hexKey), quote.distance, quote.distanceUnit, quote.fuel,
    quote.fuelLabel, quote.hours, quote.timeUnit, quote.travelTime, quote.routeType, quote.manual, quote.hex]);
}
