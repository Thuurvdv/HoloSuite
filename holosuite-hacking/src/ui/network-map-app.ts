import { getLegacyApplicationBase } from "../../../shared/src/application-base";
import { bindIntrusionWindow } from "./intrusion-hud";
import { applyTargetLook } from "./hack-presentation";
import { getTargetOptions, normalizeTarget } from "../core/targets";
import { getMinigame } from "../core/minigame-runner";
import {
  addNode, BOARD_HEIGHT, BOARD_WIDTH, connectNodes, DEFAULT_ALARM_LIMIT, deleteNode, moveCrew, nodePosition, NODE_TYPES, normalizeAlarmLimit, restartBreakIn, routeBetween,
  type ActiveHack, type MapOperator, type NetworkMap, type NetworkMapView, type MapNode, type MapRoute
} from "../core/network-map";

declare const foundry: any;
declare const ui: any;

const Base = getLegacyApplicationBase();
const ICONS = {
  entry: "fa-terminal", relay: "fa-grip", firewall: "fa-shield-halved", generic: "fa-circle-dot"
};

const VISIBILITY: { value: MapRoute["visibility"]; label: string }[] = [
  { value: "private", label: "GM only" }, { value: "public", label: "Open to players" }
];

// Project board coordinates onto 30-degree axes. Keep node controls and labels upright.
const ISO_X = Math.sqrt(3) / 2;
const ISO_Y = .5;
const FLOOR_TRANSFORM = `matrix(${ISO_X}, ${ISO_Y}, ${-ISO_X}, ${ISO_Y}, 0, 0)`;

function project({ x, y }: { x: number; y: number }) {
  return { x: (x - y) * ISO_X, y: (x + y) * ISO_Y };
}

function routeCenter(from: { x: number; y: number }, to: { x: number; y: number }) {
  return project({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 });
}

interface NetworkMapOptions {
  id: string;
  mode: "edit" | "live" | "preview";
  scene?: string;
  status?(): string;
  view?(): NetworkMapView | null;
  graph?(): NetworkMap;
  shared?(): boolean;
  canShare?(): boolean;
  operatorOptions?(): (MapOperator & { value: string; label: string })[];
  canInteract?(): boolean;
  edit?(change: (map: NetworkMap) => void): Promise<void>;
  share?(): Promise<void>;
  stop?(): Promise<void>;
  preview?(): void;
  /** A player wants to hack or enter this node. */
  enter?(node: string): void;
  active?(): ActiveHack | null;
  release?(): Promise<void>;
  configureHack?(current: any, title: string): Promise<any>;
}

function routePath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const corner = (from.x + to.x) / 2;
  return `M ${from.x} ${from.y} H ${corner} V ${to.y} H ${to.x}`;
}

export class NetworkMapApp extends Base {
  readonly scene: string | undefined;
  private config: NetworkMapOptions;
  private selected: string | null = null;
  private camera: { x: number; y: number; zoom: number } | null = null;
  private dragging = false;
  /** A pointer is down on the board. Redrawing now would pull the node out from under it. */
  private holding = false;
  /** What the window showed at its last redraw, so that unchanged data does not redraw it. */
  private drawn = "";
  private renderedCrew: string | null = null;
  private crewTravel: { from: string; to: string; started: number } | null = null;
  private crewFrame: number | null = null;
  private inspectorScroll = 0;
  private focusedControl: string | null = null;
  private clampWindow = () => {
    const root = this.element?.[0] as HTMLElement | undefined;
    if (!root?.isConnected) return;
    const box = root.getBoundingClientRect();
    const left = Math.max(0, Math.min(box.left, innerWidth - box.width));
    const top = Math.max(0, Math.min(box.top, innerHeight - box.height));
    if (left !== box.left || top !== box.top) this.setPosition({ left, top });
  };

  constructor(options: NetworkMapOptions) {
    super({ id: options.id, width: Math.min(options.mode === "edit" ? 1080 : 930, innerWidth - 24),
      height: Math.min(650, innerHeight - 24) });
    this.config = options;
    this.scene = options.scene;
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      title: "Network Map", classes: ["holosuite-hacking-window", "network-map-window"],
      popOut: true, resizable: true, template: "modules/holosuite-hacking/templates/network-map.html"
    });
  }

  refresh() {
    if (this.rendered && !this.holding && JSON.stringify(this.describe()) !== this.drawn) this.render(false);
  }

  private model() {
    const graph = this.config.graph?.();
    const view = this.config.view?.();
    return graph ?? view ?? null;
  }

  getData() {
    const data = this.describe();
    this.drawn = JSON.stringify(data);
    return { ...data, cameraTransform: this.cameraTransform(), floorTransform: FLOOR_TRANSFORM,
      boardWidth: BOARD_WIDTH, boardHeight: BOARD_HEIGHT };
  }

  private describe() {
    const isGM = this.config.mode === "edit";
    const live = this.config.mode === "live";
    const graph = this.config.graph?.();
    const model = graph ?? this.config.view?.();
    const nodeById = new Map<string, { id: string; name: string; x: number; y: number }>((model?.nodes ?? []).map(node => [node.id, node] as const));
    const selected = graph?.nodes.find(node => node.id === this.selected);
    const alarm = graph ? (graph.nodes.some(node => node.hack) ? graph.alarm : null) : (model as NetworkMapView)?.alarm ?? null;
    const alarmLimit = model?.alarmLimit ?? DEFAULT_ALARM_LIMIT;
    const active = graph ? this.config.active?.() : (model as NetworkMapView)?.active;
    const gameTitle = (id: string) => getMinigame(id)?.title ?? "Hack";
    const moveRoute = selected && graph?.crew && routeBetween(graph, graph.crew, selected.id);
    const canInteract = live && this.config.canInteract?.();
    return {
      isGM, live: live && Boolean(model), canInteract, preview: this.config.mode === "preview",
      subtitle: model?.name,
      editing: Boolean(graph),
      hasMap: Boolean(model),
      hasAlarm: alarm !== null,
      alarmCount: alarm ?? 0,
      alarmLimit,
      isLockedOut: alarm !== null && alarm >= alarmLimit,
      canRestart: Boolean(graph && (graph.start || graph.alarm)),
      activeHack: active && { user: active.user, node: nodeById.get(active.node)?.name ?? "a node" },
      targets: graph && getTargetOptions(graph.target),
      operators: graph && this.config.operatorOptions?.().map(option => ({
        ...option, selected: option.userId === graph.operator?.userId && option.actorId === graph.operator?.actorId
      })),
      selectedHack: selected?.hack && { title: gameTitle(selected.hack.minigameType), breached: selected.breached },
      isEmpty: !model?.nodes.length,
      status: this.config.status?.(),
      shared: this.config.shared?.(), canShare: this.config.canShare?.(),
      selected,
      canMove: selected?.revealed && selected.id !== graph.crew
        && (graph.crew === null || (moveRoute?.visibility === "public" && !moveRoute.locked)),
      canSetCrew: graph?.crew === null,
      links: selected && graph.routes.filter(route => [route.from, route.to].includes(selected.id)).map(route => ({
        id: route.id, locked: route.locked,
        name: nodeById.get(route.from === selected.id ? route.to : route.from).name,
        visibilityOptions: VISIBILITY.map(({ value, label }) => ({ value, label, selected: route.visibility === value }))
      })),
      candidates: selected && graph.nodes
        .filter(node => node.id !== selected.id && !routeBetween(graph, selected.id, node.id))
        .map(({ id, name }) => ({ id, name })),
      types: NODE_TYPES.map(type => ({ type, selected: selected?.type === type })),
      nodes: (model?.nodes ?? []).map(node => ({
        ...node, ...project(node), icon: ICONS[node.type], isCrew: model.crew === node.id,
        canEnter: canInteract && "canEnter" in node && node.canEnter && !active,
        // Nodes the crew already came through can be entered, but do not ask for attention.
        isNew: !(model.crew && model.routes.some(route => route.traveled && [route.from, route.to].includes(model.crew) && [route.from, route.to].includes(node.id))),
        isActive: active?.node === node.id,
        ...this.describeLock(node),
        chosen: graph && node.id === selected?.id, hiddenFromPlayers: graph && "revealed" in node && !node.revealed
      })),
      routes: (model?.routes ?? []).flatMap(route => {
        const from = nodeById.get(route.from);
        const to = nodeById.get(route.to);
        if (!from || !to) return [];
        const visibility = "visibility" in route ? route.visibility : null;
        return [{
          ...route, d: routePath(from, to), hiddenFromPlayers: visibility === "private",
          ...routeCenter(from, to)
        }];
      })
    };
  }

  private describeLock(node: NetworkMap["nodes"][number] | NetworkMapView["nodes"][number]) {
    const saved = "hack" in node ? node.hack : null;
    const lockState = saved ? ("breached" in node && node.breached ? "open" : "closed") : "lock" in node ? node.lock : null;
    if (!lockState) return {};
    const minigame = getMinigame(saved?.minigameType ?? ("game" in node ? node.game : ""));
    return lockState === "open"
      ? { lockState, lockIcon: "fa-lock-open", lockLabel: "Open" }
      : { lockState, lockIcon: "fa-lock", lockLabel: minigame?.title ?? "Locked" };
  }

  activateListeners(html: any) {
    super.activateListeners(html);
    const root = (html.find(".nm-shell")[0] ?? html[0]) as HTMLElement;
    applyTargetLook(root, normalizeTarget(this.model()?.target));
    this.holding = this.dragging = false;
    this.keepPlace(root);
    // Foundry ignores redraws requested while one is running, so look again once this one is done.
    requestAnimationFrame(() => {
      if (!root.isConnected) return;
      this.animateCrewMarker(root);
      this.refresh();
    });
    window.addEventListener("resize", this.clampWindow);
    bindIntrusionWindow(root, { close: () => this.close(), setPosition: position => this.setPosition(position) });
    root.addEventListener("click", event => {
      const button = (event.target as Element).closest<HTMLButtonElement>("button[data-map-action]");
      if (button && !button.disabled) void this.action(button.dataset.mapAction, button.dataset.mapId, root);
    });
    if (this.config.mode === "edit") {
      root.addEventListener("change", event => {
        const field = event.target as HTMLInputElement | HTMLSelectElement;
        if (field.dataset.mapField) void this.change(field.dataset.mapField, field);
      });
    }
    const viewport = root.querySelector<HTMLElement>(".nm-viewport");
    const stage = root.querySelector<HTMLElement>(".nm-stage");
    if (viewport && stage) this.bindBoard(viewport, stage);
  }

  private animateCrewMarker(root: HTMLElement) {
    if (this.crewFrame !== null) cancelAnimationFrame(this.crewFrame);
    this.crewFrame = null;
    const node = root.querySelector<HTMLElement>(".nm-node.is-crew");
    const crew = node?.dataset.mapId ?? null;
    if (crew !== this.renderedCrew) {
      this.crewTravel = this.renderedCrew && crew
        ? { from: this.renderedCrew, to: crew, started: performance.now() }
        : null;
      this.renderedCrew = crew;
    }

    const travel = this.crewTravel;
    const marker = node?.querySelector<HTMLElement>(".nm-crew-marker");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!travel || !node || !marker || motion.matches) {
      this.crewTravel = null;
      return;
    }

    const route = Array.from(root.querySelectorAll<SVGPathElement>(".nm-route.is-traveled:not(.is-private, .is-locked)"))
      .find(({ dataset: { mapFrom, mapTo } }) => (mapFrom === travel.from && mapTo === travel.to)
        || (mapFrom === travel.to && mapTo === travel.from));
    const length = route?.getTotalLength() ?? 0;
    if (!length) {
      this.crewTravel = null;
      return;
    }

    const reversed = route.dataset.mapFrom === travel.to;
    const duration = Math.max(450, Math.min(1100, length / .7));
    const draw = (time: number) => {
      this.crewFrame = null;
      if (!marker.isConnected) return;
      const progress = Math.max(0, (time - travel.started) / duration);
      if (motion.matches || progress >= 1) {
        marker.classList.remove("is-traveling");
        marker.style.removeProperty("transform");
        this.crewTravel = null;
        return;
      }

      const eased = progress * progress * (3 - 2 * progress);
      const currentLength = route.getTotalLength();
      const { x, y } = project(route.getPointAtLength(currentLength * (reversed ? 1 - eased : eased)));
      // The marker is anchored to the destination node. Offset it back along the route.
      marker.style.transform = `translate(${x - parseFloat(node.style.left)}px, ${y - parseFloat(node.style.top)}px)`;
      this.crewFrame = requestAnimationFrame(draw);
    };
    marker.classList.add("is-traveling");
    draw(performance.now());
  }

  /** Foundry replaces the whole window on every redraw. Puts the side panel and the keyboard focus back. */
  private keepPlace(root: HTMLElement) {
    const inspector = root.querySelector<HTMLElement>(".nm-inspector");
    if (inspector) {
      inspector.scrollTop = this.inspectorScroll;
      inspector.addEventListener("scroll", () => { if (inspector.isConnected) this.inspectorScroll = inspector.scrollTop; });
    }
    const focused = this.focusedControl && root.querySelector<HTMLElement>(this.focusedControl);
    if (focused && (!document.activeElement || document.activeElement === document.body)) focused.focus({ preventScroll: true });
    root.addEventListener("focusin", event => {
      const { mapField, mapAction, mapId } = (event.target as HTMLElement).dataset;
      const name = mapField ? `[data-map-field="${mapField}"]` : mapAction ? `[data-map-action="${mapAction}"]` : null;
      this.focusedControl = name && name + (mapId ? `[data-map-id="${mapId}"]` : "");
    });
    root.addEventListener("focusout", () => setTimeout(() => {
      if (root.isConnected && !root.contains(document.activeElement)) this.focusedControl = null;
    }));
  }

  private select(id: string | null) {
    if (id !== this.selected) this.inspectorScroll = 0;
    this.selected = id;
  }

  async close(options: any = {}) {
    if (this.crewFrame !== null) cancelAnimationFrame(this.crewFrame);
    this.crewFrame = null;
    this.crewTravel = null;
    this.renderedCrew = null;
    window.removeEventListener("resize", this.clampWindow);
    return super.close(options);
  }

  private async run(task: () => Promise<void>) {
    if (this.config.mode !== "edit") return;
    try { await task(); this.refresh(); }
    catch (error) { ui.notifications?.warn?.(error instanceof Error ? error.message : String(error)); }
  }

  private async action(action: string, id: string | undefined, root: HTMLElement) {
    if (this.dragging) return;
    if (action === "fit") {
      const viewport = root.querySelector<HTMLElement>(".nm-viewport");
      const stage = root.querySelector<HTMLElement>(".nm-stage");
      if (viewport && stage) this.fit(viewport, stage);
      return;
    }
    if (action === "enter") { this.config.enter?.(id); return; }
    if (this.config.mode !== "edit") return;
    if (action === "select") {
      this.select(id);
      this.refresh();
      return;
    }
    if (action === "preview") { this.config.preview(); return; }
    if (action === "share") { await this.run(this.config.share); return; }
    if (action === "stop") { await this.run(this.config.stop); return; }
    if (action === "release") { await this.run(this.config.release); return; }
    if (action === "hack") { await this.editHack(); return; }
    const selected = this.selected;
    const idForNew = foundry.utils.randomID();
    if (action === "add") this.select(idForNew);
    if (action === "delete") this.select(null);
    await this.run(() => this.config.edit(map => {
      switch (action) {
        case "add": {
          const index = map.nodes.length % 8;
          addNode(map, idForNew, 210 + index % 4 * 168, 235 + Math.floor(index / 4) * 114);
          break;
        }
        case "delete":
          if (selected) deleteNode(map, selected);
          break;
        case "disconnect":
          map.routes = map.routes.filter(route => route.id !== id);
          break;
        case "move":
          if (selected) moveCrew(map, selected);
          break;
        case "remove-hack":
        case "relock": {
          const node = map.nodes.find(node => node.id === selected);
          if (node) node.breached = false;
          if (node && action === "remove-hack") node.hack = null;
          break;
        }
        case "reset-alarm":
          map.alarm = 0;
          break;
        case "restart":
          restartBreakIn(map);
          break;
        case "clear-crew":
          map.crew = null;
          break;
      }
    }));
  }

  private async editHack() {
    const id = this.selected;
    const node = this.config.graph?.().nodes.find(node => node.id === id);
    if (!node) return;
    const hack = await this.config.configureHack(node.hack, node.name);
    if (!hack) return;
    await this.run(() => this.config.edit(map => {
      const saved = map.nodes.find(candidate => candidate.id === id);
      if (saved) Object.assign(saved, { hack, breached: false });
    }));
  }

  private async change(name: string, field: HTMLInputElement | HTMLSelectElement) {
    // The field may show something the map rejects, such as an empty name, so always redraw.
    this.drawn = "";
    const value = field.value;
    const checked = field instanceof HTMLInputElement && field.checked;
    const selected = this.selected;
    const routeId = field.dataset.mapId;
    const idForNew = foundry.utils.randomID();
    await this.run(() => this.config.edit(map => {
      const node = map.nodes.find(node => node.id === selected);
      const route = map.routes.find(route => route.id === routeId);
      switch (name) {
        case "name": map.name = value.trim().slice(0, 64) || "Untitled Network"; break;
        case "target": map.target = normalizeTarget(value); break;
        case "alarm-limit":
          map.alarmLimit = normalizeAlarmLimit(value, map.alarmLimit);
          map.alarm = Math.min(map.alarm, map.alarmLimit);
          break;
        case "operator": {
          const option = this.config.operatorOptions?.().find(candidate => candidate.value === value);
          map.operator = option ? { actorId: option.actorId, userId: option.userId } : null;
          break;
        }
        case "node-name": if (node) node.name = value.trim().slice(0, 48) || "Unnamed node"; break;
        case "type": if (node && NODE_TYPES.includes(value as MapNode["type"])) node.type = value as MapNode["type"]; break;
        case "reveal":
          if (node) {
            node.revealed = checked;
            if (!checked && map.crew === node.id) map.crew = null;
          }
          break;
        case "connect": if (node) connectNodes(map, idForNew, node.id, value); break;
        case "visibility":
          if (route && VISIBILITY.some(option => option.value === value)) route.visibility = value as MapRoute["visibility"];
          break;
        case "lock": if (route) route.locked = checked; break;
      }
    }));
  }

  private fit(viewport: HTMLElement, stage: HTMLElement) {
    const nodes = this.model()?.nodes ?? [];
    const points = (nodes.length ? nodes : [
      { x: 0, y: 0 }, { x: BOARD_WIDTH, y: 0 }, { x: 0, y: BOARD_HEIGHT }, { x: BOARD_WIDTH, y: BOARD_HEIGHT }
    ]).map(project);
    const left = Math.min(...points.map(point => point.x)) - 107;
    const top = Math.min(...points.map(point => point.y)) - 79;
    const right = Math.max(...points.map(point => point.x)) + 107;
    const bottom = Math.max(...points.map(point => point.y)) + 88;
    const zoom = Math.min(1, viewport.clientWidth / (right - left), viewport.clientHeight / (bottom - top));
    if (!zoom) return;
    this.camera = { x: (viewport.clientWidth - (right + left) * zoom) / 2,
      y: (viewport.clientHeight - (bottom + top) * zoom) / 2, zoom };
    this.drawCamera(stage);
  }

  private cameraTransform() {
    if (!this.camera) return "";
    const { x, y, zoom } = this.camera;
    return `translate(${x}px,${y}px) scale(${zoom})`;
  }

  private drawCamera(stage: HTMLElement) {
    stage.style.transform = this.cameraTransform();
  }

  /** Looks up everything attached to a node once, so that dragging only has to move it. */
  private followNode(stage: HTMLElement, graph: NetworkMap, node: MapNode) {
    const element = stage.querySelector<HTMLElement>(`.nm-node[data-map-id="${node.id}"]`);
    const edges = graph.routes.filter(route => [route.from, route.to].includes(node.id)).map(route => ({
      from: graph.nodes.find(candidate => candidate.id === route.from),
      to: graph.nodes.find(candidate => candidate.id === route.to),
      path: stage.querySelector<SVGPathElement>(`[data-map-route="${route.id}"]`),
      lock: stage.querySelector<HTMLElement>(`[data-map-lock="${route.id}"]`)
    }));
    let queued = false;
    const draw = () => {
      queued = false;
      if (element) {
        const { x, y } = project(node);
        element.style.left = `${x}px`;
        element.style.top = `${y}px`;
      }
      for (const { from, to, path, lock } of edges) {
        path?.setAttribute("d", routePath(from, to));
        if (lock) {
          const { x, y } = routeCenter(from, to);
          lock.style.left = `${x}px`;
          lock.style.top = `${y}px`;
        }
      }
    };
    return () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(draw);
    };
  }

  private bindBoard(viewport: HTMLElement, stage: HTMLElement) {
    requestAnimationFrame(() => { if (viewport.isConnected) this.camera ? this.drawCamera(stage) : this.fit(viewport, stage); });
    let gesture: { pointer: number; x: number; y: number; baseX: number; baseY: number; node?: MapNode; moved: boolean; follow?(): void } | null = null;
    viewport.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !this.camera || gesture) return;
      const button = (event.target as Element).closest<HTMLElement>("[data-map-action=select], [data-map-action=enter]");
      const graph = this.config.graph?.();
      const node = graph?.nodes.find(node => node.id === button?.dataset.mapId);
      this.holding = true;
      gesture = { pointer: event.pointerId, x: event.clientX, y: event.clientY,
        baseX: node?.x ?? this.camera.x, baseY: node?.y ?? this.camera.y, node, moved: false,
        follow: node && this.followNode(stage, graph, node) };
      (button ?? viewport).setPointerCapture(event.pointerId);
    });
    viewport.addEventListener("pointermove", event => {
      if (gesture?.pointer !== event.pointerId || !this.camera) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.moved && Math.hypot(dx, dy) < 4) return;
      gesture.moved = this.dragging = true;
      if (gesture.node) {
        const node = gesture.node;
        const across = dx / (this.camera.zoom * ISO_X);
        const down = dy / (this.camera.zoom * ISO_Y);
        const point = nodePosition(gesture.baseX + (down + across) / 2, gesture.baseY + (down - across) / 2);
        Object.assign(node, point);
        gesture.follow();
      } else {
        this.camera.x = gesture.baseX + dx;
        this.camera.y = gesture.baseY + dy;
        this.drawCamera(stage);
      }
    });
    const finish = (event: PointerEvent) => {
      if (gesture?.pointer !== event.pointerId) return;
      const { moved, node } = gesture;
      gesture = null;
      // The ensuing click belongs to this gesture, so redraw and clear the guards after it dispatches.
      requestAnimationFrame(() => {
        this.holding = this.dragging = false;
        if (!moved || !node) { this.refresh(); return; }
        // The node on screen has moved, whatever happens to the save.
        this.drawn = "";
        if (event.type !== "pointerup") { this.refresh(); return; }
        const { x, y } = node;
        this.select(node.id);
        void this.run(() => this.config.edit(map => {
          const saved = map.nodes.find(candidate => candidate.id === node.id);
          if (saved) Object.assign(saved, { x, y });
        }));
      });
    };
    viewport.addEventListener("pointerup", finish);
    viewport.addEventListener("pointercancel", finish);
    viewport.addEventListener("wheel", event => {
      if (!this.camera || event.ctrlKey) return;
      event.preventDefault();
      const bounds = viewport.getBoundingClientRect();
      const zoom = Math.min(1.7, Math.max(.25, this.camera.zoom * Math.exp(-event.deltaY * .002)));
      const ratio = zoom / this.camera.zoom;
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      this.camera = { x: x - (x - this.camera.x) * ratio, y: y - (y - this.camera.y) * ratio, zoom };
      this.drawCamera(stage);
    }, { passive: false });
    viewport.addEventListener("keydown", event => {
      if (event.target !== viewport || !this.camera) return;
      const pan = { ArrowLeft: [35, 0], ArrowRight: [-35, 0], ArrowUp: [0, 35], ArrowDown: [0, -35] }[event.key];
      if (!pan) return;
      event.preventDefault();
      event.stopPropagation();
      this.camera.x += pan[0];
      this.camera.y += pan[1];
      this.drawCamera(stage);
    });
  }
}
