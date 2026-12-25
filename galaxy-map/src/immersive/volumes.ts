import * as T from "three";
import { hexCorners, hexKey, hexNeighbours, parseHex, type Point } from "../hex-grid";
import { buildTerritories, territoryPositionsChanged, usesPaintedTerritories } from "../territories";
import type { Chart } from "./chart";
import { plane, type SpatialPoint } from "./projection";
import { bodyRadius } from "./spatial";

type Edge = [Point, Point];
export interface Region {
  name: string;
  color: string;
  caps: Point[][];
  edges: Edge[];
  bottom: number;
  top: number;
  label: SpatialPoint;
}

function edgesOf(points: Point[]): Edge[] {
  return points.map((a, i) => [a, points[(i+1)%points.length]]);
}
const vertexKey = (p: Point) => Math.round(p.x*1e6) + "," + Math.round(p.y*1e6);

// Connected components keep islands separate. Triangulate each cap cell once,
// cancel paired sides, and retain boundaries of holes as well as outer edges.
export function hexRegions(data: Chart): Region[] {
  const regions: Region[] = [];
  const factions = new Map<string,any>(data.map.factions.map((f:any)=>[f.id,f]));
  const cells = new Map<string,string>();
  const nav = data.owner.navigation;
  for (const key of Object.keys(nav.sectors)) {
    const id = nav.sectors[key].factionId;
    if (factions.has(id) && parseHex(key)) cells.set(key,id);
  }
  for (const [seed,id] of cells) {
    const pending = [seed];
    cells.delete(seed);
    const caps: Point[][] = [];
    const sides = new Map<string,Edge>();
    while (pending.length) {
      const cell = parseHex(pending.pop()!)!;
      for (const neighbour of hexNeighbours(cell)) {
        const key = hexKey(neighbour);
        if (cells.get(key) === id) { cells.delete(key); pending.push(key); }
      }
      const polygon = hexCorners(cell,data.grid);
      caps.push(polygon);
      for (const edge of edgesOf(polygon)) {
        const key = edge.map(vertexKey).sort().join("/");
        if (!sides.delete(key)) sides.set(key,edge);
      }
    }
    const {name,color} = factions.get(id);
    const half = data.environment.thickness/2;
    const edges = [...sides.values()];
    const north = edges.reduce((p,[a])=>a.y < p.y ? a : p,edges[0][0]);
    regions.push({ name,color,caps,edges,bottom:-half,top:half,label:{...north,elevation:half} });
  }
  return regions;
}

export function automaticRegions(data: Chart, positions: Map<string,SpatialPoint>,
  horizontal?: Map<string,Point>): Region[] {
  const members = data.markers.map(m=>({...m,...positions.get(m.id),...horizontal?.get(m.id)}));
  const groups = buildTerritories(members,data.map.factions,{cluster:!data.systemId});
  const point = ([x,y]: [number,number]) => ({x,y});
  return groups.filter(area=>area.visible).map(area=>{
    const coordinates = new Set(area.members.map(([x,y])=>x+","+y));
    let bottom = Infinity, top = -Infinity;
    for (const m of members) {
      if (m.obscured || m.factionId !== area.id) continue;
      const key = Math.min(100,Math.max(0,m.x))+","+Math.min(100,Math.max(0,m.y));
      if (!coordinates.has(key)) continue;
      const pad = Math.max(data.environment.thickness/2,data.systemId ? bodyRadius(m)*1.1 : 0);
      bottom = Math.min(bottom,m.elevation-pad);
      top = Math.max(top,m.elevation+pad);
    }
    return {name:area.name,color:area.color,caps:area.caps.map(cap=>cap.map(point)),
      edges:area.edges.map(([a,b])=>[point(a),point(b)] as Edge),bottom,top,
      label:{x:area.labelX,y:area.labelY,elevation:top}};
  });
}

// Draw all visible factions with two reusable GPU buffers. Both automatic
// hulls and individual hex caps are convex, including collinear member sets.
export function volumes(scene:T.Scene) {
  const fill = new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,opacity:.055,side:T.DoubleSide,depthWrite:false,
    blending:T.AdditiveBlending,forceSinglePass:true
  }));
  const edges = new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({
    vertexColors:true,transparent:true,opacity:.41,depthWrite:false,blending:T.AdditiveBlending
  }));
  scene.add(fill,edges);
  let previous: Chart | null = null;
  let previousPositions = new Map<string,SpatialPoint>();
  let previousAspect = 0;
  let regions: Region[] = [];
  let extents: {x:number;y:number;z:number}[] = [];
  function buffer(object:T.Mesh | T.LineSegments, count:number) {
    let geometry = object.geometry;
    if (!geometry.attributes.position || geometry.attributes.position.count<count) {
      geometry.dispose();
      geometry = object.geometry = new T.BufferGeometry();
      const capacity = Math.max(128,2**Math.ceil(Math.log2(count || 1)));
      for (const name of ["position","color"]) geometry.setAttribute(name,
        new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage));
    }
    geometry.setDrawRange(0,count);
    object.frustumCulled = false;
    const {position,color} = geometry.attributes;
    position.needsUpdate = color.needsUpdate = true;
    let index = 0;
    return (p:Point,y:number,tint:T.Color)=>{
      position.setXYZ(index,(p.x-50)*previousAspect,y,p.y-50);
      color.setXYZ(index++,tint.r,tint.g,tint.b);
    };
  }
  function update(data:Chart,positions:Map<string,SpatialPoint>,aspect:number,enabled:boolean,animated:boolean,
    time?:number,motion=true) {
    fill.visible = edges.visible = enabled && !!data.map.factions.length;
    if (!fill.visible) return;
    const hex = usesPaintedTerritories(data.owner.navigation, data.map.factions);
    if (data===previous && previousAspect===aspect &&
      (hex || !animated || !territoryPositionsChanged(data.markers,previousPositions,positions))) return;
    previous = data;
    previousPositions = positions;
    previousAspect = aspect;
    const horizontal = !hex && data.systemId && time !== undefined
      ? data.layout.positions(aspect,time,motion) : undefined;
    regions = hex ? hexRegions(data) : automaticRegions(data,positions,horizontal);
    let faces=0, lines=0;
    for (const region of regions) {
      for (const cap of region.caps) faces += (cap.length-2)*6;
      faces += region.edges.length*6;
      lines += region.edges.length*6;
    }
    const face = buffer(fill,faces), line = buffer(edges,lines);
    const transform = plane(aspect);
    extents = [];
    for (const {caps,edges:sides,bottom,top,color} of regions) {
      const tint = new T.Color(color);
      const dim = tint.clone().multiplyScalar(.14);
      for (const cap of caps) for (let i=1;i<cap.length-1;i++) {
        face(cap[0],top,tint); face(cap[i],top,tint); face(cap[i+1],top,tint);
        face(cap[0],bottom,tint); face(cap[i+1],bottom,tint); face(cap[i],bottom,tint);
      }
      for (const [a,b] of sides) {
        face(a,bottom,tint); face(b,bottom,tint); face(a,top,tint);
        face(b,bottom,tint); face(b,top,tint); face(a,top,tint);
        line(a,top,tint); line(b,top,tint);
        line(a,bottom,tint); line(b,bottom,tint);
        line(a,top,dim); line(a,bottom,dim);
        extents.push(transform.world({...a,elevation:bottom}),transform.world({...a,elevation:top}));
      }
    }
  }
  return {update, get bounds(){return fill.visible ? extents : [];}, get labels(){return fill.visible ? regions : [];},
    dispose(){for (const obj of [fill,edges]) {obj.geometry.dispose();obj.material.dispose();scene.remove(obj);}}
  };
}
