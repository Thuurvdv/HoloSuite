import { environmentSettings, locationSettings, markerSettings } from "./spatial-settings";
import { normalizePlanetFinish, normalizePlanetPreset, normalizePlanetPresetForShape, normalizePlanetShape } from "./planet-presets.ts";
import { normalizeTravelApprovalMode } from "./travel-approval.ts";
import { normalizeMapSounds } from "./navigation-sounds";
import type { GalaxyFaction, GalaxyLocation, GalaxyVisibility } from "./galaxy-types";
import { canAttachToOrbit, normalizeOrbit, normalizeOrbits } from "./orbits";

import { normalizeNavigation, normalizeRouteNavigation, normalizeWaypoints } from "./navigation-model";

export const GALAXY_SCHEMA_VERSION = 4;
export const SYSTEM_TYPES = ["core", "colony", "frontier", "ruins", "restricted", "unknown"];
export const OBJECT_KINDS = ["star", "planet", "moon", "station", "asteroid", "anomaly", "black-hole", "other"];
export const SYSTEM_STATUSES = ["undiscovered", "known", "visited", "danger", "locked"];
export const ROUTE_TYPES = ["safe", "dangerous", "restricted", "smuggler", "unknown"];
export const VISIBILITIES = ["gm", "players"];
export const OBJECT_VISIBILITIES = ["inherit", ...VISIBILITIES];
export const ICON_STYLE_OPTIONS = [
  { value: "planet", label: "Planet" }, { value: "terrestrial", label: "Terrestrial" },
  { value: "gas-giant", label: "Gas Giant" }, { value: "ice-world", label: "Ice World" },
  { value: "volcanic", label: "Volcanic" }, { value: "artificial", label: "Artificial / Machine World" },
  { value: "ringed", label: "Ringed" }, { value: "star", label: "Star" },
  { value: "black-hole", label: "Black Hole" }, { value: "station", label: "Space Station" },
  { value: "diamond", label: "Diamond" }, { value: "void", label: "Void" }
];
export const ICON_STYLES = ICON_STYLE_OPTIONS.map((option) => option.value);
// Every built-in marker style has animated layers; custom marker images do not.
export const ANIMATED_CELESTIAL_STYLES = ICON_STYLES;
export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 10;
export const TRAVEL_ANIMATION_MS = 2400;
export const TRAVEL_REQUEST_TIMEOUT_MS = 60_000;

export function randomId(prefix = "gmf") { return `${prefix}-${foundry.utils.randomID(10)}`; }
export function normalizeVisibility(value: unknown, fallback = "players") {
  const safeFallback = VISIBILITIES.includes(fallback) ? fallback : "players";
  return (VISIBILITIES.includes(value as string) ? value : safeFallback) as GalaxyVisibility;
}
export function normalizeObjectVisibility(value: unknown) { return OBJECT_VISIBILITIES.includes(value as string) ? String(value) : "inherit"; }
export function normalizeColor(value: unknown) { return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : "#58d8ff"; }
export function normalizeOptionalColor(value: unknown) { return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : ""; }
export function normalizeNumber(value: unknown, fallback = 0) { const numeric = Number(value); return Number.isFinite(numeric) ? numeric : fallback; }
export function normalizeIdList(value: unknown) { const values = Array.isArray(value) ? value : value ? [value] : []; return [...new Set(values.map((id) => String(id).trim()).filter(Boolean))]; }
export function clamp(value: number, min: number, max: number) { return Math.min(max, Math.max(min, value)); }

function normalizeVector3(value: unknown, fallback: [number, number, number]): [number, number, number] {
  if (!Array.isArray(value) || value.length < 3) return [...fallback];
  return value.slice(0, 3).map((component, index) => clamp(normalizeNumber(component, fallback[index]), -2.5, 2.5)) as [number, number, number];
}

export function normalizePlanetLocation(location: any = {}) {
  const normal = normalizeVector3(location.normal, [0, 0, 1]);
  const length = Math.hypot(...normal) || 1;
  return {
    id: String(location.id || randomId("location")), sceneId: String(location.sceneId || "").trim(),
    shape: normalizePlanetShape(location.shape), position: normalizeVector3(location.position, [0, 0, 1]),
    normal: normal.map(component => component / length) as [number, number, number], surfaceVersion: 1
  };
}

export function normalizePlanetLocations(value: unknown) {
  const seen = new Set<string>();
  return (Array.isArray(value) ? value : []).slice(0, 64).map(normalizePlanetLocation).filter(location => {
    const key = `${location.sceneId}:${location.shape}`;
    if (!location.sceneId || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function inferObjectKind(value: any = {}) {
  if (OBJECT_KINDS.includes(value.kind)) return value.kind;
  if (value.type === "station" || value.iconStyle === "station") return "station";
  if (value.type === "anomaly") return "anomaly";
  if (value.iconStyle === "star") return "star";
  if (value.iconStyle === "black-hole") return "black-hole";
  if (value.planetShape === "asteroid") return "asteroid";
  if (["planet", "terrestrial", "gas-giant", "ice-world", "volcanic", "artificial", "ringed"].includes(value.iconStyle)) return "planet";
  return "other";
}

export function normalizeLocation(object: any = {}): GalaxyLocation {
  const sceneIds = normalizeIdList(object.sceneIds === undefined ? object.sceneId : object.sceneIds);
  const planetTexture = String(object.planetTexture || "").trim();
  const planetShape = normalizePlanetShape(object.planetShape);
  const requestedPlanetPreset = normalizePlanetPreset(object.planetPreset);
  const compatiblePlanetPreset = normalizePlanetPresetForShape(requestedPlanetPreset, planetShape);
  const planetPreset = planetTexture && !["none", "color"].includes(compatiblePlanetPreset) ? "custom" : compatiblePlanetPreset;
  const kind = inferObjectKind(object);
  const orbits = normalizeOrbits(object.orbits);
  const orbit = normalizeOrbit(object.orbit);
  const normalized: any = {
    id: String(object.id || randomId("object")), name: String(object.name || "Unnamed Object"), kind,
    x: clamp(normalizeNumber(object.x, 50), 0, 100), y: clamp(normalizeNumber(object.y, 50), 0, 100),
    status: SYSTEM_STATUSES.includes(object.status) ? object.status : "known",
    visibility: normalizeObjectVisibility(object.visibility), factionId: String(object.factionId || ""),
    description: String(object.description || ""), image: String(object.image || ""), sceneIds,
    planetLocations: normalizePlanetLocations(object.planetLocations).filter(location => sceneIds.includes(location.sceneId)),
    journalId: String(object.journalId || ""), notes: String(object.notes || "").trim(),
    ...locationSettings(object),
    iconColor: normalizeOptionalColor(object.iconColor), iconSize: clamp(normalizeNumber(object.iconSize, 28), 18, 56),
    markerImage: String(object.markerImage || "").trim(),
    iconStyle: ICON_STYLES.includes(object.iconStyle) ? object.iconStyle : kind === "star" ? "star" : kind === "station" ? "station" : "planet",
    pulse: object.pulse !== false, planetPreset, planetShape,
    planetFinish: normalizePlanetFinish(object.planetFinish),
    planetTexture, planetColor: normalizeOptionalColor(object.planetColor) || "#58d8ff",
    ...(orbits.length ? { orbits } : {}),
    ...(orbit ? { orbit } : {})
  };
  return normalized;
}

// Kept as an API alias so existing worlds and integrations do not need to
// change their stored `objects` schema while the UI uses Location terminology.
export const normalizeSystemObject = normalizeLocation;

export function normalizeSystem(system: any = {}) {
  const objects = Array.isArray(system.objects) ? system.objects.map(normalizeLocation) : [];
  const invalidOrbits = objects.filter((object: GalaxyLocation) =>
    object.orbit && !canAttachToOrbit(objects, object.id, object.orbit));
  for (const object of invalidOrbits) delete object.orbit;
  const objectIds = new Set(objects.map((object: any) => object.id));
  const routes = (Array.isArray(system.routes) ? system.routes : []).map(normalizeRoute)
    .filter(route => route.fromSystemId !== route.toSystemId && objectIds.has(route.fromSystemId) && objectIds.has(route.toSystemId));
  const primaryObjectId = objects.some((object: any) => object.id === system.primaryObjectId) ? String(system.primaryObjectId) : objects[0]?.id ?? "";
  // Old 1.x API callers read these fields straight off the system. The real data
  // lives on the objects; drop these once nothing reads them anymore.
  const primary = objects.find((object: any) => object.id === primaryObjectId) ?? normalizeLocation(system);
  const normalized: any = {
    id: String(system.id || randomId("system")), name: String(system.name || "Unnamed System"),
    x: clamp(normalizeNumber(system.x, 50), 0, 100), y: clamp(normalizeNumber(system.y, 50), 0, 100),
    type: SYSTEM_TYPES.includes(system.type) ? system.type : "unknown", factionId: String(system.factionId || ""),
    status: SYSTEM_STATUSES.includes(system.status) ? system.status : "known", description: String(system.description || ""),
    visibility: normalizeVisibility(system.visibility, "players"), notes: String(system.notes || "").trim(),
    ...markerSettings(system), ...environmentSettings(system, true),
    backgroundImage: String(system.backgroundImage || "").trim(),
    iconColor: normalizeOptionalColor(system.iconColor), iconSize: clamp(normalizeNumber(system.iconSize, 30), 18, 56),
    markerImage: String(system.markerImage || "").trim(),
    iconStyle: ICON_STYLES.includes(system.iconStyle) ? system.iconStyle : "star", pulse: system.pulse !== false,
    primaryObjectId, objects, routes, navigation: normalizeNavigation(system.navigation)
  };
  for (const [key, value] of Object.entries({
    image: primary.image, sceneIds: [...primary.sceneIds], planetLocations: [...primary.planetLocations], journalId: primary.journalId,
    planetPreset: primary.planetPreset, planetShape: primary.planetShape,
    planetFinish: primary.planetFinish,
    planetTexture: primary.planetTexture, planetColor: primary.planetColor
  })) Object.defineProperty(normalized, key, { value, enumerable: false, configurable: true });
  return normalized;
}

export function normalizeRoute(route: any = {}) {
  return { id: String(route.id || randomId("route")), fromSystemId: String(route.fromSystemId || ""), toSystemId: String(route.toSystemId || ""),
    ...(typeof route.name === "string" && route.name.trim() ? { name: route.name.trim().slice(0, 100) } : {}),
    type: ROUTE_TYPES.includes(route.type) ? route.type : "unknown", travelTime: String(route.travelTime || ""),
    fuelCost: normalizeNumber(route.fuelCost, 0), visibility: normalizeVisibility(route.visibility, "players"), notes: String(route.notes || ""),
    ...normalizeRouteNavigation(route) };
}
export function isFactionPercent(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100;
}

export function normalizeFaction(faction: Partial<GalaxyFaction> = {}): GalaxyFaction {
  const kind = faction.kind === "minor" ? "minor" : "major";
  const systemProminence = Object.fromEntries(Object.entries(faction.systemProminence ?? {})
    .filter(([, value]) => typeof value === "string" && value && value !== "Unrated"));
  return {
    ...faction,
    id: String(faction.id || randomId("faction")),
    name: String(faction.name || "Unaffiliated"),
    color: normalizeColor(faction.color),
    description: String(faction.description || ""),
    visibility: normalizeVisibility(faction.visibility, "players"),
    emblem: String(faction.emblem || "").trim(),
    tagline: String(faction.tagline || "").trim(),
    type: String(faction.type || "").trim(),
    headquartersSystemId: String(faction.headquartersSystemId || ""),
    gmNotes: String(faction.gmNotes || ""),
    kind,
    parentFactionId: kind === "minor" ? String(faction.parentFactionId || "") : "",
    prominence: typeof faction.prominence === "string" && faction.prominence ? faction.prominence : "Unrated",
    systemProminence,
    prominencePercent: isFactionPercent(faction.prominencePercent) ? faction.prominencePercent : null,
    systemProminencePercent: Object.fromEntries(Object.entries(faction.systemProminencePercent ?? {})
      .filter(([, value]) => isFactionPercent(value))),
    reputation: typeof faction.reputation === "string" && faction.reputation ? faction.reputation : "Neutral",
    reputationPercent: isFactionPercent(faction.reputationPercent) ? faction.reputationPercent : null
  };
}

function getDefaultSystemId(map: any = {}) {
  return `${String(map.id || "galaxy")}-system-1`;
}

function migrateLegacyEntity(legacy: any = {}) {
  const objectId = String(legacy.id || legacy.objectId || randomId("object"));
  const kind = inferObjectKind(legacy);
  return {
    ...legacy, id: objectId, name: String(legacy.name || "Unnamed Location"), kind, x: legacy.x, y: legacy.y,
    visibility: legacy.visibility,
    iconColor: legacy.iconColor, iconSize: legacy.iconSize,
    iconStyle: legacy.iconStyle === "planet" && kind !== "planet" ? (kind === "station" ? "station" : kind === "star" ? "star" : "diamond") : legacy.iconStyle,
    pulse: legacy.pulse
  };
}

function createDefaultSystem(map: any, objects: any[], currentObjectId = "", id = getDefaultSystemId(map), routes: any[] = []) {
  const primaryObjectId = objects.some(object => object.id === currentObjectId) ? currentObjectId : objects[0]?.id ?? "";
  return {
    id, name: "System 1", x: 50, y: 50, type: "core", factionId: "", status: "known",
    description: "", visibility: normalizeVisibility(map.visibility, "players"), notes: "",
    iconColor: "", iconSize: 30, iconStyle: "star", pulse: true, primaryObjectId, objects, routes
  };
}

function migrateSchema1Map(map: any, version: number) {
  const legacySystems = Array.isArray(map.systems) ? map.systems : [];
  const objects = legacySystems.map(migrateLegacyEntity);
  const currentObjectId = String(map.currentSystemId || objects[0]?.id || "");
  const defaultSystem = createDefaultSystem(map, objects, currentObjectId, getDefaultSystemId(map), Array.isArray(map.routes) ? map.routes : []);
  return {
    ...map, schemaVersion: GALAXY_SCHEMA_VERSION, migratedFromSchema: version,
    systems: [defaultSystem], routes: [],
    currentLocation: { systemId: defaultSystem.id, objectId: defaultSystem.primaryObjectId },
    currentSystemId: defaultSystem.id
  };
}

function isGeneratedSchema2Wrapper(system: any) {
  return Boolean(system?.id && system?.primaryObjectId === `${system.id}-object`
    && Array.isArray(system.objects) && system.objects.some((object: any) => object.id === system.primaryObjectId));
}

function migrateSchema2Map(map: any) {
  const sourceSystems = Array.isArray(map.systems) ? map.systems : [];
  const wrappers = sourceSystems.filter(isGeneratedSchema2Wrapper);
  const retainedSystems = sourceSystems.filter(system => !isGeneratedSchema2Wrapper(system));
  if (!wrappers.length && sourceSystems.length) return { ...map, schemaVersion: GALAXY_SCHEMA_VERSION };

  const retainedIds = new Set(retainedSystems.map(system => String(system.id)));
  let defaultSystemId = getDefaultSystemId(map);
  if (retainedIds.has(defaultSystemId)) defaultSystemId = `${defaultSystemId}-legacy`;
  const collapsedIds = new Set(wrappers.map(system => String(system.id)));
  const wrapperObjectIds = new Map(wrappers.map(system => [String(system.id), String(system.primaryObjectId)]));
  const objects = wrappers.flatMap(system => (system.objects ?? []).map((object: any) => {
    const primary = object.id === system.primaryObjectId;
    return {
      ...object,
      x: primary ? system.x : object.x,
      y: primary ? system.y : object.y,
      visibility: object.visibility === "inherit" ? system.visibility : object.visibility,
      factionId: object.factionId || system.factionId || ""
    };
  }));
  const previousCurrentSystemId = String(map.currentLocation?.systemId || map.currentSystemId || "");
  const previousWrapper = wrappers.find(system => system.id === previousCurrentSystemId);
  const currentObjectId = String(map.currentLocation?.objectId || previousWrapper?.primaryObjectId || objects[0]?.id || "");
  const sourceRoutes = Array.isArray(map.routes) ? map.routes : [];
  const entityRoutes = sourceRoutes.filter(route => collapsedIds.has(String(route.fromSystemId)) && collapsedIds.has(String(route.toSystemId)))
    .map(route => ({ ...route, fromSystemId: wrapperObjectIds.get(String(route.fromSystemId)), toSystemId: wrapperObjectIds.get(String(route.toSystemId)) }));
  const defaultSystem = createDefaultSystem(map, objects, currentObjectId, defaultSystemId, entityRoutes);
  const systems = [defaultSystem, ...retainedSystems];
  const validSystemIds = new Set(systems.map(system => String(system.id)));
  const seenRoutes = new Set<string>();
  const routes = sourceRoutes.filter(route => !(collapsedIds.has(String(route.fromSystemId)) && collapsedIds.has(String(route.toSystemId)))).map(route => ({
    ...route,
    fromSystemId: collapsedIds.has(String(route.fromSystemId)) ? defaultSystemId : route.fromSystemId,
    toSystemId: collapsedIds.has(String(route.toSystemId)) ? defaultSystemId : route.toSystemId
  })).filter(route => {
    if (route.fromSystemId === route.toSystemId || !validSystemIds.has(String(route.fromSystemId)) || !validSystemIds.has(String(route.toSystemId))) return false;
    const key = [route.fromSystemId, route.toSystemId].sort().join(":");
    if (seenRoutes.has(key)) return false;
    seenRoutes.add(key);
    return true;
  });
  const currentSystemId = collapsedIds.has(previousCurrentSystemId) || !validSystemIds.has(previousCurrentSystemId)
    ? defaultSystemId : previousCurrentSystemId;
  return {
    ...map, schemaVersion: GALAXY_SCHEMA_VERSION, migratedFromSchema: 2, systems, routes,
    currentLocation: { systemId: currentSystemId, objectId: currentSystemId === defaultSystemId ? defaultSystem.primaryObjectId : map.currentLocation?.objectId ?? "" },
    currentSystemId
  };
}

export function migrateMap(map: any = {}) {
  const version = Number(map.schemaVersion) || 1;
  if (version > GALAXY_SCHEMA_VERSION) throw new Error(`Galaxy Map schema ${version} is newer than supported schema ${GALAXY_SCHEMA_VERSION}.`);
  if (version >= 3) return { ...map, schemaVersion: GALAXY_SCHEMA_VERSION };
  if (version < 2) return migrateSchema1Map(map, version);
  return migrateSchema2Map(map);
}

export function normalizeMap(input: any = {}) {
  const map = migrateMap(input);
  const systems = Array.isArray(map.systems) ? map.systems.map(normalizeSystem) : [];
  const routes = Array.isArray(map.routes) ? map.routes.map(normalizeRoute) : [];
  const factions: GalaxyFaction[] = Array.isArray(map.factions) ? map.factions.filter(faction => faction && typeof faction === "object").map(normalizeFaction) : [];
  const majorFactionIds = new Set(factions.filter(faction => faction.kind === "major").map(faction => faction.id));
  const systemIds = new Set(systems.map(system => system.id));
  for (const faction of factions) {
    if (!majorFactionIds.has(faction.parentFactionId) || faction.parentFactionId === faction.id) faction.parentFactionId = "";
    faction.systemProminence = Object.fromEntries(Object.entries(faction.systemProminence).filter(([id]) => systemIds.has(id)));
    faction.systemProminencePercent = Object.fromEntries(Object.entries(faction.systemProminencePercent).filter(([id]) => systemIds.has(id)));
  }
  const saved = map.currentLocation?.encounter;
  const encounter = saved && Number.isInteger(saved.step) && saved.step > 0 && Number.isInteger(saved.q) && Number.isInteger(saved.r)
    && Number.isFinite(saved.x) && Number.isFinite(saved.y) && saved.origin && saved.destination && saved.requestId
    && (!map.currentLocation.systemId || systemIds.has(map.currentLocation.systemId))
    ? { step: saved.step, q: saved.q, r: saved.r, x: saved.x, y: saved.y, player: saved.player === true,
      origin: String(saved.origin), destination: String(saved.destination), requestId: String(saved.requestId),
      itinerary: String(saved.itinerary), course: {
        routeId: String(saved.course?.routeId || ""), profileId: String(saved.course?.profileId || "default"),
        strategy: saved.course?.strategy || "direct", waypoints: normalizeWaypoints(saved.course?.waypoints)
      } } : undefined;
  const requestedSystemId = String(map.currentLocation?.systemId || map.currentSystemId || systems[0]?.id || "");
  const currentSystemId = systems.some((system: any) => system.id === requestedSystemId) ? requestedSystemId : systems[0]?.id ?? "";
  const currentSystem = systems.find((system: any) => system.id === currentSystemId);
  const requestedObjectId = String(map.currentLocation?.objectId || "");
  const currentObjectId = currentSystem?.objects.some((object: any) => object.id === requestedObjectId) ? requestedObjectId : currentSystem?.primaryObjectId ?? "";
  return {
    ...environmentSettings(map),
    schemaVersion: GALAXY_SCHEMA_VERSION, id: String(map.id || randomId("map")), title: String(map.title || "Untitled Galaxy Map"),
    subtitle: String(map.subtitle || ""), description: String(map.description || ""), backgroundImage: String(map.backgroundImage || ""),
    visibility: normalizeVisibility(map.visibility, "players"), travelApprovalMode: normalizeTravelApprovalMode(map.travelApprovalMode),
    currentLocation: encounter ? { systemId: String(map.currentLocation.systemId || ""), objectId: "", encounter }
      : { systemId: currentSystemId, objectId: currentObjectId },
    currentSystemId: encounter ? String(map.currentLocation.systemId || "") : currentSystemId, systems, routes, factions,
    navigation: normalizeNavigation(map.navigation), sounds: normalizeMapSounds(map.sounds)
  };
}

export function getEffectiveObjectVisibility(system: any, object: any) { return object?.visibility === "inherit" ? system?.visibility ?? "gm" : object?.visibility ?? "gm"; }
