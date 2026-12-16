import { volumes } from "./volumes";
import { sky } from "./sky";
import { DEFAULT_SKY } from "../spatial-settings";
import { bodyRadius, overview, spatialPositions, spatialRoute } from "./spatial";
import { navigation, shipPath } from "./navigation";
import { paintLines, type Layers } from "./overlays";
import type { Point } from "../hex-grid";
import { TRAVEL_ANIMATION_MS } from "../galaxy-model";
import { bodies } from "./bodies";
import * as T from "three";
import { areFactionsEnabled } from "../faction-ratings";
import { orbitTime } from "../orbits";
import { images } from "./assets";
import { chart, type Chart } from "./chart";
import { cameraRig } from "./camera";
import { paintMarkers, type Hit } from "./markers";
import { plane } from "./projection";
import { button, line, select } from "./ui";

declare const game: any;

export function mount(root: HTMLElement, link: any, deps: any) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement;
  canvas.ariaLabel = "Galaxy chart. Drag to orbit, right-drag to pan, scroll to zoom.";
  const hud = document.createElement("canvas");
  const ctx = hud.getContext("2d")!;
  const bar = document.createElement("nav");
  bar.ariaLabel = "Immersive chart controls";
  const panel = document.createElement("aside");
  root.append(canvas,hud,bar,panel);
  const scene = new T.Scene();
  scene.background = new T.Color("#03070b");
  const backdrop = sky(scene);
  const listeners = new AbortController();
  const {signal} = listeners;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const player = !game.user.isGM;
  const accent = getComputedStyle(root).getPropertyValue("--hs-cyan").trim() || "#69e8ff";
  const models = bodies(scene,accent);
  const territories = volumes(scene);
  const nav = navigation(deps,invalidate);
  let ship: ReturnType<typeof shipPath> | null = null;
  const layers: Layers = { Labels:true, Routes:true, Orbits:true, Factions:true };
  let frame = 0, width = 0, height = 0, dpr = 1;
  let visible = true, hologram = false, paused = false;
  let data: Chart | null = null;
  let revision = "";
  let reframe = true;
  let systemId = link.systemId, selected = "", previous: any;
  let projection = plane();
  let hits: Hit[] = [];
  let positions = new Map();
  const sizes = new Map<string,number>();
  const textures = images(invalidate, Math.min(4096,renderer.capabilities.maxTextureSize));
  const rig = cameraRig(canvas,invalidate);
  const vector = new T.Vector3();

  function invalidate() {
    if (!paused && !frame && !signal.aborted && !document.hidden && visible && root.isConnected)
      frame = requestAnimationFrame(draw);
  }
  function resize() {
    deps.fit();
    width = root.clientWidth;
    height = root.clientHeight;
    if (!width || !height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width,height,false);
    hud.width = Math.round(width*dpr);
    hud.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    rig.resize(width,height,projection.aspect);
  }
  let followButton: HTMLButtonElement | undefined;
  function project(p: {x:number;y:number}) {
    const camera=rig.camera();
    vector.copy(projection.world(p)).applyMatrix4(camera.matrixWorldInverse);
    const pixels=height*.5*camera.projectionMatrix.elements[5]/Math.max(.01,-vector.z);
    vector.applyMatrix4(camera.projectionMatrix);
    return {x:(1+vector.x)*width/2,y:(1-vector.y)*height/2,z:vector.z,pixels};
  }
  function draw() {
    frame = 0;
    if (paused || !width || !height || !visible || document.hidden || !root.isConnected || !data) return;
    try {
      const background = textures.get(data.owner.backgroundImage);
      const ratio = data.aspect(background && background.image.width / background.image.height);
      if (projection.aspect !== ratio) {
        projection = plane(ratio);
        reframe = true;
        rig.resize(width,height,ratio);
      }
      backdrop.update(textures.get(data.environment.panorama) ?? textures.get(DEFAULT_SKY),
        data.environment.brightness, width/height, !textures.get(data.environment.panorama) || data.environment.panorama===DEFAULT_SKY);
      const time = orbitTime();
      if (reframe || data.layout.animated) positions = spatialPositions(data,ratio,time,!reduced.matches);
      territories.update(data,positions,ratio,layers.Factions,reframe || (data.layout.animated && !reduced.matches));
      if (reframe) {
        rig.frame([...overview(data,positions,ratio),...territories.bounds]);
        reframe = false;
      }
      const moving = rig.tick(positions.has(selected) ? projection.world(positions.get(selected)) : undefined,reduced.matches);
      if (followButton && followButton.ariaPressed!==String(rig.following))
        followButton.ariaPressed=String(rig.following);
      const spinning = models.update(data,positions,projection.world,rig.camera(),height,textures.get,sizes,reduced.matches ? 0 : time);
      renderer.render(scene,rig.camera());
      ctx.clearRect(0,0,width,height);
      paintLines(ctx,data,positions,ratio,project,layers,nav.preview,accent,territories.labels,selected);
      const encounter = data.map.currentLocation.systemId === systemId && data.map.currentLocation.encounter;
      const movingShip = ship?.(performance.now());
      const location = movingShip || encounter;
      if (location) {
        const p = project(location);
        ctx.save();
        ctx.fillStyle = "#62ffb6";
        ctx.shadowBlur = 14;
        ctx.shadowColor = ctx.fillStyle;
        ctx.font = "24px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("◆",p.x,p.y+7);
        ctx.restore();
      }
      if (movingShip) invalidate();
      else ship = null;
      hits = paintMarkers(ctx,data,positions,project,selected,layers.Labels,textures.get,sizes,accent,hologram);
      if (moving || ((spinning || data.layout.animated) && !reduced.matches)) invalidate();
    } catch (error) {
      console.error("Galaxy Map | Draw failed",error);
      deps.fail();
    }
  }
  function choose(id: string) {
    nav.reset();
    rig.cancel();
    selected = id;
    controls();
    invalidate();
  }
  function enter(id: string) {
    if (id) previous = rig.snapshot();
    nav.reset();
    const old = systemId;
    systemId = id;
    selected = id ? "" : old;
    refresh();
    if (!reduced.matches) root.animate([{opacity:.55},{opacity:1}],{duration:220});
    if (!id && previous) rig.restore(previous);
    else rig.home();
    controls();
  }
  function controls() {
    followButton=undefined;
    bar.replaceChildren();
    panel.replaceChildren();
    if (systemId) button(bar,"↑ Galaxy",()=>enter(""));
    if (data) {
      if (data.map.currentLocation.systemId === systemId && data.map.currentLocation.encounter) {
        if (player) line(bar,"Travel paused");
        else button(bar,"Continue travel",()=>deps.continueTravel(data!.map.id));
      }
      const scope=line(bar,"","div");
      line(scope,systemId ? data.owner.displayName : data.map.title,"small");
      const picker = select(scope,"Select destination",[["",systemId ? data.owner.displayName : data.map.title],
        ...data.markers.map(m=>[m.id,m.displayName])],selected,choose);
      picker.title = "Select a marker, including overlapping contacts";
      const camera=line(bar,"","div");
      button(camera,"Zoom out",()=>rig.zoom(1.33));
      button(camera,"Zoom in",()=>rig.zoom(.75));
      function focus(follow=false) {
        const point = positions.get(selected);
        const marker = data?.byId.get(selected);
        if (marker && point) rig.focus({ ...projection.world(point), radius: marker.obscured ? 2 : bodyRadius(marker) },reduced.matches,follow);
      }
      if (data.moving.has(selected) && !reduced.matches) {
        followButton=button(camera,"Follow",()=>{
          if (rig.following) {rig.cancel(); invalidate();}
          else focus(true);
        });
        followButton.ariaPressed=String(rig.following);
      } else if (selected) button(camera,"Focus",()=>focus());
      button(bar,hologram ? "Realistic" : "Holographic",()=>{
        hologram = !hologram;
        root.classList.toggle("is-holographic",hologram);
        models.sync(data,hologram);
        controls();
        invalidate();
      });
      const menu = document.createElement("details");
      line(menu,"Layers","summary");
      const options=line(menu,"","div");
      for (const key of Object.keys(layers) as (keyof Layers)[]) {
        if (key==="Orbits" && !systemId || key==="Factions" && !areFactionsEnabled()) continue;
        const label = document.createElement("label");
        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = layers[key];
        check.onchange = ()=>{layers[key]=check.checked;reframe = key==="Factions" || reframe;invalidate();};
        label.append(check,key);
        options.append(label);
      }
      bar.append(menu);
      const m = data.markers.find(m=>m.id===selected);
      if (m) {
        line(panel,systemId ? data.owner.displayName : data.map.title,"small");
        line(panel,m.displayName,"h3");
        line(panel,[m.id===data.current && "Party location", systemId ? m.displayType : "System",m.displayStatus,m.factionName].filter(Boolean).join(" · "));
        if (m.displayDescription) line(panel,m.displayDescription);
        if (!systemId && !m.obscured) button(panel,"Explore system",()=>enter(m.id));
        if (systemId && m.canInspectSystem && !m.obscured) {
          button(panel,"Surface & landing sites",()=>{
            void deps.focusLocation(link.mapId,{systemId,objectId:m.id},{detail:true,playerMode:player});
          });
        }
        nav.show(panel,data,selected);
      }
      button(bar,player ? "2D map" : "2D editor",()=>{
        if (systemId && selected) void deps.focusLocation(link.mapId,{systemId,objectId:selected},{playerMode:player});
        else deps.openMap(link.mapId);
      });
    } else {
      line(panel,"This chart is unavailable. Check access with your GM.");
      if (!player) {
        const maps = deps.getMaps();
        if (maps.length) {
          const picker = select(panel,"Replacement map",maps.map((m:any)=>[m.id,m.title]),link.mapId,()=>{});
          button(panel,"Relink to galaxy",()=>deps.repair(picker.value));
        }
      }
    }
    button(bar,"Exit 3D",deps.exit);
  }
  function refresh() {
    const raw = deps.getRawMap(link.mapId);
    const disabled = !areFactionsEnabled();
    // A settings change, local store refresh and socket echo can describe the same edit.
    const next = JSON.stringify([systemId,disabled,raw]);
    if (revision === next && data) return;
    revision = next;
    data = chart(raw,systemId,player,disabled);
    if (!data?.markers.some(m=>m.id===selected)) { selected = ""; nav.reset(); rig.cancel(); }
    if (!data?.moving.has(selected) && rig.following) rig.cancel();
    reframe = true;
    ship = null;
    positions = data ? spatialPositions(data,projection.aspect,orbitTime(),!reduced.matches) : new Map();

    hits = [];
    const paths = models.sync(data,hologram);
    textures.sync(data ? [DEFAULT_SKY,data.environment.panorama,data.grid.enabled ? "" : data.owner.backgroundImage,...paths,...data.markers.map(m=>m.displayMarkerImage)] : []);
    canvas.hidden = hud.hidden = !data;
    controls();
    invalidate();
  }
  let down: PointerEvent | undefined;
  canvas.addEventListener("pointerdown",(e:PointerEvent)=>{ down = e.isPrimary && e.button===0 ? e : undefined; },{signal});
  canvas.addEventListener("pointerup",(e:PointerEvent)=>{
    bar.querySelector("details")?.removeAttribute("open");
    if (!down || e.pointerId!==down.pointerId || Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>5) return;
    const rect = canvas.getBoundingClientRect();
    const matches = hits.filter(p=>Math.hypot(e.clientX-rect.left-p.x,e.clientY-rect.top-p.y)<=p.radius);
    const next = matches.length ? (matches.findIndex(m=>m.id===selected)+1)%matches.length : 0;
    choose(matches[next]?.id ?? "");
  },{signal});
  canvas.addEventListener("webglcontextlost",deps.fail,{signal});
  root.addEventListener("wheel",e=>e.stopPropagation(),{signal});
  document.addEventListener("visibilitychange",invalidate,{signal});
  reduced.addEventListener("change",()=>{rig.cancel(); controls(); invalidate();},{signal});
  const observer = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry])=>{ visible = entry.isIntersecting; invalidate(); });
  function dispose() {
    listeners.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    visibility.disconnect();
    rig.dispose();
    territories.dispose();
    models.dispose();
    textures.dispose();
    backdrop.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  try {
    observer.observe(deps.view);
    if (deps.sidebar) observer.observe(deps.sidebar);
    visibility.observe(root);
    resize();
    refresh();
  } catch (error) { dispose(); throw error; }
  function travel(event:any) {
    if (!data || reduced.matches || (event.systemId || "")!==systemId) return;
    const from = systemId ? event.fromObjectId : event.fromSystemId;
    const to = systemId ? event.toObjectId : event.toSystemId;
    const path:Point[] = event.points;
    if ((event.resuming ? !data.map.currentLocation.encounter : from!==data.current) || !positions.has(from) || !positions.has(to)
      || !Array.isArray(path) || path.length<2 || !path.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y))) return;
    const end = event.stopping ? path.at(-1)! : spatialPositions(data,projection.aspect,orbitTime()+TRAVEL_ANIMATION_MS,true).get(to)!;
    ship = shipPath(spatialRoute(event.resuming ? path[0] : positions.get(from),path.slice(1,-1),end,projection.aspect),projection.aspect,performance.now());
    invalidate();
  }
  function setPaused(value: boolean) {
    if (paused === value || signal.aborted) return;
    paused = root.inert = value;
    rig.setPaused(value);
    if (paused) {
      cancelAnimationFrame(frame);
      frame = 0;
      down = undefined;
    } else invalidate();
  }
  return { refresh, travel, dispose, setPaused };
}
