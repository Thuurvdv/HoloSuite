import { volumes } from "./volumes";
import { sky } from "./sky";
import { DEFAULT_SKY } from "../spatial-settings";
import { bodyRadius, overview, spatialPositions, spatialRoute } from "./spatial";
import { navigation, shipPath } from "./navigation";
import { quoteSignature, quoteTravel } from "../travel-calculator";
import { hoveredRouteName, paintLines, type Layers, type RouteHit } from "./overlays";
import { gridGeometry, type Point } from "../hex-grid";
import { TRAVEL_ANIMATION_MS } from "../galaxy-model";
import { bodies } from "./bodies";
import * as T from "three";
import { areFactionsEnabled } from "../faction-ratings";
import { playMapSound } from "../navigation-sounds";
import { beltMeshes } from "./belts";
import { createOrbitClock, orbitTime } from "../orbits";
import { images } from "./assets";
import { chart, type Chart } from "./chart";
import { cameraRig } from "./camera";
import { paintMarkers, paintMiniature, type Hit } from "./markers";
import { getTravelShip, type TravelShip } from "../holodock-integration";
import { plane } from "./projection";
import { button, line, select, updateSelect } from "./ui";

/** A waiting ship lies level with its nose to the left. */
const HOVER_HEADING = -Math.PI / 2;

declare const game: any;

export function mount(root: HTMLElement, link: any, deps: any) {
  const hud = document.createElement("canvas");
  const context = hud.getContext("2d");
  if (!context) throw Error("The immersive HUD could not be initialized.");
  const ctx = context;
  const renderer = new T.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement;
  canvas.ariaLabel = "Galaxy chart. Drag to orbit, right-drag to pan, scroll to zoom.";
  const bar = document.createElement("nav");
  bar.ariaLabel = "Immersive chart controls";
  const panel = document.createElement("aside");
  const routeTooltip = document.createElement("div");
  routeTooltip.className = "gmf-route-tooltip";
  routeTooltip.hidden = true;
  root.append(canvas,hud,bar,panel,routeTooltip);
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
  const belts = beltMeshes(scene);
  const orbitClocks = new Map<string, ReturnType<typeof createOrbitClock>>();
  function orbitClock() {
    let clock = orbitClocks.get(systemId);
    if (!clock) orbitClocks.set(systemId, clock = createOrbitClock());
    return clock;
  }
  const detail = line(panel,"","div");
  const nav = navigation(deps,panel,invalidate);
  let ship: { event: any; signature: string; at: ReturnType<typeof shipPath> } | null = null;
  let shipHeading = 0;
  const layers: Layers = { Labels:true, Routes:true, Orbits:true, Factions:true };
  let frame = 0, width = 0, height = 0, dpr = 1;
  let ambient: ReturnType<typeof setTimeout> | undefined;
  let aspectTimer: ReturnType<typeof setTimeout> | undefined;
  let aspectKey = "", aspectSource = "", aspectPending = false;
  let hudDirty = true;
  let visible = true, hologram = false, paused = false;
  let data: Chart | null = null;
  let vessel: TravelShip | null = null;
  let revision = "";
  let reframe = true, orbitDirty = false;
  let systemId = link.systemId, selected = "", previous: any;
  let projection = plane();
  let hits: Hit[] = [];
  let routeHits: RouteHit[] = [];
  let positions = new Map();
  const sizes = new Map<string,number>();
  const textures = images(invalidate, Math.min(4096,renderer.capabilities.maxTextureSize));
  const rig = cameraRig(canvas,invalidate);
  const vector = new T.Vector3();

  function canDraw() {
    return !paused && !signal.aborted && !document.hidden && visible && root.isConnected;
  }
  function invalidate() {
    hudDirty = true;
    clearTimeout(ambient);
    if (canDraw() && !frame) frame = requestAnimationFrame(draw);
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
  function project(p: {x:number;y:number}) {
    const camera=rig.camera();
    vector.copy(projection.world(p)).applyMatrix4(camera.matrixWorldInverse);
    const pixels=height*.5*camera.projectionMatrix.elements[5]/Math.max(.01,-vector.z);
    vector.applyMatrix4(camera.projectionMatrix);
    return {x:(1+vector.x)*width/2,y:(1-vector.y)*height/2,z:vector.z,pixels};
  }
  function draw() {
    frame = 0;
    if (!canDraw() || !width || !height || !data) return;
    try {
      if (aspectPending && textures.pending(aspectSource) && aspectTimer !== undefined) return;
      if (aspectPending) {
        clearTimeout(aspectTimer);
        aspectTimer = undefined;
        aspectPending = false;
        const image = textures.get(aspectSource)?.image;
        const ratio = data.aspect(image && image.width / image.height);
        if (projection.aspect !== ratio) {
          projection = plane(ratio);
          rig.resize(width,height,ratio);
        }
        canvas.hidden = hud.hidden = false;
        camera.inert = false;
        reframe = true;
      }
      const ratio = projection.aspect;
      backdrop.update(textures.get(data.environment.panorama) ?? textures.get(DEFAULT_SKY),
        data.environment.brightness, width/height, !textures.get(data.environment.panorama) || data.environment.panorama===DEFAULT_SKY);
      const time = orbitTime();
      const clock = orbitClock();
      const motion = !reduced.matches;
      const animated = motion && !clock.paused;
      const orbiting = data.layout.animated && animated;
      const beltsSpinning = layers.Orbits && data.layout.spinningBelts && animated;
      const orbitPhase = clock.time(time);
      if (reframe || orbitDirty || orbiting) positions = spatialPositions(data,ratio,orbitPhase,motion);
      if (reframe || orbitDirty || orbiting || beltsSpinning) {
        belts.update(positions,ratio,projection.world,layers.Orbits,orbitPhase,motion);
      }
      territories.update(data,positions,ratio,layers.Factions,reframe || orbitDirty || orbiting,orbitPhase,!reduced.matches);
      orbitDirty = false;
      if (reframe) {
        rig.frame([...overview(data,positions,ratio),...territories.bounds,...belts.bounds(positions,ratio,projection.world)]);
        reframe = false;
      }
      const moving = rig.tick(positions.has(selected) ? projection.world(positions.get(selected)) : undefined,reduced.matches);
      if (followButton.ariaPressed!==String(rig.following))
        followButton.ariaPressed=String(rig.following);
      const spinning = models.update(data,positions,projection.world,rig.camera(),height,textures.get,sizes,reduced.matches ? 0 : time);
      renderer.render(scene,rig.camera());
      const now = performance.now();
      const movingShip = ship?.at(now);
      if (hudDirty || moving || orbiting || ship) {
        hudDirty = false;
        ctx.clearRect(0,0,width,height);
        routeHits = paintLines(ctx,data,positions,ratio,project,layers,nav.preview,accent,territories.labels,selected);
        const encounter = data.map.currentLocation.systemId === systemId && data.map.currentLocation.encounter;
        const location = movingShip || encounter;
        const miniature = vessel && textures.get(vessel.miniature)?.image;
        const turned = (vessel?.miniatureRotation ?? 0) * Math.PI / 180;
        if (location && miniature) {
          const p = project(location);
          const ahead = movingShip && ship!.at(now + 16);
          if (ahead) {
            const next = project(ahead);
            if (Math.hypot(next.x-p.x,next.y-p.y) > .01) shipHeading = Math.atan2(next.y-p.y,next.x-p.x) + Math.PI/2;
          }
          if (Math.abs(p.z) <= 1) paintMiniature(ctx,miniature,p.x,p.y,turned + (movingShip ? shipHeading : HOVER_HEADING));
        } else if (location) {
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
        hits = paintMarkers(ctx,data,positions,project,selected,layers.Labels,textures.get,sizes,accent,hologram);
        if (miniature && !location && positions.has(data.current)) {
          const p = project(positions.get(data.current));
          const radius = Math.max(9,sizes.get(data.current) ?? 16);
          if (Math.abs(p.z) <= 1) paintMiniature(ctx,miniature,p.x,p.y-radius-25,turned + HOVER_HEADING);
        }
        updateCursor();
      }
      if (!movingShip) ship = null;
      if (moving || movingShip || (rig.following && orbiting)) invalidate();
      else if (!frame && !reduced.matches && (spinning || orbiting || beltsSpinning)) {
        ambient = setTimeout(() => {
          if (canDraw() && !frame) frame = requestAnimationFrame(draw);
        }, 33);
      }
    } catch (error) {
      console.error("Galaxy Map | Draw failed",error);
      deps.fail();
    }
  }
  function choose(id: string) {
    const changed = !!data && !!id && id !== selected;
    nav.reset();
    rig.cancel();
    selected = id;
    controls(changed);
    if (changed && !nav.preview.length) playMapSound("select");
    invalidate();
  }
  function enter(id: string) {
    if (!data || id === systemId || (id && (!data.byId.has(id) || data.byId.get(id).obscured))) return;
    playMapSound(id ? "enterSystem" : "returnGalaxy");
    if (id) previous = rig.snapshot();
    nav.reset();
    const old = systemId;
    systemId = id;
    selected = id ? "" : old;
    refresh();
    if (!reduced.matches) root.animate([{opacity:.55},{opacity:1}],{duration:220});
    if (!id && previous) rig.restore(previous);
    else rig.home();
  }

  const back = button(bar,"↑ Galaxy",()=>enter(""));
  const orbitPause = button(bar,"Pause orbits",()=>{
    orbitClock().toggle();
    orbitDirty = true;
    controls();
    invalidate();
  });
  const encounterControl = player ? line(bar,"Travel paused") : button(bar,"Continue travel",()=>deps.continueTravel(link.mapId));
  const scope = line(bar,"","div");
  const title = line(scope,"","small");
  const picker = select(scope,"Select destination",[],"",choose);
  picker.title = "Select a marker, including overlapping contacts";
  const camera = line(bar,"","div");
  button(camera,"Zoom out",()=>rig.zoom(1.33));
  button(camera,"Zoom in",()=>rig.zoom(.75));
  function focus(follow = false) {
    const point = positions.get(selected);
    const marker = data?.byId.get(selected);
    if (marker && point) rig.focus({ ...projection.world(point), radius: marker.obscured ? 2 : bodyRadius(marker) },reduced.matches,follow);
  }
  const focusButton = button(camera,"Focus",()=>focus());
  const followButton = button(camera,"Follow",()=>{
    if (rig.following) { rig.cancel(); invalidate(); }
    else focus(true);
  });
  const appearance = button(bar,"Holographic",()=>{
    hologram = !hologram;
    root.classList.toggle("is-holographic",hologram);
    models.sync(data,hologram);
    appearance.title = appearance.ariaLabel = hologram ? "Realistic" : "Holographic";
    appearance.querySelector("span")!.textContent = appearance.title;
    appearance.querySelector("i")!.className = hologram ? "fa-solid fa-globe" : "fa-solid fa-wave-square";
    invalidate();
  });
  const menu = document.createElement("details");
  line(menu,"Layers","summary");
  const options = line(menu,"","div");
  const layerLabels = new Map<keyof Layers, HTMLLabelElement>();
  for (const key of Object.keys(layers) as (keyof Layers)[]) {
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = layers[key];
    check.onchange = ()=>{
      layers[key]=check.checked;
      reframe = key==="Factions" || key==="Orbits" || reframe;
      if (key==="Orbits") updateOrbitPause();
      invalidate();
    };
    label.append(check,key);
    options.append(label);
    layerLabels.set(key,label);
  }
  bar.append(menu);
  const open2d = button(bar,player ? "2D map" : "2D editor",()=>{
    if (systemId && selected) void deps.focusLocation(link.mapId,{systemId,objectId:selected},{playerMode:player});
    else deps.openMap(link.mapId);
  });
  button(bar,"Exit 3D",deps.exit);
  const detailTitle = line(detail,"","small");
  const detailName = line(detail,"","h3");
  const summary = line(detail,"");
  const description = line(detail,"");
  const explore = button(detail,"Explore system",()=>enter(selected));
  const surface = button(detail,"Surface & landing sites",()=>{
    void deps.focusLocation(link.mapId,{systemId,objectId:selected},{detail:true,playerMode:player});
  });
  const unavailable = line(detail,"This chart is unavailable. Check access with your GM.");
  const relink = select(detail,"Replacement map",[],"",()=>{});
  const repair = button(detail,"Relink to galaxy",()=>deps.repair(relink.value));
  function updateOrbitPause() {
    const layout = data?.layout;
    orbitPause.hidden = !systemId || reduced.matches || !(layout?.animated || (layers.Orbits && layout?.spinningBelts));
    const orbitPaused = orbitClock().paused;
    orbitPause.ariaPressed = String(orbitPaused);
    orbitPause.title = orbitPause.ariaLabel = orbitPaused ? "Resume orbits" : "Pause orbits";
    orbitPause.querySelector("span")!.textContent = orbitPause.title;
  }
  function controls(plotRoute = false) {
    back.hidden = !systemId;
    encounterControl.hidden = !(data?.map.currentLocation.systemId === systemId && data.map.currentLocation.encounter);
    scope.hidden = camera.hidden = appearance.hidden = menu.hidden = open2d.hidden = !data;
    layerLabels.get("Orbits")!.hidden = !systemId;
    updateOrbitPause();
    layerLabels.get("Factions")!.hidden = !areFactionsEnabled();
    followButton.hidden = !data?.moving.has(selected) || reduced.matches;
    followButton.ariaPressed = String(rig.following);
    focusButton.hidden = !selected || !followButton.hidden;
    const m = data?.byId.get(selected);
    panel.hidden = !!data && !m;
    detailTitle.hidden = detailName.hidden = summary.hidden = !m;
    description.hidden = !m?.displayDescription;
    explore.hidden = !m || !!systemId || m.obscured;
    surface.hidden = !m || !systemId || !m.canInspectSystem || m.obscured;
    unavailable.hidden = !!data;
    if (data) {
      const name = systemId ? data.owner.displayName : data.map.title;
      title.textContent = name;
      updateSelect(picker,[["",name],...data.markers.map(marker=>[marker.id,marker.displayName])],selected);
      if (m) {
        detailTitle.textContent = name;
        detailName.textContent = m.displayName;
        summary.textContent = [m.id===data.current && "Party location", systemId ? m.displayType : "System",m.displayStatus,m.factionName].filter(Boolean).join(" · ");
        description.textContent = m.displayDescription;
      }
    }
    const maps = !data && !player ? deps.getMaps() : [];
    relink.hidden = repair.hidden = !maps.length;
    if (maps.length) updateSelect(relink,maps.map((map:any)=>[map.id,map.title]),relink.value || link.mapId);
    const scroll = panel.scrollTop;
    if (data && m) nav.show(data,selected,plotRoute);
    else nav.reset();
    panel.scrollTop = scroll;
  }
  function refresh() {
    const raw = deps.getRawMap(link.mapId);
    const disabled = !areFactionsEnabled();
    // A settings change, local store refresh and socket echo can describe the same edit.
    vessel = getTravelShip();
    const next = JSON.stringify([systemId,disabled,raw,vessel]);
    if (revision === next) return;
    revision = next;
    data = chart(raw,systemId,player,disabled);
    if (!data?.markers.some(m=>m.id===selected)) { selected = ""; nav.reset(); rig.cancel(); }
    if (!data?.moving.has(selected) && rig.following) rig.cancel();
    reframe = true;
    if (ship && ship.signature !== journeySignature(ship.event)) ship = null;
    positions = data ? spatialPositions(data,projection.aspect,orbitClock().time(),!reduced.matches) : new Map();
    belts.sync(data);

    hits = [];
    routeHits = [];
    routeTooltip.hidden = true;
    const paths = models.sync(data,hologram);
    textures.sync(data ? [DEFAULT_SKY,data.environment.panorama,vessel?.miniature ?? "",data.grid.enabled ? "" : data.owner.backgroundImage,...paths,...data.markers.map(m=>m.displayMarkerImage)] : []);
    const key = data ? JSON.stringify([systemId,data.grid.enabled ? data.grid.aspect : data.owner.backgroundImage]) : "";
    if (key !== aspectKey) {
      aspectKey = key;
      aspectSource = data && !data.grid.enabled ? data.owner.backgroundImage : "";
      aspectPending = !!data;
      clearTimeout(aspectTimer);
      aspectTimer = textures.pending(aspectSource) ? setTimeout(() => {
        aspectTimer = undefined;
        invalidate();
      }, 500) : undefined;
    }
    canvas.hidden = hud.hidden = !data || (aspectPending && aspectTimer !== undefined);
    camera.inert = aspectPending;
    controls();
    invalidate();
  }
  let down: PointerEvent | undefined;
  let pointer: PointerEvent | undefined;
  function hitsAt(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return hits.filter(p=>Math.hypot(e.clientX-rect.left-p.x,e.clientY-rect.top-p.y)<=p.radius);
  }
  function updateCursor() {
    const hovering = pointer && !pointer.buttons ? pointer : undefined;
    const overMarker = !!hovering && hitsAt(hovering).length > 0;
    canvas.classList.toggle("is-over-marker", overMarker);
    if (!hovering || hovering.pointerType === "touch" || overMarker || !layers.Routes || !routeHits.length) {
      routeTooltip.hidden = true;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = hovering.clientX - rect.left, y = hovering.clientY - rect.top;
    const name = x >= 0 && y >= 0 && x < width && y < height ? hoveredRouteName(routeHits,x,y) : undefined;
    routeTooltip.hidden = !name;
    if (name) {
      if (routeTooltip.textContent !== name) routeTooltip.textContent = name;
      routeTooltip.style.left = `${Math.max(0,Math.min(x+12,width-routeTooltip.offsetWidth-4))}px`;
      const tooltipHeight = routeTooltip.offsetHeight;
      const top = y+16+tooltipHeight <= height ? y+16 : y-tooltipHeight-8;
      routeTooltip.style.top = `${Math.max(0,top)}px`;
    }
  }
  canvas.addEventListener("pointerdown",e=>{
    down = e.isPrimary && e.button===0 ? e : undefined;
    pointer = e;
    updateCursor();
  },{signal});
  canvas.addEventListener("pointermove",e=>{ pointer = e; updateCursor(); },{signal});
  canvas.addEventListener("pointerleave",()=>{ pointer = undefined; updateCursor(); },{signal});
  canvas.addEventListener("pointercancel",()=>{ down = pointer = undefined; updateCursor(); },{signal});
  canvas.addEventListener("pointerup",(e:PointerEvent)=>{
    pointer = e;
    updateCursor();
    const start = down;
    down = undefined;
    if (!start || e.pointerId!==start.pointerId || Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>5) return;
    menu.open = false;
    const matches = hitsAt(e);
    const next = matches.length ? (matches.findIndex(m=>m.id===selected)+1)%matches.length : 0;
    choose(matches[next]?.id ?? "");
  },{signal});
  canvas.addEventListener("webglcontextlost",()=>deps.fail("context"),{signal});
  root.addEventListener("wheel",e=>e.stopPropagation(),{signal});
  document.addEventListener("visibilitychange",invalidate,{signal});
  reduced.addEventListener("change",()=>{
    rig.cancel();
    if (reduced.matches) ship = null;
    reframe = true;
    controls();
    invalidate();
  },{signal});
  const observer = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry])=>{ visible = entry.isIntersecting; invalidate(); });
  function dispose() {
    listeners.abort();
    cancelAnimationFrame(frame);
    clearTimeout(ambient);
    clearTimeout(aspectTimer);
    observer.disconnect();
    visibility.disconnect();
    rig.dispose();
    territories.dispose();
    belts.dispose();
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
  function journeySignature(event:any) {
    if (!data || (event.systemId || "")!==systemId) return "";
    const from = systemId ? event.fromObjectId : event.fromSystemId;
    const to = systemId ? event.toObjectId : event.toSystemId;
    const a = data.byId.get(from), b = data.byId.get(to);
    const encounter = data.map.currentLocation.encounter;
    if (!a || !b || (event.resuming ? !encounter : from!==data.current)) return "";
    const route = event.routeId && data.routes.find(route=>route.id===event.routeId);
    const quote = route && quoteTravel(data.owner,a,b,{ routeId: route.id },{
      objects: systemId ? data.markers : undefined, player
    });
    if (event.routeId && !quote) return "";
    return JSON.stringify([a.x,a.y,b.x,b.y,encounter?.requestId,
      data.grid.enabled && gridGeometry(data.grid),quote && [quoteSignature(quote),quote.points]]);
  }
  function travel(event:any) {
    if (!data || reduced.matches || (event.systemId || "")!==systemId) return;
    const from = systemId ? event.fromObjectId : event.fromSystemId;
    const to = systemId ? event.toObjectId : event.toSystemId;
    const path:Point[] = event.points;
    if (!positions.has(from) || !positions.has(to) || !Array.isArray(path) || path.length<2 ||
        !path.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y))) return;
    const signature = journeySignature(event);
    if (!signature) return;
    const end = event.stopping ? path.at(-1)! : spatialPositions(data,projection.aspect,orbitClock().time(orbitTime()+TRAVEL_ANIMATION_MS),true).get(to)!;
    ship = { event, signature,
      at: shipPath(spatialRoute(event.resuming ? path[0] : positions.get(from),path.slice(1,-1),end,projection.aspect),projection.aspect,performance.now()) };
    invalidate();
  }
  function setPaused(value: boolean) {
    if (paused === value || signal.aborted) return;
    paused = root.inert = value;
    rig.setPaused(value);
    if (paused) {
      cancelAnimationFrame(frame);
      clearTimeout(ambient);
      frame = 0;
      down = pointer = undefined;
      updateCursor();
    } else invalidate();
  }
  return { refresh, travel, dispose, setPaused,
    isViewing: (id: string) => !!data && !paused && id === systemId };
}
