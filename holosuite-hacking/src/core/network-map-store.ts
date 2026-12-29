import { emptyMap, readMap, type NetworkMap } from "./network-map";

declare const game: any;
declare const foundry: any;
declare const CompendiumCollection: any;

const MODULE_ID = "holosuite-hacking";
const PACK_NAME = "holosuite-hacking-network-maps";
const PACK_ID = `world.${PACK_NAME}`;
const PACK_LABEL = "HoloSuite Network Maps (GM only)";
const OWNERSHIP = { GAMEMASTER: "OWNER", ASSISTANT: "OWNER", TRUSTED: "NONE", PLAYER: "NONE" };
const FULL_GM = 4;

const isFullGM = () => Number(game.user?.role ?? 0) >= FULL_GM;
const legacyKey = () => [MODULE_ID, "maps", game.world.id, game.user.id].join(":");

let maps = new Map<string, NetworkMap>();
/** The compendium entry behind each map, as of the last load. */
let entriesByScene = new Map<string, any>();

/** Returns a copy, so the editor can drag a node without touching the saved map. */
export function storedMap(scene: string): NetworkMap {
  const map = maps.get(scene);
  return map ? structuredClone(map) : emptyMap();
}

export function hasStoredMap(scene: string) {
  return maps.has(scene);
}

function sceneOf(entry: any): string | undefined {
  return entry.getFlag(MODULE_ID, "networkMapScene");
}

export async function loadMaps() {
  const entries = await game.packs.get(PACK_ID)?.getDocuments() ?? [];
  const loaded = new Map<string, NetworkMap>();
  const documents = new Map<string, any>();
  for (const entry of entries) {
    const scene = sceneOf(entry);
    if (!scene) continue;
    documents.set(scene, entry);
    try {
      loaded.set(scene, readMap(entry.getFlag(MODULE_ID, "networkMap")));
    } catch (error) {
      console.error(`${MODULE_ID} | Skipped an unreadable Network Map: ${entry.name}`, error);
    }
  }
  maps = loaded;
  entriesByScene = documents;
}

async function openPack() {
  let pack = game.packs.get(PACK_ID);
  if (!pack) {
    if (!isFullGM()) throw new Error("A Gamemaster needs to save the first Network Map in this world.");
    const collection = foundry.documents?.collections?.CompendiumCollection ?? CompendiumCollection;
    pack = await collection.createCompendium({ name: PACK_NAME, label: PACK_LABEL, type: "JournalEntry", ownership: OWNERSHIP });
  }
  const hidden = pack.ownership?.PLAYER === "NONE" && pack.ownership?.TRUSTED === "NONE";
  if ((!hidden || pack.locked) && isFullGM()) await pack.configure({ ownership: OWNERSHIP, locked: false });
  if (pack.locked) throw new Error(`Unlock the “${PACK_LABEL}” compendium to save Network Maps.`);
  return pack;
}

/** Writes a map over the entry found by the last load. Call rememberMap once it is saved. */
export async function saveMap(scene: string, map: NetworkMap) {
  const pack = await openPack();
  const entry = entriesByScene.get(scene);
  const name = game.scenes?.get(scene)?.name ?? map.name;
  const flags = { [MODULE_ID]: { networkMapScene: scene, networkMap: map } };
  // Broadcasting would send the unrevealed nodes to every player's client.
  const options = { broadcast: false };
  if (entry) await entry.update({ name, flags }, options);
  else await pack.documentClass.create({ name, flags }, { ...options, pack: pack.collection });
}

export function rememberMap(scene: string, map: NetworkMap) {
  maps.set(scene, structuredClone(map));
}

/** Maps used to live in this browser only. Copies them into the world once; the originals stay as a backup. */
export async function importBrowserMaps(): Promise<number> {
  const stored = localStorage.getItem(legacyKey());
  if (!stored || localStorage.getItem(`${legacyKey()}:imported`)) return 0;
  let imported = 0;
  for (const [scene, data] of Object.entries(JSON.parse(stored).maps ?? {})) {
    if (hasStoredMap(scene) || !game.scenes.get(scene)) continue;
    const map = readMap(data as NetworkMap);
    await saveMap(scene, map);
    rememberMap(scene, map);
    imported += 1;
  }
  localStorage.setItem(`${legacyKey()}:imported`, "true");
  return imported;
}
