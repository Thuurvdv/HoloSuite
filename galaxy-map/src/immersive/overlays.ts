import { type Point } from "../hex-grid";
import { orbitRadii } from "../orbits";
import type { SpatialPoint } from "./projection";
import type { Region } from "./volumes";
import { spatialRoute, orbitPoint } from "./spatial";
import type { Chart } from "./chart";

export type Layers = Record<"Factions"|"Orbits"|"Routes"|"Labels",boolean>;
type Project = (point:Point)=>Point & {z:number};
export type RouteHit = { name?: string; segments: [Point, Point][] };

export function hoveredRouteName(routes: RouteHit[], x: number, y: number) {
  let closest = 5 ** 2;
  let name: string | undefined;
  for (const route of routes) {
    for (const [a, b] of route.segments) {
      const dx = b.x - a.x, dy = b.y - a.y;
      const length = dx * dx + dy * dy;
      const t = length ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / length)) : 0;
      const distance = (x - a.x - t * dx) ** 2 + (y - a.y - t * dy) ** 2;
      if (distance <= closest) {
        closest = distance;
        name = route.name;
      }
    }
  }
  return name;
}

export function vertices(text: string) {
  return text.trim().split(/\s+/).map(pair=>{
    const [x,y] = pair.split(",").map(Number);
    return {x,y};
  });
}

export function paintLines(ctx:CanvasRenderingContext2D, data:Chart, positions:Map<string,SpatialPoint>, aspect:number,
  project:Project, layers:Layers, preview:Point[], accent:string, regions:Region[], selected:string) {
  const routes: RouteHit[] = [];
  function stroke(points:SpatialPoint[],color:string,alpha:number,width=1,segments?: RouteHit["segments"]) {
    ctx.beginPath();
    let previous: Point | undefined;
    for (const point of points) {
      const p=project(point);
      if (p.z>1 || p.z< -1) { previous=undefined; continue; }
      if (previous) {
        ctx.lineTo(p.x,p.y);
        segments?.push([previous,p]);
      } else ctx.moveTo(p.x,p.y);
      previous=p;
    }
    ctx.lineWidth=width;
    ctx.strokeStyle=color;
    ctx.globalAlpha=alpha;
    ctx.stroke();
  }
  ctx.save();
  if (layers.Labels) for (const region of regions) {
    const p = project(region.label);
    if (p.z < -1 || p.z > 1) continue;
    ctx.fillStyle=region.color;
    ctx.font="600 11px Segoe UI";
    ctx.textAlign="center";
    ctx.fillText(region.name,p.x,p.y-7,150);
  }
  if (layers.Orbits) for (const ring of data.guides) {
    const center=positions.get(ring.centerId)!;
    const radii=orbitRadii(ring.radius,aspect);
    for (const inclination of ring.profiles) {
      stroke(Array.from({length:97},(_,i)=>{
        const dy=radii.y*Math.sin(i*Math.PI/48);
        return orbitPoint(center,radii.x*Math.cos(i*Math.PI/48),dy,inclination);
      }),accent,.34);
    }
  }
  if (layers.Routes) {
    for (const route of data.routes) {
      const a=positions.get(route.from.id)!, b=positions.get(route.to.id)!;
      const bends=route.bends;
      const color=({dangerous:"#ff667d",restricted:"#ffd166",smuggler:"#bb8aff",safe:"#62ffb6"})[route.type] || accent;
      const segments: RouteHit["segments"] = [];
      stroke(spatialRoute(a,bends,b,aspect),color,.62,1.5,segments);
      routes.push({ name: route.name, segments });
    }
    const start = positions.get(data.current), end = positions.get(selected);
    if (preview.length && start && end) stroke(spatialRoute(start,preview.slice(1,-1),end,aspect),"#ffd166",.95,2.4);
  }
  ctx.restore();
  return routes;
}
