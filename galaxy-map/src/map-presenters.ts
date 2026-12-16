import { ANIMATED_CELESTIAL_STYLES, getEffectiveObjectVisibility, normalizeMap } from "./galaxy-model";
import type { GalaxyFaction } from "./galaxy-types";
import { getPlanetAppearance } from "./planet-presets";
import { TRAVEL_APPROVAL_OPTIONS } from "./travel-approval";
import { visibleSectors, type Navigation } from "./navigation-model";
import { formatEstimate, quoteTravel, routePoints } from "./travel-calculator";

function presentNavigation(navigation: Navigation, player: boolean) {
  return { ...navigation, sectors: visibleSectors(navigation, player) };
}

export function prepareNavigationRoutes(routes: any[], owner: any, objects: any[] | undefined, player: boolean, selectedId?: string) {
  const { grid } = owner.navigation;
  for (const route of routes) {
    if (route.waypoints.length) {
      const authored = routePoints(route, route.from, route.to);
      route.navigationPoints = authored.map(point => `${point.x},${point.y}`).join(" ");
    }
    if (route.id !== selectedId || (!grid.enabled && route.calculation === "manual")) continue;
    let unavailable = "Travel is unavailable for this course.";
    const quote = quoteTravel(owner, route.from, route.to, { routeId: route.id }, {
      player, objects, onUnavailable: message => { unavailable = message; }
    });
    route.navigationEstimate = quote
      ? [formatEstimate(quote), objects && quote.hex && "Estimates use saved orbit positions"]
        .filter(Boolean).join(" · ")
      : unavailable;
  }
}

declare const game: any;

function canPlayerSeeSystem(system: any) {
  return system.visibility === "players";
}

function isSystemObscured(system: any, playerMode: boolean) {
  return playerMode && system.status === "undiscovered";
}

function prepareFactionOwnership(
  entity: { factionId: string; iconColor: string },
  factions: ReadonlyMap<string, Pick<GalaxyFaction, "id" | "name" | "color">>,
  obscured: boolean,
  factionsDisabled: boolean
) {
  const faction = obscured ? undefined : factions.get(entity.factionId);
  return {
    factionId: faction?.id ?? "",
    factionName: faction?.name ?? (obscured || factionsDisabled ? "" : "Unaffiliated"),
    factionColor: (!obscured && entity.iconColor) || faction?.color || "#58d8ff"
  };
}

export function getDisplayIconStyle(type: string, iconStyle: string) {
  const typeIconFallbacks: Record<string, string> = { station: "station", anomaly: "diamond", ruins: "diamond", unknown: "diamond" };
  return iconStyle === "planet" ? typeIconFallbacks[type] ?? iconStyle : iconStyle;
}

export function prepareMapForDisplay(map: any, { playerMode = false, selectedSystemId = null, selectedRouteId = null, factionsDisabled = false }: any = {}) {
  playerMode = playerMode || !game.user?.isGM;
  const normalized = normalizeMap(map);
  const systems = playerMode ? normalized.systems.filter(canPlayerSeeSystem) : normalized.systems;
  const visibleSystemIds = new Set(systems.map((system: any) => system.id));
  const visibleFactions = factionsDisabled ? [] : normalized.factions.filter(faction => !playerMode || faction.visibility === "players");
  const factionLookup = new Map(visibleFactions.filter(faction => faction.kind === "major").map(faction => [faction.id, faction]));

  const displaySystems = systems.map((system: any) => {
    const obscured = isSystemObscured(system, playerMode);
    const displayType = obscured ? "unknown" : system.type;
    const displayIconStyle = obscured ? "diamond" : getDisplayIconStyle(displayType, system.iconStyle);
    const displayMarkerImage = obscured ? "" : system.markerImage;
    return {
      ...system,
      navigation: presentNavigation(system.navigation, playerMode),
      image: system.image,
      sceneIds: [...system.sceneIds],
      journalId: system.journalId,
      planetPreset: system.planetPreset,
      planetShape: system.planetShape,
      planetTexture: system.planetTexture,
      planetColor: system.planetColor,
      iconStyle: displayIconStyle,
      displayMarkerImage,
      hasCustomMarker: Boolean(displayMarkerImage),
      displayName: obscured ? "???" : system.name,
      displayDescription: obscured ? "Unresolved sensor contact. Details are not available." : system.description,
      displayType,
      displayStatus: obscured ? "undiscovered" : system.status,
      ...prepareFactionOwnership(system, factionLookup, obscured, factionsDisabled),
      objects: system.objects
        .filter(object => !playerMode || getEffectiveObjectVisibility(system, object) === "players")
        .map(object => ({
          ...object,
          ...prepareFactionOwnership(object, factionLookup, obscured || (playerMode && object.status === "undiscovered"), factionsDisabled)
        })),
      obscured,
      isCurrent: system.id === normalized.currentSystemId,
      isSelected: system.id === selectedSystemId,
      gmOnly: system.visibility === "gm",
      animatedCelestial: !displayMarkerImage && ANIMATED_CELESTIAL_STYLES.includes(displayIconStyle),
      hasAlert: ["danger", "locked"].includes(obscured ? "undiscovered" : system.status),
      alertLabel: system.status === "danger" ? "Hazard advisory" : system.status === "locked" ? "Restricted access" : "",
      hasJournal: Boolean(!obscured && system.journalId),
      hasScenes: Boolean(!obscured && system.sceneIds.length),
      showImage: Boolean(!obscured && system.image),
      canInspectSystem: Boolean(getPlanetAppearance({ ...system, iconStyle: displayIconStyle, obscured }))
    };
  });

  const knownSystems = displaySystems.filter(system => !system.obscured);
  const factions = visibleFactions.map(faction => {
    const headquarters = knownSystems.find(system => system.id === faction.headquartersSystemId);
    const { id, name, color, emblem, tagline, type, description, visibility, kind, prominence, reputation } = faction;
    return {
      id, name, color, emblem, tagline, type, description, visibility, kind, prominence, reputation,
      prominencePercent: faction.prominencePercent,
      reputationPercent: faction.reputationPercent,
      systemProminencePercent: Object.fromEntries(knownSystems
        .filter(system => Object.hasOwn(faction.systemProminencePercent, system.id))
        .map(system => [system.id, faction.systemProminencePercent[system.id]])),
      parentFactionId: factionLookup.has(faction.parentFactionId) ? faction.parentFactionId : "",
      systemProminence: Object.fromEntries(knownSystems
        .filter(system => Object.hasOwn(faction.systemProminence, system.id))
        .map(system => [system.id, faction.systemProminence[system.id]])),
      gmNotes: playerMode ? undefined : faction.gmNotes,
      headquarters: headquarters ? { id: headquarters.id, name: headquarters.displayName } : null,
      controlledSystems: knownSystems.filter(system => system.factionId === id)
        .map(system => ({ id: system.id, name: system.displayName }))
    };
  });

  const routes = normalized.routes
    .filter((route: any) => !playerMode || route.visibility === "players")
    .filter((route: any) => visibleSystemIds.has(route.fromSystemId) && visibleSystemIds.has(route.toSystemId))
    .map((route: any) => {
      const from = displaySystems.find((system: any) => system.id === route.fromSystemId);
      const to = displaySystems.find((system: any) => system.id === route.toSystemId);
      return {
        ...route,
        from,
        to,
        fromName: from?.displayName ?? route.fromSystemId,
        toName: to?.displayName ?? route.toSystemId,
        isSelected: route.id === selectedRouteId,
        connectsCurrent: route.fromSystemId === normalized.currentSystemId || route.toSystemId === normalized.currentSystemId,
        gmOnly: route.visibility === "gm"
      };
    });

  const selectedRoute = routes.find((route: any) => route.id === selectedRouteId) ?? null;
  const selectedSystem = selectedRoute ? null : displaySystems.find((system: any) => system.id === selectedSystemId) ?? null;
  if (selectedSystem) selectedSystem.isSelected = true;
  const currentSystem = displaySystems.find((system: any) => system.id === normalized.currentSystemId) ?? (normalized.currentLocation.encounter ? null : displaySystems[0]) ?? null;
  const selectedTravelRoute = !normalized.currentLocation.encounter && selectedSystem && currentSystem && selectedSystem.id !== currentSystem.id
    ? routes.find((route: any) => (
      (route.fromSystemId === currentSystem.id && route.toSystemId === selectedSystem.id)
      || (route.toSystemId === currentSystem.id && route.fromSystemId === selectedSystem.id)
    ))
    : null;
  if (selectedSystem) {
    selectedSystem.canTravel = Boolean(selectedTravelRoute);
    selectedSystem.travelRouteId = selectedTravelRoute?.id ?? "";
    selectedSystem.isCurrent = selectedSystem.id === currentSystem?.id;
    selectedSystem.isDestination = Boolean(selectedTravelRoute && !selectedSystem.isCurrent);
  }
  routes.forEach((route: any) => { route.isActive = route.isSelected || route.id === selectedTravelRoute?.id; });

  return {
    ...normalized,
    currentLocation: playerMode && normalized.currentLocation.encounter
      ? { systemId: normalized.currentLocation.systemId, objectId: "", encounter: {
          x: normalized.currentLocation.encounter.x, y: normalized.currentLocation.encounter.y
        } } : normalized.currentLocation,
    navigation: presentNavigation(normalized.navigation, playerMode),
    systems: displaySystems,
    routes,
    factions,
    selectedSystem,
    selectedRoute,
    currentSystem,
    selectedType: selectedRoute ? "route" : selectedSystem ? "system" : null,
    playerMode,
    isGM: game.user?.isGM ?? false,
    canEdit: game.user?.isGM && !playerMode
  };
}

export function prepareMapForManager(map: any) {
  if (!map) return null;
  const normalized = normalizeMap(map);
  const systemsById = new Map<string, any>(normalized.systems.map((system: any) => [system.id, system]));
  const factionsById = new Map<string, any>(normalized.factions.map((faction: any) => [faction.id, faction]));
  return {
    ...normalized,
    travelApprovalModeLabel: TRAVEL_APPROVAL_OPTIONS.find(option => option.value === normalized.travelApprovalMode)?.label ?? "Unanimous agreement",
    factions: normalized.factions.map(faction => ({
      ...faction,
      systemCount: normalized.systems.filter(system => system.factionId === faction.id).length
    })),
    systems: normalized.systems.map((system: any) => ({
      ...system,
      factionName: factionsById.get(system.factionId)?.name ?? "Unaffiliated"
    })),
    routes: [
      ...normalized.routes.map((route: any) => ({
        ...route,
        systemId: "",
        scopeLabel: "Galaxy route",
        fromName: systemsById.get(route.fromSystemId)?.name ?? route.fromSystemId,
        toName: systemsById.get(route.toSystemId)?.name ?? route.toSystemId
      })),
      ...normalized.systems.flatMap((system: any) => {
        const locationsById = new Map<string, any>(system.objects.map((location: any) => [location.id, location]));
        return system.routes.map((route: any) => ({
          ...route,
          systemId: system.id,
          scopeLabel: `Inside ${system.name}`,
          fromName: locationsById.get(route.fromSystemId)?.name ?? route.fromSystemId,
          toName: locationsById.get(route.toSystemId)?.name ?? route.toSystemId
        }));
      })
    ]
  };
}

export function presentObjects(activeSystem: any, displayMap: any, playerMode: boolean, selectedObjectId = "") {
  return activeSystem ? activeSystem.objects
    .map((object: any) => {
      const obscured = playerMode && (activeSystem.obscured || object.status === "undiscovered");
      const displayMarkerImage = obscured ? "" : object.markerImage;
      return {
        ...object,
        systemId: activeSystem.id,
        displayName: obscured ? "???" : object.name,
        displayDescription: obscured ? "Unresolved sensor contact. Details are not available." : object.description,
        displayType: obscured ? "unknown" : object.kind,
        displayStatus: obscured ? "undiscovered" : object.status,
        displayMarkerImage,
        hasCustomMarker: Boolean(displayMarkerImage),
        obscured,
        gmOnly: getEffectiveObjectVisibility(activeSystem, object) === "gm",
        isSelected: object.id === selectedObjectId,
        isCurrent: displayMap?.currentLocation?.objectId === object.id,
        animatedCelestial: !displayMarkerImage && ANIMATED_CELESTIAL_STYLES.includes(object.iconStyle),
        hasJournal: Boolean(!obscured && object.journalId),
        hasScenes: Boolean(!obscured && object.sceneIds.length),
        showImage: Boolean(!obscured && object.image),
        canInspectSystem: Boolean(getPlanetAppearance({ ...object, obscured }))
      };
    }) : [];
}

export function presentRoutes(activeSystem: any, systemObjects: any[], playerMode: boolean, selectedRouteId = "") {
  const visibleObjectIds = new Set(systemObjects.map((object: any) => object.id));
  return activeSystem ? (activeSystem.routes ?? [])
    .filter((route: any) => (!playerMode || route.visibility === "players")
      && visibleObjectIds.has(route.fromSystemId) && visibleObjectIds.has(route.toSystemId))
    .map((route: any) => {
      const from = systemObjects.find((object: any) => object.id === route.fromSystemId);
      const to = systemObjects.find((object: any) => object.id === route.toSystemId);
      return {
        ...route, from, to,
        fromName: from?.displayName ?? route.fromSystemId,
        toName: to?.displayName ?? route.toSystemId,
        isSelected: route.id === selectedRouteId,
        isActive: route.id === selectedRouteId,
        gmOnly: route.visibility === "gm"
      };
    }) : [];
}
