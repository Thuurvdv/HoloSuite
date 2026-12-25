import test from "node:test";
import assert from "node:assert/strict";
import { plane } from "../src/immersive/projection.ts";
import { chart } from "../src/immersive/chart.ts";
import { reference, sceneService } from "../src/immersive/scene-service.ts";
import { hexCenter, toHex } from "../src/hex-grid.ts";
globalThis.game = { user: { isGM: true }, scenes: [] };
globalThis.foundry = { utils: { randomID: () => "id" } };
const map = { schemaVersion: 4, id:"map", title:"Map", visibility:"players", systems:[
  { id:"a", x:0, y:0 }, { id:"b", x:100, y:100 }
] };
test("references are versioned, minimal and creation coalesces local clicks", async () => {
  assert.equal(reference({ version:2, mapId:"map", scope:"galaxy" }), null);
  assert.equal(reference({ version:1, mapId:"map", scope:"system" }), null);
  game.folders = [{name:"GalaxyMap",type:"Actor",id:"wrong"}];
  const service = sceneService(game, async data => {
    await Promise.resolve();
    const scene = { data, getFlag: (scope,key) => data.flags[scope][key] };
    game.scenes.push(scene);
    return scene;
  }, async data=>{
    const folder={...data,id:"folder"};
    game.folders.push(folder);
    return folder;
  });
  const [a,b] = await Promise.all([service.ensure(map),service.ensure(map)]);
  assert.equal(a,b);
  assert.equal(a.data.active,false);
  assert.deepEqual(a.data.flags["galaxy-map"].immersive,{version:1,mapId:"map",scope:"galaxy"});
  assert.equal(await service.ensure(map),a);
  assert.notEqual(await service.ensure(map,"a"),a);
  assert.throws(()=>service.ensure(map,"gone"));
  assert.equal(game.scenes.length,2);
  assert.deepEqual(game.folders[1],{id:"folder",name:"GalaxyMap",type:"Scene",color:"#87CEFA"});
  assert.equal(game.folders.length,2);
  assert.ok(game.scenes.every(s=>s.data.folder==="folder"));
  const playerService = sceneService({user:{isGM:false},scenes:[]},()=>assert.fail("Unexpected scene creation"));
  assert.throws(()=>playerService.ensure(map));
});
test("north, east, edge conversion and grid geometry are viewport independent", () => {
  for (const aspect of [0.6, 2.5, 16/9]) {
    const p=plane(aspect);
    assert.deepEqual(p.world(map.systems[0]),{x:-50*aspect,y:0,z:-50});
    assert.deepEqual(p.world(map.systems[1]),{x:50*aspect,y:0,z:50});
    const {grid}=chart({...map,navigation:{grid:{enabled:true,aspect}}},"",false);
    const cell={q:2,r:3};
    assert.deepEqual(toHex(p.chart(p.world(hexCenter(cell,grid))),grid),cell);
  }
  assert.equal(chart(map,"",false).aspect(2.4),2.4);
  assert.equal(chart(map,"missing",false),null);
  assert.equal(chart({...map,visibility:"gm"},"",true),null);
});

import { createOrbitLayout } from "../src/orbits.ts";
import { normalizeMap } from "../src/galaxy-model.ts";
function body(id,kind,x,parent) {
  return {id,kind,x,y:40,orbits:[{id:"ring",radius:4}],
    ...(parent && {orbit:{centerId:parent,orbitId:"ring",angle:25,period:20}})};
}
test("binary, nested, rogue and starless layouts match the shared evaluator without mutation",()=>{
  const objects=[body("station","station",8,"moon"),body("moon","moon",10,"planet"),
    body("planet","planet",12,"a"),body("other","planet",70,"b"),
    body("a","star",20),body("b","star",80),body("rogue","planet",50),body("dock","station",60),
    body("broken","moon",35,"missing"),body("x","other",31,"y"),body("y","other",33,"x")];
  for (const list of [objects,objects.filter(o=>o.kind!=="star")]) {
    const raw=normalizeMap({...map,systems:[{id:"sys",objects:list}]});
    const copy=structuredClone(raw);
    const data=chart(raw,"sys",false);
    assert.deepEqual(data.markers.map(m=>m.id),list.map(m=>m.id));
    const actual=data.layout.positions(1.7,7450);
    assert.deepEqual(actual,createOrbitLayout(raw.systems[0].objects).positions(1.7,7450));
    for (const id of ["rogue","dock","broken","x","y"]) assert.equal(actual.get(id).x,list.find(o=>o.id===id).x);
    assert.equal(data.layout.attachments.get("station").attachment.centerId,"moon");
    assert.deepEqual(raw,copy);
  }
});

import { hoveredRouteName, paintLines, vertices } from "../src/immersive/overlays.ts";
import { shipPath } from "../src/immersive/navigation.ts";
import { quoteTravel, travelScope } from "../src/travel-calculator.ts";
import { TRAVEL_ANIMATION_MS } from "../src/galaxy-model.ts";
test("immersive route hover follows projected bends and respects route visibility", () => {
  const data = chart({ ...map, routes: [
    { id: "named", fromSystemId: "a", toSystemId: "b", name: "Blue Run", waypoints: [{ x: 0, y: 100 }] },
    { id: "secret", fromSystemId: "a", toSystemId: "b", name: "Back Door", visibility: "gm" }
  ] }, "", true);
  const positions = data.layout.positions(1, 0);
  const ctx = { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {} };
  const paint = (Routes, project = p => ({ ...p, z: 0 })) =>
    paintLines(ctx, data, positions, 1, project, { Routes }, [], "#fff", [], "");
  const routes = paint(true);
  assert.equal(hoveredRouteName(routes, 3, 50), "Blue Run");
  assert.equal(hoveredRouteName(routes, 50, 102), "Blue Run");
  assert.equal(hoveredRouteName(routes, 50, 50), undefined);
  assert.equal(hoveredRouteName(paint(false), 3, 50), undefined);
  assert.equal(hoveredRouteName(paint(true, p => ({ ...p, z: p.x ? 0 : -2 })), 50, 102), undefined);
});

test("player charts filter contacts, ownership, sectors and routes and reuse authoritative quotes",()=>{
  const raw={...map, currentSystemId:"a", systems:[{id:"a",x:20,y:25,factionId:"hidden",objects:[
    {id:"planet",visibility:"players"},{id:"secret",visibility:"gm"}]},
    {id:"b",x:68,y:67,status:"undiscovered",markerImage:"secret.webp"},{id:"c",visibility:"gm"}],
    factions:[{id:"hidden",visibility:"gm"}],
    navigation:{mode:"hybrid",grid:{enabled:true,aspect:1.75},sectors:{
      "1,0":{visibility:"gm"},"2,0":{visibility:"players",notes:"private",color:"#aaaaaa"}}},
    routes:[{id:"r",fromSystemId:"a",toSystemId:"b",calculation:"calculated",waypoints:[{x:33,y:59}]},
      {id:"h",fromSystemId:"a",toSystemId:"c"},{id:"private",fromSystemId:"a",toSystemId:"b",visibility:"gm"}]};
  const data=chart(raw,"",true);
  assert.deepEqual(data.markers.map(m=>m.id),["a","b"]);
  assert.equal(data.markers[0].factionId,"");
  assert.equal(data.markers[1].displayName,"???");
  assert.equal(data.markers[1].displayMarkerImage,"");
  assert.deepEqual(data.routes.map(r=>r.id),["r"]);
  assert.deepEqual(Object.keys(data.owner.navigation.sectors),["2,0"]);
  assert.equal(data.owner.navigation.sectors["2,0"].notes,"");
  assert.equal(chart(raw,"b",true),null);
  assert.deepEqual(chart(raw,"a",true).markers.map(m=>m.id),["planet"]);
  const quote=m=>{const scope=travelScope(m,"","b",true);return quoteTravel(scope.owner,scope.from,scope.to,{routeId:"r"},scope);};
  assert.deepEqual(quote(data.map),quote(normalizeMap(raw)));
  assert.deepEqual(vertices(data.routes[0].navigationPoints),quote(data.map).points);
});
test("approved ship path follows bends and expires without changing map data",()=>{
  const at=shipPath([{x:0,y:0},{x:10,y:0},{x:10,y:20}],2,0);
  assert.deepEqual(at(TRAVEL_ANIMATION_MS/2),{x:10,y:0});
  assert.equal(at(TRAVEL_ANIMATION_MS),null);
});

import { createHost } from "../src/immersive/scene-host.ts";
import { images } from "../src/immersive/assets.ts";
test("stale imports cannot resurrect a host, refresh preserves it, and teardown is idempotent",async()=>{
  const pauses=[];
  let mounted=0,disposed=0,refreshed=0,removed=0;
  let ready;
  const pending=new Promise(resolve=>{ready=resolve;});
  const host=createHost({},()=>pending);
  const view={isConnected:true,parentElement:{},after(){},getBoundingClientRect:()=>({width:800,height:450,left:0,top:0})};
  const board={scene:{getFlag:()=>({version:1,mapId:"map",scope:"galaxy"})},app:{view}};
  globalThis.document={createElement:()=>({dataset:{},style:{},remove(){removed++;}})};
  globalThis.getComputedStyle=()=>({zIndex:"0"});
  const stale=host.start(board);
  await host.start({scene:{},app:{view}});
  ready({mount(){mounted++;return {setPaused(value){pauses.push(value);},dispose(){disposed++;},refresh(){refreshed++;}};}});
  await stale;
  assert.equal(mounted,0);
  await host.start(board);
  const first={}, second={};
  host.setPlanetView(first,true);
  host.setPlanetView(first,true); // Rerendering details must not acquire a second pause.
  host.setPlanetView(second,true);
  host.setPlanetView(first,false);
  assert.deepEqual(pauses,[true]);
  host.setPlanetView(second,false);
  assert.deepEqual(pauses,[true,false]);
  host.setPlanetView(first,true);
  host.refresh("other");
  host.refresh("map");
  assert.deepEqual([mounted,refreshed,disposed],[1,1,0]);
  await host.start(board);
  host.setPlanetView(first,false);
  assert.deepEqual(pauses,[true,false,true]);
  host.stop();host.stop();
  assert.deepEqual([mounted,disposed,removed],[2,2,2]);
});
test("texture ownership discards late loads and shares repeated URLs",()=>{
  const created=[];
  globalThis.Image=class {constructor(){created.push(this);this.width=this.height=64;}};
  let draws=0;
  const cache=images(()=>draws++,128);
  cache.sync(["old","old"]);
  const stale=created[0].onload;
  cache.sync(["new"]);
  stale();
  assert.equal(draws,0);
  assert.equal(created.length,2);
  created[1].onload();
  const texture=cache.get("new");
  let disposed=0;
  texture.addEventListener("dispose",()=>disposed++);
  cache.sync(["new","new"]);
  assert.equal(cache.get("new"),texture);
  cache.dispose();cache.dispose();
  assert.deepEqual([draws,disposed],[1,1]);
  assert.equal(created[1].onload,null);
});
test("100 and 500 system charts retain exactly their authored IDs and painted cells",()=>{
  for (const n of [100,500]) {
    const systems=Array.from({length:n},(_,i)=>({id:"s"+i,x:i%25*4,y:Math.floor(i/25)*4}));
    const sectors=Object.fromEntries(Array.from({length:100},(_,i)=>[i%10+","+Math.floor(i/10),{color:"#aa3322"}]));
    const raw=normalizeMap({...map,systems,navigation:{grid:{enabled:true,size:2},sectors}});
    const start=performance.now();
    const data=chart(raw,"",false);
    console.log(n,"systems + 100 sectors, presenter and orbit setup (ms)",(performance.now()-start).toFixed(2));
    assert.deepEqual(data.markers.map(m=>m.id),systems.map(m=>m.id));
    assert.equal(Object.keys(data.owner.navigation.sectors).length,100);
    assert.deepEqual(normalizeMap(JSON.parse(JSON.stringify(raw))),raw);
  }
});

import { cameraRig } from "../src/immersive/camera.ts";
import { Vector3 } from "three";
test("the perspective camera preserves chart orientation, zoom focus and dispose input listeners",()=>{
  const handlers=new Set();
  const element={style:{},getRootNode(){return this;},
    addEventListener(type,fn){handlers.add(fn);},removeEventListener(type,fn){handlers.delete(fn);}};
  element.ownerDocument=element;
  const rig=cameraRig(element,()=>{});
  const p=plane(2.5);
  const position=p.world({x:10,y:15});
  rig.resize(1400,800,2.5);
  const perspective=rig.snapshot();
  assert.equal(rig.toggle,undefined);
  const project=point=>{
    rig.camera().updateMatrixWorld();
    return new Vector3().copy(point).project(rig.camera());
  };
  for (const [width,height] of [[800,1200],[1400,800]]) {
    rig.resize(width,height,2.5);
    const nw=project(position);
    const se=project(p.world({x:90,y:85}));
    assert.ok(nw.x<0 && nw.y>0 && se.x>0 && se.y<0);
    assert.ok(Math.abs(nw.x)<1 && Math.abs(se.x)<1);
  }
  rig.focus(position,true);
  rig.tick();
  assert.ok(Math.abs(project(position).x)<1e-8 && Math.abs(project(position).y)<1e-8);
  rig.zoom(.75);
  rig.tick(undefined,true);
  const focused=rig.snapshot();
  rig.setPaused(true);
  assert.equal(rig.tick(),false);
  rig.setPaused(false);
  assert.deepEqual(rig.snapshot(),focused);
  rig.restore(perspective);
  assert.ok(rig.camera().isPerspectiveCamera);
  rig.dispose();
  assert.equal(handlers.size,0);
});

test("interrupted activation retries once after draw and respects subsequent local views",()=>{
  const hooks={}, frames=[];
  const old = Object.fromEntries(["Hooks","window","canvas","game","requestAnimationFrame"].map(k=>[k,globalThis[k]]));
  let attempts=0;
  const ordinary={id:"ordinary"}, target={id:"linked",view:async()=>{attempts++;},
    getFlag:()=>({version:1,mapId:"map",scope:"galaxy"})};
  const board={loading:true,ready:false,scene:ordinary};
  const scenes={active:target,viewed:ordinary};
  try {
    Object.assign(globalThis,{canvas:board,Hooks:{on:(name,fn)=>hooks[name]=fn},
      window:{addEventListener(){}},requestAnimationFrame:fn=>frames.push(fn),
      game:{scenes,settings:{get:()=>false}}});
    createHost({}).install();
    for(const override of [false,true]) {
      Object.assign(board,{ready:false,loading:true});
      scenes.viewed=ordinary;
      hooks.updateScene(target,{active:true});
      board.ready=true;
      hooks.canvasReady(board);
      board.loading=false;
      if (override) scenes.viewed={id:"local"};
      frames.shift()();
      assert.equal(attempts,1);
    }
    hooks.canvasReady(board);
    assert.equal(frames.length,0);
  } finally {Object.assign(globalThis,old);}
});
