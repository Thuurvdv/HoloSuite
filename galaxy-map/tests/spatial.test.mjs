import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { normalizeMap } from "../src/galaxy-model.ts";
import { quoteTravel, travelScope } from "../src/travel-calculator.ts";
import { chart } from "../src/immersive/chart.ts";
import { plane } from "../src/immersive/projection.ts";
import { bodyRadius, overview, spatialPositions } from "../src/immersive/spatial.ts";
import { cameraRig } from "../src/immersive/camera.ts";
import { DEFAULT_SKY } from "../src/spatial-settings.ts";

globalThis.game = {user:{isGM:true}};
globalThis.foundry = {utils:{randomID:()=>"id"}};
const raw = {id:"m",schemaVersion:4,systems:[{id:"s",x:40,y:40},{id:"t",x:60,y:70}],
  currentSystemId:"s",navigation:{mode:"hex",grid:{enabled:true,aspect:2}}};

function camera() {
  const element = { style:{}, getRootNode(){return this;}, addEventListener(){}, removeEventListener(){} };
  element.ownerDocument = element;
  return cameraRig(element,()=>{});
}

test("unconfigured charts inherit the panorama, independently of 2D assets, and preserve explicit zero",()=>{
  const map = normalizeMap({...raw,backgroundImage:"flat.png"});
  assert.equal(chart(map,"s",false).environment.panorama,DEFAULT_SKY);
  assert.equal(map.systems[0].elevation,0);
  assert.equal(map.systems[0].scale3d,1);
  map.skyImage="galaxy.jpg";
  map.skyBrightness=44;
  assert.equal(chart(map,"s",false).environment.brightness,.44);
  map.systems[0].skyImage="local.jpg";
  map.systems[0].skyBrightness=0;
  assert.deepEqual(chart(map,"s",false).environment,{panorama:"local.jpg",brightness:0,thickness:9});
  assert.equal(chart(map,"t",false).environment.panorama,"galaxy.jpg");
  assert.deepEqual(normalizeMap(JSON.parse(JSON.stringify(map))),map);
});

test("elevation changes world Y alone and 3D scale is independent from marker size and mechanical price",()=>{
  const quote = m => { const scope=travelScope(m,"","t",false); return quoteTravel(scope.owner,scope.from,scope.to,{},scope); };
  const map=normalizeMap(raw);
  const old=quote(map);
  Object.assign(map.systems[0],{elevation:-20,scale3d:2});
  const data=chart(map,"",false);
  const p=spatialPositions(data,2,0,false).get("s");
  assert.deepEqual(plane(2).world(p),{x:-20,y:-20,z:-10});
  assert.deepEqual(quote(normalizeMap(map)),old);
  assert.equal(bodyRadius({iconSize:56,scale3d:1})*2,bodyRadius({iconSize:18,scale3d:2}));
  const rig=camera();
  rig.resize(1280,720,2);
  rig.frame(overview(data,spatialPositions(data,2,0,false),2));
  assert.equal(rig.snapshot().target.y,-11); // Includes the different radii at both extremes.
  assert.ok(rig.camera().isPerspectiveCamera);
  rig.dispose();
});

import { automaticRegions, hexRegions } from "../src/immersive/volumes.ts";
import { spatialRoute } from "../src/immersive/spatial.ts";
import { shipPath } from "../src/immersive/navigation.ts";
import { TRAVEL_ANIMATION_MS } from "../src/galaxy-model.ts";

test("nested moving orbits preserve radius and inherit height from their actual parent",()=>{
  const objects=[
    {id:"m",elevation:-3,orbit:{centerId:"p",orbitId:"inner",angle:0}},
    {id:"p",elevation:4,inclination:90,orbit:{centerId:"a",orbitId:"outer",angle:90,period:20,epoch:1000},orbits:[{id:"inner",radius:4}]},
    {id:"a",x:40,y:40,elevation:9,orbits:[{id:"outer",radius:15}]},
    {id:"free",elevation:-8,orbit:{centerId:"gone",orbitId:"none"}}];
  const data=chart(normalizeMap({...raw,systems:[{id:"s",objects}]}),"s",false);
  for (const t of [1000,6000,11000]) {
    const points=spatialPositions(data,2,t,true);
    const p=points.get("p");
    const flat=data.layout.positions(2,t,true).get("p");
    assert.equal(p.x,flat.x);
    assert.ok(Math.abs(p.y-40)<1e-8);
    assert.ok(Math.abs(p.elevation-(9+flat.y-40))<1e-8);
    assert.equal(points.get("m").elevation,p.elevation);
    for (const aspect of [.6,2]) {
      const world=spatialPositions(data,aspect,t,true);
      for (const [id,parent,r] of [["p","a",15],["m","p",4]]) {
        const a=world.get(id), b=world.get(parent);
        const distance=Math.hypot((a.x-b.x)*aspect,a.y-b.y,a.elevation-b.elevation);
        assert.ok(Math.abs(distance-r*Math.min(1,aspect))<1e-8);
      }
    }
    assert.equal(points.get("free").elevation,-8);
  }
});

test("route heights follow live endpoints while ship progress uses the horizontal course",()=>{
  const path=spatialRoute({x:1,y:0,elevation:-4},[{x:3,y:0}],{x:3,y:12,elevation:12},2);
  assert.deepEqual(path[1],{x:3,y:0,elevation:0});
  assert.deepEqual(shipPath(path,2,0)(TRAVEL_ANIMATION_MS/2),{x:3,y:4,elevation:4});
});

test("singleton, pair and collinear hulls bound visible elevations",()=>{
  for (const n of [1,2,3]) {
    const systems=Array.from({length:n},(_,i)=>({id:String(i),x:45+i*5,y:50,factionId:"u",elevation:i*12-9}));
    const data=chart(normalizeMap({...raw,systems,factions:[{id:"u",name:"Union"}]}),"",false);
    const regions=automaticRegions(data,spatialPositions(data,2,0,false));
    assert.equal(regions.length,1);
    assert.ok(regions[0].bottom < -9 && regions[0].top > systems.at(-1).elevation);
    assert.ok(regions[0].edges.length>=6);
  }
});

test("adjacent cells share no wall and a separate island keeps its six sides",()=>{
  const data=chart(normalizeMap({...raw,territoryThickness:16,factions:[{id:"u",name:"Union"}]}),"",false);
  data.owner.navigation.sectors=Object.fromEntries(["0,0","1,0","5,2"].map(k=>[k,{factionId:"u"}]));
  assert.deepEqual(hexRegions(data).map(r=>[r.edges.length,r.top-r.bottom]),[[10,16],[6,16]]);
});

test("follow preserves the camera offset, zoom is bounded and resetting the view releases the target",()=>{
  const rig=camera();
  rig.resize(900,600,1);
  rig.focus({x:1,y:8,z:4,radius:3},true,true);
  rig.tick({x:1,y:8,z:4},true);
  const old=rig.snapshot();
  rig.tick({x:4,y:12,z:4},true);
  assert.ok(rig.snapshot().position.sub(old.position).distanceTo(new Vector3(3,4,0))<1e-6);
  rig.zoom(.5);
  rig.tick({x:4,y:12,z:4},true);
  assert.ok(rig.snapshot().position.distanceTo(rig.snapshot().target)<20);
  rig.home();
  assert.equal(rig.following,false);
  rig.dispose();
});

test("coincident endpoints support vertical travel animation without adding path length",()=>{
  const path=spatialRoute({x:2,y:4,elevation:-6},[],{x:2,y:4,elevation:10},1);
  assert.deepEqual(shipPath(path,1,0)(TRAVEL_ANIMATION_MS/2),{x:2,y:4,elevation:2});
});
