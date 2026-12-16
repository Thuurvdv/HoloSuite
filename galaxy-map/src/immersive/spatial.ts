import type { Chart } from "./chart";
import type { SpatialPoint } from "./projection";
import { plane } from "./projection";

export function spatialPositions(data: Chart, aspect: number, time: number, motion: boolean) {
  const horizontal = data.layout.positions(aspect, time, motion);
  const points = new Map<string, SpatialPoint>();
  // createOrbitLayout visits validated parents first. Hidden or invalid
  // attachments have no entry and retain their independent coordinates.
  for (const [id,p] of horizontal) {
    const marker = data.byId.get(id)!;
    const link = data.layout.attachments.get(id);
    const center = link && points.get(link.attachment.centerId);
    const elevation = marker.obscured ? 0 : marker.elevation;
    if (!link || !center) points.set(id,{...p,elevation});
    else {
      const parent = horizontal.get(link.attachment.centerId)!;
      points.set(id,orbitPoint(center,p.x-parent.x,p.y-parent.y,marker.inclination));
    }
  }
  return points;
}

export function bodyRadius(marker: any) {
  return (marker.kind === "star" ? 4.2 : marker.kind === "moon" ? 1.65 : 2.85) * marker.scale3d;
}

export function overview(data: Chart, positions: Map<string, SpatialPoint>, aspect: number) {
  const transform = plane(aspect);
  return data.markers.map(marker => ({
    ...transform.world(positions.get(marker.id)!),
    radius: marker.obscured ? 2 : data.systemId ? bodyRadius(marker) * (marker.iconStyle === "ringed" ? 1.7 : 1) : 2 * marker.scale3d
  }));
}

// Rotate the local orbit about the parent's east/west axis.
export function orbitPoint(center:SpatialPoint, dx:number, dy:number, inclination:number) {
  const angle = inclination * Math.PI / 180;
  return {x:center.x+dx, y:center.y+dy*Math.cos(angle),
    elevation:(center.elevation ?? 0)+dy*Math.sin(angle)};
}

// Parameterize height by the existing horizontal path length. Neither the
// quote's vertices nor their distance, ordering or timing change.
export function spatialRoute(from:SpatialPoint, bends:SpatialPoint[], to:SpatialPoint, aspect:number) {
  const points = [from,...bends,to];
  const distances = [0];
  for (let i=1;i<points.length;i++) distances.push(distances[i-1]+Math.hypot(
    (points[i].x-points[i-1].x)*aspect,points[i].y-points[i-1].y));
  const total = distances.at(-1)!;
  const start = from.elevation ?? 0;
  return points.map((p,i)=>({
    ...p, elevation:start+((to.elevation ?? 0)-start)*(total ? distances[i]/total : i/(points.length-1))
  }));
}
