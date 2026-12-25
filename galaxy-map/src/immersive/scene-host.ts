import { linkOf, sceneService } from "./scene-service";
import { MODULE_ID } from "../constants";

declare const game: any, canvas: any, Hooks: any, CONFIG: any;

export function createHost(deps: any, load = () => import("./renderer")) {
  const service = sceneService({
    get scenes() { return game.scenes; },
    get folders() { return game.folders; },
    get user() { return game.user; }
  }, data => CONFIG.Scene.documentClass.create(data), data => CONFIG.Folder.documentClass.create(data));
  let generation = 0;
  let active: ReturnType<Awaited<ReturnType<typeof load>>["mount"]> | undefined;
  let root: HTMLElement | undefined;
  let mapId = "";
  let opening = false;
  const detailViews = new Set<object>();
  function stop() {
    generation++;
    detailViews.clear();
    active?.dispose();
    active = undefined;
    root?.remove();
    root = undefined;
    mapId = "";
  }
  function fallback(id: string, reason: "startup" | "context" | "render" | "canvas") {
    stop();
    const messages = {
      canvas: "Enable Foundry canvas to open the immersive scene.",
      startup: "The immersive view could not start. Check Foundry canvas and WebGL 2 support.",
      context: "The immersive view lost its WebGL context. The 2D map is available.",
      render: "The immersive chart could not be drawn. The 2D map is available."
    };
    deps.notifyError(messages[reason]);
    if (id && deps.getRawMap(id)) deps.openMap(id);
  }
  async function start(board: any) {
    stop();
    const scene = board?.scene;
    const link = linkOf(scene);
    if (!link) return;
    const token = generation;
    mapId = link.mapId;
    const view = board.app?.canvas ?? board.app?.view;
    if (!view?.parentElement) return fallback(mapId,"canvas");
    try {
      const { mount } = await load();
      if (token !== generation || !view.isConnected) return;
      await deps.closeDetails?.(link.mapId);
      if (token !== generation || !view.isConnected) return;
      root = document.createElement("section");
      root.className = "gmf-immersive";
      root.dataset.holosuiteBranding = MODULE_ID;
      root.style.zIndex = getComputedStyle(view).zIndex;
      view.after(root);
      const sidebar = document.getElementById?.("sidebar");
      const fit = () => {
        if (token !== generation) return;
        const rect = view.getBoundingClientRect();
        const dock = sidebar?.getBoundingClientRect();
        // Expanded Foundry sidebars cover part of the native board.
        const width = dock && dock.width>180 && dock.left>rect.left+320 && dock.height>rect.height*.5
          ? Math.min(rect.width,dock.left-rect.left) : rect.width;
        Object.assign(root!.style, { left: rect.left + "px", top: rect.top + "px",
          width: width + "px", height: rect.height + "px" });
      };
      fit();
      active = mount(root, link, {
        ...deps, fit, view, sidebar,
        exit: () => {
          stop();
          const resume = document.createElement("button");
          resume.type = "button";
          resume.className = "gmf-resume";
          resume.textContent = "Resume 3D";
          resume.style.zIndex = getComputedStyle(view).zIndex;
          resume.onclick = async () => {
            await deps.closeDetails?.(link.mapId);
            if (root === resume && board.scene?.id === scene.id) void start(board);
          };
          view.after(resume);
          root = resume;
        },
        fail: (reason: "context" | "render" = "render") => {
          if (token === generation) fallback(link.mapId,reason);
        },
        repair: async (id: string) => {
          if (!game.user.isGM || !deps.getRawMap(id)) return;
          await scene.setFlag(MODULE_ID, "immersive", { version: 1, mapId: id, scope: "galaxy", systemId: "" });
        }
      });
    } catch (error) {
      if (token !== generation) return;
      console.error("Galaxy Map | Immersive mount failed", error);
      fallback(link.mapId,"startup");
    }
  }
  // Foundry may ignore a second activation while another canvas is loading.
  // Retry only that interrupted switch, after the native draw finishes.
  let interrupted: {target:any; loading:any} | undefined;
  function recoverActivation(board:any) {
    const pending = interrupted;
    if (!pending) return;
    interrupted = undefined;
    requestAnimationFrame(() => {
      const {target,loading} = pending;
      if (!board.ready || board.loading || board.scene !== loading || game.scenes.viewed !== loading
        || game.scenes.active !== target || target === loading) return;
      void target.view().catch((error:any)=>console.warn("Galaxy Map | Scene switch failed",error));
    });
  }
  function install() {
    Hooks.on("canvasReady", (board:any) => {
      recoverActivation(board);
      return start(board);
    });
    Hooks.on("canvasTearDown", stop);
    Hooks.on("updateScene", (scene: any, change: any) => {
      if (change.active && game.settings.get("core","noCanvas") && linkOf(scene)) return fallback(linkOf(scene)!.mapId,"canvas");
      if (change.active) {
        const board = (globalThis as any).canvas;
        interrupted = board?.loading && (linkOf(scene) || linkOf(board.scene))
          ? {target:scene,loading:board.scene} : undefined;
        if (board?.ready) recoverActivation(board);
      }
      if (scene.id === (globalThis as any).canvas?.scene?.id && change.flags?.[MODULE_ID]) void start(canvas);
    });
    window.addEventListener("pagehide", stop);
    if ((globalThis as any).canvas?.ready) void start(canvas);
    else if (game.settings.get("core", "noCanvas") && linkOf(game.scenes.active)) fallback(linkOf(game.scenes.active)!.mapId,"canvas");
  }
  async function open(id: string, systemId: string, app: any) {
    if (opening || !game.user.isGM) return;
    opening = true;
    try {
      const scene = await service.ensure(deps.getRawMap(id), systemId);
      if (!scene) return;
      if (game.settings.get("core", "noCanvas")) return deps.notifyError("Enable Foundry canvas to open the immersive scene.");
      await app.close();
      if ((globalThis as any).canvas?.scene?.id === scene.id && canvas.ready) await start(canvas);
      else await scene.view();
    } catch (error) {
      console.error(error);
      deps.notifyError("Could not open the immersive scene. Check scene permissions and canvas settings.");
    } finally { opening = false; }
  }
  return { install, open, start, stop, find: service.find,
    setPlanetView(owner: object, open: boolean) {
      if (!active) return;
      const paused = detailViews.size > 0;
      if (open) detailViews.add(owner);
      else detailViews.delete(owner);
      if (paused !== (detailViews.size > 0)) active.setPaused(!paused);
    },
    refresh: (id?: string) => {
      if (!active || (id && id !== mapId)) return;
      try { active.refresh(); }
      catch (error) {
        console.error("Galaxy Map | Immersive refresh failed", error);
        fallback(mapId,"render");
      }
    },
    travel: (event: any) => { if (event.mapId === mapId) active?.travel(event); },
    isViewing: (id: string, systemId: string) => id === mapId && active?.isViewing(systemId)
  };
}
