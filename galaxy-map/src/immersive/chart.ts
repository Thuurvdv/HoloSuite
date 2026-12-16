import { environment } from "../spatial-settings";
import { prepareMapForDisplay, prepareNavigationRoutes, presentObjects, presentRoutes } from "../map-presenters";
import { createOrbitLayout } from "../orbits";
import { GRID_ASPECT } from "../hex-grid";

export function chart(raw: any, systemId: string, player: boolean, factionsDisabled = false) {
  if (!raw || (player && raw.visibility !== "players")) return null;
  const map = prepareMapForDisplay(raw, { playerMode: player, factionsDisabled });
  const system = systemId && map.systems.find((s: any) => s.id === systemId);
  if (systemId && (!system || system.obscured)) return null;
  const owner = system || map;
  const markers: any[] = system ? presentObjects(system, map, player) : map.systems;
  const routes = system ? presentRoutes(system, markers, player) : map.routes;
  prepareNavigationRoutes(routes, owner, system ? markers : undefined, player);
  for (const route of routes) route.bends = route.waypoints;
  const layout = createOrbitLayout(markers, new Set(markers.filter(m => m.obscured).map(m => m.id)));
  const grid = owner.navigation.grid;
  const byId = new Map<string,any>(markers.map(m=>[m.id,m]));
  // Guides share an orbit only when their vertical profiles also coincide.
  const guides = layout.rings.map(ring=>({...ring, profiles:new Set<number>()}));
  const index = new Map(guides.map(r=>[JSON.stringify([r.centerId,r.id]),r.profiles]));
  const moving = new Set<string>();
  for (const [id,{attachment,orbit}] of layout.attachments) {
    if (attachment.period>0 || moving.has(attachment.centerId)) moving.add(id);
    const {inclination}=byId.get(id);
    index.get(JSON.stringify([attachment.centerId,orbit.id]))?.add(inclination);
  }
  for (const {profiles} of guides) if (!profiles.size) profiles.add(0);
  return { owner, map, markers, byId, guides, moving, routes, layout, systemId, grid, environment: environment(map, system),
    aspect: (imageAspect?: number) => grid.enabled ? grid.aspect : imageAspect || GRID_ASPECT,
    current: system ? (map.currentSystemId === systemId ? map.currentLocation.objectId : "") : map.currentSystemId };
}
export type Chart = NonNullable<ReturnType<typeof chart>>;
