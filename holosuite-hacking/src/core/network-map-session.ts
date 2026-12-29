import {
  canPlayersEnter, DEFAULT_ALARM_LIMIT, enterNode, projectMap, raiseAlarm, winNode, type ActiveHack, type MapOperator, type NetworkMap, type NetworkMapView
} from "./network-map";
import { actorIsOwnedByUser, escapeHtml, getActorById, getPlayerUsers, getUserById, getUserOwnedActors, resolveSkillId } from "./actor-skills";
import { hasStoredMap, importBrowserMaps, loadMaps, rememberMap, saveMap, storedMap } from "./network-map-store";
import { NetworkMapApp } from "../ui/network-map-app";

declare const game: any;
declare const Hooks: any;
declare const ui: any;
declare const canvas: any;
declare const foundry: any;
declare const Dialog: any;

const MODULE_ID = "holosuite-hacking";
const SOCKET_NAME = `module.${MODULE_ID}`;
const PUBLICATION = "networkMapPublication";
const MOVE_REQUEST = "networkMapMoveRequest";

/** What players receive: the projected view only, never the GM's map. */
interface Publication {
  scene: string;
  operator: MapOperator | null;
  view: NetworkMapView;
}

interface MoveRequest { id: string; scene: string; from: string | null; node: string; actorId: string }

const activeScene = () => game.scenes?.active?.id ?? null;
const viewedScene = () => game.scenes?.viewed?.id ?? game.user?.viewedScene ?? canvas?.scene?.id ?? null;
const message = (error: unknown) => ui.notifications?.warn?.(error instanceof Error ? error.message : String(error));

function publication(): Publication | null {
  const stored = game.settings.get(MODULE_ID, PUBLICATION);
  // Versions up to 1.2.1 stored an encrypted copy here. Those need to be shared again.
  if (!stored?.view) return null;
  if ("operator" in stored) return stored;
  // An old share can still be open when clients refresh after an update.
  return { ...stored, operator: null, view: { ...stored.view,
    alarmLimit: DEFAULT_ALARM_LIMIT,
    nodes: stored.view.nodes.filter(node => node.type !== "unknown"),
    routes: stored.view.routes.filter(route => !route.hint)
  } };
}

function operatorActor(operator: MapOperator | null | undefined, user: any) {
  if (!user || user.isGM || operator?.userId !== user.id) return null;
  const actor = getActorById(operator.actorId);
  return actorIsOwnedByUser(actor, user) ? actor : null;
}

function operatorOptions() {
  return getPlayerUsers().flatMap(user => getUserOwnedActors(user).map(actor => ({
    value: `${user.id}:${actor.id}`, userId: user.id, actorId: actor.id, label: `${actor.name} (${user.name})`
  })));
}

let editor: NetworkMapApp | null = null;
let preview: NetworkMapApp | null = null;
let player: NetworkMapApp | null = null;
let playerView: NetworkMapView | null = null;
let confirmingMove = false;
let queued: Promise<unknown> = Promise.resolve();
/** Edits the GM already sees but that are still being saved. */
let unsaved: { scene: string; change: (map: NetworkMap) => void }[] = [];
/** Kept by the GM client that sent the hack. */
let activeHack: (ActiveHack & MapOperator & { scene: string }) | null = null;

export function registerNetworkMapSettings() {
  game.settings.register(MODULE_ID, PUBLICATION, {
    scope: "world", config: false, type: Object, default: null,
    onChange: () => {
      if (game.user?.isGM) editor?.refresh();
      else refreshPlayer();
    }
  });
}

function queue<T>(task: () => Promise<T>): Promise<T> {
  const operation = queued.then(task);
  queued = operation.catch(() => {});
  return operation;
}

function requireGM(scene?: string) {
  if (!game.user?.isGM) throw new Error("Only a GM can edit a Network Map.");
  if (scene && !game.scenes?.get(scene)) throw new Error("This scene is unavailable.");
}

/** The saved map plus every edit still on its way to the compendium. */
function editedMap(scene: string) {
  const map = storedMap(scene);
  for (const edit of unsaved) if (edit.scene === scene) edit.change(map);
  return map;
}

async function save(scene: string, map: NetworkMap, onSaved?: () => void) {
  await saveMap(scene, map);
  rememberMap(scene, map);
  onSaved?.();
  game.socket?.emit?.(SOCKET_NAME, { type: "network-map-saved" });
}

async function publish(scene: string) {
  const map = storedMap(scene);
  await game.settings.set(MODULE_ID, PUBLICATION, {
    scene, operator: map.operator,
    view: projectMap(map, activeHack?.scene === scene ? { node: activeHack.node, user: activeHack.user } : null)
  });
}

/** Activating another scene ends the share. Only one GM client needs to clear it. */
function endStaleShare() {
  const current = publication();
  if (!current || current.scene === activeScene()) return;
  if (game.users?.activeGM && game.users.activeGM.id !== game.user.id) return;
  void queue(() => game.settings.set(MODULE_ID, PUBLICATION, null)).catch(message);
}

function refreshPlayer() {
  const current = publication();
  const view = current && current.scene === activeScene() && current.scene === viewedScene() ? current.view : null;
  const firstView = view && !playerView;
  playerView = view;
  if (firstView) openNetworkMap();
  else if (view) player?.refresh();
  else closePlayer();
}

function closePlayer() {
  const open = player;
  player = null;
  void open?.close();
}

/** Loads, changes, saves and re-shares a map. Every edit goes through here, from the editor and from players. */
async function changeMap(scene: string, change: (map: NetworkMap) => void, onSaved?: () => void) {
  // Another GM may have edited the map since it was last read.
  await loadMaps();
  const map = storedMap(scene);
  change(map);
  await save(scene, map, onSaved);
  if (activeHack?.scene === scene
    && (map.operator?.actorId !== activeHack.actorId || map.operator?.userId !== activeHack.userId)) activeHack = null;
  if (publication()?.scene === scene) await publish(scene);
  editor?.refresh();
  preview?.refresh();
}

async function requestEnter(node: string) {
  const current = publication();
  const actor = operatorActor(current?.operator, game.user);
  const destination = playerView?.nodes.find(candidate => candidate.id === node && candidate.canEnter);
  if (confirmingMove || !actor || !destination || current.scene !== viewedScene()) return;
  if (!game.users?.activeGM) { message("A GM has to be connected to hack this network."); return; }
  if (playerView?.active) { message(`${playerView.active.user} is already hacking.`); return; }
  const from = playerView.crew;
  const name = escapeHtml(destination.name);
  const locked = destination.lock === "closed";
  const title = locked ? "Confirm Hack" : "Confirm Move";
  const content = locked ? `<p>Attempt the hack to enter <strong>${name}</strong>?</p>` : `<p>Move the crew to <strong>${name}</strong>?</p>`;
  confirmingMove = true;
  try {
    const DialogV2 = foundry.applications?.api?.DialogV2;
    const confirmed = DialogV2
      ? await DialogV2.confirm({ window: { title }, content, modal: true, rejectClose: false,
        yes: { label: locked ? "Start Hack" : "Move Here" }, no: { label: "Cancel", default: true } })
      : await Dialog.confirm({ title, content, defaultYes: false, rejectClose: false });
    const latest = publication();
    if (confirmed !== true || latest?.scene !== current.scene || latest.scene !== viewedScene() || playerView?.crew !== from
      || playerView?.active || !playerView?.nodes.some(entry => entry.id === node && entry.canEnter)
      || operatorActor(latest.operator, game.user)?.id !== actor.id || !game.users?.activeGM) return;
    const request: MoveRequest = { id: foundry.utils.randomID(), scene: current.scene, from, node, actorId: actor.id };
    // Foundry authenticates the author of the User update seen by the GM.
    await game.user.setFlag(MODULE_ID, MOVE_REQUEST, request);
  } catch (error) { message(error); }
  finally { confirmingMove = false; }
}

async function handleEnter({ scene, from, node, actorId }: MoveRequest, user: any) {
  if (game.users?.activeGM?.id !== game.user.id || publication()?.scene !== scene || activeScene() !== scene || activeHack) return;
  if (user.active === false) return;
  await loadMaps();
  const map = storedMap(scene);
  const actor = operatorActor(map.operator, user);
  if (!actor || actor.id !== actorId || map.crew !== from || !canPlayersEnter(map, node)) return;
  const { hack, breached, name } = map.nodes.find(candidate => candidate.id === node);
  if (!hack || breached) {
    await changeMap(scene, current => {
      if (current.crew === from && operatorActor(current.operator, user)?.id === actorId && canPlayersEnter(current, node)) enterNode(current, node);
    });
    return;
  }

  const attempt = { scene, node, user: user.name, userId: user.id, actorId };
  const finish = (change?: (map: NetworkMap) => void) => void queue(async () => {
    // A GM may have cancelled this attempt, and another one may be running by now.
    if (activeHack !== attempt) return;
    activeHack = null;
    if (change) await changeMap(scene, current => {
      if (operatorActor(current.operator, getUserById(attempt.userId))?.id === attempt.actorId) change(current);
    });
    else await publish(scene);
    editor?.refresh();
  }).catch(message);
  const sent = game.holosuiteHacking.sendHackToPlayer({
    ...hack,
    skillId: resolveSkillId(actor, hack.skillId),
    actorId,
    userId: user.id,
    target: map.target,
    targetName: name,
    skipPrompt: true,
    onSuccess: () => finish((current) => winNode(current, node)),
    onFailure: () => finish(raiseAlarm),
    onCancel: () => finish()
  });
  if (!sent) return;
  activeHack = attempt;
  await publish(scene);
  editor?.refresh();
}

async function releaseHack() {
  const scene = activeHack?.scene;
  activeHack = null;
  if (scene && publication()?.scene === scene) await publish(scene);
  editor?.refresh();
}

function openPlayerMap() {
  player ??= new NetworkMapApp({
    id: "hacking-network-map-live", mode: "live", view: () => playerView, enter: requestEnter,
    canInteract: () => Boolean(playerView && operatorActor(publication()?.operator, game.user)),
    status: () => "No Network Map is shared for this scene."
  });
  player.render(true);
  return player;
}

function openPreview(scene: string) {
  if (preview?.scene !== scene) {
    void preview?.close();
    preview = new NetworkMapApp({ id: "hacking-network-map-preview", mode: "preview", scene,
      view: () => projectMap(editedMap(scene)) });
  }
  preview.render(true);
}

function createEditor(scene: string) {
  return new NetworkMapApp({
    id: "hacking-network-map-editor", mode: "edit", scene, graph: () => editedMap(scene),
    operatorOptions,
    shared: () => publication()?.scene === scene,
    canShare: () => activeScene() === scene,
    edit: async (change: (map: NetworkMap) => void) => {
      requireGM(scene);
      const edit = { scene, change };
      const settle = () => { unsaved = unsaved.filter(candidate => candidate !== edit); };
      unsaved.push(edit);
      editor?.refresh();
      preview?.refresh();
      try {
        await queue(() => changeMap(scene, change, settle));
      } finally {
        settle();
        editor?.refresh();
        preview?.refresh();
      }
    },
    active: () => activeHack?.scene === scene ? activeHack : null,
    release: () => queue(releaseHack),
    configureHack: (current: any, title: string) => game.holosuiteHacking.configureHack(current, { title, showTarget: false }),
    share: () => queue(async () => {
      requireGM(scene);
      if (activeScene() !== scene) throw new Error("Activate this scene before sharing its Network Map.");
      await loadMaps();
      if (!hasStoredMap(scene)) await save(scene, storedMap(scene));
      await publish(scene);
    }),
    stop: () => queue(async () => {
      requireGM();
      if (publication()?.scene === scene) await game.settings.set(MODULE_ID, PUBLICATION, null);
    }),
    preview: () => openPreview(scene)
  });
}

export function openNetworkMap() {
  if (!game.user?.isGM) return openPlayerMap();
  const scene = viewedScene() ?? activeScene();
  if (!scene) { message("Open a scene to prepare its Network Map."); return null; }
  if (editor?.scene !== scene) {
    void editor?.close();
    editor = createEditor(scene);
  }
  editor.render(true);
  return editor;
}

async function reloadMaps() {
  await loadMaps();
  editor?.refresh();
  preview?.refresh();
}

function sceneChanged() {
  if (!game.user?.isGM) { refreshPlayer(); return; }
  endStaleShare();
  editor?.refresh();
}

export function startNetworkMap() {
  if (!game.scenes) return;
  Hooks.on?.("canvasReady", sceneChanged);
  Hooks.on?.("canvasTearDown", () => {
    if (game.user?.isGM) return;
    playerView = null;
    closePlayer();
  });
  Hooks.on?.("updateScene", (_scene: any, changes: any) => { if ("active" in changes) sceneChanged(); });
  Hooks.on?.("deleteScene", sceneChanged);
  const refreshAccess = () => game.user?.isGM ? editor?.refresh() : player?.refresh();
  for (const hook of ["updateActor", "deleteActor", "updateUser", "deleteUser"]) Hooks.on?.(hook, refreshAccess);

  if (game.user?.isGM) {
    game.socket?.on?.(SOCKET_NAME, (data: any) => {
      if (data?.type === "network-map-saved") void queue(reloadMaps).catch(message);
    });
    Hooks.on?.("updateUser", (user: any, changes: any, _options: any, senderId: string) => {
      if (senderId !== user.id || !changes.flags?.[MODULE_ID]?.[MOVE_REQUEST]?.id) return;
      const request = { ...user.getFlag(MODULE_ID, MOVE_REQUEST) } as MoveRequest;
      if (typeof request.scene !== "string" || typeof request.node !== "string") return;
      void queue(() => handleEnter(request, user)).catch(message);
    });
    Hooks.on?.("userConnected", (user: any, connected: boolean) => {
      if (!connected && user?.id === activeHack?.userId) void queue(releaseHack).catch(message);
    });
    void queue(async () => {
      await reloadMaps();
      // A hack that was running when this GM reloaded can no longer report back.
      const shared = publication();
      if (shared && shared.scene === activeScene() && game.users?.activeGM?.id === game.user.id) await publish(shared.scene);
      const imported = await importBrowserMaps();
      if (!imported) return;
      editor?.refresh();
      ui.notifications?.info?.(`Moved ${imported} Network Map${imported === 1 ? "" : "s"} from this browser into the world.`);
    }).catch(message);
  }
  sceneChanged();
}
