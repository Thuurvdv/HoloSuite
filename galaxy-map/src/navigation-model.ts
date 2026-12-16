import { boundedNumber, fitHexGrid, GRID_ASPECT, gridGeometry, hexKey, isMapHex, parseHex, type HexGrid, type Point } from "./hex-grid";

export type TimeUnit = "minutes" | "hours" | "days";
export interface TravelProfile {
  id: string;
  name: string;
  fuelRate: number;
  fuelLabel: string;
  speed: number;
  timeUnit: TimeUnit;
}
export interface HexSector {
  name: string;
  color: string;
  description: string;
  notes: string;
  fuelMultiplier: number;
  timeMultiplier: number;
  extraFuel: number;
  extraHours: number;
  blocked: boolean;
  visibility: "gm" | "players";
  factionId: string;
  encounterChance: number;
  pauseOnEncounter: boolean;
  macroUuid: string;
  macroEnabled: boolean;
}
export interface Navigation {
  grid: HexGrid;
  mode: "classic" | "hex" | "hybrid";
  profiles: TravelProfile[];
  sectors: Record<string, HexSector>;
  territory: "automatic" | "hex";
}

const MAX_MAGNITUDE = 1e12;
const text = (value: unknown, limit = 4000) => typeof value === "string" ? value.trim().slice(0, limit) : "";
const color = (value: unknown) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : "";
export const nonnegative = (value: unknown, fallback = 0) => boundedNumber(value, fallback, 0, MAX_MAGNITUDE);
const positive = (value: unknown) => boundedNumber(value, 1, 1e-9, MAX_MAGNITUDE);

export function normalizeSector(value: any = {}): HexSector {
  return {
    name: text(value.name, 120), color: color(value.color), description: text(value.description), notes: text(value.notes),
    fuelMultiplier: nonnegative(value.fuelMultiplier, 1), timeMultiplier: nonnegative(value.timeMultiplier, 1),
    extraFuel: nonnegative(value.extraFuel), extraHours: nonnegative(value.extraHours),
    blocked: value.blocked === true, visibility: value.visibility === "gm" ? "gm" : "players",
    factionId: text(value.factionId, 120), encounterChance: boundedNumber(value.encounterChance, 0, 0, 100),
    pauseOnEncounter: value.pauseOnEncounter === true,
    macroUuid: text(value.macroUuid, 512), macroEnabled: value.macroEnabled === true
  };
}

const neutralSector = normalizeSector();
const sectorFields = Object.keys(neutralSector) as (keyof HexSector)[];

export function normalizeProfile(value: any, id: string): TravelProfile {
  return {
    id, name: text(value?.name, 100) || (id === "default" ? "Default" : id),
    fuelRate: nonnegative(value?.fuelRate, 1), fuelLabel: text(value?.fuelLabel, 32) || "fuel",
    speed: positive(value?.speed),
    timeUnit: value?.timeUnit === "minutes" || value?.timeUnit === "days" ? value.timeUnit : "hours"
  };
}

export function normalizeNavigation(value?: any, gridEnabledByDefault = false): Navigation {
  const raw = value?.grid;
  const enabled = raw?.enabled === true || (raw?.enabled == null && gridEnabledByDefault);
  let grid: HexGrid = {
    enabled, orientation: raw?.orientation === "point" ? "point" : "flat",
    size: boundedNumber(raw?.size, 5, 1, 50), originX: boundedNumber(raw?.originX, 0, -100, 100),
    originY: boundedNumber(raw?.originY, 0, -100, 100), aspect: boundedNumber(raw?.aspect, GRID_ASPECT, 0.1, 10),
    reference: raw?.reference === true || enabled,
    color: color(raw?.color) || "#58d8ff", opacity: boundedNumber(raw?.opacity, 0.25, 0, 1),
    distance: positive(raw?.distance), unit: text(raw?.unit, 32) || "hex",
    snap: raw?.snap === true, playersShow: raw?.playersShow === true
  };
  const columns = boundedNumber(raw?.columns, 0, 1, 100);
  const rows = boundedNumber(raw?.rows, 0, 1, 100);
  if (Number.isInteger(columns) && Number.isInteger(rows) && columns && rows) {
    grid = fitHexGrid(grid, columns, rows);
  }
  const sectors: Record<string, HexSector> = {};
  for (const [key, data] of Object.entries(value?.sectors ?? {})) {
    const hex = parseHex(key);
    if (!hex || !data || typeof data !== "object" || !isMapHex(hex, grid)) continue;
    const sector = normalizeSector(data);
    if (sectorFields.some(field => sector[field] !== neutralSector[field])) sectors[hexKey(hex)] = sector;
  }
  const profiles = new Map<string, TravelProfile>([["default", normalizeProfile(null, "default")]]);
  for (const profile of Array.isArray(value?.profiles) ? value.profiles.slice(0, 64) : []) {
    const id = text(profile?.id, 80);
    if (id) profiles.set(id, normalizeProfile(profile, id));
  }
  return {
    grid, sectors, profiles: [...profiles.values()],
    mode: value?.mode === "hex" || value?.mode === "hybrid" ? value.mode : "classic",
    territory: value?.territory === "hex" ? "hex" : "automatic"
  };
}

export function needsSectorReset(previous: Navigation, next: Navigation) {
  return Object.keys(previous.sectors).length > 0 && gridGeometry(previous.grid) !== gridGeometry(next.grid);
}

export const MAX_WAYPOINTS = 32;
export function normalizeWaypoints(value: unknown): Point[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, MAX_WAYPOINTS).flatMap(point => {
    const x = boundedNumber(point?.x, NaN, 0, 100), y = boundedNumber(point?.y, NaN, 0, 100);
    return Number.isFinite(x) && Number.isFinite(y) ? [{ x, y }] : [];
  });
}

export function normalizeRouteNavigation(route: any) {
  return {
    calculation: (route.calculation === "calculated" || route.calculation === "modified" ? route.calculation : "manual") as "manual" | "calculated" | "modified",
    profileId: text(route.profileId, 80) || "default",
    fuelMultiplier: nonnegative(route.fuelMultiplier, 1), timeMultiplier: nonnegative(route.timeMultiplier, 1),
    waypoints: normalizeWaypoints(route.waypoints)
  };
}

export function visibleSectors(navigation: Navigation, player: boolean) {
  if (!player) return navigation.sectors;
  return Object.fromEntries(Object.entries(navigation.sectors).filter(([, sector]) => sector.visibility === "players")
    .map(([key, sector]) => [key, { ...sector, notes: "", macroEnabled: false, macroUuid: "", encounterChance: 0, pauseOnEncounter: false }]));
}
