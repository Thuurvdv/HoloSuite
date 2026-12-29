import { DEFAULT_TARGET, normalizeTarget } from "./targets";

export const NODE_TYPES = ["entry", "relay", "firewall", "generic"] as const;
export type NodeType = typeof NODE_TYPES[number];

export interface MapNode {
  id: string;
  name: string;
  type: NodeType;
  x: number;
  y: number;
  revealed: boolean;
  /** A saved hack configuration. Players have to win it before they can enter the node. */
  hack: any | null;
  breached: boolean;
}

export interface MapRoute {
  id: string;
  from: string;
  to: string;
  visibility: "private" | "public";
  locked: boolean;
  traveled: boolean;
}

export interface MapOperator { actorId: string; userId: string }

export interface NetworkMap {
  version: 1;
  name: string;
  nodes: MapNode[];
  routes: MapRoute[];
  crew: string | null;
  operator: MapOperator | null;
  target: string;
  /** Failed hacks. At the limit the map stops accepting moves until the GM resets it. */
  alarm: number;
  alarmLimit: number;
  /** The map as it was before the players' first move, for starting over. */
  start: MapStart | null;
}

interface MapStart {
  crew: string | null;
  known: string[];
  revealed: string[];
  routes: Record<string, Pick<MapRoute, "visibility" | "traveled">>;
}

export const DEFAULT_ALARM_LIMIT = 3;

/** The hack a player is busy with right now. Only the running GM client knows it, so it is never saved. */
export interface ActiveHack { node: string; user: string }

type ViewNode = Pick<MapNode, "id" | "name" | "x" | "y"> & {
  type: NodeType;
  lock?: "closed" | "open";
  /** Which minigame guards a node the players can reach. */
  game?: string;
  canEnter?: boolean;
};
type ViewRoute = Pick<MapRoute, "id" | "from" | "to" | "locked" | "traveled">;
export interface NetworkMapView {
  name: string;
  nodes: ViewNode[];
  routes: ViewRoute[];
  crew: string | null;
  target: string;
  /** Null on a map without hacks, which stays a map to look at. */
  alarm: number | null;
  alarmLimit: number;
  active: ActiveHack | null;
}

export const BOARD_WIDTH = 1000;
export const BOARD_HEIGHT = 600;

export function emptyMap(): NetworkMap {
  return { version: 1, name: "Untitled Network", nodes: [], routes: [], crew: null,
    operator: null, target: DEFAULT_TARGET, alarm: 0, alarmLimit: DEFAULT_ALARM_LIMIT, start: null };
}

export function normalizeAlarmLimit(value: unknown, fallback = DEFAULT_ALARM_LIMIT) {
  const limit = Number(value);
  return Number.isSafeInteger(limit) && limit >= 1 ? limit : fallback;
}

function readVisibility(value: unknown): MapRoute["visibility"] {
  // Old hinted routes stay in the editor as GM-only routes.
  return value === "public" ? "public" : "private";
}

export function readMap(data: NetworkMap): NetworkMap {
  if (data?.version !== 1 || typeof data.name !== "string" || !Array.isArray(data.nodes) || !Array.isArray(data.routes)) {
    throw new Error("Unrecognized Network Map data.");
  }
  const ids = new Set(data.nodes.map(node => node.id));
  const operator = data.operator;
  const alarmLimit = normalizeAlarmLimit(data.alarmLimit);
  const start = data.start && { ...data.start, routes: Object.fromEntries(
    Object.entries(data.start.routes).map(([id, route]) => [id, { ...route, visibility: readVisibility(route.visibility) }])
  ) };
  return { ...data,
    nodes: data.nodes.map(node => ({ ...node, hack: node.hack ?? null, breached: node.breached === true })),
    operator: typeof operator?.actorId === "string" && typeof operator.userId === "string"
      ? { actorId: operator.actorId, userId: operator.userId } : null,
    target: normalizeTarget(data.target), alarm: Math.max(0, Math.min(alarmLimit, Math.trunc(Number(data.alarm)) || 0)), alarmLimit,
    start: start ?? null,
    routes: data.routes.filter(route => ids.has(route.from) && ids.has(route.to))
      .map(route => ({ ...route, visibility: readVisibility(route.visibility) })),
    crew: ids.has(data.crew) ? data.crew : null };
}

export function addNode(map: NetworkMap, id: string, x: number, y: number) {
  map.nodes.push({ id, name: "New node", type: "generic", ...nodePosition(x, y), revealed: false, hack: null, breached: false });
}

export function nodePosition(x: number, y: number) {
  return { x: Math.round(Math.max(75, Math.min(BOARD_WIDTH - 75, x))),
    y: Math.round(Math.max(55, Math.min(BOARD_HEIGHT - 65, y))) };
}

export function deleteNode(map: NetworkMap, id: string) {
  map.nodes = map.nodes.filter(node => node.id !== id);
  map.routes = map.routes.filter(route => route.from !== id && route.to !== id);
  if (map.crew === id) map.crew = null;
}

export function routeBetween(map: NetworkMap, from: string, to: string) {
  return map.routes.find(route => (route.from === from && route.to === to) || (route.from === to && route.to === from));
}

export function connectNodes(map: NetworkMap, id: string, from: string, to: string) {
  if (from === to || routeBetween(map, from, to) || ![from, to].every(id => map.nodes.some(node => node.id === id))) return false;
  map.routes.push({ id, from, to, visibility: "private", traveled: false, locked: false });
  return true;
}

export function moveCrew(map: NetworkMap, to: string) {
  if (!map.nodes.some(node => node.id === to && node.revealed) || to === map.crew) return false;
  if (map.crew !== null) {
    const route = routeBetween(map, map.crew, to);
    if (!route || route.locked || route.visibility !== "public") return false;
    route.traveled = true;
  }
  map.crew = to;
  return true;
}

export function hasHacks(map: NetworkMap) {
  return map.nodes.some(node => node.hack);
}

/** Players start on a revealed entry node and continue along open routes, one node at a time. */
export function canReach(map: NetworkMap, id: string) {
  const node = map.nodes.find(candidate => candidate.id === id);
  if (!node?.revealed || id === map.crew) return false;
  if (map.crew === null) return node.type === "entry";
  const route = routeBetween(map, map.crew, id);
  return Boolean(route) && !route.locked && route.visibility === "public";
}

export function canPlayersEnter(map: NetworkMap, id: string) {
  return (!hasHacks(map) || map.alarm < map.alarmLimit) && canReach(map, id);
}

function rememberStart(map: NetworkMap) {
  map.start ??= {
    crew: map.crew,
    known: map.nodes.map(node => node.id),
    revealed: map.nodes.filter(node => node.revealed).map(node => node.id),
    routes: Object.fromEntries(map.routes.map(({ id, visibility, traveled }) => [id, { visibility, traveled }]))
  };
}

/** Moves the crew in after a won hack, or straight away when nothing guards the node. */
export function enterNode(map: NetworkMap, id: string) {
  if (!canReach(map, id)) return false;
  rememberStart(map);
  const node = map.nodes.find(candidate => candidate.id === id);
  if (node.hack) node.breached = true;
  moveCrew(map, id);
  for (const route of map.routes) {
    if (route.visibility !== "public" || (route.from !== id && route.to !== id)) continue;
    const other = route.from === id ? route.to : route.from;
    map.nodes.find(candidate => candidate.id === other).revealed = true;
  }
  return true;
}

/** The lock stays open even if a GM moved the crew away while the player was busy. */
export function winNode(map: NetworkMap, id: string) {
  const node = map.nodes.find(candidate => candidate.id === id);
  if (!node || enterNode(map, id)) return;
  rememberStart(map);
  node.breached = true;
}

export function raiseAlarm(map: NetworkMap) {
  rememberStart(map);
  map.alarm = Math.min(map.alarmLimit, map.alarm + 1);
}

/** Puts everything the players changed back. Nodes and routes added since then keep their settings. */
export function restartBreakIn(map: NetworkMap) {
  map.alarm = 0;
  for (const node of map.nodes) node.breached = false;
  const { start } = map;
  if (!start) return;
  for (const node of map.nodes) if (start.known.includes(node.id)) node.revealed = start.revealed.includes(node.id);
  for (const route of map.routes) Object.assign(route, start.routes[route.id] ?? {});
  map.crew = map.nodes.some(node => node.id === start.crew) ? start.crew : null;
  map.start = null;
}

export function projectMap(map: NetworkMap, active: ActiveHack | null = null): NetworkMapView {
  const nodes: ViewNode[] = map.nodes.filter(node => node.revealed).map(({ id, name, type, x, y, hack, breached }) => {
    const view: ViewNode = { id, name, type, x, y };
    const canEnter = canPlayersEnter(map, id);
    if (hack) view.lock = breached ? "open" : "closed";
    if (canEnter) view.canEnter = true;
    if (canEnter && hack && !breached) view.game = hack.minigameType;
    return view;
  });
  const visible = new Map(nodes.map(node => [node.id, node]));
  const routes: ViewRoute[] = [];
  for (const route of map.routes) {
    const from = visible.get(route.from);
    const to = visible.get(route.to);
    if (route.visibility === "public" && from && to) {
      routes.push({ id: route.id, from: from.id, to: to.id, locked: route.locked, traveled: route.traveled });
    }
  }
  return { name: map.name, nodes, routes, crew: visible.has(map.crew) ? map.crew : null,
    target: map.target, alarm: hasHacks(map) ? map.alarm : null, alarmLimit: map.alarmLimit,
    active: active && visible.has(active.node) ? active : null };
}
