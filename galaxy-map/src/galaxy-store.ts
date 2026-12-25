import { playMapSound } from "./navigation-sounds";
import { environmentSettings } from "./spatial-settings";
import {
  OBJECT_VISIBILITIES,
  clamp,
  normalizeFaction,
  normalizeMap,
  normalizeNumber,
  normalizePlanetLocation,
  normalizeRoute,
  normalizeSystem,
  normalizeSystemObject,
  randomId
} from "./galaxy-model";
import type { GalaxyFaction } from "./galaxy-types";
import { MODULE_ID, SETTING_MAPS, SOCKET_NAME } from "./constants";
import { downloadJson, slugify } from "./dom-utils";
import { canAttachToOrbit, createOrbitLayout, DEFAULT_ORBIT_ASPECT, detachFromOrbit, orbitAngle, orbitTime } from "./orbits";

import { gridGeometry, hexKey, isMapHex, parseHex, snapPoint } from "./hex-grid";
import { needsSectorReset, normalizeNavigation, type HexSector, type Navigation } from "./navigation-model";

declare const foundry: any;
declare const game: any;

interface StoreDependencies {
  notifyError: (message: string) => void;
  notifyInfo: (message: string) => void;
  requireGM: (action?: string) => boolean;
  refreshOpenApps: (mapId?: string | null) => unknown;
  closeOpenMap: (mapId: string) => unknown;
  getOpenMapViews: (mapId: string) => any[];
}

export function createGalaxyStore(deps: StoreDependencies) {
  const { notifyError, notifyInfo, requireGM, refreshOpenApps, closeOpenMap, getOpenMapViews } = deps;
  const clone = (data: any) => foundry.utils.deepClone(data);
  const emitRefresh = (mapId: string) => game.socket.emit(SOCKET_NAME, { action: "refresh", mapId });

  function getMapStore() {
    return clone(game.settings.get(MODULE_ID, SETTING_MAPS) ?? {});
  }

  async function saveMapStore(maps: any) {
    if (!requireGM("save galaxy map data")) return maps;
    await game.settings.set(MODULE_ID, SETTING_MAPS, maps ?? {});
    return maps;
  }

  function getRawMap(mapId: string) {
    const map = game.settings.get(MODULE_ID, SETTING_MAPS)?.[mapId];
    return map ? clone(map) : null;
  }

  async function persistMap(maps: any, mapId: string, { refresh = true } = {}) {
    maps[mapId] = normalizeMap(maps[mapId]);
    await saveMapStore(maps);
    if (refresh) refreshOpenApps(mapId);
    emitRefresh(mapId);
    return maps[mapId];
  }

  async function createMap(mapData: any = {}) {
    if (!requireGM("create galaxy maps")) return null;
    const maps = getMapStore();
    const map = normalizeMap(mapData);
    maps[map.id] = map;
    await saveMapStore(maps);
    refreshOpenApps(map.id);
    return clone(map);
  }

  async function updateMap(mapId: string, mapData: any = {}) {
    if (!requireGM("update galaxy maps")) return null;
    const maps = getMapStore();
    if (!maps[mapId]) {
      notifyError(`Map "${mapId}" was not found.`);
      return null;
    }
    const previous = normalizeMap(maps[mapId]);
    const normalized = normalizeMap({ ...mapData, id: mapId, navigation: mapData.navigation ?? previous.navigation });
    if (needsSectorReset(previous.navigation, normalized.navigation)) {
      if (mapData.confirmedGridGeometry !== gridGeometry(previous.navigation.grid)) {
        notifyError("Confirm the geometry change in Edit Galaxy to reset its sectors.");
        return null;
      }
      normalized.navigation.sectors = {};
    }
    const previousSystems = new Map(previous.systems.map(system => [system.id, system.navigation]));
    const editedSystems = new Set((Array.isArray(mapData.systems) ? mapData.systems : [])
      .filter(system => system?.navigation).map(system => String(system.id)));
    for (const system of normalized.systems) {
      const current = previousSystems.get(system.id) as Navigation | undefined;
      if (!current) continue;
      if (!editedSystems.has(system.id)) system.navigation = current;
      if (needsSectorReset(current, system.navigation)) {
        notifyError("Confirm the geometry change in Edit System to reset its sectors.");
        return null;
      }
    }
    maps[mapId] = normalized;
    await saveMapStore(maps);
    refreshOpenApps(mapId);
    return clone(normalized);
  }

  function updateNavigation(previous: Navigation, changes: any) {
    const next = normalizeNavigation({ ...previous, ...changes.navigation,
      grid: { ...previous.grid, ...changes.navigation?.grid }, sectors: previous.sectors });
    if (needsSectorReset(previous, next)) {
      if (changes.confirmedGridGeometry !== gridGeometry(previous.grid)) {
        notifyError("The grid geometry changed. Reopen the editor before resetting sectors.");
        return null;
      }
      next.sectors = {};
    }
    return next;
  }

  let sectorWrites: Promise<unknown> = Promise.resolve();

  function editSectors(mapId: string, systemId: string, geometry: string, keys: string[], patch: object | null) {
    const write = sectorWrites.then(() => commitSectors(mapId, systemId, geometry, keys, patch));
    sectorWrites = write.catch(() => undefined);
    return write;
  }

  async function commitSectors(mapId: string, systemId: string, geometry: string, keys: string[], patch: object | null) {
    if (!requireGM("edit map sectors")) return null;
    const maps = getMapStore();
    if (!maps[mapId]) return null;
    const map = normalizeMap(maps[mapId]);
    const navigation = (systemId ? map.systems.find(system => system.id === systemId) : map)?.navigation;
    if (!navigation?.grid.enabled || gridGeometry(navigation.grid) !== geometry) {
      notifyError("The grid changed. Select the sectors again.");
      return null;
    }
    for (const key of keys) {
      const hex = parseHex(key);
      if (!hex || !isMapHex(hex, navigation.grid)) continue;
      const canonical = hexKey(hex);
      if (patch) navigation.sectors[canonical] = { ...navigation.sectors[canonical], ...patch };
      else delete navigation.sectors[canonical];
    }
    maps[mapId] = map;
    return persistMap(maps, mapId);
  }

  async function updateMapMetadata(mapId: string, metadata: any = {}) {
    const map = getRawMap(mapId);
    if (!requireGM("update galaxy map metadata") || !map) {
      if (!map) notifyError(`Map "${mapId}" was not found.`);
      return null;
    }
    const navigation = updateNavigation(normalizeNavigation(map.navigation), metadata);
    if (!navigation) return null;
    return updateMap(mapId, { ...map, navigation, confirmedGridGeometry: metadata.confirmedGridGeometry, title: metadata.title, subtitle: metadata.subtitle, description: metadata.description,
      ...environmentSettings({ ...map, ...metadata }), sounds: metadata.sounds ?? map.sounds,
      backgroundImage: metadata.backgroundImage, visibility: metadata.visibility, travelApprovalMode: metadata.travelApprovalMode });
  }

  async function deleteMap(mapId: string) {
    if (!requireGM("delete galaxy maps")) return false;
    const maps = getMapStore();
    if (!maps[mapId]) return false;
    delete maps[mapId];
    await saveMapStore(maps);
    closeOpenMap(mapId);
    refreshOpenApps();
    return true;
  }

  async function duplicateMap(mapId: string) {
    if (!requireGM("duplicate galaxy maps")) return null;
    const source = getRawMap(mapId);
    if (!source) { notifyError(`Map "${mapId}" was not found.`); return null; }
    const copy = normalizeMap({ ...source, id: randomId("map"), title: `${source.title} Copy` });
    const maps = getMapStore();
    maps[copy.id] = copy;
    await saveMapStore(maps);
    refreshOpenApps(copy.id);
    return clone(copy);
  }

  async function upsertSystem(mapId: string, systemData: any = {}) {
    if (!requireGM("save star systems")) return null;
    const maps = getMapStore();
    if (!maps[mapId]) { notifyError(`Map "${mapId}" was not found.`); return null; }
    const map = normalizeMap(maps[mapId]);
    const existing = map.systems.find((candidate: any) => candidate.id === systemData.id);
    if (systemData.factionId && systemData.factionId !== existing?.factionId
      && !map.factions.some(faction => faction.id === systemData.factionId)) {
      notifyError("Choose a faction on this galaxy map.");
      return null;
    }
    const objects = systemData.objects ?? existing?.objects ?? [];
    const primaryId = existing?.primaryObjectId || objects[0]?.id;
    const objectFields = ["image", "sceneIds", "planetLocations", "journalId", "planetPreset", "planetShape", "planetFinish", "planetTexture", "planetColor"];
    const mergedObjects = objects.map((object: any) => object.id !== primaryId ? object : normalizeSystemObject({
      ...object, ...Object.fromEntries(objectFields.filter(key => systemData[key] !== undefined).map(key => [key, systemData[key]]))
    }));
    const navigation = updateNavigation(normalizeNavigation(existing?.navigation, !existing), systemData);
    if (!navigation) return null;
    const system = normalizeSystem({ ...existing, ...systemData, navigation, objects: mergedObjects });
    if (!existing) Object.assign(system, snapPoint(system, map.navigation.grid));
    const index = map.systems.findIndex((candidate: any) => candidate.id === system.id);
    if (index >= 0) map.systems[index] = system;
    else map.systems.push(system);
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(system);
  }

  async function upsertObject(mapId: string, systemId: string, objectData: any = {}) {
    if (!requireGM("save locations")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const system = map?.systems.find((candidate: any) => candidate.id === systemId);
    if (!map || !system) return null;
    const index = system.objects.findIndex((candidate: any) => candidate.id === objectData.id);
    const existing = system.objects[index];
    const object = normalizeSystemObject({ orbits: existing?.orbits, orbit: existing?.orbit, ...objectData });
    if (object.orbit && !canAttachToOrbit(system.objects, object.id, object.orbit)) {
      notifyError("Choose an orbit that exists in this system and does not depend on this location.");
      return null;
    }
    if (existing?.orbit || existing?.orbits?.length) {
      const geometry = getOrbitGeometry(mapId, systemId);
      const time = geometry.time ?? orbitTime();
      const positions = createOrbitLayout(system.objects).positions(geometry.aspect, time, geometry.motion);
      if (existing.orbit && !object.orbit) detachFromOrbit(object, positions.get(object.id));
      if (existing.orbit && object.orbit && object.orbit.epoch !== existing.orbit.epoch
        && object.orbit.centerId === existing.orbit.centerId && object.orbit.orbitId === existing.orbit.orbitId
        && object.orbit.angle === existing.orbit.angle) {
        object.orbit.angle = orbitAngle(existing.orbit, time, geometry.motion);
      }
      for (const child of system.objects) {
        if (child.orbit?.centerId === object.id && !object.orbits?.some(ring => ring.id === child.orbit.orbitId)) {
          detachFromOrbit(child, positions.get(child.id));
        }
      }
    }
    if (!object.orbit && (!existing || existing.x !== object.x || existing.y !== object.y) && !existing?.orbit) {
      Object.assign(object, snapPoint(object, system.navigation.grid));
    }
    if (index >= 0) system.objects[index] = object;
    else system.objects.push(object);
    if (!system.primaryObjectId) system.primaryObjectId = object.id;
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(object);
  }

  function getOrbitGeometry(mapId: string, systemId: string) {
    for (const app of getOpenMapViews(mapId)) {
      const geometry = app.getOrbitGeometry?.(systemId);
      if (geometry) return geometry;
    }
    return { aspect: DEFAULT_ORBIT_ASPECT, motion: true, time: orbitTime() };
  }

  function detachLocationOrbits(mapId: string, system: any, objectId: string) {
    const detached = system.objects.filter((object: any) =>
      object.orbit && (object.id === objectId || object.orbit.centerId === objectId));
    if (!detached.length) return;
    const { aspect, motion, time } = getOrbitGeometry(mapId, system.id);
    const positions = createOrbitLayout(system.objects).positions(aspect, time ?? orbitTime(), motion);
    for (const object of detached) detachFromOrbit(object, positions.get(object.id));
  }

  const updateOpenPlanetLocations = (mapId: string, systemId: string, objectId: string) => {
    for (const app of getOpenMapViews(mapId)) app.refreshPlanetLocations?.(systemId, objectId);
  };

  async function savePlanetLocation(mapId: string, systemId: string, objectId: string, locationData: any = {}) {
    if (!requireGM("place surface locations")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const object = map?.systems.find((candidate: any) => candidate.id === systemId)?.objects.find((candidate: any) => candidate.id === objectId);
    if (!map || !object) return null;
    const sceneId = String(locationData.sceneId || "");
    if (!object.sceneIds.includes(sceneId)) { notifyError("Only scenes linked to this object can be placed on its surface."); return null; }
    const location = normalizePlanetLocation(locationData);
    const index = object.planetLocations.findIndex((candidate: any) => candidate.sceneId === sceneId && candidate.shape === location.shape);
    if (index >= 0) location.id = object.planetLocations[index].id;
    if (index >= 0) object.planetLocations[index] = location;
    else object.planetLocations.push(location);
    maps[mapId] = normalizeMap(map);
    await saveMapStore(maps);
    updateOpenPlanetLocations(mapId, systemId, objectId);
    game.socket.emit(SOCKET_NAME, { action: "planet-locations", mapId, systemId, objectId });
    return clone(location);
  }

  async function removePlanetLocation(mapId: string, systemId: string, objectId: string, locationId: string) {
    if (!requireGM("remove surface locations")) return false;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const object = map?.systems.find((candidate: any) => candidate.id === systemId)?.objects.find((candidate: any) => candidate.id === objectId);
    if (!map || !object) return false;
    const before = object.planetLocations.length;
    object.planetLocations = object.planetLocations.filter((candidate: any) => candidate.id !== locationId);
    if (object.planetLocations.length === before) return false;
    maps[mapId] = normalizeMap(map);
    await saveMapStore(maps);
    updateOpenPlanetLocations(mapId, systemId, objectId);
    game.socket.emit(SOCKET_NAME, { action: "planet-locations", mapId, systemId, objectId });
    return true;
  }

  async function unlinkPlanetScene(mapId: string, systemId: string, objectId: string, sceneId: string) {
    if (!requireGM("unlink scenes from locations")) return false;
    const object = getRawMap(mapId)?.systems.find((candidate: any) => candidate.id === systemId)?.objects.find((candidate: any) => candidate.id === objectId);
    if (!object?.sceneIds.includes(sceneId)) return false;
    return Boolean(await upsertObject(mapId, systemId, { ...object, sceneIds: object.sceneIds.filter((candidate: string) => candidate !== sceneId) }));
  }

  async function deleteObject(mapId: string, systemId: string, objectId: string) {
    if (!requireGM("delete locations")) return false;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const system = map?.systems.find((candidate: any) => candidate.id === systemId);
    if (!map || !system) return false;
    detachLocationOrbits(mapId, system, objectId);
    system.objects = system.objects.filter((candidate: any) => candidate.id !== objectId);
    if (system.primaryObjectId === objectId) system.primaryObjectId = system.objects[0]?.id ?? "";
    if (map.currentLocation.objectId === objectId) map.currentLocation.objectId = system.primaryObjectId;
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return true;
  }

  async function moveObject(mapId: string, objectId: string, destinationSystemId: string) {
    if (!requireGM("move locations")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const source = map?.systems.find((system: any) => system.objects.some((object: any) => object.id === objectId));
    const destination = map?.systems.find((system: any) => system.id === destinationSystemId);
    const object = source?.objects.find((candidate: any) => candidate.id === objectId);
    if (!map || !source || !destination || !object) return null;
    if (source.id !== destination.id) detachLocationOrbits(mapId, source, objectId);
    source.objects = source.objects.filter((candidate: any) => candidate.id !== objectId);
    destination.objects.push(object);
    if (source.primaryObjectId === objectId) source.primaryObjectId = source.objects[0]?.id ?? "";
    if (!destination.primaryObjectId) destination.primaryObjectId = objectId;
    if (map.currentLocation.objectId === objectId) map.currentLocation.systemId = destination.id;
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(object);
  }

  async function setPrimaryObject(mapId: string, systemId: string, objectId: string) {
    if (!requireGM("set the arrival object")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const system = map?.systems.find((candidate: any) => candidate.id === systemId);
    if (!map || !system?.objects.some((object: any) => object.id === objectId)) return null;
    system.primaryObjectId = objectId;
    if (map.currentLocation.systemId === systemId && !map.currentLocation.objectId) map.currentLocation.objectId = objectId;
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(system);
  }

  async function saveObjectPosition(mapId: string, systemId: string, objectId: string, x: any, y: any, orbitPlacement?: { centerId: string; orbitId: string; angle: number }) {
    if (!requireGM("place locations")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const system = map?.systems.find((candidate: any) => candidate.id === systemId);
    const object = system?.objects.find((candidate: any) => candidate.id === objectId);
    if (!map || !system || !object) return null;
    if (orbitPlacement) {
      if (object.orbit?.centerId !== orbitPlacement.centerId || object.orbit.orbitId !== orbitPlacement.orbitId) return null;
      object.orbit.angle = orbitPlacement.angle;
      object.orbit.epoch = getOrbitGeometry(mapId, systemId).time ?? orbitTime();
    } else {
      object.x = clamp(normalizeNumber(x, object.x), 0, 100);
      object.y = clamp(normalizeNumber(y, object.y), 0, 100);
    }
    if (!object.orbit) Object.assign(object, snapPoint(object, normalizeNavigation(system.navigation).grid));
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(object);
  }

  async function setObjectVisibility(mapId: string, systemId: string, objectId: string, visibility: string) {
    if (!requireGM("change object visibility")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const object = map?.systems.find((system: any) => system.id === systemId)?.objects.find((candidate: any) => candidate.id === objectId);
    if (!map || !object) return null;
    object.visibility = OBJECT_VISIBILITIES.includes(visibility) ? visibility : "inherit";
    if (object.visibility === "players" && ["undiscovered", "locked"].includes(object.status)) object.status = "known";
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(object);
  }

  async function deleteSystem(mapId: string, systemId: string) {
    if (!requireGM("delete star systems")) return false;
    const maps = getMapStore();
    const map = maps[mapId];
    if (!map) return false;
    map.systems = map.systems.filter((system: any) => system.id !== systemId);
    map.routes = map.routes.filter((route: any) => route.fromSystemId !== systemId && route.toSystemId !== systemId);
    if (map.currentSystemId === systemId) map.currentSystemId = map.systems[0]?.id ?? "";
    for (const faction of map.factions ?? []) if (faction.headquartersSystemId === systemId) faction.headquartersSystemId = "";
    await persistMap(maps, mapId);
    return true;
  }

  async function setEncounter(mapId: string, systemId: string, encounter: any) {
    if (!requireGM("pause travel")) return null;
    const maps = getMapStore();
    if (!maps[mapId]) return null;
    maps[mapId].currentLocation = { systemId, objectId: "", encounter };
    maps[mapId].currentSystemId = systemId;
    return persistMap(maps, mapId);
  }

  async function setCurrentSystem(mapId: string, systemId: string) {
    if (!requireGM("set current location")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const system = map?.systems.find((candidate: any) => candidate.id === systemId);
    if (!map || !system) { notifyError(`System "${systemId}" was not found.`); return null; }
    if (map.currentLocation.encounter || map.currentLocation.systemId !== systemId) {
      map.currentLocation = { systemId, objectId: system.primaryObjectId };
    }
    map.currentSystemId = systemId;
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(system);
  }

  async function setCurrentObject(mapId: string, systemId: string, objectId: string) {
    if (!requireGM("set current location")) return null;
    const maps = getMapStore();
    const map = maps[mapId] ? normalizeMap(maps[mapId]) : null;
    const system = map?.systems.find((candidate: any) => candidate.id === systemId);
    const object = system?.objects.find((candidate: any) => candidate.id === objectId);
    if (!map || !system || !object) return null;
    map.currentSystemId = systemId;
    map.currentLocation = { systemId, objectId };
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(object);
  }

  async function upsertRoute(mapId: string, routeData: any = {}, systemId = "") {
    if (!requireGM("save routes")) return null;
    const maps = getMapStore();
    const map = maps[mapId];
    const owner = systemId ? map?.systems?.find((system: any) => system.id === systemId) : map;
    if (!map || !owner) { notifyError(systemId ? `System "${systemId}" was not found.` : `Map "${mapId}" was not found.`); return null; }
    if (!Array.isArray(owner.routes)) owner.routes = [];
    const route = normalizeRoute(routeData);
    if (!route.fromSystemId || !route.toSystemId || route.fromSystemId === route.toSystemId) { notifyError("Routes require two different systems."); return null; }
    const index = owner.routes.findIndex((candidate: any) => candidate.id === route.id);
    if (index >= 0) owner.routes[index] = route;
    else owner.routes.push(route);
    await persistMap(maps, mapId);
    return clone(route);
  }

  async function deleteRoute(mapId: string, routeId: string, systemId = "") {
    if (!requireGM("delete routes")) return false;
    const maps = getMapStore();
    const map = maps[mapId];
    const owner = systemId ? map?.systems?.find((system: any) => system.id === systemId) : map;
    if (!owner) return false;
    owner.routes = (owner.routes ?? []).filter((route: any) => route.id !== routeId);
    await persistMap(maps, mapId);
    return true;
  }

  async function upsertFaction(mapId: string, factionData: Partial<GalaxyFaction> = {}) {
    if (!requireGM("save factions")) return null;
    const maps = getMapStore();
    if (!maps[mapId]) { notifyError(`Map "${mapId}" was not found.`); return null; }
    const map = normalizeMap(maps[mapId]);
    const index = map.factions.findIndex(candidate => candidate.id === factionData.id);
    const faction = normalizeFaction({ ...map.factions[index], ...factionData });
    if (faction.parentFactionId && (faction.parentFactionId === faction.id
      || !map.factions.some(parent => parent.id === faction.parentFactionId && parent.kind === "major"))) {
      notifyError("Choose a major faction on this galaxy map as the parent.");
      return null;
    }
    if (faction.headquartersSystemId && faction.headquartersSystemId !== map.factions[index]?.headquartersSystemId
      && !map.systems.some(system => system.id === faction.headquartersSystemId)) {
      notifyError("Choose a headquarters system on this galaxy map.");
      return null;
    }
    if (index >= 0) map.factions[index] = faction;
    else map.factions.push(faction);
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return clone(faction);
  }

  async function deleteFaction(mapId: string, factionId: string) {
    if (!requireGM("delete factions")) return false;
    const maps = getMapStore();
    if (!maps[mapId]) return false;
    const map = normalizeMap(maps[mapId]);
    map.factions = map.factions.filter(faction => faction.id !== factionId);
    for (const owner of [map, ...map.systems]) {
      for (const sector of Object.values(owner.navigation.sectors) as HexSector[]) {
        if (sector.factionId === factionId) sector.factionId = "";
      }
    }
    for (const system of map.systems) {
      if (system.factionId === factionId) system.factionId = "";
      for (const object of system.objects ?? []) if (object.factionId === factionId) object.factionId = "";
    }
    maps[mapId] = map;
    await persistMap(maps, mapId);
    return true;
  }

  async function setVisibility(mapId: string, kind: string, id: string, hidden: boolean, systemId = "") {
    const actions: any = { faction: "factions", system: "star systems", route: "routes" };
    if (!requireGM(`${hidden ? "hide" : "reveal"} ${actions[kind]}`)) return null;
    const maps = getMapStore();
    const map = maps[mapId];
    const owner = systemId ? map?.systems?.find((system: any) => system.id === systemId) : map;
    const item = kind === "faction" ? map?.factions?.find((candidate: any) => candidate.id === id)
      : kind === "system" ? map?.systems?.find((candidate: any) => candidate.id === id)
      : owner?.routes?.find((candidate: any) => candidate.id === id);
    if (!map || !item) { notifyError(`${kind[0].toUpperCase()}${kind.slice(1)} "${id}" was not found.`); return null; }
    item.visibility = hidden ? "gm" : "players";
    if (kind === "system" && !hidden && ["undiscovered", "locked"].includes(item.status)) item.status = "known";
    await persistMap(maps, mapId);
    return clone(item);
  }

  async function hideFactionFromPlayers(mapId: string, factionId: string, hidden = true) {
    const faction = await setVisibility(mapId, "faction", factionId, hidden);
    if (faction) notifyInfo(`${faction.name} ${hidden ? "hidden from" : "visible to"} players.`);
    return faction;
  }
  async function revealSystemToPlayers(mapId: string, systemId: string, { notify = true } = {}) {
    const map = getRawMap(mapId);
    const previous = map?.systems?.find((system: any) => system.id === systemId);
    const discovered = previous && (previous.visibility !== "players" ||
      ["undiscovered", "locked"].includes(previous.status));
    const system = await setVisibility(mapId, "system", systemId, false);
    if (!system) return null;
    if (discovered && map.visibility === "players") void playMapSound("revealSystem");
    if (notify) notifySystemDiscovered(mapId, system.id, Boolean(discovered && map.visibility === "players"));
    notifyInfo(`${system.name} revealed to players.`);
    return system;
  }
  async function hideSystemFromPlayers(mapId: string, systemId: string, hidden = true) {
    if (!hidden) return revealSystemToPlayers(mapId, systemId);
    const system = await setVisibility(mapId, "system", systemId, true);
    if (system) notifyInfo(`${system.name} hidden from players.`);
    return system;
  }
  async function revealRouteToPlayers(mapId: string, routeId: string, systemId = "") {
    const route = await setVisibility(mapId, "route", routeId, false, systemId);
    if (route) notifyInfo("Route revealed to players.");
    return route;
  }
  async function hideRouteFromPlayers(mapId: string, routeId: string, hidden = true, systemId = "") {
    const route = await setVisibility(mapId, "route", routeId, hidden, systemId);
    if (route) notifyInfo(`Route ${hidden ? "hidden from" : "visible to"} players.`);
    return route;
  }

  async function saveSystemPosition(mapId: string, systemId: string, x: any, y: any) {
    if (!requireGM("move star systems")) return null;
    const maps = getMapStore();
    const map = maps[mapId];
    const system = map?.systems?.find((candidate: any) => candidate.id === systemId);
    if (!system) { notifyError(`System "${systemId}" was not found.`); return null; }
    system.x = clamp(normalizeNumber(x, system.x), 0, 100);
    system.y = clamp(normalizeNumber(y, system.y), 0, 100);
    Object.assign(system, snapPoint(system, normalizeNavigation(map.navigation).grid));
    await persistMap(maps, mapId, { refresh: false });
    return clone(system);
  }

  function notifySystemDiscovered(mapId: string, systemId: string, playCue = false) {
    if (!requireGM("notify players about discoveries")) return;
    const system = getRawMap(mapId)?.systems?.find((candidate: any) => candidate.id === systemId);
    if (!system) { notifyError(`System "${systemId}" was not found.`); return; }
    game.socket.emit(SOCKET_NAME, { action: "notify", mapId, systemId, playCue, message: `New System Discovered: ${system.name}` });
    notifyInfo(`Discovery notification sent: ${system.name}.`);
  }

  async function importMapData(mapData: any, { replace = false } = {}) {
    if (!requireGM("import galaxy maps")) return null;
    const maps = getMapStore();
    let map = normalizeMap(mapData);
    if (maps[map.id] && !replace) map = normalizeMap({ ...map, id: randomId("map"), title: `${map.title} Import` });
    maps[map.id] = map;
    await saveMapStore(maps);
    refreshOpenApps(map.id);
    notifyInfo(`Imported ${map.title}.`);
    return clone(map);
  }

  function exportMap(mapId: string) {
    if (!requireGM("export galaxy maps")) return;
    const map = getRawMap(mapId);
    if (!map) { notifyError(`Map "${mapId}" was not found.`); return; }
    downloadJson(`${slugify(map.title)}.json`, normalizeMap(map));
  }

  const getMaps = () => Object.values(getMapStore()).map(normalizeMap);
  const getSystem = (mapId: string, systemId: string) => clone(normalizeMap(getRawMap(mapId)).systems.find((system: any) => system.id === String(systemId)) ?? null);
  function getObject(mapId: string, objectId: string) {
    const map = normalizeMap(getRawMap(mapId));
    for (const system of map.systems) {
      const object = system.objects.find((candidate: any) => candidate.id === String(objectId));
      if (object) return { systemId: system.id, object: clone(object) };
    }
    return null;
  }
  const getSceneIdsForSystem = (mapId: string, systemId: string) => {
    const system = normalizeMap(getRawMap(mapId)).systems.find((candidate: any) => candidate.id === String(systemId));
    return [...new Set(system?.objects.flatMap((object: any) => object.sceneIds) ?? [])];
  };
  const getSceneIdsForObject = (mapId: string, objectId: string) => [...(getObject(mapId, objectId)?.object.sceneIds ?? [])];
  function getObjectsForScene(sceneId: string) {
    return getMaps().flatMap((map: any) => map.systems.flatMap((system: any) => system.objects
      .filter((object: any) => object.sceneIds.includes(String(sceneId)))
      .map((object: any) => ({ mapId: map.id, mapTitle: map.title, systemId: system.id, systemName: system.name, object: clone(object) }))));
  }
  function getSystemsForScene(sceneId: string) {
    return getMaps().flatMap((map: any) => map.systems
      .filter((system: any) => system.objects.some((object: any) => object.sceneIds.includes(String(sceneId))))
      .map((system: any) => ({ mapId: map.id, mapTitle: map.title, system: clone(system) })));
  }

  return {
    getMapStore, saveMapStore, getRawMap, createMap, updateMap, updateMapMetadata, deleteMap, duplicateMap,
    upsertSystem, upsertObject, savePlanetLocation, removePlanetLocation, unlinkPlanetScene, deleteObject, moveObject,
    setPrimaryObject, saveObjectPosition, setObjectVisibility, deleteSystem, setCurrentSystem, setCurrentObject, setEncounter,
    editSectors, upsertRoute, deleteRoute, upsertFaction, deleteFaction, hideFactionFromPlayers, saveSystemPosition,
    revealSystemToPlayers, hideSystemFromPlayers, revealRouteToPlayers, hideRouteFromPlayers, notifySystemDiscovered,
    importMapData, exportMap, getMaps, getSystem, getObject, getSceneIdsForSystem, getSceneIdsForObject,
    getObjectsForScene, getSystemsForScene, updateOpenPlanetLocations
  };
}
