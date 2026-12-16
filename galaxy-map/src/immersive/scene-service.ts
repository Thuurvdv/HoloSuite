import { MODULE_ID } from "../constants";

export function reference(value: any) {
  if (value?.version !== 1 || typeof value.mapId !== "string" || !value.mapId.trim()) return null;
  if (value.scope === "galaxy") return { version: 1, mapId: value.mapId, scope: "galaxy", systemId: "" };
  if (value.scope === "system" && typeof value.systemId === "string" && value.systemId.trim())
    return { version: 1, mapId: value.mapId, scope: "system", systemId: value.systemId };
  return null;
}

export const linkOf = (scene: any) => reference(scene?.getFlag?.(MODULE_ID, "immersive"));

export function sceneService(game: any, create: (data: any) => Promise<any>,
  createFolder: (data: any) => Promise<any>) {
  let creatingFolder: Promise<any> | undefined;
  async function sceneFolder() {
    const existing = game.folders.find((folder:any) =>
      folder.type === "Scene" && folder.name === "GalaxyMap" && !folder.folder);
    if (existing) return existing;
    creatingFolder ??= createFolder({name:"GalaxyMap",type:"Scene",color:"#87CEFA"})
      .finally(()=>{ creatingFolder = undefined; });
    return creatingFolder;
  }
  const pending = new Map<string, Promise<any>>();
  function find(mapId: string, systemId = "") {
    return game.scenes.find((scene: any) => {
      const link = linkOf(scene);
      return link?.mapId === mapId && link.systemId === systemId;
    });
  }
  function ensure(map: any, systemId = "") {
    if (!game.user.isGM || !map?.id) throw Error("A GM and an existing map are required.");
    const system = map.systems.find((item: any) => item.id === systemId);
    if (systemId && !system) throw Error("Missing system.");
    const key = JSON.stringify([map.id, systemId]);
    const existing = find(map.id, systemId);
    if (existing) return Promise.resolve(existing);
    if (!pending.has(key)) {
      const immersive = { version: 1, mapId: map.id, scope: system ? "system" : "galaxy", ...(system && { systemId }) };
      pending.set(key, sceneFolder().then(folder => create({
        folder: folder.id,
        name: system ? map.title + " / " + system.name + " · 3D" : map.title + " · 3D",
        navigation: true, navName: "Galaxy Map · 3D", active: false, grid: { type: 0 }, backgroundColor: "#03070b",
        thumb: "icons/svg/compass.svg", flags: { [MODULE_ID]: { immersive } }
      })).finally(() => pending.delete(key)));
    }
    return pending.get(key)!;
  }
  return { find, ensure };
}
