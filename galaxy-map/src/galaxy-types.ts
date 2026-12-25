import type { Point } from "./hex-grid";
import type { Navigation } from "./navigation-model";

export type GalaxyVisibility = "gm" | "players";
export type LocationVisibility = GalaxyVisibility | "inherit";

export interface GalaxyOrbit {
  id: string;
  radius: number;
  belt?: {
    kind: "asteroids" | "debris";
    width: number;
    density: number;
    period: number;
    clockwise: boolean;
    angle: number;
    epoch: number;
  };
}

export interface GalaxyOrbitAttachment {
  centerId: string;
  orbitId: string;
  angle: number;
  period: number;
  clockwise: boolean;
  epoch: number;
}

interface SpatialMarker {
  elevation?: number;
  scale3d?: number;
}

interface SpaceEnvironment {
  skyImage?: string;
  skyBrightness?: number | null;
  territoryThickness?: number | null;
}

export interface GalaxyLocation extends SpatialMarker {
  inclination?: number;
  axialTilt?: number;
  rotationSpeed?: number;
  id: string;
  name: string;
  kind: string;
  x: number;
  y: number;
  status: string;
  visibility: LocationVisibility;
  factionId: string;
  description: string;
  notes: string;
  sceneIds: string[];
  planetLocations: unknown[];
  orbits?: GalaxyOrbit[];
  orbit?: GalaxyOrbitAttachment;
  [key: string]: any;
}

export interface GalaxyRoute {
  id: string;
  name?: string;
  calculation: "manual" | "calculated" | "modified";
  profileId: string;
  fuelMultiplier: number;
  timeMultiplier: number;
  waypoints: Point[];
  fromSystemId: string;
  toSystemId: string;
  type: string;
  travelTime: string;
  fuelCost: number;
  visibility: GalaxyVisibility;
  notes: string;
}

export interface GalaxyFaction {
  id: string;
  name: string;
  color: string;
  description: string;
  visibility: GalaxyVisibility;
  emblem: string;
  tagline: string;
  type: string;
  headquartersSystemId: string;
  gmNotes: string;
  kind: "major" | "minor";
  parentFactionId: string;
  prominence: string;
  systemProminence: Record<string, string>;
  prominencePercent: number | null;
  systemProminencePercent: Record<string, number>;
  reputation: string;
  reputationPercent: number | null;
}

export interface GalaxySystem extends SpatialMarker, SpaceEnvironment {
  id: string;
  navigation: Navigation;
  name: string;
  x: number;
  y: number;
  status: string;
  visibility: GalaxyVisibility;
  factionId: string;
  objects: GalaxyLocation[];
  routes: GalaxyRoute[];
  primaryObjectId: string;
  [key: string]: any;
}

export interface GalaxyMap extends SpaceEnvironment {
  id: string;
  navigation: Navigation;
  title: string;
  systems: GalaxySystem[];
  routes: GalaxyRoute[];
  factions: GalaxyFaction[];
  currentSystemId: string;
  [key: string]: any;
}
