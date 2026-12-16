var Es = Object.defineProperty;
var Ls = (e, t, n) => t in e ? Es(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ie = (e, t, n) => Ls(e, typeof t != "symbol" ? t + "" : t, n);
const ge = "galaxy-map", Kt = "maps", ci = "enableFactions", Ps = "showProminencePercentages", Ts = "reputationRatings", _s = "prominenceRatings", Ft = "schemaV1Backup", Qt = "surfaceLocationRecoveryV2", Oe = `module.${ge}`, $e = `modules/${ge}/templates`;
function ks(e) {
  return (e == null ? void 0 : e.version) !== 1 || typeof e.mapId != "string" || !e.mapId.trim() ? null : e.scope === "galaxy" ? { version: 1, mapId: e.mapId, scope: "galaxy", systemId: "" } : e.scope === "system" && typeof e.systemId == "string" && e.systemId.trim() ? { version: 1, mapId: e.mapId, scope: "system", systemId: e.systemId } : null;
}
const Qe = (e) => {
  var t;
  return ks((t = e == null ? void 0 : e.getFlag) == null ? void 0 : t.call(e, ge, "immersive"));
};
function qs(e, t, n) {
  let s;
  async function r() {
    const g = e.folders.find((y) => y.type === "Scene" && y.name === "GalaxyMap" && !y.folder);
    return g || (s ?? (s = n({ name: "GalaxyMap", type: "Scene", color: "#87CEFA" }).finally(() => {
      s = void 0;
    })), s);
  }
  const a = /* @__PURE__ */ new Map();
  function c(g, y = "") {
    return e.scenes.find((f) => {
      const h = Qe(f);
      return (h == null ? void 0 : h.mapId) === g && h.systemId === y;
    });
  }
  function o(g, y = "") {
    if (!e.user.isGM || !(g != null && g.id)) throw Error("A GM and an existing map are required.");
    const f = g.systems.find((E) => E.id === y);
    if (y && !f) throw Error("Missing system.");
    const h = JSON.stringify([g.id, y]), p = c(g.id, y);
    if (p) return Promise.resolve(p);
    if (!a.has(h)) {
      const E = { version: 1, mapId: g.id, scope: f ? "system" : "galaxy", ...f && { systemId: y } };
      a.set(h, r().then(($) => t({
        folder: $.id,
        name: f ? g.title + " / " + f.name + " · 3D" : g.title + " · 3D",
        navigation: !0,
        navName: "Galaxy Map · 3D",
        active: !1,
        grid: { type: 0 },
        backgroundColor: "#03070b",
        thumb: "icons/svg/compass.svg",
        flags: { [ge]: { immersive: E } }
      })).finally(() => a.delete(h)));
    }
    return a.get(h);
  }
  return { find: c, ensure: o };
}
function Cs(e, t = () => import("./renderer-C7nB3gpj.js")) {
  const n = qs({
    get scenes() {
      return game.scenes;
    },
    get folders() {
      return game.folders;
    },
    get user() {
      return game.user;
    }
  }, (N) => CONFIG.Scene.documentClass.create(N), (N) => CONFIG.Folder.documentClass.create(N));
  let s = 0, r, a, c = "", o = !1;
  const g = /* @__PURE__ */ new Set();
  function y() {
    s++, g.clear(), r == null || r.dispose(), r = void 0, a == null || a.remove(), a = void 0, c = "";
  }
  function f(N) {
    y(), e.notifyError("Immersive view unavailable. Enable Foundry canvas and WebGL 2 or use the 2D map."), N && e.getRawMap(N) && e.openMap(N);
  }
  async function h(N) {
    var b, k, R, M;
    y();
    const B = N == null ? void 0 : N.scene, H = Qe(B);
    if (!H) return;
    const F = s;
    c = H.mapId;
    const D = ((b = N.app) == null ? void 0 : b.canvas) ?? ((k = N.app) == null ? void 0 : k.view);
    if (!(D != null && D.parentElement)) return f(c);
    try {
      const { mount: T } = await t();
      if (F !== s || !D.isConnected || (await ((R = e.closeDetails) == null ? void 0 : R.call(e, H.mapId)), F !== s || !D.isConnected)) return;
      a = document.createElement("section"), a.className = "gmf-immersive", a.dataset.holosuiteBranding = ge, a.style.zIndex = getComputedStyle(D).zIndex, D.after(a);
      const W = (M = document.getElementById) == null ? void 0 : M.call(document, "sidebar"), Q = () => {
        if (F !== s) return;
        const Y = D.getBoundingClientRect(), ce = W == null ? void 0 : W.getBoundingClientRect(), de = ce && ce.width > 180 && ce.left > Y.left + 320 && ce.height > Y.height * 0.5 ? Math.min(Y.width, ce.left - Y.left) : Y.width;
        Object.assign(a.style, {
          left: Y.left + "px",
          top: Y.top + "px",
          width: de + "px",
          height: Y.height + "px"
        });
      };
      Q(), r = T(a, H, {
        ...e,
        fit: Q,
        view: D,
        sidebar: W,
        exit: () => {
          y();
          const Y = document.createElement("button");
          Y.type = "button", Y.className = "gmf-resume", Y.textContent = "Resume 3D", Y.style.zIndex = getComputedStyle(D).zIndex, Y.onclick = async () => {
            var ce, de;
            await ((ce = e.closeDetails) == null ? void 0 : ce.call(e, H.mapId)), a === Y && ((de = N.scene) == null ? void 0 : de.id) === B.id && h(N);
          }, D.after(Y), a = Y;
        },
        fail: () => {
          F === s && f(H.mapId);
        },
        repair: async (Y) => {
          !game.user.isGM || !e.getRawMap(Y) || await B.setFlag(ge, "immersive", { version: 1, mapId: Y, scope: "galaxy", systemId: "" });
        }
      });
    } catch (T) {
      if (F !== s) return;
      console.error("Galaxy Map | Immersive mount failed", T), f(H.mapId);
    }
  }
  let p;
  function E(N) {
    const B = p;
    B && (p = void 0, requestAnimationFrame(() => {
      const { target: H, loading: F } = B;
      !N.ready || N.loading || N.scene !== F || game.scenes.viewed !== F || game.scenes.active !== H || H === F || H.view().catch((D) => console.warn("Galaxy Map | Scene switch failed", D));
    }));
  }
  function $() {
    var N;
    Hooks.on("canvasReady", (B) => (E(B), h(B))), Hooks.on("canvasTearDown", y), Hooks.on("updateScene", (B, H) => {
      var F, D, b;
      if (H.active && game.settings.get("core", "noCanvas") && Qe(B)) return f(Qe(B).mapId);
      if (H.active) {
        const k = globalThis.canvas;
        p = k != null && k.loading && (Qe(B) || Qe(k.scene)) ? { target: B, loading: k.scene } : void 0, k != null && k.ready && E(k);
      }
      B.id === ((D = (F = globalThis.canvas) == null ? void 0 : F.scene) == null ? void 0 : D.id) && ((b = H.flags) != null && b[ge]) && h(canvas);
    }), window.addEventListener("pagehide", y), (N = globalThis.canvas) != null && N.ready ? h(canvas) : game.settings.get("core", "noCanvas") && Qe(game.scenes.active) && f(Qe(game.scenes.active).mapId);
  }
  async function G(N, B, H) {
    var F, D;
    if (!(o || !game.user.isGM)) {
      o = !0;
      try {
        const b = await n.ensure(e.getRawMap(N), B);
        if (!b) return;
        if (game.settings.get("core", "noCanvas")) return e.notifyError("Enable Foundry canvas to open the immersive scene.");
        await H.close(), ((D = (F = globalThis.canvas) == null ? void 0 : F.scene) == null ? void 0 : D.id) === b.id && canvas.ready ? await h(canvas) : await b.view();
      } catch (b) {
        console.error(b), e.notifyError("Could not open the immersive scene. Check scene permissions and canvas settings.");
      } finally {
        o = !1;
      }
    }
  }
  return {
    install: $,
    open: G,
    start: h,
    stop: y,
    find: n.find,
    setPlanetView(N, B) {
      if (!r) return;
      const H = g.size > 0;
      B ? g.add(N) : g.delete(N), H !== g.size > 0 && r.setPaused(!H);
    },
    refresh: (N) => {
      if (!(!r || N && N !== c))
        try {
          r.refresh();
        } catch (B) {
          console.error("Galaxy Map | Immersive refresh failed", B), f(c);
        }
    },
    travel: (N) => {
      N.mapId === c && (r == null || r.travel(N));
    }
  };
}
function at(e, t, n, s) {
  const r = e === "" || e == null ? NaN : Number(e);
  return Number.isFinite(r) ? Math.min(s, Math.max(n, r)) : t;
}
function li(e = {}) {
  return {
    elevation: at(e.elevation, 0, -200, 200),
    scale3d: at(e.scale3d, 1, 0.1, 12)
  };
}
function di(e = {}) {
  return {
    ...li(e),
    inclination: at(e.inclination, 0, -90, 90),
    axialTilt: at(e.axialTilt, 0, -180, 180),
    rotationSpeed: at(e.rotationSpeed, 1.5, -90, 90)
  };
}
function Dt(e = {}, t = !1) {
  const n = (s, r) => t && (e[s] == null || e[s] === "") ? null : r;
  return {
    skyImage: typeof e.skyImage == "string" ? e.skyImage.trim().replace(/^modules\/galaxy-map\/assets\/space-panorama\.png$/, fi) : "",
    skyBrightness: n("skyBrightness", at(e.skyBrightness, 70, 0, 200)),
    territoryThickness: n("territoryThickness", at(e.territoryThickness, 9, 1, 100))
  };
}
const fi = "modules/galaxy-map/assets/space-panorama.webp";
function Na(e, t) {
  return {
    panorama: (t == null ? void 0 : t.skyImage) || e.skyImage || fi,
    brightness: ((t == null ? void 0 : t.skyBrightness) ?? e.skyBrightness ?? 70) / 100,
    thickness: (t == null ? void 0 : t.territoryThickness) ?? e.territoryThickness ?? 9
  };
}
const vt = [
  { value: "ice", label: "Ice Planet", color: "#bfeaff", texture: "Ice-planet.webp" },
  { value: "alien", label: "Alien Planet", color: "#9de56f", texture: "Alien-planet.webp" },
  { value: "earth", label: "Earth Planet", color: "#78caff", texture: "Earth-planet.webp" },
  { value: "lush", label: "Lush Planet", color: "#7dffbd", texture: "Lush-planet.webp" },
  { value: "desert", label: "Desert Planet", color: "#d9a45c", texture: "Desert-planet.webp" },
  { value: "gas-giant", label: "Gas Giant", color: "#e7bd82", texture: "GasGiant.webp" },
  { value: "volcanic", label: "Volcanic Planet", color: "#ff7043", texture: "Volcanic-planet.webp" },
  { value: "moon", label: "Moon", color: "#c7d0d8", texture: "Moon.webp" },
  { value: "sun", label: "Sun", color: "#ffd36a", texture: "sun-planet.webp" },
  { value: "techno", label: "Techno Planet", color: "#65e7ff", texture: "Techno-planet.webp" },
  { value: "prison", label: "Prison", color: "#9fc7d6", texture: "Prison.webp" },
  { value: "black-hole", label: "Black Hole", color: "#9d7cff", texture: "BlackHole.webp" },
  { value: "anomaly", label: "Anomaly", color: "#e88cff", texture: "Anomaly.webp" },
  { value: "asteroid", label: "Asteroid", color: "#a7a39c", texture: "Asteroid.webp" },
  { value: "donut-planet", label: "Donut Planet", color: "#f0a6d2", texture: "Donut-planet.webp" },
  { value: "cube", label: "Cube", color: "#76d7ff", texture: "Cube-planet.webp" }
], mi = [
  ...vt,
  { value: "color", label: "Flat color" },
  { value: "custom", label: "Custom texture" },
  { value: "none", label: "No detail view" }
], Os = [
  { value: "sphere", label: "Sphere" },
  { value: "cube", label: "Cube" },
  { value: "donut", label: "Donut" },
  { value: "asteroid", label: "Asteroid" },
  { value: "crystal", label: "Crystal" },
  { value: "cylinder", label: "Cylinder" }
], As = [
  { value: "smooth", label: "Smooth" },
  { value: "matte", label: "Matte" },
  { value: "holographic", label: "Holographic" }
];
function Gt(e) {
  return Os.some((t) => t.value === e) ? String(e) : "sphere";
}
function pi(e) {
  return As.some((t) => t.value === e) ? String(e) : "smooth";
}
function ln(e) {
  return e === "auto" ? "ice" : mi.some((t) => t.value === e) ? String(e) : "ice";
}
const hi = /* @__PURE__ */ new Set(["color", "custom", "none"]), Gn = {
  sphere: vt.map((e) => e.value).filter((e) => !["prison", "anomaly", "cube", "donut-planet"].includes(e)),
  cube: ["cube"],
  donut: ["donut-planet"],
  asteroid: ["asteroid"],
  crystal: ["anomaly"],
  cylinder: ["prison"]
};
function gi(e) {
  const t = new Set(Gn[Gt(e)] ?? Gn.sphere);
  return mi.filter((n) => t.has(n.value) || hi.has(n.value));
}
function yi(e, t) {
  var r;
  const n = ln(e), s = gi(t);
  return s.some((a) => a.value === n) ? n : ((r = s.find((a) => !hi.has(a.value))) == null ? void 0 : r.value) ?? "color";
}
function $s(e) {
  return e === "black-hole";
}
function Ue(e, t = "") {
  if (!e || e.obscured || e.planetPreset === "none") return null;
  const n = ln(e.planetPreset), s = vt.find((c) => c.value === t) ?? vt.find((c) => c.value === n) ?? vt[0], r = !t && n === "custom" && !!e.planetTexture, a = !t && n === "color";
  return {
    texture: a ? null : r ? e.planetTexture : `modules/galaxy-map/assets/planets/${s.texture}`,
    label: a ? "Flat color" : r ? "Custom texture" : s.label,
    preset: a ? "color" : r ? "custom" : s.value,
    color: a ? e.planetColor || "#58d8ff" : s.color,
    shape: Gt(e.planetShape),
    finish: pi(e.planetFinish)
  };
}
const dn = [
  { value: "gm", label: "GM approval" },
  { value: "majority", label: "Majority vote" },
  { value: "unanimous", label: "Unanimous agreement" }
];
function un(e) {
  return dn.some((t) => t.value === e) ? String(e) : "unanimous";
}
function Fs(e, t, n, s) {
  const r = un(s), a = [...new Map((e ?? []).filter((h) => h == null ? void 0 : h.id).map((h) => [String(h.id), h])).values()], c = r === "gm" ? n != null && n.id ? [n] : [] : a.filter((h) => String(h.id) !== String(t)), o = c.map((h) => String(h.id)), g = Object.fromEntries(c.map((h) => [String(h.id), String(h.name || "Navigator").slice(0, 80)])), y = o.length + (r === "gm" ? 0 : 1), f = r === "gm" ? 1 : r === "majority" ? Math.floor(y / 2) + 1 : y;
  return { approvalMode: r, voterIds: o, voterNames: g, participantCount: y, requiredApprovals: f };
}
function zn(e) {
  const t = un(e == null ? void 0 : e.approvalMode), n = [...new Set(((e == null ? void 0 : e.voterIds) ?? []).map((f) => String(f)))], s = new Set([...(e == null ? void 0 : e.accepted) ?? []].map((f) => String(f))), r = new Set([...(e == null ? void 0 : e.declined) ?? []].map((f) => String(f))), a = t === "gm" ? 0 : 1, c = Math.max(1, Number(e == null ? void 0 : e.requiredApprovals) || (t === "unanimous" ? n.length + 1 : 1)), o = a + n.filter((f) => s.has(f)).length, g = n.filter((f) => r.has(f)).length, y = n.filter((f) => !s.has(f) && !r.has(f));
  return o >= c ? { outcome: "approved", acceptedCount: o, declinedCount: g, required: c, pendingIds: y } : t === "unanimous" && g > 0 ? { outcome: "declined", acceptedCount: o, declinedCount: g, required: c, pendingIds: y } : o + y.length < c ? { outcome: "declined", acceptedCount: o, declinedCount: g, required: c, pendingIds: y } : { outcome: "pending", acceptedCount: o, declinedCount: g, required: c, pendingIds: y };
}
const bi = 16 / 9;
function ut() {
  var t;
  const e = typeof game > "u" || (t = game.time) == null ? void 0 : t.serverTime;
  return Number.isFinite(e) ? e : Date.now();
}
function ft(e, t, n, s) {
  const r = Number(e);
  return Number.isFinite(r) ? Math.min(s, Math.max(n, r)) : t;
}
function fn(e) {
  return (e % 360 + 360) % 360;
}
function Rs(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of Array.isArray(e) ? e : [])
    typeof (n == null ? void 0 : n.id) != "string" || !n.id || t.has(n.id) || t.set(n.id, { id: n.id, radius: ft(n.radius ?? 15, 15, 1, 100) });
  return [...t.values()];
}
function js(e) {
  if (!(typeof (e == null ? void 0 : e.centerId) != "string" || !e.centerId || typeof e.orbitId != "string" || !e.orbitId))
    return {
      centerId: e.centerId,
      orbitId: e.orbitId,
      angle: fn(ft(e.angle, 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)),
      period: Number(e.period) > 0 ? ft(e.period, 60, 5, 3600) : 0,
      clockwise: e.clockwise !== !1,
      epoch: ft(e.epoch, 0, 0, Number.MAX_SAFE_INTEGER)
    };
}
function mn(e, t, n) {
  const s = new Map(e.map((r) => [r.id, r]));
  return Si(s, t, n);
}
function Si(e, t, n) {
  var c;
  const s = e.get(n.centerId);
  if (!((c = s == null ? void 0 : s.orbits) != null && c.some((o) => o.id === n.orbitId))) return !1;
  const r = /* @__PURE__ */ new Set([t]);
  let a = s;
  for (; a; ) {
    if (r.has(a.id)) return !1;
    r.add(a.id), a = a.orbit ? e.get(a.orbit.centerId) : void 0;
  }
  return !0;
}
function vi(e, t, n = !0) {
  if (!n || !e.period) return e.angle;
  const s = (t - e.epoch) % (e.period * 1e3);
  return fn(e.angle + s / (e.period * 1e3) * 360 * (e.clockwise ? 1 : -1));
}
function Ii(e, t) {
  return { x: e / Math.max(1, t), y: e * Math.min(1, t) };
}
function wi(e, t, n) {
  return fn(Math.atan2(e.y - t.y, (e.x - t.x) * n) * 180 / Math.PI);
}
function jt(e, t = /* @__PURE__ */ new Set()) {
  const n = new Map(e.map((o) => [o.id, o])), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
  function c(o) {
    var f;
    if (a.has(o.id) || (a.add(o.id), !o.orbit)) return;
    const g = n.get(o.orbit.centerId), y = (f = g == null ? void 0 : g.orbits) == null ? void 0 : f.find((h) => {
      var p;
      return h.id === ((p = o.orbit) == null ? void 0 : p.orbitId);
    });
    if (g && y && Si(n, o.id, o.orbit) && (c(g), !r.has(g.id) && !t.has(g.id))) {
      t.has(o.id) || s.set(o.id, { orbit: y, attachment: o.orbit });
      return;
    }
    r.add(o.id);
  }
  return e.forEach(c), {
    attachments: s,
    rings: e.flatMap((o) => r.has(o.id) || t.has(o.id) ? [] : (o.orbits ?? []).map((g) => ({ centerId: o.id, ...g }))),
    animated: [...s.values()].some(({ attachment: o }) => o.period > 0),
    positions(o, g, y = !0, f) {
      const h = /* @__PURE__ */ new Map();
      function p(E) {
        const $ = h.get(E.id);
        if ($) return $;
        const G = s.get(E.id), N = (f == null ? void 0 : f.id) === E.id ? f.point : E;
        let B = { x: N.x, y: N.y };
        if (G) {
          const H = p(n.get(G.attachment.centerId)), D = ((f == null ? void 0 : f.id) === E.id ? f.angle ?? wi(N, H, o) : vi(G.attachment, g, y)) * Math.PI / 180, b = Ii(G.orbit.radius, o);
          B = { x: H.x + b.x * Math.cos(D), y: H.y + b.y * Math.sin(D) };
        }
        return h.set(E.id, B), B;
      }
      return e.forEach(p), h;
    }
  };
}
function Yt(e, t) {
  t && (e.x = ft(t.x, e.x, 0, 100), e.y = ft(t.y, e.y, 0, 100)), delete e.orbit;
}
const bt = 16 / 9, Ns = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 }
];
function Fe(e, t, n, s) {
  const r = typeof e == "number" || typeof e == "string" && e.trim() ? Number(e) : NaN;
  return Number.isFinite(r) && r >= n && r <= s ? r : t;
}
function he(e) {
  return `${e.q},${e.r}`;
}
function pn(e) {
  if (!/^-?\d{1,4},-?\d{1,4}$/.test(e)) return null;
  const [t, n] = e.split(",").map(Number);
  return { q: t, r: n };
}
function xi(e, t) {
  const n = e.q - t.q, s = e.r - t.r;
  return Math.max(Math.abs(n), Math.abs(s), Math.abs(n + s));
}
function en(e, t) {
  const n = -e - t;
  let s = Math.round(e), r = Math.round(t);
  const a = Math.abs(s - e), c = Math.abs(r - t), o = Math.abs(Math.round(n) - n);
  return a > c && a > o ? s = -r - Math.round(n) : c > o && (r = -s - Math.round(n)), { q: s || 0, r: r || 0 };
}
function Ds(e, t, n) {
  const s = e.orientation === "flat", r = s ? 2 + 1.5 * (t - 1) : Math.sqrt(3) * (t + (n > 1 ? 0.5 : 0)), a = s ? Math.sqrt(3) * (n + (t > 1 ? 0.5 : 0)) : 2 + 1.5 * (n - 1), c = Math.min(100 * e.aspect / r, 100 / a);
  return {
    ...e,
    columns: t,
    rows: n,
    size: c,
    originX: 50 - (r / 2 - (s ? 1 : Math.sqrt(3) / 2)) * c / e.aspect,
    originY: 50 - (a / 2 - (s ? Math.sqrt(3) / 2 : 1)) * c
  };
}
function Gs(e, t, n) {
  return n.orientation === "flat" ? { q: e, r: t - Math.floor(e / 2) } : { q: e - Math.floor(t / 2), r: t };
}
function Mt(e, t) {
  const n = (e.x - t.originX) * t.aspect / t.size, s = (e.y - t.originY) / t.size;
  return t.orientation === "flat" ? en(2 * n / 3, s / Math.sqrt(3) - n / 3) : en(n / Math.sqrt(3) - s / 3, 2 * s / 3);
}
function ht(e, t) {
  const { q: n, r: s } = e, r = t.orientation === "flat";
  return {
    x: t.originX + t.size / t.aspect * (r ? 1.5 * n : Math.sqrt(3) * (n + s / 2)),
    y: t.originY + t.size * (r ? Math.sqrt(3) * (s + n / 2) : 1.5 * s)
  };
}
function zt(e, t) {
  const n = ht(e, t);
  return Array.from({ length: 6 }, (s, r) => {
    const a = (r + (t.orientation === "point" ? 0.5 : 0)) * Math.PI / 3;
    return { x: n.x + t.size * Math.cos(a) / t.aspect, y: n.y + t.size * Math.sin(a) };
  });
}
function Et(e) {
  return e.x >= 0 && e.x <= 100 && e.y >= 0 && e.y <= 100;
}
function mt(e, t) {
  const n = ht(e, t);
  if (Et(n)) return !0;
  const s = t.orientation === "flat", r = Math.abs(n.x - 50) * t.aspect, a = Math.abs(n.y - 50), c = 50 * t.aspect, o = 50, g = Math.sqrt(3) * t.size / 2;
  if (r > c + (s ? t.size : g) || a > o + (s ? g : t.size)) return !1;
  const y = s ? Math.sqrt(3) / 2 : 0.5, f = s ? 0.5 : Math.sqrt(3) / 2;
  return y * r + f * a <= y * c + f * o + g + 1e-8;
}
function Mi(e, t) {
  const n = xi(e, t);
  return n ? Array.from({ length: n + 1 }, (s, r) => en(
    (e.q * (n - r) + t.q * r) / n + 1e-7,
    (e.r * (n - r) + t.r * r) / n + 1e-7
  )) : [e];
}
function zs(e) {
  const t = e.slice(0, 1);
  for (let n = 1; n < e.length; n++) t.push(...Mi(e[n - 1], e[n]).slice(1));
  return t;
}
function Bs(e) {
  return Ns.map(({ q: t, r: n }) => ({ q: e.q + t, r: e.r + n }));
}
function Ye(e) {
  return [e.orientation, e.size, e.originX, e.originY, e.aspect].join("/");
}
function Ct(e, t) {
  if (!t.enabled || !t.snap) return e;
  const n = ht(Mt(e, t), t);
  return Et(n) ? n : e;
}
const Ei = 1e12, De = (e, t = 4e3) => typeof e == "string" ? e.trim().slice(0, t) : "", Li = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "", st = (e, t = 0) => Fe(e, t, 0, Ei), Pi = (e) => Fe(e, 1, 1e-9, Ei);
function pt(e = {}) {
  return {
    name: De(e.name, 120),
    color: Li(e.color),
    description: De(e.description),
    notes: De(e.notes),
    fuelMultiplier: st(e.fuelMultiplier, 1),
    timeMultiplier: st(e.timeMultiplier, 1),
    extraFuel: st(e.extraFuel),
    extraHours: st(e.extraHours),
    blocked: e.blocked === !0,
    visibility: e.visibility === "gm" ? "gm" : "players",
    factionId: De(e.factionId, 120),
    encounterChance: Fe(e.encounterChance, 0, 0, 100),
    pauseOnEncounter: e.pauseOnEncounter === !0,
    tableUuid: De(e.tableUuid, 512),
    macroUuid: De(e.macroUuid, 512),
    macroEnabled: e.macroEnabled === !0
  };
}
function Bn(e, t) {
  return {
    id: t,
    name: De(e == null ? void 0 : e.name, 100) || (t === "default" ? "Default" : t),
    fuelRate: st(e == null ? void 0 : e.fuelRate, 1),
    fuelLabel: De(e == null ? void 0 : e.fuelLabel, 32) || "fuel",
    speed: Pi(e == null ? void 0 : e.speed),
    timeUnit: (e == null ? void 0 : e.timeUnit) === "minutes" || (e == null ? void 0 : e.timeUnit) === "days" ? e.timeUnit : "hours"
  };
}
function Ve(e, t = !1) {
  const n = e == null ? void 0 : e.grid, s = (n == null ? void 0 : n.enabled) === !0 || (n == null ? void 0 : n.enabled) == null && t;
  let r = {
    enabled: s,
    orientation: (n == null ? void 0 : n.orientation) === "point" ? "point" : "flat",
    size: Fe(n == null ? void 0 : n.size, 5, 1, 50),
    originX: Fe(n == null ? void 0 : n.originX, 0, -100, 100),
    originY: Fe(n == null ? void 0 : n.originY, 0, -100, 100),
    aspect: Fe(n == null ? void 0 : n.aspect, bt, 0.1, 10),
    reference: (n == null ? void 0 : n.reference) === !0 || s,
    color: Li(n == null ? void 0 : n.color) || "#58d8ff",
    opacity: Fe(n == null ? void 0 : n.opacity, 0.25, 0, 1),
    distance: Pi(n == null ? void 0 : n.distance),
    unit: De(n == null ? void 0 : n.unit, 32) || "hex",
    snap: (n == null ? void 0 : n.snap) === !0,
    playersShow: (n == null ? void 0 : n.playersShow) === !0
  };
  const a = Fe(n == null ? void 0 : n.columns, 0, 1, 100), c = Fe(n == null ? void 0 : n.rows, 0, 1, 100);
  Number.isInteger(a) && Number.isInteger(c) && a && c && (r = Ds(r, a, c));
  const o = JSON.stringify(pt()), g = {};
  for (const [f, h] of Object.entries((e == null ? void 0 : e.sectors) ?? {})) {
    const p = pn(f);
    if (!p || !h || typeof h != "object" || !mt(p, r)) continue;
    const E = pt(h);
    JSON.stringify(E) !== o && (g[he(p)] = E);
  }
  const y = /* @__PURE__ */ new Map([["default", Bn(null, "default")]]);
  for (const f of Array.isArray(e == null ? void 0 : e.profiles) ? e.profiles.slice(0, 64) : []) {
    const h = De(f == null ? void 0 : f.id, 80);
    h && y.set(h, Bn(f, h));
  }
  return {
    grid: r,
    sectors: g,
    profiles: [...y.values()],
    mode: (e == null ? void 0 : e.mode) === "hex" || (e == null ? void 0 : e.mode) === "hybrid" ? e.mode : "classic",
    territory: (e == null ? void 0 : e.territory) === "hex" ? "hex" : "automatic"
  };
}
function Rt(e, t) {
  return Object.keys(e.sectors).length > 0 && Ye(e.grid) !== Ye(t.grid);
}
const Bt = 32;
function hn(e) {
  return Array.isArray(e) ? e.slice(0, Bt).flatMap((t) => {
    const n = Fe(t == null ? void 0 : t.x, NaN, 0, 100), s = Fe(t == null ? void 0 : t.y, NaN, 0, 100);
    return Number.isFinite(n) && Number.isFinite(s) ? [{ x: n, y: s }] : [];
  }) : [];
}
function tn(e) {
  return {
    calculation: e.calculation === "calculated" || e.calculation === "modified" ? e.calculation : "manual",
    profileId: De(e.profileId, 80) || "default",
    fuelMultiplier: st(e.fuelMultiplier, 1),
    timeMultiplier: st(e.timeMultiplier, 1),
    waypoints: hn(e.waypoints)
  };
}
function gn(e, t) {
  return t ? Object.fromEntries(Object.entries(e.sectors).filter(([, n]) => n.visibility === "players").map(([n, s]) => [n, { ...s, notes: "", macroEnabled: !1, macroUuid: "", tableUuid: "", encounterChance: 0, pauseOnEncounter: !1 }])) : e.sectors;
}
const et = 4, Hs = ["core", "colony", "frontier", "ruins", "restricted", "unknown"], Us = ["star", "planet", "moon", "station", "asteroid", "anomaly", "black-hole", "other"], Ti = ["undiscovered", "known", "visited", "danger", "locked"], Vs = ["safe", "dangerous", "restricted", "smuggler", "unknown"], nn = ["gm", "players"], _i = ["inherit", ...nn], Ys = [
  { value: "planet", label: "Planet" },
  { value: "terrestrial", label: "Terrestrial" },
  { value: "gas-giant", label: "Gas Giant" },
  { value: "ice-world", label: "Ice World" },
  { value: "volcanic", label: "Volcanic" },
  { value: "artificial", label: "Artificial / Machine World" },
  { value: "ringed", label: "Ringed" },
  { value: "star", label: "Star" },
  { value: "black-hole", label: "Black Hole" },
  { value: "station", label: "Space Station" },
  { value: "diamond", label: "Diamond" },
  { value: "void", label: "Void" }
], yn = Ys.map((e) => e.value), bn = yn, Xt = 0.2, Wt = 10, Nt = 2400, Xs = 6e4;
function Ce(e = "gmf") {
  return `${e}-${foundry.utils.randomID(10)}`;
}
function Pt(e, t = "players") {
  const n = nn.includes(t) ? t : "players";
  return nn.includes(e) ? e : n;
}
function Ws(e) {
  return _i.includes(e) ? String(e) : "inherit";
}
function Js(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "#58d8ff";
}
function sn(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "";
}
function Re(e, t = 0) {
  const n = Number(e);
  return Number.isFinite(n) ? n : t;
}
function Zs(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  return [...new Set(t.map((n) => String(n).trim()).filter(Boolean))];
}
function Ie(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function Hn(e, t) {
  return !Array.isArray(e) || e.length < 3 ? [...t] : e.slice(0, 3).map((n, s) => Ie(Re(n, t[s]), -2.5, 2.5));
}
function ki(e = {}) {
  const t = Hn(e.normal, [0, 0, 1]), n = Math.hypot(...t) || 1;
  return {
    id: String(e.id || Ce("location")),
    sceneId: String(e.sceneId || "").trim(),
    shape: Gt(e.shape),
    position: Hn(e.position, [0, 0, 1]),
    normal: t.map((s) => s / n),
    surfaceVersion: 1
  };
}
function qi(e) {
  const t = /* @__PURE__ */ new Set();
  return (Array.isArray(e) ? e : []).slice(0, 64).map(ki).filter((n) => {
    const s = `${n.sceneId}:${n.shape}`;
    return !n.sceneId || t.has(s) ? !1 : (t.add(s), !0);
  });
}
function Ci(e = {}) {
  return Us.includes(e.kind) ? e.kind : e.type === "station" || e.iconStyle === "station" ? "station" : e.type === "anomaly" ? "anomaly" : e.iconStyle === "star" ? "star" : e.iconStyle === "black-hole" ? "black-hole" : e.planetShape === "asteroid" ? "asteroid" : ["planet", "terrestrial", "gas-giant", "ice-world", "volcanic", "artificial", "ringed"].includes(e.iconStyle) ? "planet" : "other";
}
function rn(e = {}) {
  const t = Zs(e.sceneIds === void 0 ? e.sceneId : e.sceneIds), n = String(e.planetTexture || "").trim(), s = Gt(e.planetShape), r = ln(e.planetPreset), a = yi(r, s), c = n && !["none", "color"].includes(a) ? "custom" : a, o = Ci(e), g = Rs(e.orbits), y = js(e.orbit);
  return {
    id: String(e.id || Ce("object")),
    name: String(e.name || "Unnamed Object"),
    kind: o,
    x: Ie(Re(e.x, 50), 0, 100),
    y: Ie(Re(e.y, 50), 0, 100),
    status: Ti.includes(e.status) ? e.status : "known",
    visibility: Ws(e.visibility),
    factionId: String(e.factionId || ""),
    description: String(e.description || ""),
    image: String(e.image || ""),
    sceneIds: t,
    planetLocations: qi(e.planetLocations).filter((h) => t.includes(h.sceneId)),
    journalId: String(e.journalId || ""),
    notes: String(e.notes || "").trim(),
    ...di(e),
    iconColor: sn(e.iconColor),
    iconSize: Ie(Re(e.iconSize, 28), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: yn.includes(e.iconStyle) ? e.iconStyle : o === "star" ? "star" : o === "station" ? "station" : "planet",
    pulse: e.pulse !== !1,
    planetPreset: c,
    planetShape: s,
    planetFinish: pi(e.planetFinish),
    planetTexture: n,
    planetColor: sn(e.planetColor) || "#58d8ff",
    ...g.length ? { orbits: g } : {},
    ...y ? { orbit: y } : {}
  };
}
const Un = rn;
function Oi(e = {}) {
  var g;
  const t = Array.isArray(e.objects) ? e.objects.map(rn) : [], n = t.filter((y) => y.orbit && !mn(t, y.id, y.orbit));
  for (const y of n) delete y.orbit;
  const s = new Set(t.map((y) => y.id)), r = (Array.isArray(e.routes) ? e.routes : []).map(Sn).filter((y) => y.fromSystemId !== y.toSystemId && s.has(y.fromSystemId) && s.has(y.toSystemId)), a = t.some((y) => y.id === e.primaryObjectId) ? String(e.primaryObjectId) : ((g = t[0]) == null ? void 0 : g.id) ?? "", c = t.find((y) => y.id === a) ?? rn(e), o = {
    id: String(e.id || Ce("system")),
    name: String(e.name || "Unnamed System"),
    x: Ie(Re(e.x, 50), 0, 100),
    y: Ie(Re(e.y, 50), 0, 100),
    type: Hs.includes(e.type) ? e.type : "unknown",
    factionId: String(e.factionId || ""),
    status: Ti.includes(e.status) ? e.status : "known",
    description: String(e.description || ""),
    visibility: Pt(e.visibility, "players"),
    notes: String(e.notes || "").trim(),
    ...li(e),
    ...Dt(e, !0),
    backgroundImage: String(e.backgroundImage || "").trim(),
    iconColor: sn(e.iconColor),
    iconSize: Ie(Re(e.iconSize, 30), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: yn.includes(e.iconStyle) ? e.iconStyle : "star",
    pulse: e.pulse !== !1,
    primaryObjectId: a,
    objects: t,
    routes: r,
    navigation: Ve(e.navigation, !0)
  };
  for (const [y, f] of Object.entries({
    image: c.image,
    sceneIds: [...c.sceneIds],
    planetLocations: [...c.planetLocations],
    journalId: c.journalId,
    planetPreset: c.planetPreset,
    planetShape: c.planetShape,
    planetFinish: c.planetFinish,
    planetTexture: c.planetTexture,
    planetColor: c.planetColor
  })) Object.defineProperty(o, y, { value: f, enumerable: !1, configurable: !0 });
  return o;
}
function Sn(e = {}) {
  return {
    id: String(e.id || Ce("route")),
    fromSystemId: String(e.fromSystemId || ""),
    toSystemId: String(e.toSystemId || ""),
    type: Vs.includes(e.type) ? e.type : "unknown",
    travelTime: String(e.travelTime || ""),
    fuelCost: Re(e.fuelCost, 0),
    visibility: Pt(e.visibility, "players"),
    notes: String(e.notes || ""),
    ...tn(e)
  };
}
function It(e) {
  return typeof e == "number" && Number.isInteger(e) && e >= 0 && e <= 100;
}
function Ai(e = {}) {
  const t = e.kind === "minor" ? "minor" : "major", n = Object.fromEntries(Object.entries(e.systemProminence ?? {}).filter(([, s]) => typeof s == "string" && s && s !== "Unrated"));
  return {
    ...e,
    id: String(e.id || Ce("faction")),
    name: String(e.name || "Unaffiliated"),
    color: Js(e.color),
    description: String(e.description || ""),
    visibility: Pt(e.visibility, "players"),
    emblem: String(e.emblem || "").trim(),
    tagline: String(e.tagline || "").trim(),
    type: String(e.type || "").trim(),
    headquartersSystemId: String(e.headquartersSystemId || ""),
    gmNotes: String(e.gmNotes || ""),
    kind: t,
    parentFactionId: t === "minor" ? String(e.parentFactionId || "") : "",
    prominence: typeof e.prominence == "string" && e.prominence ? e.prominence : "Unrated",
    systemProminence: n,
    prominencePercent: It(e.prominencePercent) ? e.prominencePercent : null,
    systemProminencePercent: Object.fromEntries(Object.entries(e.systemProminencePercent ?? {}).filter(([, s]) => It(s))),
    reputation: typeof e.reputation == "string" && e.reputation ? e.reputation : "Neutral",
    reputationPercent: It(e.reputationPercent) ? e.reputationPercent : null
  };
}
function vn(e = {}) {
  return `${String(e.id || "galaxy")}-system-1`;
}
function Ks(e = {}) {
  const t = String(e.id || e.objectId || Ce("object")), n = Ci(e);
  return {
    ...e,
    id: t,
    name: String(e.name || "Unnamed Location"),
    kind: n,
    x: e.x,
    y: e.y,
    visibility: e.visibility,
    iconColor: e.iconColor,
    iconSize: e.iconSize,
    iconStyle: e.iconStyle === "planet" && n !== "planet" ? n === "station" ? "station" : n === "star" ? "star" : "diamond" : e.iconStyle,
    pulse: e.pulse
  };
}
function $i(e, t, n = "", s = vn(e), r = []) {
  var c;
  const a = t.some((o) => o.id === n) ? n : ((c = t[0]) == null ? void 0 : c.id) ?? "";
  return {
    id: s,
    name: "System 1",
    x: 50,
    y: 50,
    type: "core",
    factionId: "",
    status: "known",
    description: "",
    visibility: Pt(e.visibility, "players"),
    notes: "",
    iconColor: "",
    iconSize: 30,
    iconStyle: "star",
    pulse: !0,
    primaryObjectId: a,
    objects: t,
    routes: r
  };
}
function Qs(e, t) {
  var c;
  const s = (Array.isArray(e.systems) ? e.systems : []).map(Ks), r = String(e.currentSystemId || ((c = s[0]) == null ? void 0 : c.id) || ""), a = $i(e, s, r, vn(e), Array.isArray(e.routes) ? e.routes : []);
  return {
    ...e,
    schemaVersion: et,
    migratedFromSchema: t,
    systems: [a],
    routes: [],
    currentLocation: { systemId: a.id, objectId: a.primaryObjectId },
    currentSystemId: a.id
  };
}
function Vn(e) {
  return !!(e != null && e.id && (e == null ? void 0 : e.primaryObjectId) === `${e.id}-object` && Array.isArray(e.objects) && e.objects.some((t) => t.id === e.primaryObjectId));
}
function er(e) {
  var D, b, k, R;
  const t = Array.isArray(e.systems) ? e.systems : [], n = t.filter(Vn), s = t.filter((M) => !Vn(M));
  if (!n.length && t.length) return { ...e, schemaVersion: et };
  const r = new Set(s.map((M) => String(M.id)));
  let a = vn(e);
  r.has(a) && (a = `${a}-legacy`);
  const c = new Set(n.map((M) => String(M.id))), o = new Map(n.map((M) => [String(M.id), String(M.primaryObjectId)])), g = n.flatMap((M) => (M.objects ?? []).map((T) => {
    const W = T.id === M.primaryObjectId;
    return {
      ...T,
      x: W ? M.x : T.x,
      y: W ? M.y : T.y,
      visibility: T.visibility === "inherit" ? M.visibility : T.visibility,
      factionId: T.factionId || M.factionId || ""
    };
  })), y = String(((D = e.currentLocation) == null ? void 0 : D.systemId) || e.currentSystemId || ""), f = n.find((M) => M.id === y), h = String(((b = e.currentLocation) == null ? void 0 : b.objectId) || (f == null ? void 0 : f.primaryObjectId) || ((k = g[0]) == null ? void 0 : k.id) || ""), p = Array.isArray(e.routes) ? e.routes : [], E = p.filter((M) => c.has(String(M.fromSystemId)) && c.has(String(M.toSystemId))).map((M) => ({ ...M, fromSystemId: o.get(String(M.fromSystemId)), toSystemId: o.get(String(M.toSystemId)) })), $ = $i(e, g, h, a, E), G = [$, ...s], N = new Set(G.map((M) => String(M.id))), B = /* @__PURE__ */ new Set(), H = p.filter((M) => !(c.has(String(M.fromSystemId)) && c.has(String(M.toSystemId)))).map((M) => ({
    ...M,
    fromSystemId: c.has(String(M.fromSystemId)) ? a : M.fromSystemId,
    toSystemId: c.has(String(M.toSystemId)) ? a : M.toSystemId
  })).filter((M) => {
    if (M.fromSystemId === M.toSystemId || !N.has(String(M.fromSystemId)) || !N.has(String(M.toSystemId))) return !1;
    const T = [M.fromSystemId, M.toSystemId].sort().join(":");
    return B.has(T) ? !1 : (B.add(T), !0);
  }), F = c.has(y) || !N.has(y) ? a : y;
  return {
    ...e,
    schemaVersion: et,
    migratedFromSchema: 2,
    systems: G,
    routes: H,
    currentLocation: { systemId: F, objectId: F === a ? $.primaryObjectId : ((R = e.currentLocation) == null ? void 0 : R.objectId) ?? "" },
    currentSystemId: F
  };
}
function tr(e = {}) {
  const t = Number(e.schemaVersion) || 1;
  if (t > et) throw new Error(`Galaxy Map schema ${t} is newer than supported schema ${et}.`);
  return t >= 3 ? { ...e, schemaVersion: et } : t < 2 ? Qs(e, t) : er(e);
}
function oe(e = {}) {
  var $, G, N, B, H, F, D, b, k;
  const t = tr(e), n = Array.isArray(t.systems) ? t.systems.map(Oi) : [], s = Array.isArray(t.routes) ? t.routes.map(Sn) : [], r = Array.isArray(t.factions) ? t.factions.filter((R) => R && typeof R == "object").map(Ai) : [], a = new Set(r.filter((R) => R.kind === "major").map((R) => R.id)), c = new Set(n.map((R) => R.id));
  for (const R of r)
    (!a.has(R.parentFactionId) || R.parentFactionId === R.id) && (R.parentFactionId = ""), R.systemProminence = Object.fromEntries(Object.entries(R.systemProminence).filter(([M]) => c.has(M))), R.systemProminencePercent = Object.fromEntries(Object.entries(R.systemProminencePercent).filter(([M]) => c.has(M)));
  const o = ($ = t.currentLocation) == null ? void 0 : $.encounter, g = o && Number.isInteger(o.step) && o.step > 0 && Number.isInteger(o.q) && Number.isInteger(o.r) && Number.isFinite(o.x) && Number.isFinite(o.y) && o.origin && o.destination && o.requestId && (!t.currentLocation.systemId || c.has(t.currentLocation.systemId)) ? {
    step: o.step,
    q: o.q,
    r: o.r,
    x: o.x,
    y: o.y,
    player: o.player === !0,
    origin: String(o.origin),
    destination: String(o.destination),
    requestId: String(o.requestId),
    itinerary: String(o.itinerary),
    course: {
      routeId: String(((G = o.course) == null ? void 0 : G.routeId) || ""),
      profileId: String(((N = o.course) == null ? void 0 : N.profileId) || "default"),
      strategy: ((B = o.course) == null ? void 0 : B.strategy) || "direct",
      waypoints: hn((H = o.course) == null ? void 0 : H.waypoints)
    }
  } : void 0, y = String(((F = t.currentLocation) == null ? void 0 : F.systemId) || t.currentSystemId || ((D = n[0]) == null ? void 0 : D.id) || ""), f = n.some((R) => R.id === y) ? y : ((b = n[0]) == null ? void 0 : b.id) ?? "", h = n.find((R) => R.id === f), p = String(((k = t.currentLocation) == null ? void 0 : k.objectId) || ""), E = h != null && h.objects.some((R) => R.id === p) ? p : (h == null ? void 0 : h.primaryObjectId) ?? "";
  return {
    ...Dt(t),
    schemaVersion: et,
    id: String(t.id || Ce("map")),
    title: String(t.title || "Untitled Galaxy Map"),
    subtitle: String(t.subtitle || ""),
    description: String(t.description || ""),
    backgroundImage: String(t.backgroundImage || ""),
    visibility: Pt(t.visibility, "players"),
    travelApprovalMode: un(t.travelApprovalMode),
    currentLocation: g ? { systemId: String(t.currentLocation.systemId || ""), objectId: "", encounter: g } : { systemId: f, objectId: E },
    currentSystemId: g ? String(t.currentLocation.systemId || "") : f,
    systems: n,
    routes: s,
    factions: r,
    navigation: Ve(t.navigation)
  };
}
function Tt(e, t) {
  return (t == null ? void 0 : t.visibility) === "inherit" ? (e == null ? void 0 : e.visibility) ?? "gm" : (t == null ? void 0 : t.visibility) ?? "gm";
}
const nr = "modules/galaxy-map/assets/frames/galaxy-frame-cyan.svg";
let Yn = null;
const Xn = /* @__PURE__ */ new Map();
let Ot = null;
const At = {
  default: { primary: "#69e8ff", success: "#62ffb6", background: "#03070b" },
  ember: { primary: "#ffb86b", success: "#ffe08a", background: "#0d0604" },
  violet: { primary: "#a9b8ff", success: "#7dffc4", background: "#070713" },
  "space-police": { primary: "#fff15a", success: "#9fffd1", background: "#020202" },
  red: { primary: "#ff304f", success: "#66ffc7", background: "#050103" },
  corporate: { primary: "#147dba", success: "#21875c", background: "#dce3e6" }
};
function Wn(e, t, n) {
  const s = (c) => [1, 3, 5].map((o) => Number.parseInt(c.slice(o, o + 2), 16)), r = s(e), a = s(t);
  return `rgb(${r.map((c, o) => Math.round(c * n + a[o] * (1 - n))).join(", ")})`;
}
function ir() {
  var s, r, a, c, o, g;
  const e = document.documentElement, t = ((s = e == null ? void 0 : e.dataset) == null ? void 0 : s.holosuiteDeviceStyle) || ((a = (r = document.body) == null ? void 0 : r.dataset) == null ? void 0 : a.holosuiteDeviceStyle) || "";
  if (At[t]) return At[t];
  const n = ((c = e == null ? void 0 : e.dataset) == null ? void 0 : c.holosuiteTheme) || ((g = (o = document.body) == null ? void 0 : o.dataset) == null ? void 0 : g.holosuiteTheme) || "default";
  return At[n] ?? At.default;
}
async function Fi(e) {
  const { primary: t, success: n, background: s } = ir(), r = Wn(t, s, 0.58), a = Wn(t, s, 0.34), c = [t, n, r, a, s].join("|");
  e.dataset.gmfFramePalette = c;
  let o = Xn.get(c);
  if (!o)
    try {
      Yn ?? (Yn = fetch(nr).then((f) => {
        if (!f.ok) throw new Error(`Galaxy frame request failed (${f.status})`);
        return f.text();
      }));
      let g = await Yn;
      g = g.replace(/<script\b[\s\S]*?<\/script>/gi, "");
      const y = /* @__PURE__ */ new Map([
        ["#18ebed", t],
        ["#28f3f5", t],
        ["#3be8e4", t],
        ["#64f4f1", n],
        ["#1490ab", r],
        ["#22788b", a],
        ["#042228", s]
      ]);
      for (const [f, h] of y) g = g.replace(new RegExp(f, "gi"), h);
      o = URL.createObjectURL(new Blob([g], { type: "image/svg+xml" })), Xn.set(c, o);
    } catch {
      return;
    }
  e.isConnected && e.dataset.gmfFramePalette === c && e.style.setProperty("--gmf-frame-image", `url("${o}")`);
}
function sr() {
  if (Ot) return;
  Ot = new MutationObserver(() => {
    document.querySelectorAll(".gmf-manager-window, .gmf-map-window, .gmf-crud-dialog").forEach((t) => void Fi(t));
  });
  const e = { attributes: !0, attributeFilter: ["data-holosuite-theme", "data-holosuite-device-style"] };
  Ot.observe(document.documentElement, e), document.body && Ot.observe(document.body, e);
}
function Ri(e) {
  return e instanceof HTMLElement ? e : (e == null ? void 0 : e[0]) instanceof HTMLElement ? e[0] : null;
}
function ji(e) {
  var t, n;
  return e ? (t = e.matches) != null && t.call(e, ".window-app, .application, .app") ? e : (n = e.closest) == null ? void 0 : n.call(e, ".window-app, .application, .app") : null;
}
function Ht(e, t) {
  const n = Ri(t), s = ji(n);
  s && (sr(), Fi(s));
  const r = Array.from((n == null ? void 0 : n.querySelectorAll("[data-gmf-window-drag]")) ?? []);
  if (!(!n || !s || !r.length)) {
    n.querySelectorAll("[data-action='close-window']").forEach((a) => {
      a.dataset.gmfCloseBound !== "true" && (a.dataset.gmfCloseBound = "true", a.addEventListener("click", () => {
        var c;
        return (c = e.close) == null ? void 0 : c.call(e);
      }));
    });
    for (const a of r)
      a.dataset.gmfDragBound !== "true" && (a.dataset.gmfDragBound = "true", a.addEventListener("pointerdown", (c) => {
        var G, N, B;
        if (c.button !== 0) return;
        const o = c.target;
        if ((G = o == null ? void 0 : o.closest) != null && G.call(o, "button, input, select, textarea, a, [data-action]")) return;
        const g = s.getBoundingClientRect(), y = c.clientX, f = c.clientY, h = g.left, p = g.top;
        (N = e.bringToFront ?? e.bringToTop) == null || N.call(e), (B = a.setPointerCapture) == null || B.call(a, c.pointerId), a.classList.add("is-dragging");
        const E = (H) => {
          var R;
          const F = s.getBoundingClientRect().width, D = s.getBoundingClientRect().height, b = Math.max(0, Math.min(window.innerWidth - Math.min(F, 80), h + H.clientX - y)), k = Math.max(0, Math.min(window.innerHeight - Math.min(D, 48), p + H.clientY - f));
          (R = e.setPosition) == null || R.call(e, { left: b, top: k });
        }, $ = () => {
          a.classList.remove("is-dragging"), a.removeEventListener("pointermove", E), a.removeEventListener("pointerup", $), a.removeEventListener("pointercancel", $);
        };
        a.addEventListener("pointermove", E), a.addEventListener("pointerup", $), a.addEventListener("pointercancel", $);
      }));
  }
}
function rr(e, t) {
  var y, f;
  const n = Ri(t), s = ji(n), r = (y = s == null ? void 0 : s.querySelector) == null ? void 0 : y.call(s, ":scope > .window-content");
  if (!n || !s || !r || r.querySelector(":scope > .gmf-dialog-header")) return;
  const a = document.createElement("header");
  a.className = "gmf-dialog-header", a.dataset.gmfWindowDrag = "true";
  const c = document.createElement("div");
  c.className = "gmf-dialog-header__identity", c.innerHTML = '<span class="gmf-dialog-header__orb"><i class="fa-solid fa-satellite"></i></span><span><small>GALAXY MAP // CONTROL PANEL</small><strong></strong></span>';
  const o = c.querySelector("strong");
  o && (o.textContent = (e == null ? void 0 : e.title) || ((f = s.querySelector(".window-title")) == null ? void 0 : f.textContent) || "Galaxy Map");
  const g = document.createElement("button");
  g.type = "button", g.className = "gmf-window-close", g.dataset.action = "close-window", g.title = "Close", g.setAttribute("aria-label", "Close window"), g.innerHTML = '<i class="fa-solid fa-xmark"></i>', a.append(c, g), r.prepend(a), Ht(e, s);
}
const rt = {
  classes: ["galaxy-map", "gmf-crud-dialog"]
};
function Ut() {
  const { ApplicationV2: e, HandlebarsApplicationMixin: t } = foundry.applications.api;
  return t(e);
}
function Be() {
  var e;
  return ((e = game.settings) == null ? void 0 : e.get(ge, ci)) !== !1;
}
const gt = {
  reputation: {
    setting: Ts,
    title: "Reputation",
    icon: "fa-solid fa-users",
    labelsSetting: "showReputationLabels",
    percentagesSetting: "showReputationPercentages",
    defaults: ["Hostile", "Unfriendly", "Neutral", "Friendly", "Allied"]
  },
  prominence: {
    setting: _s,
    title: "Prominence",
    icon: "fa-solid fa-layer-group",
    labelsSetting: "showProminenceLabels",
    percentagesSetting: Ps,
    defaults: ["Absent", "Limited", "Established", "Influential", "Dominant"]
  }
};
function Jn(e) {
  var s, r;
  const { labelsSetting: t, percentagesSetting: n } = gt[e];
  return {
    showLabels: ((s = game.settings) == null ? void 0 : s.get(ge, t)) !== !1,
    showPercentages: ((r = game.settings) == null ? void 0 : r.get(ge, n)) === !0
  };
}
function Ni(e) {
  return gt[e].defaults.map((t) => ({ id: t, label: t }));
}
function an(e) {
  var n, s;
  const t = (s = (n = game.settings) == null ? void 0 : n.get(ge, gt[e].setting)) == null ? void 0 : s.ratings;
  return Array.isArray(t) ? t.filter((r) => typeof (r == null ? void 0 : r.id) == "string" && r.id && typeof r.label == "string" && r.label.trim()) : Ni(e);
}
function ar(e) {
  return String(e || "galaxy-map").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "galaxy-map";
}
function or(e, t) {
  const n = JSON.stringify(t, null, 2), s = globalThis.saveDataToFile;
  if (typeof s == "function") {
    s(n, "application/json", e);
    return;
  }
  const r = new Blob([n], { type: "application/json" }), a = URL.createObjectURL(r), c = document.createElement("a");
  c.href = a, c.download = e, document.body.appendChild(c), c.click(), c.remove(), setTimeout(() => URL.revokeObjectURL(a), 0);
}
function Ee(e) {
  const t = document.createElement("div");
  return t.textContent = String(e ?? ""), t.innerHTML;
}
function Di(e) {
  return (e == null ? void 0 : e[0]) ?? e ?? null;
}
function Zn(e) {
  e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function cr(e = globalThis) {
  var r, a, c;
  const t = (c = (a = (r = e.foundry) == null ? void 0 : r.applications) == null ? void 0 : a.apps) == null ? void 0 : c.FilePicker, n = t == null ? void 0 : t.implementation;
  if (typeof n == "function") return n;
  if (typeof t == "function") return t;
  const s = typeof FilePicker == "function" ? FilePicker : e.FilePicker;
  return typeof s == "function" ? s : null;
}
function Gi(e) {
  const t = (n) => n ? e.querySelector(`[name="${n}"]`) : null;
  e.querySelectorAll("[data-browse-target]").forEach((n) => {
    n.addEventListener("click", (s) => {
      s.preventDefault();
      const r = t(n.dataset.browseTarget);
      if (!r) return;
      const a = cr();
      if (!a) {
        console.error("galaxy-map | Foundry FilePicker is unavailable.");
        return;
      }
      new a({
        type: "image",
        current: r.value,
        callback: (c) => {
          r.value = c, Zn(r);
        }
      }).browse();
    });
  }), e.querySelectorAll("[data-clear-target]").forEach((n) => {
    n.addEventListener("click", (s) => {
      s.preventDefault();
      const r = t(n.dataset.clearTarget);
      r && (r.value = "", Zn(r));
    });
  });
}
function lr(e) {
  var b;
  const {
    templateRoot: t,
    getMaps: n,
    prepareMapForManager: s,
    getRawMap: r,
    importMapData: a,
    exportMap: c,
    duplicateMap: o,
    deleteMap: g,
    createMap: y,
    deleteSystem: f,
    deleteObject: h,
    deleteRoute: p,
    deleteFaction: E,
    openMap: $,
    showMapToPlayers: G,
    hideSystemFromPlayers: N,
    hideRouteFromPlayers: B,
    hideFactionFromPlayers: H,
    notifyError: F,
    clearManagerApp: D
  } = e;
  return b = class extends Ut() {
    constructor(M = {}) {
      super(M);
      ie(this, "selectedMapId");
      ie(this, "activeTab");
      ie(this, "expandedSystemId");
      this.selectedMapId = M.selectedMapId ?? null, this.activeTab = ["systems", "routes", "factions"].includes(M.activeTab) ? M.activeTab : "systems", this.expandedSystemId = M.expandedSystemId;
    }
    async _prepareContext(M) {
      var ce, de;
      const T = await super._prepareContext(M), W = !Be();
      W && this.activeTab === "factions" && (this.activeTab = "systems");
      const Q = n().sort((ye, ve) => ye.title.localeCompare(ve.title));
      (!this.selectedMapId || !Q.some((ye) => ye.id === this.selectedMapId)) && (this.selectedMapId = ((ce = Q[0]) == null ? void 0 : ce.id) ?? null);
      const Y = this.selectedMapId ? s(r(this.selectedMapId)) : null;
      if (Y) {
        const ye = new Set(Y.systems.map((ve) => ve.id));
        this.expandedSystemId && !ye.has(this.expandedSystemId) && (this.expandedSystemId = void 0), this.expandedSystemId === void 0 && (this.expandedSystemId = ((de = Y.systems[0]) == null ? void 0 : de.id) ?? null), Y.systems = Y.systems.map((ve) => ({
          ...ve,
          isExpanded: ve.id === this.expandedSystemId
        }));
      }
      return {
        ...T,
        maps: Q,
        selectedMap: Y,
        selectedMapId: this.selectedMapId,
        activeTab: this.activeTab,
        factionsDisabled: W,
        showSystems: this.activeTab === "systems",
        showRoutes: this.activeTab === "routes",
        showFactions: this.activeTab === "factions",
        hasMaps: Q.length > 0
      };
    }
    _attachPartListeners(M, T, W) {
      var Q, Y, ce, de, ye, ve, je;
      super._attachPartListeners(M, T, W), Ht(this, T), (Q = T.querySelector("[data-action='create-map']")) == null || Q.addEventListener("click", () => this._onCreateMap()), (Y = T.querySelector("[data-action='edit-map-metadata']")) == null || Y.addEventListener("click", () => {
        this._openViewportEditor("map");
      }), (ce = T.querySelector("[data-action='create-system']")) == null || ce.addEventListener("click", () => {
        this._openViewportEditor("system");
      }), (de = T.querySelector("[data-action='create-route']")) == null || de.addEventListener("click", () => {
        this._openViewportEditor("route");
      }), (ye = T.querySelector("[data-action='create-faction']")) == null || ye.addEventListener("click", () => {
        this._openViewportEditor("faction");
      }), T.querySelectorAll("[data-manager-tab]").forEach((V) => {
        V.addEventListener("click", () => {
          const we = V.dataset.managerTab;
          !["systems", "routes", "factions"].includes(we) || we === this.activeTab || (this.activeTab = we, this.render({ force: !0 }));
        });
      }), T.querySelectorAll("[data-toggle-system]").forEach((V) => {
        V.addEventListener("click", () => {
          const we = V.dataset.toggleSystem;
          this.expandedSystemId = this.expandedSystemId === we ? null : we, this.render({ force: !0 });
        });
      }), T.querySelectorAll("[data-edit-system]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("system", { id: V.dataset.editSystem }));
      }), T.querySelectorAll("[data-create-object]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("entity", { systemId: V.dataset.createObject }));
      }), T.querySelectorAll("[data-edit-object]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("entity", { systemId: V.dataset.objectSystem, id: V.dataset.editObject }));
      }), T.querySelectorAll("[data-delete-object]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteObject(V.dataset.objectSystem, V.dataset.deleteObject));
      }), T.querySelectorAll("[data-show-system]").forEach((V) => {
        V.addEventListener("click", () => N(this.selectedMapId, V.dataset.showSystem, !1));
      }), T.querySelectorAll("[data-hide-system]").forEach((V) => {
        V.addEventListener("click", () => N(this.selectedMapId, V.dataset.hideSystem, !0));
      }), T.querySelectorAll("[data-delete-system]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteSystem(V.dataset.deleteSystem));
      }), T.querySelectorAll("[data-edit-route]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("route", { id: V.dataset.editRoute, systemId: V.dataset.routeSystem }));
      }), T.querySelectorAll("[data-show-route]").forEach((V) => {
        V.addEventListener("click", () => B(this.selectedMapId, V.dataset.showRoute, !1, V.dataset.routeSystem));
      }), T.querySelectorAll("[data-hide-route]").forEach((V) => {
        V.addEventListener("click", () => B(this.selectedMapId, V.dataset.hideRoute, !0, V.dataset.routeSystem));
      }), T.querySelectorAll("[data-delete-route]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteRoute(V.dataset.deleteRoute, V.dataset.routeSystem));
      }), T.querySelectorAll("[data-edit-faction]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("faction", { id: V.dataset.editFaction }));
      }), T.querySelectorAll("[data-show-faction]").forEach((V) => {
        V.addEventListener("click", () => H(this.selectedMapId, V.dataset.showFaction, !1));
      }), T.querySelectorAll("[data-hide-faction]").forEach((V) => {
        V.addEventListener("click", () => H(this.selectedMapId, V.dataset.hideFaction, !0));
      }), T.querySelectorAll("[data-delete-faction]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteFaction(V.dataset.deleteFaction));
      }), (ve = T.querySelector("[data-action='export-map']")) == null || ve.addEventListener("click", () => {
        this.selectedMapId && c(this.selectedMapId);
      }), (je = T.querySelector("[data-action='import-map']")) == null || je.addEventListener("click", () => this._onImportMap()), T.querySelectorAll("[data-select-map]").forEach((V) => {
        V.addEventListener("click", () => {
          this.selectedMapId = V.dataset.selectMap, this.expandedSystemId = void 0, this.render({ force: !0 });
        });
      }), T.querySelectorAll("[data-open-map]").forEach((V) => {
        V.addEventListener("click", () => $(V.dataset.openMap));
      }), T.querySelectorAll("[data-show-map]").forEach((V) => {
        V.addEventListener("click", () => G(V.dataset.showMap));
      }), T.querySelectorAll("[data-duplicate-map]").forEach((V) => {
        V.addEventListener("click", async () => {
          const we = await o(V.dataset.duplicateMap);
          we && (this.selectedMapId = we.id, this.render({ force: !0 }));
        });
      }), T.querySelectorAll("[data-delete-map]").forEach((V) => {
        V.addEventListener("click", async () => {
          const we = V.dataset.deleteMap, Je = r(we);
          await Dialog.confirm({
            title: "Delete Galaxy Map",
            content: `<p>Delete <strong>${Ee((Je == null ? void 0 : Je.title) ?? we)}</strong>? This cannot be undone.</p>`
          }, rt) && (await g(we), this.selectedMapId === we && (this.selectedMapId = null), this.render({ force: !0 }));
        });
      });
    }
    _onImportMap() {
      const M = document.createElement("input");
      M.type = "file", M.accept = ".json,application/json", M.addEventListener("change", async () => {
        var W;
        const T = (W = M.files) == null ? void 0 : W[0];
        if (T)
          try {
            const Q = JSON.parse(await T.text());
            if (!Q || typeof Q != "object" || Array.isArray(Q))
              throw new Error("The selected file does not contain a Galaxy Map object.");
            const Y = await a(Q);
            if (!Y) return;
            this.selectedMapId = Y.id, this.expandedSystemId = void 0, this.render({ force: !0 });
          } catch (Q) {
            const Y = Q instanceof Error ? Q.message : "The selected file could not be read.";
            F(`Could not import map: ${Y}`);
          }
      }, { once: !0 }), M.click();
    }
    async _onCreateMap() {
      const M = await y({
        title: "New Galaxy Map",
        subtitle: "Uncharted theatre",
        description: "A campaign-scale navigation map.",
        visibility: "players",
        factions: Be() ? [
          {
            id: "independent",
            name: "Independent",
            color: "#58d8ff",
            description: "Unaffiliated worlds and stations.",
            visibility: "players"
          }
        ] : [],
        systems: [],
        routes: []
      });
      M && (this.selectedMapId = M.id, this.render({ force: !0 }));
    }
    _openViewportEditor(M, T = {}) {
      var W, Q;
      this.selectedMapId && ((Q = (W = $(this.selectedMapId)) == null ? void 0 : W.openEditor) == null || Q.call(W, M, T));
    }
    async _confirmDeleteSystem(M) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, rt) && await f(this.selectedMapId, M);
    }
    async _confirmDeleteObject(M, T) {
      await Dialog.confirm({
        title: "Delete Location",
        content: "<p>Delete this location and its linked content from the system?</p>"
      }) && await h(this.selectedMapId, M, T);
    }
    async _confirmDeleteRoute(M, T = "") {
      await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, rt) && await p(this.selectedMapId, M, T);
    }
    async _confirmDeleteFaction(M) {
      await Dialog.confirm({
        title: "Delete Faction",
        content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>"
      }, rt) && await E(this.selectedMapId, M);
    }
    async close(M = {}) {
      return D(this), super.close(M);
    }
  }, ie(b, "DEFAULT_OPTIONS", {
    id: "galaxy-map-manager",
    classes: ["galaxy-map", "galaxy-map-framework", "gmf-manager-window"],
    window: {
      title: "Galaxy Map Manager",
      icon: "fa-solid fa-satellite",
      resizable: !0
    },
    position: {
      width: 980,
      height: 720
    }
  }), ie(b, "PARTS", {
    main: {
      template: `${t}/map-manager.hbs`
    }
  }), b;
}
function dr(e, t) {
  if (!(e != null && e.grid.enabled) || e.territory !== "hex") return !1;
  const n = new Set(t.map((s) => s.id));
  return Object.values(e.sectors).some((s) => n.has(s.factionId));
}
const ur = 22;
function fr(e) {
  const t = [];
  for (const n of e) {
    const s = t.find((r) => r.every((a) => Math.hypot(n[0] - a[0], n[1] - a[1]) <= ur));
    s ? s.push(n) : t.push([n]);
  }
  return t;
}
const Kn = (e, t) => e[0] - t[0] || e[1] - t[1];
function Qn(e) {
  return e.sort(Kn).filter((t, n) => n === 0 || Kn(t, e[n - 1]) !== 0);
}
function mr(e) {
  const t = (s, r, a) => (r[0] - s[0]) * (a[1] - s[1]) - (r[1] - s[1]) * (a[0] - s[0]), n = (s) => {
    const r = [];
    for (const a of s) {
      for (; r.length > 1 && t(r[r.length - 2], r[r.length - 1], a) <= 0; ) r.pop();
      r.push(a);
    }
    return r.slice(0, -1);
  };
  return [...n(e), ...n([...e].reverse())];
}
function zi(e, t, { cluster: n = !0 } = {}) {
  const s = /* @__PURE__ */ new Map();
  for (const o of e) {
    if (!o.factionId || o.obscured || !Number.isFinite(o.x) || !Number.isFinite(o.y)) continue;
    const g = s.get(o.factionId) ?? [];
    g.push([Math.max(0, Math.min(100, o.x)), Math.max(0, Math.min(100, o.y))]), s.set(o.factionId, g);
  }
  const r = n ? 5 : 7, a = n ? 7 : 9, c = (o) => Math.round(Math.max(1, Math.min(99, o)) * 100) / 100;
  return t.filter((o) => o.kind !== "minor").flatMap(({ id: o, name: g, color: y }) => {
    const f = Qn(s.get(o) ?? []);
    return f.length ? (n ? fr(f) : [f]).map((h) => {
      const p = Qn(h.flatMap(([G, N]) => Array.from({ length: 12 }, (B, H) => {
        const F = H * Math.PI / 6;
        return [c(G + Math.cos(F) * r), c(N + Math.sin(F) * a)];
      }))), E = mr(p), $ = E.reduce(({ left: G, right: N, top: B }, [H, F]) => ({
        left: Math.min(G, H),
        right: Math.max(N, H),
        top: Math.min(B, F)
      }), { left: 100, right: 0, top: 100 });
      return {
        id: o,
        name: g,
        color: y,
        hull: E,
        members: h,
        points: E.map((G) => G.join(",")).join(" "),
        labelX: Math.max(12, Math.min(88, ($.left + $.right) / 2)),
        labelY: Math.max(3, $.top + 1)
      };
    }) : [];
  });
}
function Bi() {
  var e, t, n;
  try {
    const s = (t = (e = game.modules) == null ? void 0 : e.get) == null ? void 0 : t.call(e, "bounty-board");
    if ((s == null ? void 0 : s.active) === !1) return null;
    const r = s.api ?? ((n = game.scifiSuite) == null ? void 0 : n.bountyBoard);
    return typeof (r == null ? void 0 : r.getBountiesForScene) == "function" ? r : null;
  } catch {
    return null;
  }
}
function pr(e) {
  const t = Bi();
  if (!t || !Array.isArray(e == null ? void 0 : e.sceneIds)) return [];
  const n = /* @__PURE__ */ new Set(), s = [];
  try {
    for (const r of e.sceneIds)
      for (const a of t.getBountiesForScene(String(r)) ?? []) {
        const c = String((a == null ? void 0 : a.id) ?? "");
        !c || n.has(c) || (n.add(c), s.push({
          id: c,
          name: String(a.name || "Unknown target"),
          image: String(a.image || ""),
          status: String(a.status || ""),
          statusLabel: String(a.statusLabel || a.status || ""),
          reward: String(a.reward || ""),
          sceneId: String(a.sceneId || r)
        }));
      }
  } catch {
    return [];
  }
  return s;
}
function hr(e) {
  try {
    const t = Bi();
    return typeof (t == null ? void 0 : t.openBounty) == "function" && t.openBounty(String(e)) !== !1;
  } catch {
    return !1;
  }
}
const it = /* @__PURE__ */ new Map(), gr = 40, yr = 192;
function br(e) {
  return new Promise((t, n) => {
    const s = new Image();
    s.onload = () => t(s), s.onerror = () => n(new Error("Image unavailable")), s.src = e;
  });
}
async function Sr(e) {
  if (!e) return null;
  try {
    const t = await br(e), n = Math.min(1, yr / Math.max(t.naturalWidth || t.width, t.naturalHeight || t.height)), s = Math.max(2, Math.round((t.naturalWidth || t.width) * n)), r = Math.max(2, Math.round((t.naturalHeight || t.height) * n)), a = document.createElement("canvas");
    a.width = s, a.height = r;
    const c = a.getContext("2d", { willReadFrequently: !0 });
    if (!c) return null;
    c.drawImage(t, 0, 0, s, r);
    const o = c.getImageData(0, 0, s, r), g = c.createImageData(s, r), y = new Float32Array(s * r);
    for (let h = 0; h < y.length; h++) {
      const p = h * 4;
      y[h] = o.data[p] * 0.299 + o.data[p + 1] * 0.587 + o.data[p + 2] * 0.114;
    }
    const f = (h, p) => y[p * s + h];
    for (let h = 1; h < r - 1; h++)
      for (let p = 1; p < s - 1; p++) {
        const E = -f(p - 1, h - 1) + f(p + 1, h - 1) - 2 * f(p - 1, h) + 2 * f(p + 1, h) - f(p - 1, h + 1) + f(p + 1, h + 1), $ = -f(p - 1, h - 1) - 2 * f(p, h - 1) - f(p + 1, h - 1) + f(p - 1, h + 1) + 2 * f(p, h + 1) + f(p + 1, h + 1), G = Math.hypot(E, $), N = Math.max(0, Math.min(235, (G - 34) * 2.1)), B = (h * s + p) * 4;
        g.data[B] = 104, g.data[B + 1] = 241, g.data[B + 2] = 255, g.data[B + 3] = N;
      }
    return c.clearRect(0, 0, s, r), c.putImageData(g, 0, 0), a.toDataURL("image/png");
  } catch {
    return null;
  }
}
function vr(e, t = "") {
  const n = `${t}\0${e}`, s = it.get(n);
  if (s)
    return it.delete(n), it.set(n, s), s;
  for (; it.size >= gr; ) {
    const a = it.keys().next().value;
    if (a === void 0) break;
    it.delete(a);
  }
  const r = Sr(e);
  return it.set(n, r), r;
}
function Ir({ root: e, stage: t, resolveItems: n, onOpen: s }) {
  const r = e.querySelector("[data-intel-layer]");
  if (!r) return null;
  const a = new AbortController(), c = a.signal, o = document.createElement("aside");
  o.className = "gmf-intel-callout", o.setAttribute("aria-label", "Bounty intel"), o.hidden = !0, o.innerHTML = `
    <span class="gmf-intel-callout__connector" aria-hidden="true"></span>
    <div class="gmf-intel-callout__stack" data-intel-list role="group" aria-label="Matching bounties"></div>`, r.append(o);
  let g = [], y = null, f = null, h = null, p = 0, E = 0;
  const $ = () => {
    f && clearTimeout(f), f = null;
  }, G = () => {
    p++, h && clearTimeout(h), h = null, f = null, y = null, g = [], E++, o.hidden = !0, o.classList.remove("is-visible", "is-left");
  }, N = (b = 180) => {
    $(), p++, h && clearTimeout(h), h = null, f = setTimeout(G, b);
  }, B = () => {
    if (!y || o.hidden) return;
    const b = t.getBoundingClientRect(), k = y.getBoundingClientRect();
    o.style.setProperty("--gmf-intel-stack-height", `${Math.max(80, b.height - 72)}px`);
    const R = o.offsetWidth || 224, M = o.offsetHeight || 126, T = k.right - b.left + R + 24 > b.width, W = T ? k.left - b.left - R - 18 : k.right - b.left + 18, Q = Math.max(48, Math.min(b.height - M - 12, k.top - b.top + k.height / 2 - M / 2));
    o.classList.toggle("is-left", T), o.style.left = `${Math.max(8, W)}px`, o.style.top = `${Q}px`;
  }, H = () => {
    const b = o.querySelector("[data-intel-list]");
    if (!b || !g.length) return G();
    b.replaceChildren();
    const k = ++E;
    g.forEach((R, M) => {
      const T = document.createElement("button");
      T.type = "button", T.className = "gmf-intel-callout__body", T.dataset.intelOpen = R.id, T.style.setProperty("--gmf-intel-index", String(M)), T.style.setProperty("--gmf-intel-delay", `${M * 55}ms`), T.innerHTML = `
        <span class="gmf-intel-callout__portrait"><img alt="" hidden /><i class="fa-solid fa-crosshairs"></i></span>
        <span class="gmf-intel-callout__copy"><small></small><strong></strong><span></span></span>`;
      const W = T.querySelector("strong"), Q = T.querySelector("small"), Y = T.querySelector(".gmf-intel-callout__copy > span"), ce = T.querySelector("img"), de = T.querySelector("i");
      W && (W.textContent = R.name), Q && (Q.textContent = `BOUNTY // ${(R.statusLabel || "INTEL").toUpperCase()}`), Y && (Y.textContent = R.reward || ""), T.addEventListener("click", () => s(R.id), { signal: c }), R.image && ce && (ce.src = R.image, ce.classList.add("is-css-fallback"), ce.hidden = !1, de && (de.hidden = !0), ce.onerror = () => {
        k === E && (ce.hidden = !0, de && (de.hidden = !1));
      }, vr(R.image, R.id).then((ye) => {
        !ye || k !== E || !T.isConnected || (ce.classList.remove("is-css-fallback"), ce.src = ye);
      })), b.append(T);
    }), B();
  }, F = async (b) => {
    $(), y = b;
    const k = ++p;
    let R = [];
    try {
      R = await n(b.dataset.systemId ?? "");
    } catch {
    }
    if (!(k !== p || y !== b)) {
      if (!R.length) return G();
      g = R, o.hidden = !1, H(), requestAnimationFrame(() => {
        B(), o.classList.add("is-visible");
      });
    }
  }, D = (b) => {
    $(), p++, h && clearTimeout(h), h = setTimeout(() => {
      h = null, F(b);
    }, 90);
  };
  return e.querySelectorAll("[data-system-id]").forEach((b) => {
    b.addEventListener("pointerenter", () => D(b), { signal: c }), b.addEventListener("pointerleave", () => N(), { signal: c }), b.addEventListener("focus", () => D(b), { signal: c }), b.addEventListener("blur", () => N(), { signal: c }), b.addEventListener("pointerdown", () => G(), { signal: c });
  }), o.addEventListener("pointerenter", $, { signal: c }), o.addEventListener("pointerleave", () => N(), { signal: c }), o.addEventListener("click", (b) => b.stopPropagation(), { signal: c }), t.addEventListener("wheel", () => requestAnimationFrame(B), { signal: c }), window.addEventListener("resize", B, { signal: c }), {
    dispose() {
      p++, f && clearTimeout(f), h && clearTimeout(h), a.abort(), o.remove();
    }
  };
}
function wr({ host: e }) {
  const t = document.createElement("aside");
  t.className = "gmf-location-callout", t.hidden = !0, t.innerHTML = `
    <span class="gmf-location-callout__connector" aria-hidden="true"></span>
    <strong data-location-name></strong>`, e.append(t);
  let n = null, s = { x: 0, y: 0, visible: !1 }, r = null;
  const a = () => {
    r && clearTimeout(r), r = null;
  }, c = () => {
    a(), n = null, t.hidden = !0, t.classList.remove("is-visible", "is-left");
  }, o = () => {
    if (!n || t.hidden || !s.visible) return;
    const f = t.offsetWidth || 180, h = t.offsetHeight || 24, p = s.x + f + 76 > e.clientWidth, E = p ? s.x - f - 64 : s.x + 64, $ = Math.max(8, Math.min(e.clientHeight - h - 8, s.y - h / 2));
    t.classList.toggle("is-left", p), t.style.left = `${Math.max(8, E)}px`, t.style.top = `${$}px`;
  }, g = (f) => {
    a(), n = f;
    const h = t.querySelector("[data-location-name]");
    h && (h.textContent = f.missing ? "Missing linked scene" : f.accessible ? f.name : "Restricted location"), t.hidden = !1, o(), requestAnimationFrame(() => {
      o(), t.classList.add("is-visible");
    });
  }, y = (f = 180) => {
    a(), r = setTimeout(c, f);
  };
  return {
    show: g,
    scheduleHide: y,
    hide: c,
    setAnchor(f) {
      if (s = f, !f.visible) return y(40);
      o();
    },
    dispose() {
      c(), t.remove();
    }
  };
}
function xr(e, t, n, s) {
  const r = n.querySelector("[data-ship-layer]"), a = n.querySelector(".gmf-map-stage");
  if (!r || !a) return Promise.resolve();
  const c = (r.parentElement ?? a).getBoundingClientRect(), o = (t.x - e.x) * c.width / 100, g = (t.y - e.y) * c.height / 100, y = Math.atan2(g, o) * 180 / Math.PI, f = document.createElement("div");
  if (f.className = "gmf-travel-ship", f.innerHTML = '<i class="fa-solid fa-rocket"></i>', f.style.left = `${e.x}%`, f.style.top = `${e.y}%`, f.style.setProperty("--gmf-ship-angle", `${y}deg`), r.replaceChildren(f), s && s.length > 2 && typeof f.animate == "function" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const h = [e, ...s.slice(1, -1), t], p = [0];
    h.slice(1).forEach(($, G) => {
      const N = h[G];
      p.push(p[G] + Math.hypot(($.x - N.x) * c.width, ($.y - N.y) * c.height));
    });
    const E = p.at(-1);
    if (E > 0)
      return f.animate(h.map((G, N) => ({
        left: `${G.x}%`,
        top: `${G.y}%`,
        offset: p[N] / E
      })), { duration: Nt, fill: "forwards", easing: "linear" }).finished.then(() => f.remove(), () => f.remove());
  }
  return new Promise((h) => {
    let p = !1;
    const E = () => {
      p || (p = !0, f.removeEventListener("transitionend", E), f.classList.add("is-arrived"), globalThis.setTimeout(() => {
        f.remove(), h();
      }, 260));
    };
    f.addEventListener("transitionend", E, { once: !0 }), requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        f.style.left = `${t.x}%`, f.style.top = `${t.y}%`;
      });
    }), globalThis.setTimeout(E, Nt);
  });
}
function Mr(e, t, n) {
  const s = e.querySelector(".gmf-orbits"), r = s ? t.rings.map((H) => {
    const F = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    return F.setAttribute("vector-effect", "non-scaling-stroke"), s.append(F), { ...H, ellipse: F };
  }) : [], a = Array.from(e.querySelectorAll(".gmf-system[data-system-id]")), c = Array.from(e.querySelectorAll("[data-route-from][data-route-to]")), o = new Map(c.filter((H) => H.tagName.toLowerCase() === "polyline").map((H) => [H, (H.getAttribute("points") ?? "").trim().split(/\s+/).slice(1, -1).join(" ")])), g = e.querySelector("[data-route-preview]"), y = Array.from(e.querySelectorAll("[data-territory-faction]")), f = Array.from(e.querySelectorAll("[data-territory-label]")), h = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  let p = bi, E = null, $;
  const G = (H = ut()) => t.positions(p, H, !h.matches, $);
  function N() {
    const H = G();
    for (const F of a) {
      const D = H.get(F.dataset.systemId);
      if (!D) continue;
      const b = `${Number(D.x.toFixed(5))}%`, k = `${Number(D.y.toFixed(5))}%`;
      F.style.left !== b && (F.style.left = b), F.style.top !== k && (F.style.top = k);
    }
    if (g && g.dataset.start && g.dataset.end) {
      const F = H.get(g.dataset.start), D = H.get(g.dataset.end);
      if (F && D) {
        const b = `${F.x},${F.y} ${g.dataset.bends} ${D.x},${D.y}`;
        g.getAttribute("points") !== b && g.setAttribute("points", b);
      }
    }
    for (const F of c) {
      const D = H.get(F.dataset.routeFrom), b = H.get(F.dataset.routeTo);
      if (D && b && o.has(F)) {
        const k = `${D.x},${D.y} ${o.get(F)} ${b.x},${b.y}`;
        F.getAttribute("points") !== k && F.setAttribute("points", k);
      } else D && b && (Ke(F, "x1", D.x), Ke(F, "y1", D.y), Ke(F, "x2", b.x), Ke(F, "y2", b.y));
    }
    for (const { centerId: F, radius: D, ellipse: b } of r) {
      const k = H.get(F), R = Ii(D, p);
      Ke(b, "cx", k.x), Ke(b, "cy", k.y), Ke(b, "rx", R.x), Ke(b, "ry", R.y);
    }
    if (n && y.length) {
      const F = zi(n.members.map((D) => ({
        ...D,
        ...H.get(D.id)
      })), n.factions, { cluster: !1 });
      for (const D of F) {
        const b = y.find((R) => R.dataset.territoryFaction === D.id);
        b && b.getAttribute("points") !== D.points && b.setAttribute("points", D.points);
        const k = f.find((R) => R.dataset.territoryLabel === D.id);
        k && (k.style.left = `${D.labelX}%`, k.style.top = `${D.labelY}%`);
      }
    }
  }
  function B() {
    E !== null && cancelAnimationFrame(E), E = null, e.isConnected && (N(), t.animated && !h.matches && (E = requestAnimationFrame(B)));
  }
  return h.addEventListener("change", B), {
    get aspect() {
      return p;
    },
    get motion() {
      return !h.matches;
    },
    setAspect(H) {
      Number.isFinite(H) && H > 0 && (p = H), B();
    },
    previewDrag(H, F) {
      $ = { id: H, point: F }, N();
    },
    finishDrag(H, F) {
      var R;
      const D = (R = t.attachments.get(H)) == null ? void 0 : R.attachment, b = D && G().get(D.centerId);
      if (!D || !b) return;
      const k = wi(F, b, p);
      return $ = { id: H, point: F, angle: k }, { centerId: D.centerId, orbitId: D.orbitId, angle: k };
    },
    cancelDrag() {
      $ = void 0, N();
    },
    position(H, F) {
      return t.attachments.has(H) ? G(F).get(H) : void 0;
    },
    dispose() {
      E !== null && cancelAnimationFrame(E), h.removeEventListener("change", B);
    }
  };
}
function Ke(e, t, n) {
  const s = String(n);
  e.getAttribute(t) !== s && e.setAttribute(t, s);
}
function Er(e, t) {
  const n = e.querySelector("[data-orbit-editor]");
  if (!n) return;
  const s = n.querySelector("[data-orbit-rows]"), r = n.querySelector("[data-orbit-row-template]"), a = n.querySelector("[data-orbit-attachment]"), c = n.querySelector("[data-orbit-placement]"), o = n.querySelector("[data-orbit-angle]"), g = n.querySelector("[data-orbit-motion]"), y = n.querySelector("[data-orbit-speed]"), f = n.querySelector("[data-orbit-period]");
  function h($, G = !1) {
    const N = r.content.firstElementChild.cloneNode(!0), B = N.querySelector("[data-orbit-radius]");
    N.dataset.orbitId = $.id, B.value = String($.radius), N.querySelector("[data-remove-orbit]").addEventListener("click", () => N.remove()), s.append(N), G && B.focus();
  }
  for (const $ of t.orbits ?? []) h($);
  n.querySelector("[data-add-orbit]").addEventListener("click", () => {
    h({ id: Ce("orbit"), radius: Math.min(100, 15 + s.childElementCount * 10) }, !0);
  });
  const p = t.orbit;
  p && (o.value = String(p.angle), p.period && (g.value = p.clockwise ? "clockwise" : "counterclockwise", f.value = String(p.period)));
  function E() {
    c.hidden = !a.value;
    const $ = e.querySelector('[name="elevation"]'), G = e.querySelector('[name="inclination"]');
    $ && ($.disabled = !c.hidden), G && (G.disabled = c.hidden), o.disabled = c.hidden, y.hidden = g.value === "fixed", f.disabled = c.hidden || y.hidden;
  }
  return a.addEventListener("change", E), g.addEventListener("change", E), E(), () => {
    const $ = Array.from(s.querySelectorAll("[data-orbit-row]"), (k) => ({
      id: k.dataset.orbitId,
      radius: Number(k.querySelector("[data-orbit-radius]").value)
    })), G = t.orbits ?? [], B = $.length !== G.length || $.some((k, R) => k.id !== G[R].id || k.radius !== G[R].radius) ? { orbits: $ } : {};
    if (!a.value) return p ? { ...B, orbit: null } : B;
    const [H, F] = JSON.parse(a.value), D = {
      centerId: H,
      orbitId: F,
      angle: Number(o.value),
      period: y.hidden ? 0 : Number(f.value),
      clockwise: y.hidden ? (p == null ? void 0 : p.clockwise) ?? !0 : g.value === "clockwise"
    };
    return p && Object.entries(D).every(([k, R]) => p[k] === R) ? B : { ...B, orbit: { ...D, epoch: ut() } };
  };
}
const Lr = 8e4, Hi = 3e4;
class Pr {
  constructor() {
    ie(this, "items", []);
  }
  push(t) {
    let n = this.items.length;
    for (this.items.push(t); n > 0; ) {
      const s = Math.floor((n - 1) / 2);
      if (this.items[s].cost <= t.cost) break;
      this.items[n] = this.items[s], n = s;
    }
    this.items[n] = t;
  }
  pop() {
    const t = this.items[0], n = this.items.pop();
    if (!this.items.length) return t;
    let s = 0;
    for (; 2 * s + 1 < this.items.length; ) {
      let r = 2 * s + 1;
      if (r + 1 < this.items.length && this.items[r + 1].cost < this.items[r].cost && r++, n.cost <= this.items[r].cost) break;
      this.items[s] = this.items[r], s = r;
    }
    return this.items[s] = n, t;
  }
}
function Tr(e, t, n, s) {
  if (!mt(e, n) || !mt(t, n)) return null;
  const r = he(e), a = he(t), c = /* @__PURE__ */ new Map([[r, 0]]), o = /* @__PURE__ */ new Map(), g = new Pr();
  g.push({ hex: e, key: r, cost: 0 });
  for (let y = 0; g.items.length && y < Lr; y++) {
    const f = g.pop();
    if (f.cost === c.get(f.key)) {
      if (f.key === a) {
        const h = [f.hex];
        let p = o.get(f.key);
        for (; p; )
          h.push(p.hex), p = o.get(p.key);
        return h.reverse();
      }
      for (const h of Bs(f.hex)) {
        if (!mt(h, n)) continue;
        const p = he(h), E = f.cost + s(p);
        !Number.isFinite(E) || E >= (c.get(p) ?? 1 / 0) || (c.set(p, E), o.set(p, f), g.push({ hex: h, key: p, cost: E }));
      }
    }
  }
  return null;
}
const Ui = { minutes: 1 / 60, hours: 1, days: 24 };
function Vi(e, t, n) {
  return {
    fuel: e * t.fuelRate * ((n == null ? void 0 : n.fuelMultiplier) ?? 1) + ((n == null ? void 0 : n.extraFuel) ?? 0),
    hours: e / t.speed * Ui[t.timeUnit] * ((n == null ? void 0 : n.timeMultiplier) ?? 1) + ((n == null ? void 0 : n.extraHours) ?? 0)
  };
}
function _r(e, t, n, s) {
  let r = 0, a = 0;
  if (!e.length || e.length > Hi + 1) return null;
  for (let g = 0; g < e.length; g++) {
    if (!mt(e[g], t.grid)) return null;
    if (!g) continue;
    if (xi(e[g - 1], e[g]) !== 1) return null;
    const y = t.sectors[he(e[g])];
    if (y != null && y.blocked) return null;
    const f = Vi(t.grid.distance, n, y);
    r += f.fuel, a += f.hours;
  }
  (s == null ? void 0 : s.calculation) === "modified" && (r *= s.fuelMultiplier, a *= s.timeMultiplier);
  const c = e.length - 1, o = c * t.grid.distance;
  return [r, a, o].every((g) => Number.isFinite(g) && g >= 0) ? { fuel: r, hours: a, steps: c, distance: o } : null;
}
function Lt(e) {
  const t = (r) => new Intl.NumberFormat(void 0, { maximumSignificantDigits: 7 }).format(r), n = e.hex ? `${t(e.steps)} ${e.steps === 1 ? "sector" : "sectors"} · ` : "", s = e.hours === null ? e.travelTime || "Unknown time" : `${t(e.hours / Ui[e.timeUnit])} ${e.timeUnit}`;
  return `${n}${t(e.fuel)} ${e.fuelLabel} · ${s}`;
}
function Yi(e, t, n) {
  return e.fromSystemId === t && e.toSystemId === n || e.toSystemId === t && e.fromSystemId === n;
}
function kr(e, t) {
  return t ? jt(t).positions(e.navigation.grid.aspect, 0, !1) : /* @__PURE__ */ new Map();
}
function on(e, t, n, s = !1) {
  return [{ x: t.x, y: t.y }, ...s ? [...e.waypoints].reverse() : e.waypoints, { x: n.x, y: n.y }];
}
function wt(e, t, n, s, r = {}) {
  var R;
  if (!t || !n || t.id === n.id) return null;
  const a = e.navigation, c = a.grid, o = s.routeId ? e.routes.find((M) => M.id === s.routeId && Yi(M, t.id, n.id) && (!r.player || M.visibility === "players")) : void 0;
  if (s.routeId && !o || !o && (!c.enabled || a.mode === "classic")) return null;
  const g = (o == null ? void 0 : o.calculation) === "manual";
  if (!c.enabled && !g) return null;
  const y = a.profiles.find((M) => M.id === ((o == null ? void 0 : o.profileId) ?? s.profileId ?? "default"));
  if (!y && !g) return null;
  const f = y ?? a.profiles[0], h = {
    manual: g,
    hex: c.enabled,
    fuelLabel: g ? "fuel" : f.fuelLabel,
    timeUnit: f.timeUnit,
    distanceUnit: c.unit,
    routeType: (o == null ? void 0 : o.type) ?? "Hex course",
    travelTime: g ? o.travelTime : ""
  };
  if (!c.enabled)
    return {
      ...h,
      path: [],
      points: on(o, t, n, o.fromSystemId !== t.id),
      steps: 0,
      distance: 0,
      fuel: o.fuelCost,
      hours: null
    };
  const p = kr(e, r.objects), E = p.get(t.id) ?? { x: t.x, y: t.y }, $ = p.get(n.id) ?? { x: n.x, y: n.y }, G = s.waypoints ?? [];
  if (!Array.isArray(G) || G.length > Bt || G.some((M) => !M || !Number.isFinite(M.x) || !Number.isFinite(M.y) || !Et(M))) return null;
  const N = o ? on(o, E, $, o.fromSystemId !== t.id) : [E, ...G.map(({ x: M, y: T }) => ({ x: M, y: T })), $], B = N.map((M) => Mt({ x: Math.max(0, Math.min(100, M.x)), y: Math.max(0, Math.min(100, M.y)) }, c)), H = r.player ? Object.fromEntries(Object.entries(a.sectors).filter(([, M]) => M.visibility === "players")) : a.sectors, F = !!o || !s.strategy || s.strategy === "direct", D = ((R = r.approvedPath) == null ? void 0 : R.slice()) ?? [];
  if (!r.approvedPath)
    if (F) D.push(...zs(B));
    else {
      if (!["shortest", "fuel", "fastest"].includes(s.strategy)) return null;
      D.push(B[0]);
      const M = (T) => {
        var Q;
        if ((Q = H[T]) != null && Q.blocked) return 1 / 0;
        const W = Vi(c.distance, f, H[T]);
        return s.strategy === "fuel" ? W.fuel : s.strategy === "fastest" ? W.hours : 1;
      };
      for (let T = 1; T < B.length; T++) {
        const W = Tr(B[T - 1], B[T], c, M);
        if (!W || D.length + W.length - 1 > Hi + 1) return null;
        D.push(...W.slice(1));
      }
    }
  if (!D.length || he(D[0]) !== he(B[0]) || he(D.at(-1)) !== he(B.at(-1))) return null;
  const b = _r(D, { ...a, sectors: H }, f, o);
  if (!b) return null;
  const k = [E];
  if (F) k.push(...N.slice(1));
  else {
    let M = 0;
    for (let T = 1; T < B.length; T++) {
      for (; M < D.length && he(D[M]) !== he(B[T]); )
        M++, M < D.length && he(D[M]) !== he(B[T]) && k.push(ht(D[M], c));
      if (M === D.length) return null;
      k.push(N[T]);
    }
  }
  return {
    ...h,
    ...b,
    path: D,
    points: k,
    fuel: g ? o.fuelCost : b.fuel,
    hours: g ? null : b.hours
  };
}
function qr(e, t, n, s) {
  var h;
  if ((h = e.currentLocation) != null && h.encounter) return null;
  const r = t ? e.systems.find((p) => p.id === t) : null;
  if (t && (!r || e.currentLocation.systemId !== t)) return null;
  const a = r ?? e, c = (r == null ? void 0 : r.objects) ?? e.systems, o = c.find((p) => p.id === (r ? e.currentLocation.objectId : e.currentSystemId)), g = c.find((p) => p.id === n);
  if (!o || !g || o.id === g.id) return null;
  const y = (p) => (r ? Tt(r, p) : p.visibility) === "players";
  if (s && (e.visibility !== "players" || r && r.visibility !== "players" || !y(o) || !y(g))) return null;
  const f = r ? c.filter((p) => !s || y(p)) : void 0;
  return { owner: a, from: o, to: g, objects: f, player: s };
}
function $t(e) {
  return JSON.stringify([
    e.path.map(he),
    e.distance,
    e.distanceUnit,
    e.fuel,
    e.fuelLabel,
    e.hours,
    e.timeUnit,
    e.travelTime,
    e.routeType,
    e.manual,
    e.hex
  ]);
}
function tt(e, t = "") {
  return e.map(([n, s]) => `<option value="${Ee(n)}"${n === t ? " selected" : ""}>${Ee(s)}</option>`).join("");
}
function Cr(e, t = "default") {
  return tt(e.map((n) => [n.id, n.name]), t);
}
function _e(e, t, n, s = "text", r = "") {
  return `<label>${t}<input type="${s}" name="${e}" value="${Ee(n)}" ${r}></label>`;
}
function Jt(e, t, n) {
  return `<label><input type="checkbox" name="${e}"${n ? " checked" : ""}> ${t}</label>`;
}
function Or(e) {
  return e ? new Promise((t) => {
    const n = new Image(), s = globalThis.setTimeout(() => r(bt), 3e3);
    function r(a) {
      globalThis.clearTimeout(s), n.onload = n.onerror = null, t(a);
    }
    n.onload = () => r(n.naturalWidth / n.naturalHeight || bt), n.onerror = () => r(bt), n.src = e;
  }) : Promise.resolve(bt);
}
function Ar(e, t) {
  var h;
  const n = e.querySelector("[data-navigation-settings]");
  if (!n) return;
  const s = Ve(t.navigation, e.dataset.createKind === "system"), { grid: r } = s;
  n.innerHTML = `<details class="gmf-navigation-settings">
    <summary>Navigation</summary>
    ${Jt("hex-enabled", "Enable grid features", r.enabled)}
    <fieldset class="gmf-grid-options" aria-label="Grid settings" data-grid-options>
    <div class="gmf-panel-create__grid">
      ${_e("hex-columns", "Columns", r.columns ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
      ${_e("hex-rows", "Rows", r.rows ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
    </div>
    <p class="gmf-empty-copy">Set both numbers to centre the grid. Hexes outside it appear fainter.</p>
    <div class="gmf-panel-create__grid">
      <label>Orientation<select name="hex-orientation">${tt([["flat", "Flat-top"], ["point", "Point-top"]], r.orientation)}</select></label>
    </div>
    <details><summary>Fine-tune grid placement</summary>
    <p class="gmf-empty-copy">Clear Columns and Rows to set the size and position by hand.</p>
    <div class="gmf-panel-create__grid">
      ${_e("hex-size", "Hex radius (% of map height)", Math.max(1, r.size), "number", 'min="1" max="50" step="any" required')}
      ${_e("hex-originX", "Start from left (%)", r.originX, "number", 'min="-100" max="100" step="any" required')}
      ${_e("hex-originY", "Start from top (%)", r.originY, "number", 'min="-100" max="100" step="any" required')}
      ${_e("hex-aspect", "Map proportions (width ÷ height)", r.reference ? r.aspect : "", "number", 'min="0.1" max="10" step="any" placeholder="Use background"')}
    </div></details>
    <div class="gmf-panel-create__grid">
      ${_e("hex-color", "Grid colour", r.color, "color")}
      ${_e("hex-opacity", "Line opacity (0–1)", r.opacity, "number", 'min="0" max="1" step="any" required')}
      ${_e("hex-distance", "Distance per hex", r.distance, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
      ${_e("hex-unit", "Distance unit", r.unit, "text", 'maxlength="32" required')}
      <label>Faction territories<select name="hex-territory">${tt([["automatic", "Automatic"], ["hex", "Painted sectors"]], s.territory)}</select></label>
    </div>
    ${Jt("hex-playersShow", "Players can show or hide the grid", r.playersShow)}
    ${Jt("hex-snap", "Centre markers on hexes", r.snap)}
    <details><summary>Ship speeds and fuel</summary>
      <div data-hex-profiles></div>
      <button type="button" data-hex-profile-add>Add ship profile</button>
    </details>
    </fieldset>
  </details>`;
  const a = (p) => n.querySelector(`[name="hex-${p}"]`);
  function c() {
    const p = !!(a("columns").value || a("rows").value);
    a("columns").required = a("rows").required = p;
    for (const E of ["size", "originX", "originY"]) a(E).disabled = p;
  }
  const o = n.querySelector("[data-grid-options]");
  function g() {
    o.hidden = o.disabled = !a("enabled").checked;
  }
  a("enabled").addEventListener("change", g), g(), a("columns").addEventListener("input", c), a("rows").addEventListener("input", c), c();
  const y = n.querySelector("[data-hex-profiles]");
  function f(p) {
    var $;
    const E = document.createElement("fieldset");
    E.dataset.profileId = p.id, E.className = "gmf-nav-profile", E.innerHTML = `<legend>${p.id === "default" ? "Default profile" : "Ship profile"}</legend>
      <div class="gmf-panel-create__grid">
        ${_e("profile-name", "Name", p.name, "text", 'maxlength="100" required')}
        ${_e("profile-fuelRate", "Fuel per distance unit", p.fuelRate, "number", 'min="0" max="1000000000000" step="any" required')}
        ${_e("profile-fuelLabel", "Fuel label", p.fuelLabel, "text", 'maxlength="32" required')}
        ${_e("profile-speed", "Distance per minute, hour or day", p.speed, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
        <label>Time unit<select name="profile-timeUnit">${tt([["minutes", "Minutes"], ["hours", "Hours"], ["days", "Days"]], p.timeUnit)}</select></label>
      </div>${p.id === "default" ? "" : '<button type="button" data-profile-remove>Remove profile</button>'}`, ($ = E.querySelector("[data-profile-remove]")) == null || $.addEventListener("click", () => E.remove()), y.append(E);
  }
  return s.profiles.forEach(f), (h = n.querySelector("[data-hex-profile-add]")) == null || h.addEventListener("click", () => {
    y.childElementCount >= 64 || f({ id: crypto.randomUUID(), name: "Ship", speed: 1, fuelRate: 1, fuelLabel: "fuel", timeUnit: "hours" });
  }), async (p) => {
    const E = (D) => p[`hex-${D}`], $ = E("enabled") === "on";
    function G(D, b) {
      for (const k of Object.keys(p)) (k.startsWith("hex-") || k.startsWith("profile-")) && delete p[k];
      return Object.assign(p, { navigation: D, confirmedGridGeometry: b }), !0;
    }
    if (!$) return G({ ...s, grid: { ...r, enabled: !1 } });
    const N = E("aspect") || await Or(p.backgroundImage), B = Array.from(y.querySelectorAll("[data-profile-id]"), (D) => ({
      id: D.dataset.profileId,
      ...Object.fromEntries(Array.from(
        D.querySelectorAll("[name]"),
        (b) => [b.name.slice(8), b.value]
      ))
    })), H = Ve({
      mode: s.mode,
      territory: E("territory"),
      profiles: B,
      grid: {
        columns: E("columns"),
        rows: E("rows"),
        enabled: $,
        aspect: N,
        reference: !!E("aspect") || $,
        orientation: E("orientation"),
        size: E("size"),
        originX: E("originX"),
        originY: E("originY"),
        color: E("color"),
        opacity: E("opacity"),
        distance: E("distance"),
        unit: E("unit"),
        snap: E("snap") === "on",
        playersShow: E("playersShow") === "on"
      }
    });
    E("columns") || Object.assign(H.grid, { columns: null, rows: null });
    let F;
    if (Rt(s, H)) {
      if (!await Dialog.confirm({
        title: "Clear edited sectors?",
        content: "<p>Changing the grid will clear all sector edits, including faction control. Your waypoints will stay in place.</p>"
      })) return !1;
      F = Ye(r);
    }
    return G(H, F);
  };
}
function St(e) {
  const t = e.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  if (t.length > Bt) return null;
  const n = t.map((r) => r.split(","));
  if (n.some((r) => r.length !== 2)) return null;
  const s = hn(n.map(([r, a]) => ({ x: r, y: a })));
  return s.length === t.length ? s : null;
}
function $r(e, t, n, s, r = 8) {
  let a, c = r ** 2;
  for (let o = 0; o < e.length - 1; o++) {
    const g = e[o], y = e[o + 1], f = (y.x - g.x) * n / 100, h = (y.y - g.y) * s / 100, p = f * f + h * h;
    if (!p) continue;
    const E = (t.x - g.x) * n / 100, $ = (t.y - g.y) * s / 100, G = Math.max(0, Math.min(1, (E * f + $ * h) / p)), N = (E - G * f) ** 2 + ($ - G * h) ** 2;
    N >= c || (c = N, a = { index: o, x: g.x + G * (y.x - g.x), y: g.y + G * (y.y - g.y) });
  }
  return a;
}
function Fr(e, t, n, s, r, a) {
  const c = e.querySelector("[data-route-navigation]");
  if (!c || !n) return;
  const o = tn(t), g = n.navigation.profiles, y = !g.some((k) => k.id === o.profileId);
  c.innerHTML = `<details class="gmf-navigation-settings" open>
    <summary>Waypoints and travel costs</summary>
    <p class="gmf-empty-copy">Click the gold route line to insert a stop. Drag a numbered stop to move it or right-click to remove it.</p>
    <label>Waypoints<textarea class="gmf-waypoint-coordinates" name="routeWaypoints" rows="3" wrap="off" placeholder="25,40&#10;60,75">${o.waypoints.map((k) => `${k.x},${k.y}`).join(`
`)}</textarea></label>
    <p class="gmf-empty-copy">One X,Y pair per line. 25,40 means 25% from the left and 40% from the top of the map.</p>
    <div class="gmf-panel-create__grid">
      <label>Travel costs<select name="calculation">${tt([["manual", "Set by GM"], ["calculated", "Use ship rates"], ["modified", "Adjust ship rates"]], o.calculation)}</select></label>
      <label>Ship<select name="profileId">${y ? tt([[o.profileId, "Missing profile"]], o.profileId) : ""}${Cr(g, o.profileId)}</select></label>
      ${_e("fuelMultiplier", "Fuel ×", o.fuelMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
      ${_e("timeMultiplier", "Time ×", o.timeMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
    </div>
    <output data-route-estimate></output>
  </details>`;
  const f = c.querySelector("[data-route-estimate]"), h = a.querySelector("[data-route-preview]"), p = a.querySelector(".gmf-map-viewport"), E = c.querySelector("textarea");
  let $;
  function G(k = $, R = !1) {
    $ = k;
    const T = E.value.split(`
`).flatMap((de, ye) => de.trim() ? [ye] : []), W = k === void 0 ? void 0 : T[k];
    if (W === void 0) {
      E.removeAttribute("data-highlight-stop");
      return;
    }
    const Q = getComputedStyle(E), Y = parseFloat(Q.lineHeight), ce = parseFloat(Q.paddingTop) + W * Y;
    R && (ce < E.scrollTop ? E.scrollTop = ce : ce + Y > E.scrollTop + E.clientHeight && (E.scrollTop = ce + Y - E.clientHeight)), E.style.setProperty("--gmf-stop-top", `${ce - E.scrollTop}px`), E.style.setProperty("--gmf-stop-bottom", `${ce + Y - E.scrollTop}px`), E.setAttribute("data-highlight-stop", String(k + 1));
  }
  E.addEventListener("scroll", () => G());
  function N() {
    $ = void 0, G();
  }
  const B = [];
  function H(k) {
    E.value = k.map((R) => R.x + "," + R.y).join(`
`), E.dispatchEvent(new Event("input", { bubbles: !0 }));
  }
  function F(k) {
    if (p) {
      for (; B.length > k.length; ) B.pop().remove();
      $ !== void 0 && $ >= k.length && N(), k.forEach((R, M) => {
        if (!B[M]) {
          const T = document.createElement("button");
          T.type = "button", T.className = "gmf-waypoint", T.textContent = String(M + 1), T.onpointerenter = () => G(M, !0), T.onpointerleave = N, T.onfocus = () => G(M, !0), T.onblur = N, T.title = `Stop ${M + 1} · Drag to move, right-click to remove`;
          const W = () => {
            const Q = St(E.value);
            Q && (N(), Q.splice(M, 1), H(Q));
          };
          T.oncontextmenu = (Q) => {
            Q.preventDefault(), Q.stopPropagation(), W();
          }, T.onkeydown = (Q) => {
            Q.key === "Delete" && (Q.preventDefault(), W());
          }, T.onpointerdown = (Q) => {
            if (Q.stopPropagation(), Q.button !== 0 || !Q.isPrimary) return;
            Q.preventDefault();
            const Y = St(E.value);
            if (!Y) return;
            const ce = Y[M], de = p.getBoundingClientRect(), ye = (ve) => Number(Math.max(0, Math.min(100, ve)).toFixed(3));
            T.setPointerCapture(Q.pointerId), T.onpointermove = (ve) => {
              ve.pointerId === Q.pointerId && (Y[M] = {
                x: ye(ce.x + 100 * (ve.clientX - Q.clientX) / de.width),
                y: ye(ce.y + 100 * (ve.clientY - Q.clientY) / de.height)
              }, H(Y));
            }, T.onlostpointercapture = () => {
              T.onpointermove = null;
            }, T.onpointercancel = () => {
              Y[M] = ce, H(Y);
            };
          }, T.style.setProperty("--gmf-inverse-zoom", String(1 / (Number(p.dataset.gmfZoom) || 1))), p.append(T), B.push(T);
        }
        B[M].style.left = R.x + "%", B[M].style.top = R.y + "%";
      });
    }
  }
  function D(k) {
    if (!p || k.target.closest(".gmf-waypoint")) return;
    const R = p.getBoundingClientRect(), M = { x: 100 * (k.clientX - R.left) / R.width, y: 100 * (k.clientY - R.top) / R.height };
    if (M.x < 0 || M.x > 100 || M.y < 0 || M.y > 100) return;
    const T = h ? Array.from(h.points) : [];
    return $r(T, M, R.width, R.height);
  }
  p == null || p.addEventListener("pointerdown", (k) => {
    k.button !== 0 || !k.isPrimary || !D(k) || (k.preventDefault(), k.stopImmediatePropagation());
  }, !0), p == null || p.addEventListener("click", (k) => {
    const R = D(k);
    if (k.button !== 0 || !R) return;
    k.stopImmediatePropagation();
    const M = St(E.value);
    if (!M || M.length >= Bt) {
      f.textContent = "Check your coordinates. A route can have up to 32 stops.";
      return;
    }
    const { x: T, y: W } = R;
    M.splice(R.index, 0, { x: Number(T.toFixed(3)), y: Number(W.toFixed(3)) }), H(M);
  }, !0), p == null || p.addEventListener("dblclick", (k) => {
    D(k) && k.stopImmediatePropagation();
  }, !0);
  function b() {
    const k = Object.fromEntries(new FormData(e));
    h && (h.removeAttribute("points"), delete h.dataset.start);
    for (const Y of ["profileId", "fuelMultiplier", "timeMultiplier"]) {
      const ce = c.querySelector(`[name="${Y}"]`).closest("label");
      ce.hidden = Y === "profileId" ? k.calculation === "manual" : k.calculation !== "modified";
    }
    const R = St(String(k.routeWaypoints ?? ""));
    if (F(R ?? []), G(), !R) {
      f.textContent = "Enter up to 32 waypoint pairs between 0 and 100.";
      return;
    }
    const M = {
      ...tn({ ...k, waypoints: R }),
      id: "editing-route",
      fromSystemId: k.fromSystemId,
      toSystemId: k.toSystemId,
      visibility: "gm",
      type: k.type,
      fuelCost: Number(k.fuelCost),
      travelTime: k.travelTime
    }, T = s.find((Y) => Y.id === M.fromSystemId), W = s.find((Y) => Y.id === M.toSystemId);
    h && T && W && T !== W && (h.dataset.start = T.id, h.dataset.end = W.id, h.dataset.bends = R.map((Y) => Y.x + "," + Y.y).join(" "), h.setAttribute("points", `${T.x},${T.y} ${h.dataset.bends} ${W.x},${W.y}`));
    const Q = wt({ ...n, routes: [M] }, T, W, { routeId: M.id }, { objects: r ? s : void 0 });
    f.textContent = Q ? `${Lt(Q)}${r && Q.hex ? " · Estimates use saved orbit positions" : ""}` : T === W ? "Choose two different locations." : n.navigation.grid.enabled ? "Check the selected ship and look for blocked sectors." : "Enable the hex grid to calculate travel costs.";
  }
  e.addEventListener("input", b), b();
}
const cn = (e) => e.map(({ x: t, y: n }) => `${t},${n}`).join(" ");
let Rr = 0;
function jr(e) {
  if (!e.columns || !e.rows) return "M0 0H100V100H0Z";
  const t = [];
  for (let n = 0; n < e.columns; n++)
    for (let s = 0; s < e.rows; s++) {
      const r = zt(Gs(n, s, e), e);
      t.push("M" + r.map((a) => a.x.toFixed(5) + " " + a.y.toFixed(5)).join("L") + "Z");
    }
  return t.join("");
}
function Nr(e, t, n, s, r, a, c) {
  const o = e.querySelector("[data-grid-extent]");
  !o || !s || !r || (o.setAttribute("x", String(-a * 100 / s)), o.setAttribute("y", String(-c * 100 / r)), o.setAttribute("width", String(t * 100 / s)), o.setAttribute("height", String(n * 100 / r)));
}
function Dr(e) {
  const t = `gmf-hex-pattern-${++Rr}`, n = e.orientation === "flat", s = e.size * (n ? 3 : Math.sqrt(3)) / e.aspect, r = e.size * (n ? Math.sqrt(3) : 3), a = { ...e, originX: 0, originY: 0 }, c = /* @__PURE__ */ new Map();
  for (let o = -2; o <= 3; o++)
    for (let g = -2; g <= 3; g++) {
      const y = zt({ q: o, r: g }, a).map((f) => `${f.x.toFixed(7)},${f.y.toFixed(7)}`);
      y.forEach((f, h) => {
        const p = y[(h + 1) % 6];
        c.set([f, p].sort().join("/"), `M${f} L${p}`);
      });
    }
  return `<defs><pattern id="${t}" patternTransform="translate(${e.originX} ${e.originY})" width="${s}" height="${r}" patternUnits="userSpaceOnUse">
    <path d="${[...c.values()].join(" ")}" fill="none" stroke="${e.color}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
  </pattern></defs><g opacity="${e.opacity}" fill="url(#${t})">
    <rect data-grid-extent width="100" height="100" opacity=".75"/>
    <path d="${jr(e)}"/>
  </g>`;
}
function Gr(e) {
  const { grid: t } = e.navigation, n = gn(e.navigation, e.player), s = new Map(e.factions.map((c) => [c.id, c])), r = /* @__PURE__ */ new Map(), a = [];
  for (const [c, o] of Object.entries(n)) {
    const g = pn(c), y = zt(g, t), f = e.showTerritories && e.navigation.territory === "hex" ? s.get(o.factionId) : null;
    if (f) {
      const h = r.get(f.id) ?? { faction: f, edges: /* @__PURE__ */ new Map() };
      r.set(f.id, h);
      const p = y.map(($) => `${$.x.toFixed(7)},${$.y.toFixed(7)}`);
      for (let $ = 0; $ < p.length; $++) {
        const G = p[$], N = p[($ + 1) % 6], B = [G, N].sort().join("/");
        h.edges.has(B) ? h.edges.delete(B) : h.edges.set(B, `M${G} L${N}`);
      }
      const E = e.highlightedFactionId && e.highlightedFactionId !== f.id ? 0.06 : 0.24;
      a.push(`<polygon points="${cn(y)}" fill="${Ee(f.color)}" opacity="${E}"/>`);
    }
    if (o.color || o.blocked || e.tool === "sector") {
      const h = o.blocked ? "#ff7575" : e.tool === "sector" ? "#a0c9d6" : "none";
      a.push(`<polygon points="${cn(y)}" fill="${o.color || "none"}" fill-opacity="0.24"
        stroke="${h}" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
    }
  }
  for (const { faction: c, edges: o } of r.values()) {
    const g = e.highlightedFactionId && e.highlightedFactionId !== c.id ? 0.2 : 0.85;
    a.push(`<path d="${[...o.values()].join(" ")}" fill="none" stroke="${Ee(c.color)}" opacity="${g}"
      stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
  }
  return a.join("");
}
const Xi = [
  ["name", "Name"],
  ["color", "Colour", "color"],
  ["description", "Player description", "textarea"],
  ["notes", "GM notes", "textarea"],
  ["fuelMultiplier", "Fuel cost ×", "number"],
  ["timeMultiplier", "Travel time ×", "number"],
  ["extraFuel", "Extra fuel", "number"],
  ["extraHours", "Extra hours", "number"],
  ["blocked", "Travel through sector", "blocked"],
  ["visibility", "Visibility", "visibility"],
  ["factionId", "Controlling faction", "faction"],
  ["encounterChance", "Encounter chance (%)", "number"],
  ["pauseOnEncounter", "Pause travel on encounter", "toggle"],
  ["tableUuid", "Encounter RollTable", "RollTable"],
  ["macroUuid", "Macro", "Macro"],
  ["macroEnabled", "Run macro on arrival", "macro"]
];
function zr(e, t, n) {
  const r = (e === "RollTable" ? game.tables : game.macros).contents.map((c) => [c.uuid, c.folder ? c.folder.name + " / " + c.name : c.name]);
  r.sort((c, o) => c[1].localeCompare(o[1]));
  const a = !!n && !r.some(([c]) => c === n);
  return `<select data-document-picker="${e}" data-sector-value="${t}">
    ${tt([["", "None"], ...r, ["custom", "Other document…"]], a ? "custom" : n)}
    </select><input data-document-uuid="${t}" aria-label="${e} UUID" type="text"
      placeholder="Paste or drop a ${e} UUID" value="${a ? Ee(n) : ""}" ${a ? "required" : "hidden disabled"}>`;
}
function ei(e, t) {
  const n = pt();
  return Xi.map(([s, r, a]) => {
    const c = e[s], o = `data-sector-value="${s}"`, g = a === "visibility" ? [["players", "Players"], ["gm", "GM only"]] : a === "faction" ? [["", "None"], ...t.map((f) => [f.id, f.name])] : a === "blocked" ? [["false", "Allowed"], ["true", "Blocked"]] : a === "macro" || a === "toggle" ? [["false", "Off"], ["true", "Enabled"]] : void 0, y = a === "RollTable" || a === "Macro" ? zr(a, s, String(c)) : a === "color" ? `<span class="gmf-sector-colour">
          <input type="color" data-colour-picker value="${c || "#58d8ff"}" aria-label="Pick sector colour">
          <input type="text" ${o} value="${Ee(c)}" placeholder="None" pattern="#[a-fA-F0-9]{6}" aria-label="Colour hex code">
          <button type="button" data-clear-colour title="Clear colour" aria-label="Clear colour"><i class="fa-solid fa-xmark"></i></button>
        </span>` : g ? `<select ${o}>${tt(g, String(c))}</select>` : a === "textarea" ? `<textarea ${o} rows="2">${Ee(c)}</textarea>` : `<input ${o} type="${a ?? "text"}" value="${Ee(c)}"
        ${a === "number" ? `min="0" max="${s === "encounterChance" ? 100 : 1e12}" step="any"` : ""}>`;
    return `<div class="gmf-sector-field"><label title="Include this property"><input type="checkbox" data-sector-include="${s}"${c !== n[s] ? " checked" : ""} aria-label="Apply ${r}"></label>
      <label>${r}${y}</label></div>`;
  }).join("");
}
function Br(e, t) {
  var H;
  const n = e.querySelector(".gmf-hex-layer"), s = e.querySelector(".gmf-map-stage"), r = e.querySelector(".gmf-map-viewport");
  if (!n || !s || !r) return;
  const { navigation: a, tool: c } = t, { grid: o } = a;
  n.innerHTML = `${t.showGrid ? Dr(o) : ""}${Gr(t)}<g data-hex-highlight></g>`;
  const g = n.querySelector("[data-hex-highlight]"), y = e.querySelector("[data-hex-panel]"), f = e.querySelector("[data-hex-hover]"), h = gn(a, t.player), p = /* @__PURE__ */ new Map();
  let E = "", $ = null;
  function G(F) {
    const D = r.getBoundingClientRect();
    return { x: (F.clientX - D.left) / D.width * 100, y: (F.clientY - D.top) / D.height * 100 };
  }
  function N() {
    g.innerHTML = [...p.values()].map((F) => `<polygon class="gmf-hex-selected" points="${cn(zt(F, o))}"/>`).join("");
  }
  if (y && c === "sector") {
    y.innerHTML = `<h3>Edit sectors</h3><p>Click or drag to select hexes. Shift adds to the selection. Uncheck a setting to clear it. For groups, only checked settings change. Drag with the middle mouse button to pan.</p>
      <output data-hex-result>Choose a hex.</output><form class="gmf-panel-create" data-sector-form>
        <div data-sector-fields>${ei(pt(), t.factions)}</div>
        <button type="submit" disabled>Apply changes</button>
        <button type="button" data-hex-reset disabled>Reset selected sectors</button>
      </form>`;
    const F = y.querySelector("form"), D = () => F.querySelector('[data-sector-value="color"]'), b = (M) => {
      D().value = M, D().dispatchEvent(new Event("input", { bubbles: !0 }));
    };
    F.addEventListener("click", (M) => {
      M.target.closest("[data-clear-colour]") && b("");
    }), F.addEventListener("change", (M) => {
      const T = M.target;
      if (!T.dataset.documentPicker) return;
      const W = T.nextElementSibling;
      W.hidden = W.disabled = T.value !== "custom", W.required = !W.disabled, W.disabled || W.focus(), F.querySelector(`[data-sector-include="${T.dataset.sectorValue}"]`).checked = !0;
    }), F.addEventListener("dragover", (M) => {
      var T;
      (T = M.target.closest(".gmf-sector-field")) != null && T.querySelector("[data-document-picker]") && M.preventDefault();
    }), F.addEventListener("drop", (M) => {
      var Q, Y;
      const T = (Q = M.target.closest(".gmf-sector-field")) == null ? void 0 : Q.querySelector("[data-document-picker]");
      if (!T) return;
      M.preventDefault(), M.stopPropagation();
      let W;
      try {
        W = JSON.parse(((Y = M.dataTransfer) == null ? void 0 : Y.getData("text/plain")) || "");
      } catch {
        return;
      }
      (W == null ? void 0 : W.type) !== T.dataset.documentPicker || typeof W.uuid != "string" || !W.uuid || (T.value = Array.from(T.options).some((ce) => ce.value === W.uuid) ? W.uuid : "custom", T.nextElementSibling.value = W.uuid, T.dispatchEvent(new Event("change", { bubbles: !0 })));
    }), F.addEventListener("input", (M) => {
      const T = M.target;
      if (T.hasAttribute("data-colour-picker")) return b(T.value);
      const W = T.dataset.sectorValue || T.dataset.documentUuid;
      W === "color" && (F.querySelector("[data-colour-picker]").value = /^#[a-f0-9]{6}$/i.test(T.value) ? T.value : "#58d8ff"), W && (F.querySelector(`[data-sector-include="${W}"]`).checked = !0);
    });
    let k = !1;
    const R = async (M) => {
      if (!(k || !p.size)) {
        k = !0;
        try {
          await t.edit([...p.keys()], M);
        } catch (T) {
          console.error("Galaxy Map | Sector save failed", T), y.querySelector("[data-hex-result]").textContent = "The sector changes could not be saved.";
        } finally {
          k = !1;
        }
      }
    };
    F.addEventListener("submit", (M) => {
      M.preventDefault();
      const T = {}, W = pt(), Q = p.size === 1 ? a.sectors[p.keys().next().value] : null;
      for (const [Y, , ce] of Xi) {
        if (!F.querySelector(`[data-sector-include="${Y}"]`).checked) {
          Q && Q[Y] !== W[Y] && (T[Y] = W[Y]);
          continue;
        }
        const de = F.querySelector(`[data-sector-value="${Y}"]`), ye = de.dataset.documentPicker && de.value === "custom" ? de.nextElementSibling.value.trim() : de.value;
        T[Y] = ce === "blocked" || ce === "macro" || ce === "toggle" ? ye === "true" : ye;
      }
      Object.keys(T).length && R(T);
    }), (H = F.querySelector("[data-hex-reset]")) == null || H.addEventListener("click", () => void R(null));
  }
  if (s.addEventListener("pointermove", (F) => {
    const D = G(F);
    if (!Et(D)) {
      f && (f.textContent = ""), E = "";
      return;
    }
    const b = Mt(D, o), k = he(b), R = h[k];
    if (f && k !== E && (t.showGrid || c || R != null && R.name || R != null && R.description || R != null && R.blocked) ? f.textContent = [R == null ? void 0 : R.name, R == null ? void 0 : R.description, (R == null ? void 0 : R.blocked) && "Blocked"].filter(Boolean).join(" · ") : f && k !== E && (f.textContent = ""), E = k, !(!$ || $.id !== F.pointerId || k === he($.last))) {
      for (const M of Mi($.last, b)) p.set(he(M), M);
      $.last = b, N();
    }
  }), s.addEventListener("pointerleave", () => {
    f && (f.textContent = ""), E = "";
  }), !c) return;
  s.addEventListener("click", (F) => {
    F.button !== 0 || F.target.closest("[data-gmf-context-menu]") || F.stopImmediatePropagation();
  }, !0), s.addEventListener("pointerdown", (F) => {
    if (F.button !== 0 || !F.isPrimary || F.target.closest("[data-gmf-context-menu]")) return;
    const D = G(F);
    if (!Et(D)) return;
    F.preventDefault(), F.stopImmediatePropagation();
    const b = Mt(D, o);
    $ = { id: F.pointerId, before: new Map(p), last: b }, F.shiftKey || p.clear(), F.shiftKey && p.has(he(b)) ? p.delete(he(b)) : p.set(he(b), b), s.setPointerCapture(F.pointerId), N();
  }, !0);
  function B(F) {
    if (!$ || $.id !== F.pointerId) return;
    if (F.type !== "pointerup") {
      p.clear();
      for (const [b, k] of $.before) p.set(b, k);
    }
    $ = null, N();
    const D = y.querySelector("[data-sector-fields]");
    if (F.type === "pointerup") {
      const [b] = p.keys(), k = p.size === 1 ? a.sectors[b] : void 0;
      D.innerHTML = ei(k ?? pt(), t.factions);
    }
    y.querySelector("[data-hex-result]").textContent = `${p.size} selected`, y.querySelectorAll("form button[type=submit], [data-hex-reset]").forEach((b) => {
      b.disabled = !p.size;
    });
  }
  s.addEventListener("pointerup", B), s.addEventListener("pointercancel", B), s.addEventListener("lostpointercapture", B);
}
function ti(e, t) {
  return { ...e, sectors: gn(e, t) };
}
function Hr(e, t, n, s, r) {
  const { grid: a } = t.navigation;
  for (const c of e) {
    if (c.waypoints.length) {
      const g = on(c, c.from, c.to);
      c.navigationPoints = g.map((y) => `${y.x},${y.y}`).join(" ");
    }
    if (c.id !== r || !a.enabled && c.calculation === "manual") continue;
    const o = wt(t, c.from, c.to, { routeId: c.id }, { player: s, objects: n });
    c.navigationEstimate = o ? [Lt(o), n && o.hex && "Estimates use saved orbit positions"].filter(Boolean).join(" · ") : "Check the ship settings and look for blocked sectors.";
  }
}
function Ur(e) {
  return e.visibility === "players";
}
function Vr(e, t) {
  return t && e.status === "undiscovered";
}
function ni(e, t, n, s) {
  const r = n ? void 0 : t.get(e.factionId);
  return {
    factionId: (r == null ? void 0 : r.id) ?? "",
    factionName: (r == null ? void 0 : r.name) ?? (n || s ? "" : "Unaffiliated"),
    factionColor: !n && e.iconColor || (r == null ? void 0 : r.color) || "#58d8ff"
  };
}
function Yr(e, t) {
  return t === "planet" ? { station: "station", anomaly: "diamond", ruins: "diamond", unknown: "diamond" }[e] ?? t : t;
}
function Xr(e, { playerMode: t = !1, selectedSystemId: n = null, selectedRouteId: s = null, factionsDisabled: r = !1 } = {}) {
  var H, F, D;
  t = t || !((H = game.user) != null && H.isGM);
  const a = oe(e), c = t ? a.systems.filter(Ur) : a.systems, o = new Set(c.map((b) => b.id)), g = r ? [] : a.factions.filter((b) => !t || b.visibility === "players"), y = new Map(g.filter((b) => b.kind === "major").map((b) => [b.id, b])), f = c.map((b) => {
    const k = Vr(b, t), R = k ? "unknown" : b.type, M = k ? "diamond" : Yr(R, b.iconStyle), T = k ? "" : b.markerImage;
    return {
      ...b,
      navigation: ti(b.navigation, t),
      image: b.image,
      sceneIds: [...b.sceneIds],
      journalId: b.journalId,
      planetPreset: b.planetPreset,
      planetShape: b.planetShape,
      planetTexture: b.planetTexture,
      planetColor: b.planetColor,
      iconStyle: M,
      displayMarkerImage: T,
      hasCustomMarker: !!T,
      displayName: k ? "???" : b.name,
      displayDescription: k ? "Unresolved sensor contact. Details are not available." : b.description,
      displayType: R,
      displayStatus: k ? "undiscovered" : b.status,
      ...ni(b, y, k, r),
      objects: b.objects.filter((W) => !t || Tt(b, W) === "players").map((W) => ({
        ...W,
        ...ni(W, y, k || t && W.status === "undiscovered", r)
      })),
      obscured: k,
      isCurrent: b.id === a.currentSystemId,
      isSelected: b.id === n,
      gmOnly: b.visibility === "gm",
      animatedCelestial: !T && bn.includes(M),
      hasAlert: ["danger", "locked"].includes(k ? "undiscovered" : b.status),
      alertLabel: b.status === "danger" ? "Hazard advisory" : b.status === "locked" ? "Restricted access" : "",
      hasJournal: !!(!k && b.journalId),
      hasScenes: !!(!k && b.sceneIds.length),
      showImage: !!(!k && b.image),
      canInspectSystem: !!Ue({ ...b, obscured: k })
    };
  }), h = f.filter((b) => !b.obscured), p = g.map((b) => {
    const k = h.find((V) => V.id === b.headquartersSystemId), { id: R, name: M, color: T, emblem: W, tagline: Q, type: Y, description: ce, visibility: de, kind: ye, prominence: ve, reputation: je } = b;
    return {
      id: R,
      name: M,
      color: T,
      emblem: W,
      tagline: Q,
      type: Y,
      description: ce,
      visibility: de,
      kind: ye,
      prominence: ve,
      reputation: je,
      prominencePercent: b.prominencePercent,
      reputationPercent: b.reputationPercent,
      systemProminencePercent: Object.fromEntries(h.filter((V) => Object.hasOwn(b.systemProminencePercent, V.id)).map((V) => [V.id, b.systemProminencePercent[V.id]])),
      parentFactionId: y.has(b.parentFactionId) ? b.parentFactionId : "",
      systemProminence: Object.fromEntries(h.filter((V) => Object.hasOwn(b.systemProminence, V.id)).map((V) => [V.id, b.systemProminence[V.id]])),
      gmNotes: t ? void 0 : b.gmNotes,
      headquarters: k ? { id: k.id, name: k.displayName } : null,
      controlledSystems: h.filter((V) => V.factionId === R).map((V) => ({ id: V.id, name: V.displayName }))
    };
  }), E = a.routes.filter((b) => !t || b.visibility === "players").filter((b) => o.has(b.fromSystemId) && o.has(b.toSystemId)).map((b) => {
    const k = f.find((M) => M.id === b.fromSystemId), R = f.find((M) => M.id === b.toSystemId);
    return {
      ...b,
      from: k,
      to: R,
      fromName: (k == null ? void 0 : k.displayName) ?? b.fromSystemId,
      toName: (R == null ? void 0 : R.displayName) ?? b.toSystemId,
      isSelected: b.id === s,
      connectsCurrent: b.fromSystemId === a.currentSystemId || b.toSystemId === a.currentSystemId,
      gmOnly: b.visibility === "gm"
    };
  }), $ = E.find((b) => b.id === s) ?? null, G = $ ? null : f.find((b) => b.id === n) ?? null;
  G && (G.isSelected = !0);
  const N = f.find((b) => b.id === a.currentSystemId) ?? (a.currentLocation.encounter ? null : f[0]) ?? null, B = !a.currentLocation.encounter && G && N && G.id !== N.id ? E.find((b) => b.fromSystemId === N.id && b.toSystemId === G.id || b.toSystemId === N.id && b.fromSystemId === G.id) : null;
  return G && (G.canTravel = !!B, G.travelRouteId = (B == null ? void 0 : B.id) ?? "", G.isCurrent = G.id === (N == null ? void 0 : N.id), G.isDestination = !!(B && !G.isCurrent)), E.forEach((b) => {
    b.isActive = b.isSelected || b.id === (B == null ? void 0 : B.id);
  }), {
    ...a,
    currentLocation: t && a.currentLocation.encounter ? { systemId: a.currentLocation.systemId, objectId: "", encounter: {
      x: a.currentLocation.encounter.x,
      y: a.currentLocation.encounter.y
    } } : a.currentLocation,
    navigation: ti(a.navigation, t),
    systems: f,
    routes: E,
    factions: p,
    selectedSystem: G,
    selectedRoute: $,
    currentSystem: N,
    selectedType: $ ? "route" : G ? "system" : null,
    playerMode: t,
    isGM: ((F = game.user) == null ? void 0 : F.isGM) ?? !1,
    canEdit: ((D = game.user) == null ? void 0 : D.isGM) && !t
  };
}
function Wr(e) {
  var r;
  if (!e) return null;
  const t = oe(e), n = new Map(t.systems.map((a) => [a.id, a])), s = new Map(t.factions.map((a) => [a.id, a]));
  return {
    ...t,
    travelApprovalModeLabel: ((r = dn.find((a) => a.value === t.travelApprovalMode)) == null ? void 0 : r.label) ?? "Unanimous agreement",
    factions: t.factions.map((a) => ({
      ...a,
      systemCount: t.systems.filter((c) => c.factionId === a.id).length
    })),
    systems: t.systems.map((a) => {
      var c;
      return {
        ...a,
        factionName: ((c = s.get(a.factionId)) == null ? void 0 : c.name) ?? "Unaffiliated"
      };
    }),
    routes: [
      ...t.routes.map((a) => {
        var c, o;
        return {
          ...a,
          systemId: "",
          scopeLabel: "Galaxy route",
          fromName: ((c = n.get(a.fromSystemId)) == null ? void 0 : c.name) ?? a.fromSystemId,
          toName: ((o = n.get(a.toSystemId)) == null ? void 0 : o.name) ?? a.toSystemId
        };
      }),
      ...t.systems.flatMap((a) => {
        const c = new Map(a.objects.map((o) => [o.id, o]));
        return a.routes.map((o) => {
          var g, y;
          return {
            ...o,
            systemId: a.id,
            scopeLabel: `Inside ${a.name}`,
            fromName: ((g = c.get(o.fromSystemId)) == null ? void 0 : g.name) ?? o.fromSystemId,
            toName: ((y = c.get(o.toSystemId)) == null ? void 0 : y.name) ?? o.toSystemId
          };
        });
      })
    ]
  };
}
function Jr(e, t, n, s = "") {
  return e ? e.objects.map((r) => {
    var o;
    const a = n && (e.obscured || r.status === "undiscovered"), c = a ? "" : r.markerImage;
    return {
      ...r,
      systemId: e.id,
      displayName: a ? "???" : r.name,
      displayDescription: a ? "Unresolved sensor contact. Details are not available." : r.description,
      displayType: a ? "unknown" : r.kind,
      displayStatus: a ? "undiscovered" : r.status,
      displayMarkerImage: c,
      hasCustomMarker: !!c,
      obscured: a,
      gmOnly: Tt(e, r) === "gm",
      isSelected: r.id === s,
      isCurrent: ((o = t == null ? void 0 : t.currentLocation) == null ? void 0 : o.objectId) === r.id,
      animatedCelestial: !c && bn.includes(r.iconStyle),
      hasJournal: !!(!a && r.journalId),
      hasScenes: !!(!a && r.sceneIds.length),
      showImage: !!(!a && r.image),
      canInspectSystem: !!Ue({ ...r, obscured: a })
    };
  }) : [];
}
function Zr(e, t, n, s = "") {
  const r = new Set(t.map((a) => a.id));
  return e ? (e.routes ?? []).filter((a) => (!n || a.visibility === "players") && r.has(a.fromSystemId) && r.has(a.toSystemId)).map((a) => {
    const c = t.find((g) => g.id === a.fromSystemId), o = t.find((g) => g.id === a.toSystemId);
    return {
      ...a,
      from: c,
      to: o,
      fromName: (c == null ? void 0 : c.displayName) ?? a.fromSystemId,
      toName: (o == null ? void 0 : o.displayName) ?? a.toSystemId,
      isSelected: a.id === s,
      isActive: a.id === s,
      gmOnly: a.visibility === "gm"
    };
  }) : [];
}
function Kr(e) {
  var n, s;
  return (((s = (n = foundry.applications) == null ? void 0 : n.ux) == null ? void 0 : s.TextEditor) ?? globalThis.TextEditor).getDragEventData(e) ?? {};
}
async function Wi(e) {
  var a, c, o, g, y, f, h, p;
  const t = Kr(e), n = globalThis.fromUuid, s = t.uuid && n ? await n(t.uuid) : null;
  if (["Scene", "JournalEntry"].includes(s == null ? void 0 : s.documentName)) return s;
  const r = String(t.sceneId || t.journalId || t.id || "");
  return r ? t.type === "Scene" ? ((c = (a = game.scenes) == null ? void 0 : a.get) == null ? void 0 : c.call(a, r)) ?? null : ["JournalEntry", "Journal"].includes(t.type) ? ((g = (o = game.journal) == null ? void 0 : o.get) == null ? void 0 : g.call(o, r)) ?? null : ((f = (y = game.scenes) == null ? void 0 : y.get) == null ? void 0 : f.call(y, r)) ?? ((p = (h = game.journal) == null ? void 0 : h.get) == null ? void 0 : p.call(h, r)) ?? null : null;
}
async function Qr(e) {
  const t = await Wi(e);
  return (t == null ? void 0 : t.documentName) === "Scene" ? t : null;
}
function ea(e) {
  var we;
  const {
    templateRoot: t,
    getRawMap: n,
    prepareMapForDisplay: s,
    upsertSystem: r,
    upsertObject: a,
    upsertRoute: c,
    editSectors: o,
    upsertFaction: g,
    updateMapMetadata: y,
    deleteFaction: f,
    getTextureGuideMarkup: h,
    activateObjectEditorControls: p,
    revealSystemToPlayers: E,
    revealRouteToPlayers: $,
    hideSystemFromPlayers: G,
    setObjectVisibility: N,
    hideRouteFromPlayers: B,
    deleteSystem: H,
    deleteObject: F,
    deleteRoute: D,
    setCurrentSystem: b,
    setCurrentObject: k,
    requestTravelToSystem: R,
    requestTravelToObject: M,
    exportMap: T,
    initiateGMTravel: W,
    notifyInfo: Q,
    notifyError: Y,
    saveSystemPosition: ce,
    saveObjectPosition: de,
    savePlanetLocation: ye,
    removePlanetLocation: ve,
    unlinkPlanetScene: je,
    clearMapView: V
  } = e;
  return we = class extends Ut() {
    constructor(u = {}) {
      var d, x;
      const l = u.mapId, m = !((d = game.user) != null && d.isGM) || u.playerMode === !0, P = (x = globalThis.window) == null ? void 0 : x.innerWidth, i = P >= 1e3 ? Math.min(1120, P - 340) : 1120;
      super({
        ...u,
        position: { width: i, height: Math.round(i * 760 / 1120), ...u.position },
        id: `galaxy-map-view-${m ? "player" : "gm"}-${l}`
      });
      ie(this, "mapId");
      ie(this, "playerMode");
      ie(this, "selectedSystemId");
      ie(this, "selectedRouteId");
      ie(this, "activeSystemId");
      ie(this, "selectedObjectId");
      ie(this, "zoom");
      ie(this, "_panInsetX", 0);
      ie(this, "_panInsetY", 0);
      ie(this, "panX");
      ie(this, "panY");
      ie(this, "_drag");
      ie(this, "_contextTarget");
      ie(this, "_boundContextClose");
      ie(this, "externalFocus");
      ie(this, "_externalFocusTimeout");
      ie(this, "_pendingFocusZoom");
      ie(this, "showTerritories", !0);
      ie(this, "showGalaxyTerritories", !1);
      ie(this, "selectedFactionId", "");
      ie(this, "showRoutes", !0);
      ie(this, "hexTool", "");
      ie(this, "hexScope", null);
      ie(this, "gridVisibility", /* @__PURE__ */ new Map());
      ie(this, "hardContrast", !1);
      ie(this, "planetSystemId", null);
      ie(this, "planetStatic", !1);
      ie(this, "_planetStaticViewKey", null);
      ie(this, "_planetRenderer", null);
      ie(this, "_planetGeneration", 0);
      ie(this, "_planetReturnFocus", !1);
      ie(this, "_bountyIntelCallout", null);
      ie(this, "_planetLocationCallout", null);
      ie(this, "creationPanel", null);
      ie(this, "factionRegistry", !1);
      ie(this, "factionPanelOpen", !1);
      ie(this, "factionPanelTab", "prominence");
      ie(this, "_selectionTimer", null);
      ie(this, "_worldWidth", 0);
      ie(this, "_worldHeight", 0);
      ie(this, "_orbitLayer", null);
      ie(this, "showOrbits", !0);
      ie(this, "_viewportResizeObserver", null);
      ie(this, "_viewportStage", null);
      ie(this, "_baseWindowHeight", null);
      ie(this, "_inspectorResize");
      this.mapId = l, this.playerMode = m, this.selectedSystemId = u.selectedSystemId ?? null, this.selectedRouteId = u.selectedRouteId ?? null, this.activeSystemId = u.activeSystemId ?? null, this.selectedObjectId = u.selectedObjectId ?? null, this.zoom = 1, this.panX = 0, this.panY = 0, this._drag = null, this._contextTarget = null, this._boundContextClose = null, this.externalFocus = null, this._externalFocusTimeout = null, this._pendingFocusZoom = null;
    }
    get title() {
      const u = n(this.mapId), l = this.playerMode ? "Player View" : "GM View";
      return u ? `${u.title} - ${l}` : `Galaxy Map - ${l}`;
    }
    async _prepareContext(u) {
      var ne, me, Pe, ke, Ae, Ne, ze, Ze, lt, $n, Fn, Rn, jn, Nn, Dn;
      const l = await super._prepareContext(u), m = !Be();
      m && (this.factionPanelOpen = !1, this.factionRegistry = !1, this.selectedFactionId = "", ((ne = this.creationPanel) == null ? void 0 : ne.kind) === "faction" && (this.creationPanel = null));
      const P = n(this.mapId), i = P ? s(P, {
        factionsDisabled: m,
        playerMode: this.playerMode,
        selectedSystemId: this.selectedSystemId,
        selectedRouteId: this.selectedRouteId
      }) : null, d = i == null ? void 0 : i.factions.find((Z) => Z.id === this.selectedFactionId), x = d ? {
        ...d,
        parentName: (me = i == null ? void 0 : i.factions.find((Z) => Z.id === d.parentFactionId)) == null ? void 0 : me.name
      } : null;
      x || (this.selectedFactionId = ""), i != null && i.systems && (i.systems = i.systems.map((Z) => ({
        ...Z,
        displayType: "system",
        animatedCelestial: !1,
        hasCustomMarker: !!Z.displayMarkerImage
      })), i.selectedSystem && (i.selectedSystem = i.systems.find((Z) => Z.id === i.selectedSystem.id) ?? null)), i != null && i.systems && this.externalFocus && (i.systems = i.systems.map((Z) => Z.id === this.externalFocus.systemId ? { ...Z, isExternalFocus: !0, externalFocus: this.externalFocus } : Z), ((Pe = i.selectedSystem) == null ? void 0 : Pe.id) === this.externalFocus.systemId && (i.selectedSystem = i.systems.find((Z) => Z.id === this.externalFocus.systemId))), !this.activeSystemId && this.selectedSystemId && !(i != null && i.selectedSystem) && (this.selectedSystemId = null);
      const S = (i == null ? void 0 : i.systems) ?? [], I = S.find((Z) => Z.id === this.activeSystemId) ?? null;
      I && (i.backgroundImage = I.obscured ? "" : I.backgroundImage || "");
      const j = Jr(I, i, this.playerMode, this.selectedObjectId);
      I && this.selectedObjectId && !j.some((Z) => Z.id === this.selectedObjectId) && (this.selectedObjectId = null);
      const C = j.find((Z) => Z.id === this.selectedObjectId) ?? null, A = Zr(I, j, this.playerMode, this.selectedRouteId), J = A.find((Z) => Z.id === this.selectedRouteId) ?? null, U = j.find((Z) => Z.isCurrent) ?? null, te = C && U && C.id !== U.id ? A.find((Z) => Z.fromSystemId === U.id && Z.toSystemId === C.id || Z.toSystemId === U.id && Z.fromSystemId === C.id) : null;
      C && (C.canTravel = !!te, C.isDestination = !!(te && !C.isCurrent), C.travelRouteId = (te == null ? void 0 : te.id) ?? ""), A.forEach((Z) => {
        Z.isActive = Z.isSelected || Z.id === (te == null ? void 0 : te.id);
      }), I && (i.systems = j, i.routes = A, i.selectedSystem = J ? null : C, i.selectedRoute = J, i.currentSystem = U);
      const K = (ke = I ?? i) == null ? void 0 : ke.navigation, ae = (I == null ? void 0 : I.id) ?? "";
      this.hexScope !== ae && (this.hexScope = ae, this.hexTool = "");
      const le = j.find((Z) => Z.id === this.planetSystemId) ?? (I ? null : i == null ? void 0 : i.systems.find((Z) => Z.id === this.planetSystemId)), se = !this.playerMode || (P == null ? void 0 : P.visibility) === "players" ? Ue(le) : null;
      se || (this.planetSystemId = null);
      const Se = I && !se && j.some((Z) => {
        var qe;
        return (qe = Z.orbits) == null ? void 0 : qe.length;
      }) ? jt(
        j,
        new Set(j.filter((Z) => Z.obscured).map((Z) => Z.id))
      ) : null, be = le && se ? `${le.id}:${se.preset}` : null;
      be !== this._planetStaticViewKey && (this._planetStaticViewKey = be, this.planetStatic = !!(be && $s(se == null ? void 0 : se.preset)));
      const xe = le && se ? this._preparePlanetLocations(le, se.shape) : [], v = le ?? C, L = !!((Ae = game.user) != null && Ae.isGM && !this.playerMode && I && v), _ = ((v == null ? void 0 : v.sceneIds) ?? []).map((Z) => {
        var qe, nt;
        return (nt = (qe = game.scenes) == null ? void 0 : qe.get) == null ? void 0 : nt.call(qe, Z);
      }).filter((Z) => {
        var qe, nt;
        return Z && (((qe = game.user) == null ? void 0 : qe.isGM) || ((nt = Z.testUserPermission) == null ? void 0 : nt.call(Z, game.user, "OBSERVER")));
      }).map((Z) => ({ id: Z.id, uuid: Z.uuid, name: Z.name || "Linked Scene" })), w = v != null && v.journalId ? (ze = (Ne = game.journal) == null ? void 0 : Ne.get) == null ? void 0 : ze.call(Ne, v.journalId) : null, q = w && ((Ze = game.user) != null && Ze.isGM || (lt = w.testUserPermission) != null && lt.call(w, game.user, "OBSERVER")) ? { id: w.id, uuid: w.uuid, name: w.name || "Linked Journal" } : null, O = this.creationPanel ? {
        ...this.creationPanel,
        ...this.creationPanel.data,
        kind: this.creationPanel.kind,
        entityKind: ($n = this.creationPanel.data) == null ? void 0 : $n.kind,
        factionScale: (Fn = this.creationPanel.data) == null ? void 0 : Fn.kind,
        isSystem: this.creationPanel.kind === "system",
        isEntity: this.creationPanel.kind === "entity",
        isRoute: this.creationPanel.kind === "route",
        isFaction: this.creationPanel.kind === "faction",
        isMap: this.creationPanel.kind === "map",
        hasSpatialSettings: ["map", "system", "entity"].includes(this.creationPanel.kind),
        mapTitle: (Rn = this.creationPanel.data) == null ? void 0 : Rn.title,
        title: this.creationPanel.kind === "map" ? "Edit Galaxy" : `${this.creationPanel.editId ? "Edit" : "Create"} ${{ system: "System", entity: "Location", route: "Route", faction: "Faction" }[this.creationPanel.kind]}`,
        submitLabel: this.creationPanel.editId ? "Save changes" : "Create",
        systemOptions: (I ? j : (i == null ? void 0 : i.systems) ?? []).map((Z) => ({ id: Z.id, name: Z.displayName || Z.name })),
        orbitOptions: this.creationPanel.kind === "entity" ? j.flatMap((Z) => (Z.orbits ?? []).flatMap((qe, nt) => {
          const Ms = { centerId: Z.id, orbitId: qe.id };
          if (!mn(j, this.creationPanel.editId, Ms)) return [];
          const qt = this.creationPanel.data.orbit;
          return [{
            value: JSON.stringify([Z.id, qe.id]),
            label: `${Z.name} · Orbit ${nt + 1} (${qe.radius}%)`,
            selected: (qt == null ? void 0 : qt.centerId) === Z.id && qt.orbitId === qe.id
          }];
        })) : [],
        missingFaction: !!(this.creationPanel.data.factionId && !(i != null && i.factions.some((Z) => Z.id === this.creationPanel.data.factionId))),
        missingHeadquarters: !!(this.creationPanel.data.headquartersSystemId && !S.some((Z) => Z.id === this.creationPanel.data.headquartersSystemId)),
        headquartersOptions: this.creationPanel.kind === "faction" ? S.map((Z) => ({ id: Z.id, name: Z.name })) : [],
        factionOptions: ((i == null ? void 0 : i.factions) ?? []).filter((Z) => Z.kind === "major").map((Z) => ({ id: Z.id, name: Z.name })),
        parentFactionOptions: ((i == null ? void 0 : i.factions) ?? []).filter((Z) => Z.kind === "major" && Z.id !== this.creationPanel.editId)
      } : null, X = !!(K != null && K.grid.enabled && !se && (!this.playerMode || !(I != null && I.obscured)));
      X || (this.hexTool = "");
      const z = X && (!this.playerMode || K.grid.playersShow), ee = z && (this.gridVisibility.get(ae) ?? !0), re = O || this.factionPanelOpen || this.factionRegistry ? "" : this.hexTool;
      i && Hr(
        i.routes,
        I ?? i,
        I ? j : void 0,
        this.playerMode,
        (jn = i.selectedRoute) == null ? void 0 : jn.id
      );
      const ue = this.factionPanelOpen && !se && !O && !this.factionRegistry, fe = !m && (I ? this.showTerritories : this.showGalaxyTerritories), Te = dr(K, (i == null ? void 0 : i.factions) ?? []), Me = !se && !O && !this.factionRegistry && (x == null ? void 0 : x.kind) === "major" ? x.id : void 0, Le = ue && !x && i ? this._prepareFactionPanel(i, I) : null;
      return {
        ...l,
        immersiveLabel: i != null && i.canEdit && ((Nn = e.immersive) != null && Nn.find(this.mapId, I == null ? void 0 : I.id)) ? "Open Immersive Scene" : "Create Immersive Scene",
        map: i,
        factionsDisabled: m,
        factionDossier: x,
        showFactionPanel: ue,
        factionPanel: Le,
        highlightedFactionId: Me,
        systemView: !!(I && !se),
        activeSystem: I,
        selectedObject: C,
        planetView: !!se,
        planetSystem: le,
        planetAppearance: se,
        planetLocations: xe,
        hasPlanetLocations: xe.length > 0,
        canPlacePlanetLocations: L,
        linkedPlanetScenes: _,
        linkedPlanetJournal: q,
        creationPanel: O,
        factionRegistry: this.factionRegistry,
        appearanceGuideMarkup: O != null && O.isEntity ? h(O.planetShape || "sphere") : "",
        encounter: ((Dn = i == null ? void 0 : i.currentLocation) == null ? void 0 : Dn.systemId) === ae ? i.currentLocation.encounter : null,
        hexEnabled: X,
        hexTool: re,
        canShowGrid: z,
        showGrid: ee,
        hexAspect: X ? K.grid.aspect : null,
        hexLayerSettings: X ? {
          navigation: K,
          systemId: ae,
          player: this.playerMode,
          tool: re,
          showGrid: ee,
          showTerritories: fe && Te,
          highlightedFactionId: Me,
          factions: i.factions
        } : null,
        showInspector: !!(re || Le || O || this.factionRegistry || x || se || i != null && i.selectedSystem || i != null && i.selectedRoute),
        territories: fe && i && !se && !Te ? zi(i.systems, i.factions, { cluster: !I }) : [],
        showTerritories: fe,
        showRoutes: this.showRoutes,
        orbitLayout: Se,
        hasOrbits: !!(Se != null && Se.rings.length),
        showOrbits: this.showOrbits,
        hardContrast: this.hardContrast,
        mapId: this.mapId,
        playerMode: this.playerMode,
        zoomPercent: Math.round(this.zoom * 100),
        panX: this.panX,
        panY: this.panY,
        zoom: this.zoom,
        missingMap: !P
      };
    }
    _prepareFactionPanel(u, l) {
      var A;
      const m = this.factionPanelTab === "reputation", P = m ? "reputation" : "prominence", { showLabels: i, showPercentages: d } = Jn(P), x = an(P);
      m || x.unshift({ id: "Unrated", label: "Unrated" });
      const S = /* @__PURE__ */ new Map();
      for (const J of u.factions) {
        const U = S.get(J.parentFactionId) ?? [];
        U.push(J), S.set(J.parentFactionId, U);
      }
      const I = (l == null ? void 0 : l.id) ?? "", j = !!((A = game.user) != null && A.isGM && (m || !(l != null && l.obscured))), C = (S.get("") ?? []).flatMap((J) => [J, ...S.get(J.id) ?? []]).map((J) => {
        var ae;
        const U = m ? J.reputation : I ? J.systemProminence[I] ?? "Unrated" : J.prominence, te = ((ae = x.find((le) => le.id === U)) == null ? void 0 : ae.label) ?? "Unrated", K = m ? J.reputationPercent : I ? J.systemProminencePercent[I] : J.prominencePercent;
        return { ...J, ratingId: U, value: te, percentage: K, hasPercentage: It(K) };
      });
      return {
        reputation: m,
        scale: P,
        title: gt[P].title,
        showLabels: i,
        showPercentages: d,
        choices: x,
        systemId: I,
        scope: (l == null ? void 0 : l.displayName) ?? u.title,
        canEdit: j,
        canManage: u.canEdit,
        showRatingControls: j && (i || u.canEdit),
        rows: C
      };
    }
    async _saveFactionPercentage(u, l, m, P) {
      var j;
      const i = P ? "reputation" : "prominence";
      if (!((j = game.user) != null && j.isGM) || !Be() || !Jn(i).showPercentages) return;
      if (m !== null && !It(m)) {
        Y(`Enter a whole ${i} percentage from 0 to 100.`);
        return;
      }
      const d = n(this.mapId);
      if (!d) return;
      const x = oe(d), S = x.factions.find((C) => C.id === u);
      if (!S || !P && l && !x.systems.some((C) => C.id === l)) {
        Y("The faction or system is no longer on this map.");
        return;
      }
      let I = P ? { reputationPercent: m } : { prominencePercent: m };
      !P && l && (I = { systemProminencePercent: m === null ? Object.fromEntries(Object.entries(S.systemProminencePercent).filter(([A]) => A !== l)) : { ...S.systemProminencePercent, [l]: m } });
      try {
        await g(this.mapId, { id: u, ...I });
      } catch (C) {
        console.error(`Galaxy Map failed to save faction ${i} percentage`, C), Y(`Could not save the ${i} percentage.`);
      }
    }
    async _saveFactionStanding(u, l, m, P) {
      var I;
      if (!((I = game.user) != null && I.isGM) || !Be()) return !1;
      const i = P ? "reputation" : "prominence";
      if ((P || l !== "Unrated") && !an(i).some((j) => j.id === l))
        return Y(`That ${i} rating is no longer available.`), !1;
      const d = n(this.mapId);
      if (!d) return !1;
      const x = oe(d).factions.find((j) => j.id === u);
      if (!x)
        return Y("That faction is no longer on this map."), !1;
      const S = P ? { reputation: l } : m ? { systemProminence: { ...x.systemProminence, [m]: l } } : { prominence: l };
      try {
        return !!await g(this.mapId, { id: u, ...S });
      } catch (j) {
        console.error("Galaxy Map failed to save faction standing", j), Y("Could not save the faction change.");
      }
      return !1;
    }
    _onRender(u, l) {
      var P, i, d, x, S, I, j;
      (P = this._orbitLayer) == null || P.dispose(), this._orbitLayer = null, (i = this._bountyIntelCallout) == null || i.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), super._onRender(u, l);
      const m = this.element;
      if (m) {
        this._attachPartListeners("main", m, l), (d = m.querySelector("[data-action=immersive]")) == null || d.addEventListener("click", () => e.immersive.open(this.mapId, this.activeSystemId || "", this)), (x = this._inspectorResize) == null || x.abort(), this._inspectorResize = new AbortController(), (S = window.addEventListener) == null || S.call(window, "resize", () => this._positionInspector(), { signal: this._inspectorResize.signal }), this._positionInspector(!0), this._observeViewport(m);
        const C = m.querySelector(".gmf-map-viewport");
        if (C && u.hasOrbits && (this._orbitLayer = Mr(C, u.orbitLayout, {
          members: u.map.systems,
          factions: u.map.factions
        })), u.hexLayerSettings) {
          const A = u.hexLayerSettings;
          Br(m, {
            ...A,
            edit: (J, U) => o(this.mapId, A.systemId, Ye(A.navigation.grid), J, U)
          });
        }
        if (this._applyViewportTransform(m), this._mountBountyIntelCallout(m), this.externalFocus && this._pendingFocusZoom !== null) {
          const A = oe(n(this.mapId)).systems.find((J) => J.id === this.externalFocus.systemId);
          A && this._centerOnSystem(A, m, this._pendingFocusZoom), this._pendingFocusZoom = null;
        }
        (I = e.immersive) == null || I.setPlanetView(this, !!u.planetView), u.planetView ? this._mountPlanetRenderer(m, u.planetAppearance) : this._planetReturnFocus && ((j = m.querySelector("[data-action='inspect-system']")) == null || j.focus(), this._planetReturnFocus = !1);
      }
    }
    _attachPartListeners(u, l, m) {
      var j, C, A, J, U, te, K, ae, le, se, Se, be, xe, v, L, _, w, q, O, X, z, ee, re, ue, fe, Te, Me, Le;
      const P = (j = l.matches) != null && j.call(l, ".gmf-map-stage") ? l : (C = l.querySelector) == null ? void 0 : C.call(l, ".gmf-map-stage, .gmf-planet-stage");
      if ((P == null ? void 0 : P.dataset.gmfMapBound) === "true") return;
      P && (P.dataset.gmfMapBound = "true");
      const i = (A = P == null ? void 0 : P.matches) != null && A.call(P, ".gmf-map-stage") ? P : null;
      super._attachPartListeners(u, l, m), Ht(this, l), this._attachPlanetListeners(l), this._attachCreationPanel(l);
      const d = l.querySelector(".gmf-object-appearance-panel");
      d && (p(d), this._attachAppearancePreview(l)), (J = l.querySelector("[data-action='toggle-territories']")) == null || J.addEventListener("click", () => {
        this.activeSystemId ? this.showTerritories = !this.showTerritories : this.showGalaxyTerritories = !this.showGalaxyTerritories, this.render({ force: !0 });
      }), (U = l.querySelector("[data-action='toggle-faction-panel']")) == null || U.addEventListener("click", () => {
        this.factionPanelOpen = !this.factionPanelOpen, this.factionRegistry = !1, this.selectedFactionId = "", this.render({ force: !0 });
      }), l.querySelectorAll("[data-faction-panel-tab]").forEach((ne) => {
        ne.addEventListener("click", () => {
          this.factionPanelTab = ne.dataset.factionPanelTab ?? "prominence", this.render({ force: !0 });
        });
      });
      const x = l.querySelectorAll("[data-faction-rating]"), S = l.querySelectorAll(
        "[data-faction-rating], [data-faction-percentage] button[type='submit']"
      );
      x.forEach((ne) => {
        ne.addEventListener("click", async () => {
          const me = ne.closest("[data-faction-standing]"), Pe = ne.dataset.factionRating;
          if (!me || !Pe || ne.disabled) return;
          if (ne.getAttribute("aria-pressed") === "true") {
            me.open = !1;
            return;
          }
          const { factionStanding: ke = "", prominenceSystemId: Ae = "", reputation: Ne } = me.dataset;
          S.forEach((ze) => {
            ze.disabled = !0;
          });
          try {
            await this._saveFactionStanding(ke, Pe, Ae, Ne === "true") && (me.open = !1);
          } finally {
            S.forEach((ze) => {
              ze.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-faction-percentage]").forEach((ne) => {
        const me = ne.querySelector('input[type="number"]'), Pe = ne.querySelector('button[type="submit"]');
        !me || !Pe || ne.addEventListener("submit", async (ke) => {
          if (ke.preventDefault(), Pe.disabled || !ne.reportValidity()) return;
          const Ae = me.value === "" ? null : me.valueAsNumber, { factionPercentage: Ne = "", prominenceSystemId: ze = "", reputation: Ze } = ne.dataset;
          S.forEach((lt) => {
            lt.disabled = !0;
          });
          try {
            await this._saveFactionPercentage(Ne, ze, Ae, Ze === "true");
          } finally {
            S.forEach((lt) => {
              lt.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-inspect-faction]").forEach((ne) => {
        ne.addEventListener("click", () => {
          this._selectionTimer && clearTimeout(this._selectionTimer), this.selectedFactionId = ne.dataset.inspectFaction ?? "", this.render({ force: !0 });
        });
      }), (te = l.querySelector("[data-action='clear-faction']")) == null || te.addEventListener("click", () => {
        this.selectedFactionId = "", this.render({ force: !0 });
      }), (K = l.querySelector("[data-action='toggle-routes']")) == null || K.addEventListener("click", () => {
        this.showRoutes = !this.showRoutes, this.render({ force: !0 });
      }), (ae = l.querySelector("[data-action='toggle-orbits']")) == null || ae.addEventListener("click", () => {
        this.showOrbits = !this.showOrbits, this.render({ force: !0 });
      }), (le = l.querySelector("[data-action='add-route']")) == null || le.addEventListener("click", () => {
        const ne = this.activeSystemId ? this.selectedObjectId : this.selectedSystemId;
        ne && this._openCreationPanel("route", { fromSystemId: ne });
      }), (se = l.querySelector("[data-action='edit-orbits']")) == null || se.addEventListener("click", () => {
        var ne;
        !this.playerMode && ((ne = game.user) != null && ne.isGM) && this.selectedObjectId && this._openEditPanel("entity", this.selectedObjectId, !0);
      }), (Se = l.querySelector("[data-action='continue-travel']")) == null || Se.addEventListener("click", () => e.continueTravel(this.mapId)), (be = l.querySelector("[data-action='toggle-hex-grid']")) == null || be.addEventListener("click", (ne) => {
        const me = ne.currentTarget;
        this.gridVisibility.set(this.activeSystemId ?? "", me.getAttribute("aria-pressed") !== "true"), this.render({ force: !0 });
      }), l.querySelectorAll("[data-hex-tool]").forEach((ne) => {
        ne.addEventListener("click", () => {
          var Pe;
          const me = ne.dataset.hexTool;
          me === "sector" && (this.playerMode || !((Pe = game.user) != null && Pe.isGM)) || (this.hexTool = this.hexTool === me ? "" : me, this.creationPanel = null, this.factionPanelOpen = !1, this.factionRegistry = !1, this.render({ force: !0 }));
        });
      }), (xe = l.querySelector("[data-action='edit-current-layer']")) == null || xe.addEventListener("click", () => {
        var ne;
        !((ne = game.user) != null && ne.isGM) || this.playerMode || (this.activeSystemId ? this._openEditPanel("system", this.activeSystemId) : this._openCreationPanel("map", oe(n(this.mapId)), this.mapId));
      }), (v = l.querySelector("[data-action='toggle-hard-contrast']")) == null || v.addEventListener("click", (ne) => {
        var Pe;
        this.hardContrast = !this.hardContrast;
        const me = (Pe = l.matches) != null && Pe.call(l, ".gmf-galaxy") ? l : l.querySelector(".gmf-galaxy");
        me == null || me.classList.toggle("is-hard-contrast", this.hardContrast), ne.currentTarget.setAttribute("aria-pressed", String(this.hardContrast));
      }), l.querySelectorAll(".gmf-system[data-system-id]").forEach((ne) => {
        var me, Pe;
        ne.addEventListener("click", (ke) => {
          if (ne.dataset.dragged === "true") {
            ne.dataset.dragged = "false";
            return;
          }
          ke.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = globalThis.setTimeout(() => {
            this.selectedFactionId = "", this.activeSystemId ? this.selectedObjectId = ne.dataset.systemId : this.selectedSystemId = ne.dataset.systemId, this.selectedRouteId = null, this.render({ force: !0 });
          }, 180);
        }), ne.addEventListener("dblclick", (ke) => {
          var Ne;
          ke.preventDefault(), ke.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
          const Ae = ne.dataset.systemId;
          if (this.selectedFactionId = "", this.selectedRouteId = null, this.creationPanel = null, this.activeSystemId) {
            this.selectedObjectId = Ae;
            const ze = (Ne = oe(n(this.mapId)).systems.find((Ze) => Ze.id === this.activeSystemId)) == null ? void 0 : Ne.objects.find((Ze) => Ze.id === Ae);
            Ue(ze) && (this.planetSystemId = Ae);
          } else
            this.selectedSystemId = Ae, this.activeSystemId = Ae, this.selectedObjectId = null;
          this.render({ force: !0 });
        }), !this.playerMode && ((me = game.user) != null && me.isGM) && ((Pe = ne.querySelector("[data-resize-marker]")) == null || Pe.addEventListener("pointerdown", (ke) => this._startMarkerResize(ke, ne)), ne.addEventListener("pointerdown", (ke) => this._startSystemDrag(ke, l, ne)));
      }), this._mountBountyIntelCallout(l), l.querySelectorAll("[data-route-id]").forEach((ne) => {
        ne.addEventListener("click", (me) => {
          var Pe;
          if (me.stopPropagation(), this.selectedFactionId = "", this.selectedRouteId = ne.dataset.routeId, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, !this.playerMode && ((Pe = game.user) != null && Pe.isGM)) {
            this._openEditPanel("route", ne.dataset.routeId);
            return;
          }
          this.render({ force: !0 });
        });
      }), i == null || i.addEventListener("wheel", (ne) => this._onWheelZoom(ne, l), { passive: !1 }), i == null || i.addEventListener("pointerdown", (ne) => this._startPan(ne, l)), i == null || i.addEventListener("contextmenu", (ne) => this._openContextMenu(ne, l), { capture: !0 }), l.querySelectorAll("[data-context-action]").forEach((ne) => {
        ne.addEventListener("click", (me) => this._handleContextAction(me, l));
      }), (L = l.querySelector("[data-action='open-journal']")) == null || L.addEventListener("click", () => this._openLinkedJournal()), (_ = l.querySelector("[data-action='edit-system']")) == null || _.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._openEditPanel("entity", this.selectedObjectId) : this.selectedSystemId && this._openEditPanel("system", this.selectedSystemId);
      }), (w = l.querySelector("[data-action='open-system']")) == null || w.addEventListener("click", () => {
        this.selectedSystemId && (this.activeSystemId = this.selectedSystemId, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 }));
      }), (q = l.querySelector("[data-action='navigate-up']")) == null || q.addEventListener("click", () => {
        if (this.creationPanel = null, this.planetSystemId)
          this._disposePlanetRenderer(), this.planetSystemId = null, this._planetReturnFocus = !0;
        else if (this.activeSystemId)
          this.activeSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null;
        else return;
        this.render({ force: !0 });
      }), (O = l.querySelector("[data-action='reveal-system']")) == null || O.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? N(this.mapId, this.activeSystemId, this.selectedObjectId, "players") : this.selectedSystemId && E(this.mapId, this.selectedSystemId);
      }), (X = l.querySelector("[data-action='hide-system']")) == null || X.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? N(this.mapId, this.activeSystemId, this.selectedObjectId, "gm") : this.selectedSystemId && G(this.mapId, this.selectedSystemId, !0);
      }), (z = l.querySelector("[data-action='delete-system']")) == null || z.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._confirmDeleteObject(this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && this._confirmDeleteSystem(this.selectedSystemId);
      }), (ee = l.querySelector("[data-action='set-current-system']")) == null || ee.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? k(this.mapId, this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && b(this.mapId, this.selectedSystemId);
      }), (re = l.querySelector("[data-action='travel-to-system']")) == null || re.addEventListener("click", () => {
        this.selectedSystemId && (this.playerMode ? R(this.mapId, this.selectedSystemId) : this._travelToSystem(this.selectedSystemId, l));
      }), (ue = l.querySelector("[data-action='travel-to-object']")) == null || ue.addEventListener("click", () => {
        !this.activeSystemId || !this.selectedObjectId || (this.playerMode ? M(this.mapId, this.activeSystemId, this.selectedObjectId) : this._travelToObject(this.activeSystemId, this.selectedObjectId, l));
      }), (fe = l.querySelector("[data-action='edit-route']")) == null || fe.addEventListener("click", () => {
        this.selectedRouteId && this._openEditPanel("route", this.selectedRouteId);
      }), (Te = l.querySelector("[data-action='reveal-route']")) == null || Te.addEventListener("click", () => {
        this.selectedRouteId && $(this.mapId, this.selectedRouteId, this.activeSystemId ?? "");
      }), (Me = l.querySelector("[data-action='hide-route']")) == null || Me.addEventListener("click", () => {
        this.selectedRouteId && B(this.mapId, this.selectedRouteId, !0, this.activeSystemId ?? "");
      }), (Le = l.querySelector("[data-action='delete-route']")) == null || Le.addEventListener("click", () => {
        this.selectedRouteId && this._confirmDeleteRoute(this.selectedRouteId);
      });
    }
    _applyViewportTransform(u, l = !0, m) {
      var J, U, te, K;
      const P = u.querySelector(".gmf-map-stage");
      if (!P || P !== this._viewportStage || !P.isConnected || !((J = this.element) != null && J.contains(P))) return;
      const i = u.querySelector(".gmf-map-viewport");
      if (!i) return;
      const d = m ?? P.getBoundingClientRect();
      if (!m || !this._worldWidth || !this._worldHeight) {
        const ae = i.querySelector(".gmf-map-background");
        ae && (this.zoom = Math.max(1, this.zoom));
        const le = ae != null && ae.naturalWidth && (ae != null && ae.naturalHeight) ? ae.naturalWidth / ae.naturalHeight : null;
        le ? this._adjustWindowToBackground(P, le) : ae || this._adjustWindowToBackground(P, null);
        const se = Number((U = i.dataset) == null ? void 0 : U.hexAspect) || le, Se = d.width / Math.max(1, d.height);
        se && se > Se ? (this._worldWidth = d.width, this._worldHeight = d.width / se) : se ? (this._worldHeight = d.height, this._worldWidth = d.height * se) : (this._worldWidth = d.width, this._worldHeight = d.height), i.style.width = `${this._worldWidth}px`, i.style.height = `${this._worldHeight}px`, (te = this._orbitLayer) == null || te.setAspect(this._worldWidth / this._worldHeight), ae && ae.dataset.gmfWorldImageBound !== "true" && (ae.dataset.gmfWorldImageBound = "true", ae.addEventListener("load", () => this._applyViewportTransform(u), { once: !0 }));
      }
      const x = this._worldWidth * this.zoom, S = this._worldHeight * this.zoom, I = Math.max(0, (d.width - x) / 2), j = Math.max(0, (d.height - S) / 2), C = Math.min(96, d.width * 0.22, d.height * 0.22), A = (ae, le, se, Se = 0) => {
        const be = l ? se - Se : 0;
        return Ie(ae + be, Math.min(le, 0) + se - C, se + C);
      };
      if (this.panX = A(this.panX, d.width - x, I, this._panInsetX), this.panY = A(this.panY, d.height - S, j, this._panInsetY), this._panInsetX = I, this._panInsetY = j, Nr(i, d.width, d.height, x, S, this.panX, this.panY), i.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`, i.dataset && i.dataset.gmfZoom !== String(this.zoom)) {
        i.dataset.gmfZoom = String(this.zoom);
        const ae = String(1 / this.zoom);
        i.querySelectorAll(".gmf-waypoint, .gmf-encounter").forEach((le) => {
          le.style.setProperty("--gmf-inverse-zoom", ae);
        });
      }
      (K = u.querySelector("[data-zoom-label]")) == null || K.replaceChildren(`${Math.round(this.zoom * 100)}%`);
    }
    setPosition(u = {}) {
      var m;
      const l = (m = super.setPosition) == null ? void 0 : m.call(this, u);
      return this._positionInspector(), l;
    }
    _positionInspector(u = !1) {
      const l = this.element, m = l == null ? void 0 : l.querySelector(".gmf-galaxy");
      if (!l || !(m != null && m.querySelector(".gmf-galaxy__content--inspector > .gmf-system-panel"))) return;
      const { left: P, right: i, width: d } = l.getBoundingClientRect(), S = (parseFloat(getComputedStyle(m).getPropertyValue("--gmf-inspector-width")) || 300) + 18, I = document.documentElement.clientWidth;
      i + S <= I ? m.dataset.inspectorSide = "right" : P >= S ? m.dataset.inspectorSide = "left" : u && d + S + 6 <= I ? this.setPosition({ left: Math.max(6, I - d - S) }) : m.dataset.inspectorSide = "below";
    }
    _adjustWindowToBackground(u, l) {
      const m = u.closest(".window-app, .application, .app");
      if (!m || !this.setPosition) return;
      const P = m.getBoundingClientRect();
      if (!l) {
        this._baseWindowHeight && Math.abs(P.height - this._baseWindowHeight) > 2 && this.setPosition({ height: Math.min(this._baseWindowHeight, window.innerHeight - 24) }), this._baseWindowHeight = null;
        return;
      }
      this._baseWindowHeight ?? (this._baseWindowHeight = P.height);
      const i = u.getBoundingClientRect(), d = Ie(i.width / l, 240, window.innerHeight - 96);
      if (Math.abs(i.height - d) <= 2) return;
      const x = Ie(P.height + d - i.height, 320, window.innerHeight - 24);
      this.setPosition({ height: Math.round(x) });
    }
    _observeViewport(u) {
      var m;
      (m = this._viewportResizeObserver) == null || m.disconnect();
      const l = u.querySelector(".gmf-map-stage");
      this._viewportStage = l, l && (this._viewportResizeObserver = new ResizeObserver(() => this._applyViewportTransform(u)), this._viewportResizeObserver.observe(l));
    }
    _setZoom(u, l) {
      const m = l.querySelector(".gmf-map-background") ? 1 : Xt;
      this.zoom = Ie(u, m, Wt), this._applyViewportTransform(l);
    }
    _mountBountyIntelCallout(u) {
      var P;
      if (this._bountyIntelCallout || u.querySelector(".gmf-intel-callout")) return;
      const l = (P = u.matches) != null && P.call(u, ".gmf-map-stage") ? u : u.querySelector(".gmf-map-stage"), m = u;
      !l || !m.querySelector("[data-intel-layer]") || (this._bountyIntelCallout = Ir({
        root: m,
        stage: l,
        resolveItems: (i) => {
          var S;
          const d = oe(n(this.mapId)), x = this.activeSystemId ? (S = d.systems.find((I) => I.id === this.activeSystemId)) == null ? void 0 : S.objects.find((I) => I.id === i) : d.systems.find((I) => I.id === i);
          return x ? pr(x) : [];
        },
        onOpen: (i) => hr(i)
      }));
    }
    _attachPlanetListeners(u) {
      var l, m, P, i, d, x;
      (l = u.querySelector("[data-action='inspect-system']")) == null || l.addEventListener("click", () => {
        var I, j;
        const S = n(this.mapId);
        if (!(this.playerMode && (S == null ? void 0 : S.visibility) !== "players")) {
          if (this.activeSystemId) {
            const A = (I = oe(S).systems.find((J) => J.id === this.activeSystemId)) == null ? void 0 : I.objects.find((J) => J.id === this.selectedObjectId);
            if (!Ue(A)) return;
            this.planetSystemId = this.selectedObjectId;
          } else {
            this.activeSystemId = this.selectedSystemId;
            const C = oe(S);
            this.selectedObjectId = ((j = C.systems.find((A) => A.id === this.activeSystemId)) == null ? void 0 : j.primaryObjectId) ?? null, this.planetSystemId = this.selectedObjectId;
          }
          this.render({ force: !0 });
        }
      }), (m = u.querySelector("[data-action='planet-pause']")) == null || m.addEventListener("click", () => {
        var S;
        return (S = this._planetRenderer) == null ? void 0 : S.setPaused(!this._planetRenderer.paused);
      }), (P = u.querySelector("[data-action='planet-zoom-in']")) == null || P.addEventListener("click", () => {
        var S;
        return (S = this._planetRenderer) == null ? void 0 : S.zoom(-0.25);
      }), (i = u.querySelector("[data-action='planet-zoom-out']")) == null || i.addEventListener("click", () => {
        var S;
        return (S = this._planetRenderer) == null ? void 0 : S.zoom(0.25);
      }), (d = u.querySelector("[data-action='planet-reset']")) == null || d.addEventListener("click", () => {
        var S;
        return (S = this._planetRenderer) == null ? void 0 : S.reset();
      }), (x = u.querySelector("[data-action='planet-static']")) == null || x.addEventListener("click", () => {
        this.planetStatic = !this.planetStatic, this.render({ force: !0 });
      }), this._attachPlanetLocationList(u), this._attachLinkedContentDrop(u);
    }
    _getPlanetObject() {
      var l;
      return ((l = oe(n(this.mapId)).systems.find((m) => m.id === this.activeSystemId)) == null ? void 0 : l.objects.find((m) => m.id === this.planetSystemId)) ?? null;
    }
    _preparePlanetLocations(u, l) {
      return ((u == null ? void 0 : u.planetLocations) ?? []).filter((m) => m.shape === l).map((m) => {
        var d, x, S, I, j, C;
        const P = (x = (d = game.scenes) == null ? void 0 : d.get) == null ? void 0 : x.call(d, m.sceneId), i = !!(P && ((S = game.user) != null && S.isGM || (I = P.testUserPermission) != null && I.call(P, game.user, "OBSERVER")));
        return {
          ...m,
          name: P ? i || (j = game.user) != null && j.isGM ? P.name || "Linked Scene" : "Restricted location" : "Missing linked scene",
          accessible: i,
          missing: !P,
          canRemove: !!((C = game.user) != null && C.isGM && !this.playerMode)
        };
      });
    }
    _getPlanetLocationItem(u) {
      var m;
      const l = this._getPlanetObject();
      return this._preparePlanetLocations(l, (m = Ue(l)) == null ? void 0 : m.shape).find((P) => P.id === u) ?? null;
    }
    _attachPlanetLocationList(u) {
      var P;
      const l = this.element ?? u;
      u.querySelectorAll("[data-planet-scene-drag]").forEach((i) => i.addEventListener("dragstart", (d) => {
        d.dataTransfer && (d.dataTransfer.setData("text/plain", JSON.stringify({ type: "Scene", id: i.dataset.planetSceneDrag, uuid: i.dataset.planetSceneUuid })), d.dataTransfer.effectAllowed = "link");
      })), u.querySelectorAll("[data-unlink-planet-scene]").forEach((i) => i.addEventListener("click", async (d) => {
        var j, C, A;
        d.preventDefault(), d.stopPropagation();
        const x = i.dataset.unlinkPlanetScene ?? "", S = this.planetSystemId || this.selectedObjectId;
        if (!x || !this.activeSystemId || !S) return;
        const I = ((A = (C = (j = game.scenes) == null ? void 0 : j.get) == null ? void 0 : C.call(j, x)) == null ? void 0 : A.name) || "Scene";
        await je(this.mapId, this.activeSystemId, S, x) && Q(`${I} unlinked from this location.`);
      })), u.querySelectorAll("[data-open-linked-scene]").forEach((i) => i.addEventListener("click", () => {
        var x, S, I;
        const d = (S = (x = game.scenes) == null ? void 0 : x.get) == null ? void 0 : S.call(x, i.dataset.openLinkedScene ?? "");
        d != null && d.view ? d.view() : (I = d == null ? void 0 : d.sheet) == null || I.render(!0);
      })), u.querySelectorAll("[data-open-planet-location]").forEach((i) => i.addEventListener("click", () => this._openPlanetLocation(i.dataset.openPlanetLocation ?? ""))), u.querySelectorAll("[data-remove-planet-location]").forEach((i) => i.addEventListener("click", () => this._removePlanetLocation(i.dataset.removePlanetLocation ?? "", u))), u.querySelectorAll("[data-planet-location-drag]").forEach((i) => {
        i.addEventListener("dragstart", (d) => {
          var S;
          if (!d.dataTransfer) return;
          const x = i.dataset.planetLocationDrag ?? "";
          d.dataTransfer.setData("application/x-gmf-surface-location", x), d.dataTransfer.setData("text/plain", JSON.stringify({ type: "GalaxySurfaceLocation", locationId: x })), d.dataTransfer.effectAllowed = "move", (S = l.querySelector("[data-planet-location-trash]")) == null || S.classList.add("is-armed");
        }), i.addEventListener("dragend", () => {
          var d;
          return (d = l.querySelector("[data-planet-location-trash]")) == null ? void 0 : d.classList.remove("is-armed", "is-dragover");
        });
      });
      const m = l.querySelector("[data-planet-location-trash]");
      (m == null ? void 0 : m.dataset.gmfTrashBound) !== "true" && (m && (m.dataset.gmfTrashBound = "true"), m == null || m.addEventListener("dragover", (i) => {
        var d;
        (d = i.dataTransfer) != null && d.types.includes("application/x-gmf-surface-location") && (i.preventDefault(), i.dataTransfer.dropEffect = "move", m.classList.add("is-dragover"));
      }), m == null || m.addEventListener("dragleave", () => m.classList.remove("is-dragover")), m == null || m.addEventListener("drop", (i) => {
        var x;
        i.preventDefault();
        const d = ((x = i.dataTransfer) == null ? void 0 : x.getData("application/x-gmf-surface-location")) ?? "";
        m.classList.remove("is-armed", "is-dragover"), d && this._removePlanetLocation(d, u);
      })), (P = u.querySelector("[data-clear-planet-locations]")) == null || P.addEventListener("click", () => this._clearPlanetLocations(u));
    }
    _attachLinkedContentDrop(u) {
      var m, P;
      const l = u.querySelector("[data-linked-content-drop]");
      !l || !((m = game.user) != null && m.isGM) || this.playerMode || (l.addEventListener("dragover", (i) => {
        i.preventDefault(), i.dataTransfer && (i.dataTransfer.dropEffect = "link"), l.classList.add("is-document-dragover");
      }), l.addEventListener("dragleave", (i) => {
        l.contains(i.relatedTarget) || l.classList.remove("is-document-dragover");
      }), l.addEventListener("drop", async (i) => {
        var I;
        i.preventDefault(), i.stopPropagation(), l.classList.remove("is-document-dragover");
        const d = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !d) return;
        const x = await Wi(i), S = (I = oe(n(this.mapId)).systems.find((j) => j.id === this.activeSystemId)) == null ? void 0 : I.objects.find((j) => j.id === d);
        if (!x || !S) {
          Y("Drop a Foundry Scene or Journal here.");
          return;
        }
        if (x.documentName === "Scene") {
          const j = [.../* @__PURE__ */ new Set([...S.sceneIds ?? [], x.id])];
          await a(this.mapId, this.activeSystemId, { ...S, sceneIds: j }), Q(`${x.name || "Scene"} linked to ${S.name}.`);
        } else if (x.documentName === "JournalEntry")
          await a(this.mapId, this.activeSystemId, { ...S, journalId: x.id }), Q(`${x.name || "Journal"} linked to ${S.name}.`);
        else {
          Y("Drop a Foundry Scene or Journal here.");
          return;
        }
      }), (P = u.querySelector("[data-unlink-linked-journal]")) == null || P.addEventListener("click", async (i) => {
        var S;
        i.preventDefault(), i.stopPropagation();
        const d = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !d) return;
        const x = (S = oe(n(this.mapId)).systems.find((I) => I.id === this.activeSystemId)) == null ? void 0 : S.objects.find((I) => I.id === d);
        x && await a(this.mapId, this.activeSystemId, { ...x, journalId: "" });
      }));
    }
    _openPlanetLocation(u) {
      var P, i, d;
      const l = this._getPlanetLocationItem(u), m = l ? (i = (P = game.scenes) == null ? void 0 : P.get) == null ? void 0 : i.call(P, l.sceneId) : null;
      if (!l || !m || !l.accessible) {
        Y(l != null && l.missing ? "That location is unavailable." : "You do not have permission to view that scene.");
        return;
      }
      m.view ? m.view() : (d = m.sheet) == null || d.render(!0);
    }
    async _removePlanetLocation(u, l) {
      var P;
      if (!((P = game.user) != null && P.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const m = this._getPlanetLocationItem(u);
      !m || !await ve(this.mapId, this.activeSystemId, this.planetSystemId, u) || (this._syncPlanetLocations(l), Q(`${m.name} removed from the surface.`));
    }
    async _clearPlanetLocations(u) {
      var P, i;
      if (!((P = game.user) != null && P.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const l = this._getPlanetObject(), m = this._preparePlanetLocations(l, (i = Ue(l)) == null ? void 0 : i.shape);
      for (const d of m) await ve(this.mapId, this.activeSystemId, this.planetSystemId, d.id);
      this._syncPlanetLocations(u), m.length && Q(`Cleared ${m.length} surface location${m.length === 1 ? "" : "s"}.`);
    }
    async _placePlanetLocation(u, l, m) {
      var x;
      if (!((x = game.user) != null && x.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const P = await Qr(u);
      if (!P) {
        Y("Drop a Foundry Scene onto the 3D surface.");
        return;
      }
      const i = this._getPlanetObject();
      if (!(i != null && i.sceneIds.includes(P.id))) {
        Y(`Link ${P.name || "this scene"} to the object before placing it on the surface.`);
        return;
      }
      await ye(this.mapId, this.activeSystemId, this.planetSystemId, { ...l, sceneId: P.id }) && (this._syncPlanetLocations(m), Q(`${P.name || "Scene"} placed on the ${l.shape}. Drag it again to move it.`));
    }
    _syncPlanetLocations(u) {
      var d, x, S;
      const l = this.element ?? u, m = this._getPlanetObject(), P = this._preparePlanetLocations(m, (d = Ue(m)) == null ? void 0 : d.shape);
      (x = this._planetRenderer) == null || x.setLocations((m == null ? void 0 : m.planetLocations) ?? []);
      const i = l.querySelector("[data-planet-location-list]");
      i && (i.innerHTML = P.length ? P.map((I) => `
        <div class="gmf-planet-location-row ${I.accessible ? "" : "is-restricted"}" ${I.canRemove ? `draggable="true" data-planet-location-drag="${Ee(I.id)}" title="Drag to the trash bin to remove"` : ""}>
          <button type="button" data-open-planet-location="${Ee(I.id)}" ${I.accessible ? "" : "disabled"}><i class="fa-solid ${I.accessible ? "fa-location-dot" : "fa-lock"}"></i><span>${Ee(I.name)}</span></button>
          ${I.canRemove ? `<button type="button" data-remove-planet-location="${Ee(I.id)}" title="Remove location" aria-label="Remove ${Ee(I.name)}"><i class="fa-solid fa-trash"></i></button>` : ""}
        </div>`).join("") : '<p class="gmf-planet-locations__empty">No surface locations placed.</p>', this._attachPlanetLocationList(i), (S = l.querySelector("[data-planet-location-removal]")) == null || S.toggleAttribute("hidden", P.length === 0));
    }
    refreshPlanetLocations(u, l) {
      this.activeSystemId !== u || this.planetSystemId !== l || this.element && this._syncPlanetLocations(this.element);
    }
    async focusSystem(u, l = {}) {
      var C;
      const m = oe(n(this.mapId));
      if (!m.systems.find((A) => A.id === u)) return !1;
      const i = s(m, {
        playerMode: this.playerMode,
        selectedSystemId: u,
        selectedRouteId: null
      });
      if (!((C = i == null ? void 0 : i.systems) != null && C.some((A) => A.id === u))) return !1;
      const d = String(l.focusId || u).slice(0, 80), x = ["distress", "warning", "objective", "custom"].includes(l.kind) ? l.kind : "custom", S = /^#[0-9a-f]{6}$/i.test(l.color ?? "") ? l.color : x === "distress" ? "#ff5c7a" : "#58d8ff", I = Ie(Number(l.duration) || 0, 0, 6e5), j = Ie(Number(l.zoom) || 1.45, Xt, Wt);
      return this.externalFocus = {
        id: d,
        systemId: u,
        kind: x,
        color: S,
        label: String(l.label || (x === "distress" ? "Distress signal" : "Signal located")).slice(0, 120)
      }, this.selectedFactionId = "", this.selectedSystemId = u, this.planetSystemId = null, this.selectedRouteId = null, this._pendingFocusZoom = j, this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, await this.render({ force: !0 }), this.bringToFront(), I > 0 && (this._externalFocusTimeout = globalThis.setTimeout(() => {
        var A;
        ((A = this.externalFocus) == null ? void 0 : A.id) === d && this.clearSystemFocus(d);
      }, I)), !0;
    }
    async focusLocation(u, l = "", m = {}) {
      const i = oe(n(this.mapId)).systems.find((x) => x.id === u), d = (i == null ? void 0 : i.objects.find((x) => x.id === l)) ?? (i == null ? void 0 : i.objects.find((x) => x.id === i.primaryObjectId));
      return !i || !d || this.playerMode && (i.visibility !== "players" || Tt(i, d) !== "players") ? !1 : (this.selectedFactionId = "", this.activeSystemId = i.id, this.selectedSystemId = i.id, this.selectedObjectId = d.id, this.selectedRouteId = null, this.planetSystemId = m.detail === !0 && Ue(d) ? d.id : null, await this.render({ force: !0 }), this.bringToFront(), !0);
    }
    clearSystemFocus(u = "") {
      return !this.externalFocus || u && this.externalFocus.id !== u ? !1 : (this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, this._pendingFocusZoom = null, this.externalFocus = null, this.rendered && this.render({ force: !0 }), !0);
    }
    _centerOnSystem(u, l, m) {
      const P = l.querySelector(".gmf-map-stage");
      if (!P) return;
      const i = P.getBoundingClientRect();
      this.zoom = m, this.panX = i.width / 2 - Number(u.x) / 100 * this._worldWidth * m, this.panY = i.height / 2 - Number(u.y) / 100 * this._worldHeight * m, this._applyViewportTransform(l, !1);
    }
    _onWheelZoom(u, l) {
      u.preventDefault();
      const m = l.querySelector(".gmf-map-stage");
      if (!m) return;
      const P = m.getBoundingClientRect(), i = this.zoom, d = l.querySelector(".gmf-map-background") ? 1 : Xt, x = Ie(i * Math.exp(-u.deltaY * 15e-4), d, Wt), S = u.clientX - P.left, I = u.clientY - P.top, j = (S - this.panX) / i, C = (I - this.panY) / i;
      this.zoom = x, this.panX = S - j * x, this.panY = I - C * x, this._applyViewportTransform(l, !1, P);
    }
    _startPan(u, l) {
      var J;
      const m = ((J = this.creationPanel) == null ? void 0 : J.kind) === "route", P = (this.hexTool || m) && u.button === 1;
      if (u.button !== 0 && !P || !P && u.target.closest("[data-system-id], [data-route-id], button, input")) return;
      u.preventDefault();
      const i = u.clientX, d = u.clientY, x = this.panX, S = this.panY, I = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      let j = !1;
      const C = (U) => {
        j = j || Math.abs(U.clientX - i) > 3 || Math.abs(U.clientY - d) > 3, this.panX = x + U.clientX - i, this.panY = S + U.clientY - d, this._applyViewportTransform(l, !0, I);
      }, A = () => {
        window.removeEventListener("pointermove", C), window.removeEventListener("pointerup", A), window.removeEventListener("pointercancel", A), !(this.hexTool || m) && (j || (this.selectedFactionId = "", this.selectedRouteId = null, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, this.render({ force: !0 })));
      };
      window.addEventListener("pointermove", C), window.addEventListener("pointerup", A, { once: !0 }), window.addEventListener("pointercancel", A, { once: !0 });
    }
    _startSystemDrag(u, l, m) {
      var ae;
      if (u.button !== 0) return;
      u.preventDefault(), u.stopPropagation(), (ae = m.setPointerCapture) == null || ae.call(m, u.pointerId);
      const P = u.clientX, i = u.clientY, d = this._orbitLayer, x = m.dataset.systemId, S = this.activeSystemId;
      let I = this._pointerToMapPercent(u, l), j = !1, C = null;
      const A = Array.from(l.querySelectorAll(`[data-route-from="${m.dataset.systemId}"]`)), J = Array.from(l.querySelectorAll(`[data-route-to="${m.dataset.systemId}"]`)), U = () => {
        d ? d.previewDrag(x, I) : (m.style.left = `${I.x}%`, m.style.top = `${I.y}%`, this._updateConnectedRoutes(A, J, I.x, I.y));
      }, te = (le) => {
        const se = Math.abs(le.clientX - P), Se = Math.abs(le.clientY - i);
        !j && se <= 4 && Se <= 4 || (j = !0, m.classList.add("is-dragging"), I = this._pointerToMapPercent(le, l), m.dataset.dragged = "true", !C && (C = requestAnimationFrame(() => {
          C = null, U();
        })));
      }, K = async (le) => {
        if (C && cancelAnimationFrame(C), m.classList.remove("is-dragging"), window.removeEventListener("pointermove", te), window.removeEventListener("pointerup", K), window.removeEventListener("pointercancel", K), (le == null ? void 0 : le.type) === "pointercancel") {
          m.dataset.dragged = "false", d ? d.cancelDrag() : j && this.render({ force: !0 });
          return;
        }
        if (!(m.isConnected === !1 || S !== this.activeSystemId) && j) {
          U();
          const se = d == null ? void 0 : d.finishDrag(x, I);
          if (S)
            try {
              await de(this.mapId, S, x, I.x, I.y, se) || this.render({ force: !0 });
            } catch {
              d == null || d.cancelDrag(), Y("Could not save the location position."), this.render({ force: !0 });
            }
          else await ce(this.mapId, m.dataset.systemId, I.x, I.y);
        }
      };
      window.addEventListener("pointermove", te), window.addEventListener("pointerup", K, { once: !0 }), window.addEventListener("pointercancel", K, { once: !0 });
    }
    _startMarkerResize(u, l) {
      var C;
      if (u.button !== 0) return;
      u.preventDefault(), u.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
      const m = Ie(Number(l.dataset.iconSize) || 28, 18, 56), P = l.getBoundingClientRect(), i = P.left + P.width / 2, d = P.top + P.height / 2, x = Math.hypot(u.clientX - i, u.clientY - d);
      let S = m;
      l.dataset.dragged = "true", l.classList.add("is-resizing"), (C = l.setPointerCapture) == null || C.call(l, u.pointerId);
      const I = (A) => {
        const J = Math.hypot(A.clientX - i, A.clientY - d);
        S = Ie(Math.round(m + (J - x) / Math.max(this.zoom, 0.01)), 18, 56), l.dataset.iconSize = String(S), l.style.setProperty("--gmf-system-size", `${S}px`);
      }, j = async () => {
        if (l.classList.remove("is-resizing"), window.removeEventListener("pointermove", I), window.removeEventListener("pointerup", j), window.removeEventListener("pointercancel", j), globalThis.setTimeout(() => {
          l.dataset.dragged = "false";
        }, 0), S !== m)
          if (this.activeSystemId) {
            const A = oe(n(this.mapId)).systems.find((U) => U.id === this.activeSystemId), J = A == null ? void 0 : A.objects.find((U) => U.id === l.dataset.systemId);
            J && await a(this.mapId, this.activeSystemId, { ...J, iconSize: S });
          } else
            await r(this.mapId, { id: l.dataset.systemId, iconSize: S });
      };
      window.addEventListener("pointermove", I), window.addEventListener("pointerup", j, { once: !0 }), window.addEventListener("pointercancel", j, { once: !0 });
    }
    _pointerToMapPercent(u, l) {
      const P = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      return {
        x: Ie((u.clientX - P.left - this.panX) / this.zoom / this._worldWidth * 100, 0, 100),
        y: Ie((u.clientY - P.top - this.panY) / this.zoom / this._worldHeight * 100, 0, 100)
      };
    }
    _updateConnectedRoutes(u, l, m, P) {
      const i = (d, x) => {
        const S = d.getAttribute("points");
        if (S) {
          const I = S.trim().split(/\s+/);
          I[x === 1 ? 0 : I.length - 1] = `${m},${P}`, d.setAttribute("points", I.join(" "));
        } else
          d.setAttribute("x" + x, String(m)), d.setAttribute("y" + x, String(P));
      };
      u.forEach((d) => i(d, 1)), l.forEach((d) => i(d, 2));
    }
    _openContextMenu(u, l) {
      var te;
      if (!((te = game.user) != null && te.isGM) || this.playerMode || u.target.closest(".gmf-context-menu, .gmf-waypoint")) return;
      u.preventDefault(), u.stopPropagation();
      const m = u.target.closest("[data-route-id]"), P = u.target.closest("[data-system-id]"), i = this._pointerToMapPercent(u, l);
      this._contextTarget = m ? { type: "route", id: m.dataset.routeId, position: i } : P ? { type: "system", id: P.dataset.systemId, position: i } : { type: "stage", id: null, position: i };
      const d = l.querySelector("[data-gmf-context-menu]");
      if (!d) return;
      d.querySelectorAll("[data-context-show]").forEach((K) => {
        K.hidden = K.dataset.contextShow !== this._contextTarget.type;
      }), d.hidden = !1;
      const x = d.offsetWidth || 184, S = d.offsetHeight || 260, j = l.querySelector(".gmf-map-stage").getBoundingClientRect(), C = u.clientX - j.left, A = u.clientY - j.top, J = Math.max(4, j.width - x - 4), U = Math.max(4, j.height - S - 4);
      d.style.left = `${Ie(C, 4, J)}px`, d.style.top = `${Ie(A, 4, U)}px`, this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = () => this._hideContextMenu(l), globalThis.setTimeout(() => document.addEventListener("click", this._boundContextClose, { once: !0 }), 0);
    }
    _hideContextMenu(u = null) {
      const l = u ?? this.element ?? null, m = l == null ? void 0 : l.querySelector("[data-gmf-context-menu]");
      m && (m.hidden = !0), this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = null;
    }
    async _handleContextAction(u, l) {
      u.preventDefault(), u.stopPropagation();
      const m = u.currentTarget.dataset.contextAction, P = this._contextTarget;
      this._hideContextMenu(l), P && (m === "add-system" ? this._openCreationPanel("system", { x: P.position.x, y: P.position.y }) : m === "add-entity" ? this.activeSystemId && this._openCreationPanel("entity", { x: P.position.x, y: P.position.y }) : m === "manage-factions" ? (this.creationPanel = null, this.factionRegistry = !0, this.render({ force: !0 })) : m === "add-faction" ? this._openCreationPanel("faction") : m === "edit-map-details" ? this._openCreationPanel("map", oe(n(this.mapId)), this.mapId) : m === "export-map" ? T(this.mapId) : m === "edit-system" ? this._openEditPanel("system", P.id) : m === "edit-entity" ? this.activeSystemId && this._openEditPanel("entity", P.id) : m === "add-route-from-marker" ? this._openCreationPanel("route", { fromSystemId: P.id }) : m === "reveal-system" ? await E(this.mapId, P.id) : m === "hide-system" ? await G(this.mapId, P.id, !0) : m === "delete-system" ? await this._confirmDeleteSystem(P.id) : m === "reveal-entity" ? this.activeSystemId && await N(this.mapId, this.activeSystemId, P.id, "players") : m === "hide-entity" ? this.activeSystemId && await N(this.mapId, this.activeSystemId, P.id, "gm") : m === "delete-entity" ? this.activeSystemId && await this._confirmDeleteObject(this.activeSystemId, P.id) : m === "edit-route" ? this._openEditPanel("route", P.id) : m === "reveal-route" ? await $(this.mapId, P.id, this.activeSystemId ?? "") : m === "hide-route" ? await B(this.mapId, P.id, !0, this.activeSystemId ?? "") : m === "delete-route" && await this._confirmDeleteRoute(P.id));
    }
    async _confirmDeleteSystem(u) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, rt) && await H(this.mapId, u);
    }
    async _confirmDeleteObject(u, l) {
      await Dialog.confirm({ title: "Delete Location", content: "<p>Delete this location and its linked content?</p>" }) && (await F(this.mapId, u, l), this.selectedObjectId = null);
    }
    _openCreationPanel(u, l = {}, m = null) {
      var S, I, j, C;
      if (!((S = game.user) != null && S.isGM) || this.playerMode) return;
      const P = oe(n(this.mapId)), i = this.activeSystemId ? ((I = P.systems.find((A) => A.id === this.activeSystemId)) == null ? void 0 : I.objects) ?? [] : P.systems;
      if (u === "route" && i.length < 2) {
        Y(this.activeSystemId ? "Create at least two locations before adding a route." : "Create at least two systems before adding a route.");
        return;
      }
      const d = l.fromSystemId || ((j = i[0]) == null ? void 0 : j.id) || "", x = u === "map" ? { title: "Galaxy Map", subtitle: "", description: "", backgroundImage: "", visibility: "players", travelApprovalMode: "unanimous" } : u === "system" ? { name: "New System", status: "known", visibility: "gm", description: "", markerImage: "", backgroundImage: "" } : u === "entity" ? {
        name: "New Location",
        kind: "planet",
        status: "known",
        visibility: "inherit",
        factionId: "",
        description: "",
        notes: "",
        iconStyle: "planet",
        iconColor: "#58d8ff",
        markerImage: "",
        planetPreset: "ice",
        planetShape: "sphere",
        planetFinish: "smooth",
        planetColor: "#58d8ff",
        planetTexture: "",
        image: ""
      } : u === "route" ? { type: "safe", visibility: "gm", travelTime: "", fuelCost: 0, notes: "" } : { name: "New Faction", color: "#58d8ff", visibility: "gm", description: "" };
      if (this.hexTool = "", this.creationPanel = {
        kind: u,
        editId: m,
        data: {
          ...x,
          ...di(),
          ...Dt({}, u === "system"),
          ...l,
          x: Number.isFinite(Number(l.x)) ? Number(l.x) : 50,
          y: Number.isFinite(Number(l.y)) ? Number(l.y) : 50,
          fromSystemId: d,
          toSystemId: l.toSystemId || ((C = i.find((A) => A.id !== d)) == null ? void 0 : C.id) || ""
        }
      }, this.factionRegistry = !1, u === "faction" && this.selectedFactionId === m) {
        this.render({ force: !0 });
        return;
      }
      this.selectedFactionId = "", this.selectedSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 });
    }
    _openEditPanel(u, l, m = !1) {
      var d, x;
      const P = oe(n(this.mapId)), i = u === "system" ? P.systems.find((S) => S.id === l) : u === "entity" ? (d = P.systems.find((S) => S.id === this.activeSystemId)) == null ? void 0 : d.objects.find((S) => S.id === l) : u === "route" ? this.activeSystemId ? (x = P.systems.find((S) => S.id === this.activeSystemId)) == null ? void 0 : x.routes.find((S) => S.id === l) : P.routes.find((S) => S.id === l) : P.factions.find((S) => S.id === l);
      i && this._openCreationPanel(u, m ? { ...i, showOrbitEditor: m } : i, l);
    }
    openEditor(u, l = {}) {
      var m;
      return !((m = game.user) != null && m.isGM) || this.playerMode || u === "faction" && !Be() ? !1 : (this._disposePlanetRenderer(), this.planetSystemId = null, u === "entity" ? (this.activeSystemId = l.systemId || this.activeSystemId, this.selectedSystemId = this.activeSystemId) : u === "route" ? this.activeSystemId = l.systemId || null : ["map", "system", "faction"].includes(u) && (this.activeSystemId = null), u === "map" ? this._openCreationPanel("map", oe(n(this.mapId)), this.mapId) : l.id ? this._openEditPanel(u, l.id) : this._openCreationPanel(u, l.defaults || {}), !0);
    }
    _attachCreationPanel(u) {
      var x, S, I, j, C, A, J;
      (x = u.querySelector("[data-action='delete-edited-route']")) == null || x.addEventListener("click", () => {
        var te;
        const U = this.creationPanel;
        (te = game.user) != null && te.isGM && !this.playerMode && (U == null ? void 0 : U.kind) === "route" && U.editId && this._confirmDeleteRoute(U.editId, U);
      }), (S = u.querySelector("[data-action='cancel-panel-create']")) == null || S.addEventListener("click", () => {
        this.creationPanel = null, this.render({ force: !0 });
      }), (I = u.querySelector("[data-action='close-faction-registry']")) == null || I.addEventListener("click", () => {
        this.factionRegistry = !1, this.render({ force: !0 });
      }), (j = u.querySelector("[data-action='add-inline-faction']")) == null || j.addEventListener("click", () => this._openCreationPanel("faction")), u.querySelectorAll("[data-edit-inline-faction]").forEach((U) => {
        U.addEventListener("click", () => this._openEditPanel("faction", U.dataset.editInlineFaction || ""));
      }), u.querySelectorAll("[data-delete-inline-faction]").forEach((U) => {
        U.addEventListener("click", async () => {
          await Dialog.confirm({ title: "Delete Faction", content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>" }, rt) && (await f(this.mapId, U.dataset.deleteInlineFaction), this.factionRegistry = !0, this.render({ force: !0 }));
        });
      });
      const l = u.querySelector("[data-panel-create-form]");
      if (!l) return;
      const m = l.querySelector('select[name="kind"]'), P = l.querySelector('select[name="parentFactionId"]');
      m && P && m.addEventListener("change", () => {
        P.disabled = m.value !== "minor";
      }), Gi(l);
      const i = Er(l, ((C = this.creationPanel) == null ? void 0 : C.data) ?? {}), d = Ar(l, ((A = this.creationPanel) == null ? void 0 : A.data) ?? {});
      if (l.dataset.createKind === "route") {
        const U = oe(n(this.mapId)), te = this.activeSystemId ? U.systems.find((K) => K.id === this.activeSystemId) : U;
        Fr(l, ((J = this.creationPanel) == null ? void 0 : J.data) ?? {}, te, (te == null ? void 0 : te.objects) ?? U.systems, !!this.activeSystemId, u);
      }
      l.addEventListener("submit", async (U) => {
        U.preventDefault();
        const te = l.dataset.createKind || "", K = Object.fromEntries(new FormData(l).entries());
        u.querySelectorAll('[form="gmf-panel-editor-form"][name]').forEach((xe) => {
          xe instanceof HTMLInputElement && ["checkbox", "radio"].includes(xe.type) && !xe.checked || (K[xe.name] = xe.value);
        }), te === "entity" && (Object.assign(K, i == null ? void 0 : i()), K.markerImage = K.useCustomMarker === "true" ? K.markerImage ?? "" : "", delete K.useCustomMarker);
        const ae = Number(K.x), le = Number(K.y), se = this.creationPanel, Se = (se == null ? void 0 : se.data) ?? {};
        if (se != null && se.editId && (K.id = se.editId), d && !await d(K) || !l.isConnected) return;
        if (te === "route") {
          const xe = St(K.routeWaypoints ?? "");
          if (!xe) {
            Y("Enter up to 32 waypoint pairs between 0 and 100.");
            return;
          }
          K.waypoints = xe, delete K.routeWaypoints;
        }
        this.creationPanel = null;
        let be = null;
        if (te === "map") be = await y(this.mapId, { ...Se, ...K });
        else if (te === "system")
          delete K.x, delete K.y, be = await r(this.mapId, se != null && se.editId ? K : { ...K, x: ae, y: le });
        else if (te === "entity" && this.activeSystemId) {
          const { orbit: xe, orbits: v, ...L } = Se;
          if (be = await a(this.mapId, this.activeSystemId, { ...L, ...K, x: ae, y: le }), !be) {
            this.creationPanel = se;
            return;
          }
        } else if (te === "route") {
          if (!K.fromSystemId || !K.toSystemId || K.fromSystemId === K.toSystemId) {
            Y(`Choose two different ${this.activeSystemId ? "locations" : "systems"} for the route.`), this._openCreationPanel("route", { ...Se, ...K }, (se == null ? void 0 : se.editId) ?? null);
            return;
          }
          be = await c(this.mapId, { ...Se, ...K }, this.activeSystemId ?? "");
        } else te === "faction" && (delete K.x, delete K.y, be = await g(this.mapId, K), this.factionRegistry = !!(be && !this.selectedFactionId && !this.factionPanelOpen));
        !be && ["map", "system", "faction", "route"].includes(te) && (this.creationPanel = { ...se, data: { ...Se, ...K } }), be != null && be.id && (te === "system" && (this.selectedSystemId = be.id), te === "entity" && (this.selectedObjectId = be.id), te === "route" && (this.selectedRouteId = be.id, this.showRoutes = !0)), this.render({ force: !0 });
      }), globalThis.setTimeout(() => {
        var U;
        return (U = l.querySelector("[autofocus]")) == null ? void 0 : U.focus();
      }, 0);
    }
    _attachAppearancePreview(u) {
      const l = u.querySelector("[data-panel-marker-preview-system]"), m = u.querySelector("[data-panel-marker-preview-icon]"), P = u.querySelector("[data-panel-marker-preview-label]");
      if (!l) return;
      let i = 0;
      const d = ["name", "kind", "status", "iconStyle", "iconColor", "markerImage"].map((S) => u.querySelector(`[name="${S}"]`)), x = async () => {
        const S = (U, te) => {
          var K;
          return ((K = u.querySelector(`[name="${U}"]`)) == null ? void 0 : K.value) || te;
        }, I = S("kind", "planet"), j = S("status", "known"), C = S("iconStyle", I), A = S("markerImage", "").trim();
        l.className = `gmf-system gmf-system--${I} gmf-icon--${C} gmf-status--${j}${A ? " has-custom-marker" : ""}`, l.style.setProperty("--gmf-faction-color", S("iconColor", "#58d8ff")), l.style.setProperty("--gmf-system-size", "42px"), P && (P.textContent = S("name", "New Location"));
        const J = ++i;
        if (m && A) {
          const U = document.createElement("img");
          U.className = "gmf-custom-marker__image", U.src = A, U.alt = "", U.draggable = !1, m.replaceChildren(U);
        } else if (m && bn.includes(C)) {
          const U = await globalThis.renderTemplate(`${t}/celestial-icon.hbs`, { system: { iconStyle: C } });
          J === i && (m.innerHTML = U);
        } else m && (m.innerHTML = '<span class="gmf-system__core"></span>');
      };
      d.forEach((S) => {
        S == null || S.addEventListener("input", x), S == null || S.addEventListener("change", x);
      }), x();
    }
    async _confirmDeleteRoute(u, l) {
      const m = this.activeSystemId ?? "";
      if (!await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, rt)) return;
      await D(this.mapId, u, m) && l && this.creationPanel === l && (this.creationPanel = null, this.render({ force: !0 }));
    }
    _submitHexTravel(u, l, m) {
      return this.playerMode ? u ? M(this.mapId, u, l, m) : R(this.mapId, l, m) : W(this.mapId, u, l, m);
    }
    async _travelToSystem(u, l) {
      return this._submitHexTravel("", u);
    }
    async _travelToObject(u, l, m) {
      return this._submitHexTravel(u, l);
    }
    _animateShipTravel(u, l, m, P) {
      var S, I;
      const i = ut(), d = ((S = this._orbitLayer) == null ? void 0 : S.position(u.id, i)) ?? u, x = ((I = this._orbitLayer) == null ? void 0 : I.position(l.id, i + Nt)) ?? l;
      return xr(d, x, m, P);
    }
    getOrbitGeometry(u) {
      return this.playerMode || this.activeSystemId !== u || !this._orbitLayer ? null : { aspect: this._orbitLayer.aspect, motion: this._orbitLayer.motion };
    }
    _openLinkedJournal() {
      var m, P;
      const u = this._getSelectedRawSystem();
      if (!(u != null && u.journalId)) return;
      const l = (m = game.journal) == null ? void 0 : m.get(u.journalId);
      if (!l) {
        Y(`Journal "${u.journalId}" was not found.`);
        return;
      }
      (P = l.sheet) == null || P.render(!0);
    }
    _getSelectedRawSystem() {
      var l;
      const u = oe(n(this.mapId));
      return this.activeSystemId ? ((l = u.systems.find((m) => m.id === this.activeSystemId)) == null ? void 0 : l.objects.find((m) => m.id === this.selectedObjectId)) ?? null : u.systems.find((m) => m.id === this.selectedSystemId) ?? null;
    }
    async close(u = {}) {
      var l, m, P, i, d;
      return (l = this._inspectorResize) == null || l.abort(), (m = this._orbitLayer) == null || m.dispose(), this._orbitLayer = null, this._viewportStage = null, (P = this._bountyIntelCallout) == null || P.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), this._hideContextMenu(), this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, (i = this._viewportResizeObserver) == null || i.disconnect(), this._viewportResizeObserver = null, (d = e.immersive) == null || d.setPlanetView(this, !1), V(this), super.close(u);
    }
    _disposePlanetRenderer() {
      var u, l;
      this._planetGeneration++, (u = this._planetLocationCallout) == null || u.dispose(), this._planetLocationCallout = null, (l = this._planetRenderer) == null || l.dispose(), this._planetRenderer = null;
    }
    _setPlanetFallback(u, l) {
      const m = u.querySelector(".gmf-planet-fallback");
      m && (m.style.backgroundImage = l.texture ? `url(${JSON.stringify(l.texture)})` : "none", m.style.backgroundColor = l.color);
      const P = u.querySelector("[data-planet-canvas]");
      P && (P.dataset.planetShape = l.shape, P.dataset.planetPreset = l.preset);
      const i = u.querySelector(".gmf-planet-stage");
      i == null || i.style.setProperty("--gmf-planet-color", l.color);
    }
    async _mountPlanetRenderer(u, l) {
      var x, S, I;
      const m = u.querySelector("[data-planet-canvas]");
      if (!m || !l) return;
      this._setPlanetFallback(u, l);
      const P = this._planetGeneration, i = u.querySelector("[data-action='planet-static']"), d = u.querySelectorAll("[data-planet-control]");
      if (i) {
        const j = this.planetStatic ? "Enable 3D" : "Static view";
        i.setAttribute("title", j), i.setAttribute("aria-label", j), i.setAttribute("aria-pressed", String(this.planetStatic));
        const C = i.querySelector("i");
        C && (C.className = this.planetStatic ? "fa-solid fa-cube" : "fa-solid fa-image");
      }
      if (this.planetStatic) {
        d.forEach((j) => j.disabled = !0);
        return;
      }
      try {
        const { createPlanetRenderer: j } = await import("./planet-renderer-Csx0Lpwv.js").then((C) => C.E);
        if (P !== this._planetGeneration || !m.isConnected) return;
        d.forEach((C) => C.disabled = !1), this._planetRenderer = j(m, {
          texture: l.texture,
          color: l.color,
          appearancePreset: l.preset,
          shape: l.shape,
          finish: l.finish,
          detailStrength: l.detailStrength,
          locations: ((x = this._getPlanetObject()) == null ? void 0 : x.planetLocations) ?? [],
          canPlaceLocations: !!((S = game.user) != null && S.isGM && !this.playerMode),
          onLocationDrop: (C, A) => void this._placePlanetLocation(C, A, u),
          onInvalidLocationDrop: () => Y("Drop the scene directly onto the visible 3D surface."),
          onMarkerHover: (C) => {
            var J;
            const A = this._getPlanetLocationItem(C.id);
            A && ((J = this._planetLocationCallout) == null || J.show(A));
          },
          onMarkerLeave: () => {
            var C;
            return (C = this._planetLocationCallout) == null ? void 0 : C.scheduleHide();
          },
          onMarkerPosition: (C) => {
            var A;
            return (A = this._planetLocationCallout) == null ? void 0 : A.setAnchor(C);
          },
          onMarkerOpen: (C) => this._openPlanetLocation(C.id),
          onMarkerContextMenu: (I = game.user) != null && I.isGM && !this.playerMode ? (C) => void this._removePlanetLocation(C.id, u) : null,
          isVisible: () => !this.minimized,
          onPaused: (C) => {
            const A = u.querySelector("[data-action='planet-pause']");
            if (A) {
              const J = C ? "Resume rotation" : "Pause rotation";
              A.setAttribute("title", J), A.setAttribute("aria-label", J), A.setAttribute("aria-pressed", String(C));
              const U = A.querySelector("i");
              U && (U.className = C ? "fa-solid fa-play" : "fa-solid fa-pause");
            }
          },
          onStopped: () => {
            d.forEach((C) => C.disabled = !0);
          }
        }), this._planetLocationCallout = wr({ host: m });
      } catch {
        d.forEach((j) => j.disabled = !0);
      }
    }
  }, ie(we, "DEFAULT_OPTIONS", {
    id: "galaxy-map-view",
    classes: ["galaxy-map", "galaxy-map-framework", "gmf-map-window"],
    window: {
      title: "Galaxy Map",
      icon: "fa-solid fa-meteor",
      resizable: !0
    },
    resizable: !0,
    position: {
      width: 1120,
      height: 760
    }
  }), ie(we, "PARTS", {
    main: {
      template: `${t}/galaxy-map.hbs`
    }
  }), we;
}
function ta(e) {
  var a;
  const { templateRoot: t, getVisibleMaps: n, openMap: s, clearChooser: r } = e;
  return a = class extends Ut() {
    async _prepareContext(o) {
      return { ...await super._prepareContext(o), maps: n() };
    }
    _attachPartListeners(o, g, y) {
      super._attachPartListeners(o, g, y), Ht(this, g), g.querySelectorAll("[data-player-open-map]").forEach((f) => {
        f.addEventListener("click", () => {
          s(f.dataset.playerOpenMap, { playerMode: !0 }), this.close();
        });
      });
    }
    async close(o = {}) {
      return r(this), super.close(o);
    }
  }, ie(a, "DEFAULT_OPTIONS", {
    id: "galaxy-map-player-chooser",
    classes: ["galaxy-map", "galaxy-map-framework", "gmf-manager-window", "gmf-map-chooser-window"],
    window: { title: "Choose Galaxy Map", icon: "fa-solid fa-satellite", resizable: !0 },
    position: { width: 480, height: 420 }
  }), ie(a, "PARTS", { main: { template: `${t}/player-map-chooser.hbs` } }), a;
}
function na(e, t) {
  var a;
  const { setting: n, title: s, icon: r } = gt[t];
  return a = class extends Ut() {
    constructor() {
      super(...arguments);
      ie(this, "draft", null);
    }
    async _prepareContext(g) {
      var h;
      const y = await super._prepareContext(g), f = !!((h = game.user) != null && h.isGM && Be());
      return { ...y, canEdit: f, title: s, scale: t, ratings: f ? this.draft ?? an(t) : [] };
    }
    _onRender(g, y) {
      var E;
      super._onRender(g, y);
      const h = this.element.querySelector("[data-faction-ratings]");
      if (!h) return;
      const p = () => Array.from(h.querySelectorAll("[data-rating-label]"), ($) => ({
        id: $.dataset.ratingLabel,
        label: $.value
      }));
      (E = h.querySelector("[data-add-rating]")) == null || E.addEventListener("click", () => {
        this.draft = [...p(), { id: Ce(t), label: "" }], this.render({ force: !0 });
      }), h.querySelectorAll("[data-remove-rating]").forEach(($) => {
        $.addEventListener("click", () => {
          this.draft = p().filter((G) => G.id !== $.dataset.removeRating), this.render({ force: !0 });
        });
      }), h.addEventListener("submit", async ($) => {
        var F;
        if ($.preventDefault(), !((F = game.user) != null && F.isGM) || !Be()) return;
        const G = h.querySelector("[data-rating-status]"), N = p().map(({ id: D, label: b }) => ({ id: D, label: b.trim() })), B = N.map((D) => D.label.toLowerCase());
        if (B.includes("") || new Set(B).size !== N.length) {
          G.textContent = "Enter a unique name for each rating.";
          return;
        }
        if (t === "prominence" && B.includes("unrated")) {
          G.textContent = "Unrated is reserved for factions without a prominence rating.";
          return;
        }
        const H = h.querySelector("fieldset");
        if (!H.disabled) {
          H.disabled = !0, G.textContent = "Saving…";
          try {
            await game.settings.set(ge, n, { ratings: N }), this.draft = null, G.textContent = `${s} ratings saved.`;
          } catch (D) {
            G.textContent = `Could not save ${t} ratings.`, console.error(`Galaxy Map failed to save ${t} ratings`, D);
          } finally {
            H.disabled = !1;
          }
        }
      });
    }
  }, ie(a, "DEFAULT_OPTIONS", {
    id: `galaxy-map-${t}-settings`,
    window: { title: `${s} Ratings`, icon: r, resizable: !0 },
    position: { width: 520, height: 480 }
  }), ie(a, "PARTS", {
    main: { template: `${e}/faction-rating-settings.hbs`, scrollable: [""] }
  }), a;
}
function ia(e) {
  Gi(e), e.querySelectorAll("[data-use-custom-marker]").forEach((E) => {
    const $ = (E.closest("form") ?? e).querySelector("[data-custom-marker-field]"), G = ($ == null ? void 0 : $.querySelector('[name="markerImage"]')) ?? null, N = ($ == null ? void 0 : $.querySelectorAll("button")) ?? [], B = () => {
      const H = E.checked;
      $ == null || $.classList.toggle("is-disabled", !H), G && (G.disabled = !H), N.forEach((F) => {
        F.disabled = !H;
      }), !H && (G != null && G.value) && (G.value = "", G.dispatchEvent(new Event("input", { bubbles: !0 })), G.dispatchEvent(new Event("change", { bubbles: !0 })));
    };
    E.addEventListener("change", B), B();
  });
  const t = e.querySelector("[data-texture-upload-fields]"), n = e.querySelector('[name="planetTexture"]'), s = e.querySelector('[name="planetPreset"]'), r = e.querySelector('[name="planetShape"]'), a = e.querySelector('[name="planetFinish"]'), c = e.querySelector('[name="planetColor"]'), o = e.querySelector("[data-texture-guide]"), g = e.querySelector("[data-texture-guide-section]"), y = e.querySelectorAll("[data-texture-guide-preview]"), f = () => {
    if (!s || !r) return;
    const E = yi(s.value, r.value);
    s.replaceChildren(...gi(r.value).map(($) => {
      const G = document.createElement("option");
      return G.value = $.value, G.textContent = $.label, G;
    })), s.value = E;
  }, h = () => {
    const E = (s == null ? void 0 : s.value) === "custom", $ = (s == null ? void 0 : s.value) === "none";
    return t && (t.hidden = !E), g && (g.hidden = !E), n && (n.required = E), r && (r.disabled = $), a && (a.disabled = $), c && (c.disabled = (s == null ? void 0 : s.value) !== "color"), E;
  }, p = () => {
    var $;
    if (!o) return;
    const E = ($ = n == null ? void 0 : n.value) == null ? void 0 : $.trim();
    E ? o.dataset.hasTexture = "true" : delete o.dataset.hasTexture, y.forEach((G) => {
      G.onerror = E ? () => {
        G.hidden = !0;
      } : null, G.hidden = !E, E ? G.src = E : G.removeAttribute("src");
    });
  };
  s == null || s.addEventListener("change", () => {
    !h() && (n != null && n.value) && (n.value = "", n.dispatchEvent(new Event("change", { bubbles: !0 })));
  }), n == null || n.addEventListener("change", p), r == null || r.addEventListener("change", () => {
    o && (o.dataset.shape = r.value), f(), h();
  }), f(), h(), p();
}
function sa(e) {
  const { notifyError: t, notifyInfo: n, requireGM: s, refreshOpenApps: r, closeOpenMap: a, getOpenMapViews: c } = e, o = (v) => foundry.utils.deepClone(v), g = (v) => game.socket.emit(Oe, { action: "refresh", mapId: v });
  function y() {
    return o(game.settings.get(ge, Kt) ?? {});
  }
  async function f(v) {
    return s("save galaxy map data") && await game.settings.set(ge, Kt, v ?? {}), v;
  }
  function h(v) {
    const L = y();
    return L[v] ? o(L[v]) : null;
  }
  async function p(v, L, { refresh: _ = !0 } = {}) {
    return v[L] = oe(v[L]), await f(v), _ && r(L), g(L), v[L];
  }
  async function E(v = {}) {
    if (!s("create galaxy maps")) return null;
    const L = y(), _ = oe(v);
    return L[_.id] = _, await f(L), r(_.id), o(_);
  }
  async function $(v, L = {}) {
    if (!s("update galaxy maps")) return null;
    const _ = y();
    if (!_[v])
      return t(`Map "${v}" was not found.`), null;
    const w = oe(_[v]), q = oe({ ...L, id: v, navigation: L.navigation ?? w.navigation });
    if (Rt(w.navigation, q.navigation)) {
      if (L.confirmedGridGeometry !== Ye(w.navigation.grid))
        return t("Confirm the geometry change in Edit Galaxy to reset its sectors."), null;
      q.navigation.sectors = {};
    }
    const O = new Map(w.systems.map((z) => [z.id, z.navigation])), X = new Set((Array.isArray(L.systems) ? L.systems : []).filter((z) => z == null ? void 0 : z.navigation).map((z) => String(z.id)));
    for (const z of q.systems) {
      const ee = O.get(z.id);
      if (ee && (X.has(z.id) || (z.navigation = ee), Rt(ee, z.navigation)))
        return t("Confirm the geometry change in Edit System to reset its sectors."), null;
    }
    return _[v] = q, await f(_), r(v), o(q);
  }
  function G(v, L) {
    var w;
    const _ = Ve({
      ...v,
      ...L.navigation,
      grid: { ...v.grid, ...(w = L.navigation) == null ? void 0 : w.grid },
      sectors: v.sectors
    });
    if (Rt(v, _)) {
      if (L.confirmedGridGeometry !== Ye(v.grid))
        return t("The grid geometry changed. Reopen the editor before resetting sectors."), null;
      _.sectors = {};
    }
    return _;
  }
  let N = Promise.resolve();
  function B(v, L, _, w, q) {
    const O = N.then(() => H(v, L, _, w, q));
    return N = O.catch(() => {
    }), O;
  }
  async function H(v, L, _, w, q) {
    var ee;
    if (!s("edit map sectors")) return null;
    const O = y();
    if (!O[v]) return null;
    const X = oe(O[v]), z = (ee = L ? X.systems.find((re) => re.id === L) : X) == null ? void 0 : ee.navigation;
    if (!(z != null && z.grid.enabled) || Ye(z.grid) !== _)
      return t("The grid changed. Select the sectors again."), null;
    for (const re of w) {
      const ue = pn(re);
      if (!ue || !mt(ue, z.grid)) continue;
      const fe = he(ue);
      q ? z.sectors[fe] = { ...z.sectors[fe], ...q } : delete z.sectors[fe];
    }
    return O[v] = X, p(O, v);
  }
  async function F(v, L = {}) {
    const _ = h(v);
    if (!s("update galaxy map metadata") || !_)
      return _ || t(`Map "${v}" was not found.`), null;
    const w = G(Ve(_.navigation), L);
    return w ? $(v, {
      ..._,
      navigation: w,
      confirmedGridGeometry: L.confirmedGridGeometry,
      title: L.title,
      subtitle: L.subtitle,
      description: L.description,
      ...Dt({ ..._, ...L }),
      backgroundImage: L.backgroundImage,
      visibility: L.visibility,
      travelApprovalMode: L.travelApprovalMode
    }) : null;
  }
  async function D(v) {
    if (!s("delete galaxy maps")) return !1;
    const L = y();
    return L[v] ? (delete L[v], await f(L), a(v), r(), !0) : !1;
  }
  async function b(v) {
    if (!s("duplicate galaxy maps")) return null;
    const L = h(v);
    if (!L)
      return t(`Map "${v}" was not found.`), null;
    const _ = oe({ ...L, id: Ce("map"), title: `${L.title} Copy` }), w = y();
    return w[_.id] = _, await f(w), r(_.id), o(_);
  }
  async function k(v, L = {}) {
    var Te;
    if (!s("save star systems")) return null;
    const _ = y();
    if (!_[v])
      return t(`Map "${v}" was not found.`), null;
    const w = oe(_[v]), q = w.systems.find((Me) => Me.id === L.id);
    if (L.factionId && L.factionId !== (q == null ? void 0 : q.factionId) && !w.factions.some((Me) => Me.id === L.factionId))
      return t("Choose a faction on this galaxy map."), null;
    const O = L.objects ?? (q == null ? void 0 : q.objects) ?? [], X = (q == null ? void 0 : q.primaryObjectId) || ((Te = O[0]) == null ? void 0 : Te.id), z = ["image", "sceneIds", "planetLocations", "journalId", "planetPreset", "planetShape", "planetFinish", "planetTexture", "planetColor"], ee = O.map((Me) => Me.id !== X ? Me : Un({
      ...Me,
      ...Object.fromEntries(z.filter((Le) => L[Le] !== void 0).map((Le) => [Le, L[Le]]))
    })), re = G(Ve(q == null ? void 0 : q.navigation, !0), L);
    if (!re) return null;
    const ue = Oi({ ...q, ...L, navigation: re, objects: ee });
    q || Object.assign(ue, Ct(ue, w.navigation.grid));
    const fe = w.systems.findIndex((Me) => Me.id === ue.id);
    return fe >= 0 ? w.systems[fe] = ue : w.systems.push(ue), _[v] = w, await p(_, v), o(ue);
  }
  async function R(v, L, _ = {}) {
    var re, ue, fe;
    if (!s("save locations")) return null;
    const w = y(), q = w[v] ? oe(w[v]) : null, O = q == null ? void 0 : q.systems.find((Te) => Te.id === L);
    if (!q || !O) return null;
    const X = O.objects.findIndex((Te) => Te.id === _.id), z = O.objects[X], ee = Un({ orbits: z == null ? void 0 : z.orbits, orbit: z == null ? void 0 : z.orbit, ..._ });
    if (ee.orbit && !mn(O.objects, ee.id, ee.orbit))
      return t("Choose an orbit that exists in this system and does not depend on this location."), null;
    if (z != null && z.orbit || (re = z == null ? void 0 : z.orbits) != null && re.length) {
      const Te = ut(), Me = M(v, L), Le = jt(O.objects).positions(Me.aspect, Te, Me.motion);
      z.orbit && !ee.orbit && Yt(ee, Le.get(ee.id)), z.orbit && ee.orbit && ee.orbit.epoch !== z.orbit.epoch && ee.orbit.centerId === z.orbit.centerId && ee.orbit.orbitId === z.orbit.orbitId && ee.orbit.angle === z.orbit.angle && (ee.orbit.angle = vi(z.orbit, Te, Me.motion));
      for (const ne of O.objects)
        ((ue = ne.orbit) == null ? void 0 : ue.centerId) === ee.id && !((fe = ee.orbits) != null && fe.some((me) => me.id === ne.orbit.orbitId)) && Yt(ne, Le.get(ne.id));
    }
    return !ee.orbit && (!z || z.x !== ee.x || z.y !== ee.y) && !(z != null && z.orbit) && Object.assign(ee, Ct(ee, O.navigation.grid)), X >= 0 ? O.objects[X] = ee : O.objects.push(ee), O.primaryObjectId || (O.primaryObjectId = ee.id), w[v] = q, await p(w, v), o(ee);
  }
  function M(v, L) {
    var _;
    for (const w of c(v)) {
      const q = (_ = w.getOrbitGeometry) == null ? void 0 : _.call(w, L);
      if (q) return q;
    }
    return { aspect: bi, motion: !0 };
  }
  function T(v, L, _) {
    const w = L.objects.filter((z) => z.orbit && (z.id === _ || z.orbit.centerId === _));
    if (!w.length) return;
    const { aspect: q, motion: O } = M(v, L.id), X = jt(L.objects).positions(q, ut(), O);
    for (const z of w) Yt(z, X.get(z.id));
  }
  const W = (v, L, _) => {
    var w;
    for (const q of c(v)) (w = q.refreshPlanetLocations) == null || w.call(q, L, _);
  };
  async function Q(v, L, _, w = {}) {
    var ue;
    if (!s("place surface locations")) return null;
    const q = y(), O = q[v] ? oe(q[v]) : null, X = (ue = O == null ? void 0 : O.systems.find((fe) => fe.id === L)) == null ? void 0 : ue.objects.find((fe) => fe.id === _);
    if (!O || !X) return null;
    const z = String(w.sceneId || "");
    if (!X.sceneIds.includes(z))
      return t("Only scenes linked to this object can be placed on its surface."), null;
    const ee = ki(w), re = X.planetLocations.findIndex((fe) => fe.sceneId === z && fe.shape === ee.shape);
    return re >= 0 && (ee.id = X.planetLocations[re].id), re >= 0 ? X.planetLocations[re] = ee : X.planetLocations.push(ee), q[v] = oe(O), await f(q), W(v, L, _), game.socket.emit(Oe, { action: "planet-locations", mapId: v, systemId: L, objectId: _ }), o(ee);
  }
  async function Y(v, L, _, w) {
    var ee;
    if (!s("remove surface locations")) return !1;
    const q = y(), O = q[v] ? oe(q[v]) : null, X = (ee = O == null ? void 0 : O.systems.find((re) => re.id === L)) == null ? void 0 : ee.objects.find((re) => re.id === _);
    if (!O || !X) return !1;
    const z = X.planetLocations.length;
    return X.planetLocations = X.planetLocations.filter((re) => re.id !== w), X.planetLocations.length === z ? !1 : (q[v] = oe(O), await f(q), W(v, L, _), game.socket.emit(Oe, { action: "planet-locations", mapId: v, systemId: L, objectId: _ }), !0);
  }
  async function ce(v, L, _, w) {
    var O, X;
    if (!s("unlink scenes from locations")) return !1;
    const q = (X = (O = h(v)) == null ? void 0 : O.systems.find((z) => z.id === L)) == null ? void 0 : X.objects.find((z) => z.id === _);
    return q != null && q.sceneIds.includes(w) ? !!await R(v, L, { ...q, sceneIds: q.sceneIds.filter((z) => z !== w) }) : !1;
  }
  async function de(v, L, _) {
    var X;
    if (!s("delete locations")) return !1;
    const w = y(), q = w[v] ? oe(w[v]) : null, O = q == null ? void 0 : q.systems.find((z) => z.id === L);
    return !q || !O ? !1 : (T(v, O, _), O.objects = O.objects.filter((z) => z.id !== _), O.primaryObjectId === _ && (O.primaryObjectId = ((X = O.objects[0]) == null ? void 0 : X.id) ?? ""), q.currentLocation.objectId === _ && (q.currentLocation.objectId = O.primaryObjectId), w[v] = q, await p(w, v), !0);
  }
  async function ye(v, L, _) {
    var ee;
    if (!s("move locations")) return null;
    const w = y(), q = w[v] ? oe(w[v]) : null, O = q == null ? void 0 : q.systems.find((re) => re.objects.some((ue) => ue.id === L)), X = q == null ? void 0 : q.systems.find((re) => re.id === _), z = O == null ? void 0 : O.objects.find((re) => re.id === L);
    return !q || !O || !X || !z ? null : (O.id !== X.id && T(v, O, L), O.objects = O.objects.filter((re) => re.id !== L), X.objects.push(z), O.primaryObjectId === L && (O.primaryObjectId = ((ee = O.objects[0]) == null ? void 0 : ee.id) ?? ""), X.primaryObjectId || (X.primaryObjectId = L), q.currentLocation.objectId === L && (q.currentLocation.systemId = X.id), w[v] = q, await p(w, v), o(z));
  }
  async function ve(v, L, _) {
    if (!s("set the arrival object")) return null;
    const w = y(), q = w[v] ? oe(w[v]) : null, O = q == null ? void 0 : q.systems.find((X) => X.id === L);
    return !q || !(O != null && O.objects.some((X) => X.id === _)) ? null : (O.primaryObjectId = _, q.currentLocation.systemId === L && !q.currentLocation.objectId && (q.currentLocation.objectId = _), w[v] = q, await p(w, v), o(O));
  }
  async function je(v, L, _, w, q, O) {
    var ue;
    if (!s("place locations")) return null;
    const X = y(), z = X[v] ? oe(X[v]) : null, ee = z == null ? void 0 : z.systems.find((fe) => fe.id === L), re = ee == null ? void 0 : ee.objects.find((fe) => fe.id === _);
    if (!z || !ee || !re) return null;
    if (O) {
      if (((ue = re.orbit) == null ? void 0 : ue.centerId) !== O.centerId || re.orbit.orbitId !== O.orbitId) return null;
      re.orbit.angle = O.angle, re.orbit.epoch = ut();
    } else
      re.x = Ie(Re(w, re.x), 0, 100), re.y = Ie(Re(q, re.y), 0, 100);
    return re.orbit || Object.assign(re, Ct(re, Ve(ee.navigation, !0).grid)), X[v] = z, await p(X, v), o(re);
  }
  async function V(v, L, _, w) {
    var z;
    if (!s("change object visibility")) return null;
    const q = y(), O = q[v] ? oe(q[v]) : null, X = (z = O == null ? void 0 : O.systems.find((ee) => ee.id === L)) == null ? void 0 : z.objects.find((ee) => ee.id === _);
    return !O || !X ? null : (X.visibility = _i.includes(w) ? w : "inherit", X.visibility === "players" && ["undiscovered", "locked"].includes(X.status) && (X.status = "known"), q[v] = O, await p(q, v), o(X));
  }
  async function we(v, L) {
    var q;
    if (!s("delete star systems")) return !1;
    const _ = y(), w = _[v];
    if (!w) return !1;
    w.systems = w.systems.filter((O) => O.id !== L), w.routes = w.routes.filter((O) => O.fromSystemId !== L && O.toSystemId !== L), w.currentSystemId === L && (w.currentSystemId = ((q = w.systems[0]) == null ? void 0 : q.id) ?? "");
    for (const O of w.factions ?? []) O.headquartersSystemId === L && (O.headquartersSystemId = "");
    return await p(_, v), !0;
  }
  async function Je(v, L, _) {
    if (!s("pause travel")) return null;
    const w = y();
    return w[v] ? (w[v].currentLocation = { systemId: L, objectId: "", encounter: _ }, w[v].currentSystemId = L, p(w, v)) : null;
  }
  async function Ge(v, L) {
    if (!s("set current location")) return null;
    const _ = y(), w = _[v] ? oe(_[v]) : null, q = w == null ? void 0 : w.systems.find((O) => O.id === L);
    return !w || !q ? (t(`System "${L}" was not found.`), null) : ((w.currentLocation.encounter || w.currentLocation.systemId !== L) && (w.currentLocation = { systemId: L, objectId: q.primaryObjectId }), w.currentSystemId = L, _[v] = w, await p(_, v), o(q));
  }
  async function u(v, L, _) {
    if (!s("set current location")) return null;
    const w = y(), q = w[v] ? oe(w[v]) : null, O = q == null ? void 0 : q.systems.find((z) => z.id === L), X = O == null ? void 0 : O.objects.find((z) => z.id === _);
    return !q || !O || !X ? null : (q.currentSystemId = L, q.currentLocation = { systemId: L, objectId: _ }, w[v] = q, await p(w, v), o(X));
  }
  async function l(v, L = {}, _ = "") {
    var ee;
    if (!s("save routes")) return null;
    const w = y(), q = w[v], O = _ ? (ee = q == null ? void 0 : q.systems) == null ? void 0 : ee.find((re) => re.id === _) : q;
    if (!q || !O)
      return t(_ ? `System "${_}" was not found.` : `Map "${v}" was not found.`), null;
    Array.isArray(O.routes) || (O.routes = []);
    const X = Sn(L);
    if (!X.fromSystemId || !X.toSystemId || X.fromSystemId === X.toSystemId)
      return t("Routes require two different systems."), null;
    const z = O.routes.findIndex((re) => re.id === X.id);
    return z >= 0 ? O.routes[z] = X : O.routes.push(X), await p(w, v), o(X);
  }
  async function m(v, L, _ = "") {
    var X;
    if (!s("delete routes")) return !1;
    const w = y(), q = w[v], O = _ ? (X = q == null ? void 0 : q.systems) == null ? void 0 : X.find((z) => z.id === _) : q;
    return O ? (O.routes = (O.routes ?? []).filter((z) => z.id !== L), await p(w, v), !0) : !1;
  }
  async function P(v, L = {}) {
    var X;
    if (!s("save factions")) return null;
    const _ = y();
    if (!_[v])
      return t(`Map "${v}" was not found.`), null;
    const w = oe(_[v]), q = w.factions.findIndex((z) => z.id === L.id), O = Ai({ ...w.factions[q], ...L });
    return O.parentFactionId && (O.parentFactionId === O.id || !w.factions.some((z) => z.id === O.parentFactionId && z.kind === "major")) ? (t("Choose a major faction on this galaxy map as the parent."), null) : O.headquartersSystemId && O.headquartersSystemId !== ((X = w.factions[q]) == null ? void 0 : X.headquartersSystemId) && !w.systems.some((z) => z.id === O.headquartersSystemId) ? (t("Choose a headquarters system on this galaxy map."), null) : (q >= 0 ? w.factions[q] = O : w.factions.push(O), _[v] = w, await p(_, v), o(O));
  }
  async function i(v, L) {
    if (!s("delete factions")) return !1;
    const _ = y();
    if (!_[v]) return !1;
    const w = oe(_[v]);
    w.factions = w.factions.filter((q) => q.id !== L);
    for (const q of [w, ...w.systems])
      for (const O of Object.values(q.navigation.sectors))
        O.factionId === L && (O.factionId = "");
    for (const q of w.systems) {
      q.factionId === L && (q.factionId = "");
      for (const O of q.objects ?? []) O.factionId === L && (O.factionId = "");
    }
    return _[v] = w, await p(_, v), !0;
  }
  async function d(v, L, _, w, q = "") {
    var ue, fe, Te, Me;
    if (!s(`${w ? "hide" : "reveal"} ${{ faction: "factions", system: "star systems", route: "routes" }[L]}`)) return null;
    const X = y(), z = X[v], ee = q ? (ue = z == null ? void 0 : z.systems) == null ? void 0 : ue.find((Le) => Le.id === q) : z, re = L === "faction" ? (fe = z == null ? void 0 : z.factions) == null ? void 0 : fe.find((Le) => Le.id === _) : L === "system" ? (Te = z == null ? void 0 : z.systems) == null ? void 0 : Te.find((Le) => Le.id === _) : (Me = ee == null ? void 0 : ee.routes) == null ? void 0 : Me.find((Le) => Le.id === _);
    return !z || !re ? (t(`${L[0].toUpperCase()}${L.slice(1)} "${_}" was not found.`), null) : (re.visibility = w ? "gm" : "players", L === "system" && !w && ["undiscovered", "locked"].includes(re.status) && (re.status = "known"), await p(X, v), o(re));
  }
  async function x(v, L, _ = !0) {
    const w = await d(v, "faction", L, _);
    return w && n(`${w.name} ${_ ? "hidden from" : "visible to"} players.`), w;
  }
  async function S(v, L, { notify: _ = !0 } = {}) {
    const w = await d(v, "system", L, !1);
    return w ? (_ && J(v, w.id), n(`${w.name} revealed to players.`), w) : null;
  }
  async function I(v, L, _ = !0) {
    const w = await d(v, "system", L, _);
    return w && n(`${w.name} ${_ ? "hidden from" : "visible to"} players.`), w;
  }
  async function j(v, L, _ = "") {
    const w = await d(v, "route", L, !1, _);
    return w && n("Route revealed to players."), w;
  }
  async function C(v, L, _ = !0, w = "") {
    const q = await d(v, "route", L, _, w);
    return q && n(`Route ${_ ? "hidden from" : "visible to"} players.`), q;
  }
  async function A(v, L, _, w) {
    var z;
    if (!s("move star systems")) return null;
    const q = y(), O = q[v], X = (z = O == null ? void 0 : O.systems) == null ? void 0 : z.find((ee) => ee.id === L);
    return X ? (X.x = Ie(Re(_, X.x), 0, 100), X.y = Ie(Re(w, X.y), 0, 100), Object.assign(X, Ct(X, Ve(O.navigation).grid)), await p(q, v, { refresh: !1 }), o(X)) : (t(`System "${L}" was not found.`), null);
  }
  function J(v, L) {
    var w, q;
    if (!s("notify players about discoveries")) return;
    const _ = (q = (w = h(v)) == null ? void 0 : w.systems) == null ? void 0 : q.find((O) => O.id === L);
    if (!_) {
      t(`System "${L}" was not found.`);
      return;
    }
    game.socket.emit(Oe, { action: "notify", mapId: v, systemId: L, message: `New System Discovered: ${_.name}` }), n(`Discovery notification sent: ${_.name}.`);
  }
  async function U(v, { replace: L = !1 } = {}) {
    if (!s("import galaxy maps")) return null;
    const _ = y();
    let w = oe(v);
    return _[w.id] && !L && (w = oe({ ...w, id: Ce("map"), title: `${w.title} Import` })), _[w.id] = w, await f(_), r(w.id), n(`Imported ${w.title}.`), o(w);
  }
  function te(v) {
    if (!s("export galaxy maps")) return;
    const L = h(v);
    if (!L) {
      t(`Map "${v}" was not found.`);
      return;
    }
    or(`${ar(L.title)}.json`, oe(L));
  }
  const K = () => Object.values(y()).map(oe), ae = (v, L) => o(oe(h(v)).systems.find((_) => _.id === String(L)) ?? null);
  function le(v, L) {
    const _ = oe(h(v));
    for (const w of _.systems) {
      const q = w.objects.find((O) => O.id === String(L));
      if (q) return { systemId: w.id, object: o(q) };
    }
    return null;
  }
  const se = (v, L) => {
    const _ = oe(h(v)).systems.find((w) => w.id === String(L));
    return [...new Set((_ == null ? void 0 : _.objects.flatMap((w) => w.sceneIds)) ?? [])];
  }, Se = (v, L) => {
    var _;
    return [...((_ = le(v, L)) == null ? void 0 : _.object.sceneIds) ?? []];
  };
  function be(v) {
    return K().flatMap((L) => L.systems.flatMap((_) => _.objects.filter((w) => w.sceneIds.includes(String(v))).map((w) => ({ mapId: L.id, mapTitle: L.title, systemId: _.id, systemName: _.name, object: o(w) }))));
  }
  function xe(v) {
    return K().flatMap((L) => L.systems.filter((_) => _.objects.some((w) => w.sceneIds.includes(String(v)))).map((_) => ({ mapId: L.id, mapTitle: L.title, system: o(_) })));
  }
  return {
    getMapStore: y,
    saveMapStore: f,
    getRawMap: h,
    createMap: E,
    updateMap: $,
    updateMapMetadata: F,
    deleteMap: D,
    duplicateMap: b,
    upsertSystem: k,
    upsertObject: R,
    savePlanetLocation: Q,
    removePlanetLocation: Y,
    unlinkPlanetScene: ce,
    deleteObject: de,
    moveObject: ye,
    setPrimaryObject: ve,
    saveObjectPosition: je,
    setObjectVisibility: V,
    deleteSystem: we,
    setCurrentSystem: Ge,
    setCurrentObject: u,
    setEncounter: Je,
    editSectors: B,
    upsertRoute: l,
    deleteRoute: m,
    upsertFaction: P,
    deleteFaction: i,
    hideFactionFromPlayers: x,
    saveSystemPosition: A,
    revealSystemToPlayers: S,
    hideSystemFromPlayers: I,
    revealRouteToPlayers: j,
    hideRouteFromPlayers: C,
    notifySystemDiscovered: J,
    importMapData: U,
    exportMap: te,
    getMaps: K,
    getSystem: ae,
    getObject: le,
    getSceneIdsForSystem: se,
    getSceneIdsForObject: Se,
    getObjectsForScene: be,
    getSystemsForScene: xe,
    updateOpenPlanetLocations: W
  };
}
function ra(e, t) {
  return t.path.slice(1).map((n) => {
    const s = e.sectors[he(n)];
    return [(s == null ? void 0 : s.encounterChance) ?? 0, (s == null ? void 0 : s.pauseOnEncounter) ?? !1, (s == null ? void 0 : s.tableUuid) ?? "", (s == null ? void 0 : s.macroEnabled) ?? !1, (s == null ? void 0 : s.macroUuid) ?? ""];
  });
}
function aa(e, t, n) {
  for (let s = n + 1; s < t.path.length; s++) {
    const r = e.sectors[he(t.path[s])];
    if (r != null && r.pauseOnEncounter && r.encounterChance > 0 && Math.random() * 100 < r.encounterChance) return s;
  }
  return 0;
}
function ii(e, t, n, s) {
  if (!n && !s) return t.points;
  const r = (o) => ht(t.path[o], e.grid), a = [n ? r(n) : t.points[0]];
  let c = 0;
  for (const o of t.points.slice(1, -1)) {
    const g = he(Mt(o, e.grid));
    for (; c < t.path.length && he(t.path[c]) !== g; ) c++;
    if (s && c >= s) break;
    (!n || c >= n) && a.push(o);
  }
  return a.push(s ? r(s) : t.points.at(-1)), a;
}
async function oa(e, t, n, s, r, a = 0, c = 0) {
  var g;
  const o = globalThis.fromUuid;
  for (let y = a + 1; y <= (c || t.path.length - 1); y++) {
    const f = t.path[y], h = he(f), p = e.sectors[h];
    if (p) {
      if (p.tableUuid && p.encounterChance > 0 && (p.pauseOnEncounter ? y === c : Math.random() * 100 < p.encounterChance))
        try {
          const E = await (o == null ? void 0 : o(p.tableUuid));
          if ((E == null ? void 0 : E.documentName) !== "RollTable") throw new Error("Missing RollTable");
          const $ = await E.draw({ displayChat: !1 }), G = (g = $ == null ? void 0 : $.results) == null ? void 0 : g.map((N) => N.name || N.text || "Unnamed result").join(", ");
          s(`Sector ${h}: ${G || "No encounter result"}`);
        } catch (E) {
          console.warn("Galaxy Map | RollTable failed", E), r(`The encounter table for sector ${h} could not be rolled.`);
        }
      if (p.macroEnabled && p.macroUuid)
        try {
          const E = await (o == null ? void 0 : o(p.macroUuid));
          if ((E == null ? void 0 : E.documentName) !== "Macro") throw new Error("Missing Macro");
          await E.execute({ galaxyNavigation: {
            ...n,
            q: f.q,
            r: f.r,
            stepIndex: y,
            travel: {
              distance: t.distance,
              distanceUnit: t.distanceUnit,
              fuel: t.fuel,
              fuelLabel: t.fuelLabel,
              hours: t.hours,
              travelTime: t.travelTime,
              steps: t.steps
            }
          } });
        } catch (E) {
          console.warn("Galaxy Map | Sector macro failed", E), r(`The macro for sector ${h} could not run.`);
        }
    }
  }
  t.hex && !c && s(`Journey complete · ${Lt(t)}`);
}
function ca(e) {
  const {
    getRawMap: t,
    setCurrentSystem: n,
    setCurrentObject: s,
    getOpenMapViews: r,
    getAppHtml: a,
    notifyInfo: c,
    notifyError: o,
    getActiveUsers: g,
    getPrimaryGM: y,
    isPrimaryGM: f
  } = e, h = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set(), E = /* @__PURE__ */ new Map(), $ = /* @__PURE__ */ new Map(), G = /* @__PURE__ */ new Set(), N = /* @__PURE__ */ new Set();
  function B(i, d, x, S, I) {
    const j = t(i);
    if (!j) return null;
    const C = oe(j);
    if (I) {
      const J = C.currentLocation.encounter;
      if ((J == null ? void 0 : J.requestId) !== I.requestId || J.step !== I.step || C.currentLocation.systemId !== d) return null;
      C.currentSystemId = d || J.origin, C.currentLocation = { systemId: C.currentSystemId, objectId: d ? J.origin : "" };
    }
    const A = qr(C, d, x, S);
    return A ? { ...A, map: C } : null;
  }
  function H(i, d, x) {
    const S = (I) => x && I.status === "undiscovered" ? "???" : I.name;
    return {
      travelScope: d ? "object" : "system",
      systemId: d,
      fromSystemId: d || i.from.id,
      toSystemId: d || i.to.id,
      fromObjectId: d ? i.from.id : "",
      toObjectId: d ? i.to.id : "",
      fromName: S(i.from),
      toName: S(i.to)
    };
  }
  function F(i, d) {
    const x = i.owner.routes.find((S) => Yi(S, i.from.id, i.to.id) && (!d || S.visibility === "players"));
    return x ? { routeId: x.id } : { strategy: "direct", profileId: "default" };
  }
  function D(i, d, x, S) {
    const I = B(i, d, x, !0);
    if (!I)
      return o("The origin or travel destination is unavailable."), null;
    if (!y())
      return o("A GM must be online to approve player travel."), null;
    const j = S ?? F(I, !0), C = wt(I.owner, I.from, I.to, j, I);
    if (!C)
      return o("No available course to that destination."), null;
    const A = {
      action: "travel-request",
      requestId: Ce("travel"),
      mapId: i,
      ...H(I, d, !0),
      requesterId: game.user.id,
      course: j,
      quote: $t(C)
    };
    return game.socket.emit(Oe, A), c(`Travel request sent: ${A.fromName} to ${A.toName}.`), A;
  }
  function b(i, d, x) {
    return D(i, "", d, x);
  }
  function k(i, d, x, S) {
    return D(i, d, x, S);
  }
  function R(i, d) {
    var C, A;
    if (!d) return;
    $.set(i, d);
    const x = (C = E.get(i)) == null ? void 0 : C.root;
    if (!x) return;
    const S = x.querySelector("[data-travel-progress-count]"), I = x.querySelector("[data-travel-progress-pending]"), j = x.querySelector("[data-travel-progress-bar]");
    S && (S.textContent = `${d.acceptedCount} of ${d.requiredApprovals} approvals`), I && (I.textContent = (A = d.pendingNames) != null && A.length ? `Waiting for: ${d.pendingNames.join(", ")}` : "All votes received"), j && (j.style.width = `${Math.min(100, d.acceptedCount / Math.max(1, d.requiredApprovals) * 100)}%`);
  }
  function M(i) {
    var C, A, J, U, te;
    if (!(i != null && i.requestId) || i.requesterId === ((C = game.user) == null ? void 0 : C.id) || !((J = i.voterIds) != null && J.includes((A = game.user) == null ? void 0 : A.id)) || p.has(i.requestId)) return;
    p.add(i.requestId);
    let d = !1, x = !1, S = null;
    const I = (K) => {
      if (d) return;
      d = !0;
      const ae = {
        action: "travel-vote",
        requestId: i.requestId,
        mapId: i.mapId,
        userId: game.user.id,
        userName: game.user.name,
        accepted: K
      };
      game.socket.emit(Oe, ae), u(ae);
    }, j = ((U = dn.find((K) => K.value === i.approvalMode)) == null ? void 0 : U.label) ?? "Unanimous agreement";
    S = new Dialog({
      title: "Travel Request",
      content: `<section class="gmf-travel-request">
        <p><strong>${Ee(i.requesterName)}</strong> wants to travel on <strong>${Ee(i.mapTitle)}</strong>.</p>
        <p>${Ee(i.fromName)} &rarr; ${Ee(i.toName)}</p>
        <p class="gmf-travel-request__meta">${Ee((f() ? (te = h.get(i.requestId)) == null ? void 0 : te.fullEstimate : null) ?? i.estimate)}
          ${i.systemId && i.hex ? " · Orbit reference positions" : ""}
          ${i.hex ? f() ? " · GM calculation" : " · Known sectors" : ""}</p>
        <p class="gmf-travel-request__mode"><i class="fa-solid fa-users"></i> ${Ee(j)}</p>
        <div class="gmf-travel-progress" data-travel-progress aria-live="polite">
          <div class="gmf-travel-progress__bar"><span data-travel-progress-bar></span></div>
          <strong data-travel-progress-count>Waiting for vote status…</strong><span data-travel-progress-pending></span>
        </div></section>`,
      render: (K) => {
        const ae = Di(K), le = E.get(i.requestId);
        le && (le.root = ae), R(i.requestId, $.get(i.requestId));
      },
      buttons: {
        accept: { icon: '<i class="fa-solid fa-check"></i>', label: "Accept", callback: () => I(!0) },
        decline: { icon: '<i class="fa-solid fa-xmark"></i>', label: "Decline", callback: () => I(!1) }
      },
      default: "accept",
      close: () => {
        E.delete(i.requestId), x || I(!1);
      }
    }, { classes: ["galaxy-map", "gmf-crud-dialog"], width: 420, height: Math.max(320, Math.min(440, window.innerHeight - 80)) }), E.set(i.requestId, { root: null, resolve: () => {
      x = !0, d = !0, S == null || S.close();
    } }), S.render(!0);
  }
  const T = (i) => {
    var d;
    return !!(i != null && i.coordinatorId && i.coordinatorId === ((d = y()) == null ? void 0 : d.id));
  };
  function W(i) {
    const d = zn(i);
    return {
      action: "travel-progress",
      requestId: i.requestId,
      mapId: i.mapId,
      requesterId: i.requesterId,
      approvalMode: i.approvalMode,
      acceptedCount: d.acceptedCount,
      declinedCount: d.declinedCount,
      requiredApprovals: d.required,
      participantCount: i.participantCount,
      pendingNames: d.pendingIds.map((x) => {
        var S;
        return ((S = i.voterNames) == null ? void 0 : S[x]) || "Navigator";
      }),
      coordinatorId: game.user.id
    };
  }
  function Q(i) {
    const d = W(i);
    return R(i.requestId, d), game.socket.emit(Oe, d), d;
  }
  function Y(i) {
    var x, S, I;
    if (!(i != null && i.requestId) || !T(i)) return;
    const d = $.get(i.requestId);
    if (R(i.requestId, i), i.requesterId === ((x = game.user) == null ? void 0 : x.id) && (!d || d.acceptedCount !== i.acceptedCount || d.declinedCount !== i.declinedCount)) {
      const j = (S = i.pendingNames) != null && S.length ? ` Waiting for ${i.pendingNames.join(", ")}.` : "";
      (I = ui.notifications) == null || I.info(`Travel vote: ${i.acceptedCount}/${i.requiredApprovals} approvals.${j}`);
    }
  }
  function ce(i) {
    return !i || typeof i != "object" || i.routeId !== void 0 && (typeof i.routeId != "string" || i.routeId.length > 200) || i.profileId !== void 0 && (typeof i.profileId != "string" || i.profileId.length > 80) || i.strategy !== void 0 && !["direct", "shortest", "fuel", "fastest"].includes(i.strategy) ? null : { routeId: i.routeId, profileId: i.profileId, strategy: i.strategy, waypoints: i.waypoints };
  }
  function de(i, d, x, S, I, j) {
    const C = B(i, d, x, I, j);
    if (!C || !S.routeId && !C.owner.navigation.grid.enabled) return null;
    const A = wt(C.owner, C.from, C.to, S, C);
    if (!A) return null;
    const J = d ? C.owner.objects : void 0, U = I && A.hex ? wt(C.owner, C.from, C.to, S, {
      objects: J,
      approvedPath: S.routeId ? void 0 : A.path
    }) : A;
    if (!U || U.path.length !== A.path.length || U.path.some((le, se) => le.q !== A.path[se].q || le.r !== A.path[se].r)) return null;
    const te = C.owner.navigation, K = JSON.stringify([
      C.from.id,
      C.from.visibility,
      C.to.visibility,
      C.to.primaryObjectId,
      C.map.travelApprovalMode,
      $t(A),
      $t(U),
      U.hex ? Ye(te.grid) : "",
      U.points,
      ra(te, U)
    ]), ae = JSON.stringify([Ye(te.grid), U.path.map(he), U.points]);
    return j && (j.itinerary !== ae || !U.path[j.step]) ? null : { scope: C, publicQuote: A, actual: U, navigation: te, snapshot: K, itinerary: ae };
  }
  function ye(i) {
    if (!f() || typeof (i == null ? void 0 : i.requestId) != "string" || !i.requestId || i.requestId.length > 80 || h.has(i.requestId) || G.has(i.requestId)) return null;
    const d = g().find((w) => w.id === i.requesterId && !w.isGM);
    if (!d || typeof i.mapId != "string") return null;
    const x = i.travelScope === "object" ? i.systemId : "";
    if (i.travelScope === "object" && (typeof x != "string" || !x)) return null;
    const S = x ? i.toObjectId : i.toSystemId, I = x ? i.fromObjectId : i.fromSystemId, j = ce(i.course), C = j && de(i.mapId, x, S, j, !0), A = N.has(i.mapId) || [...h.values()].some((w) => w.mapId === i.mapId);
    if (A || !C || C.scope.from.id !== I || $t(C.publicQuote) !== i.quote)
      return Ge(
        { requestId: i.requestId, mapId: i.mapId },
        { reason: A ? "Another journey is already pending on this map." : "Course unavailable or changed. Plot a new course." }
      ), null;
    const { scope: J, publicQuote: U, actual: te, snapshot: K } = C, ae = Fs(g(), d.id, y(), J.map.travelApprovalMode), le = {
      action: "travel-ballot",
      requestId: i.requestId,
      mapId: J.map.id,
      mapTitle: J.map.title,
      ...H(J, x, !0),
      requesterId: d.id,
      requesterName: d.name,
      coordinatorId: game.user.id,
      estimate: Lt(U),
      fullEstimate: Lt(te),
      hex: te.hex,
      ...ae,
      accepted: /* @__PURE__ */ new Set(),
      declined: /* @__PURE__ */ new Set(),
      course: j,
      snapshot: K,
      player: !0,
      timeoutId: globalThis.setTimeout(() => {
        const w = h.get(i.requestId);
        w && Ge(w, { reason: "Travel request timed out." });
      }, Xs)
    };
    h.set(le.requestId, le), Q(le);
    const { fullEstimate: se, snapshot: Se, timeoutId: be, accepted: xe, declined: v, course: L, ..._ } = le;
    return _;
  }
  function ve(i) {
    var C;
    const d = oe(t(i.mapId)), x = i.travelScope === "object", S = x ? d.systems.find((A) => A.id === i.systemId) : null, I = x ? S == null ? void 0 : S.objects.find((A) => A.id === i.fromObjectId) : d.systems.find((A) => A.id === i.fromSystemId), j = x ? S == null ? void 0 : S.objects.find((A) => A.id === i.toObjectId) : d.systems.find((A) => A.id === i.toSystemId);
    if (!(!I || !j) && !((i.stopping || i.resuming) && (!Array.isArray(i.points) || i.points.length < 2 || !i.points.every((A) => Number.isFinite(A == null ? void 0 : A.x) && Number.isFinite(A == null ? void 0 : A.y))))) {
      try {
        (C = e.onAnimation) == null || C.call(e, i);
      } catch (A) {
        console.warn("Galaxy Map | Immersive animation failed", A);
      }
      r(i.mapId).forEach((A) => {
        var U;
        const J = a(A);
        if (J) {
          if (x) {
            if (A.activeSystemId !== S.id) return;
            A.selectedObjectId = j.id;
          } else {
            if (A.activeSystemId) return;
            A.selectedSystemId = j.id;
          }
          A.selectedRouteId = null, !(A.playerMode && (d.visibility !== "players" || x && S.visibility !== "players" || (x ? [I, j].some((te) => Tt(S, te) !== "players") : [I, j].some((te) => te.visibility !== "players")))) && ((U = A._animateShipTravel) == null || U.call(
            A,
            i.resuming ? i.points[0] : I,
            i.stopping ? i.points.at(-1) : j,
            J,
            i.points
          ));
        }
      });
    }
  }
  function je(i) {
    var d;
    h.delete(i.requestId), i.timeoutId && globalThis.clearTimeout(i.timeoutId), p.delete(i.requestId), (d = E.get(i.requestId)) == null || d.resolve(), E.delete(i.requestId), $.delete(i.requestId);
  }
  async function V(i) {
    var j, C, A;
    const d = i.systemId || "", x = d ? i.toObjectId : i.toSystemId, S = () => de(i.mapId, d, x, i.course, i.player, i.resume), I = S();
    if (N.has(i.mapId) || G.has(i.requestId) || !I || I.snapshot !== i.snapshot) {
      Ge(i, { reason: "Course unavailable or changed. Plot a new course." });
      return;
    }
    N.add(i.mapId), G.add(i.requestId), je(i);
    try {
      const J = ((j = i.resume) == null ? void 0 : j.step) ?? 0, U = aa(I.navigation, I.actual, J), te = {
        resuming: !!J,
        stopping: !!U,
        action: "travel-animation",
        requestId: i.requestId,
        mapId: i.mapId,
        ...H(I.scope, d, i.player),
        coordinatorId: game.user.id,
        points: ii(I.navigation, I.actual, J, U)
      }, K = i.player ? I.publicQuote : (C = de(i.mapId, d, x, i.course, !0, i.resume)) == null ? void 0 : C.publicQuote;
      K && K.path.length === I.actual.path.length && K.path.every((xe, v) => he(xe) === he(I.actual.path[v])) && game.socket.emit(Oe, {
        ...te,
        ...H(I.scope, d, !0),
        points: ii(I.navigation, K, J, U)
      }), ve(te), await new Promise((xe) => globalThis.setTimeout(xe, Nt));
      const ae = S();
      if (!ae || ae.snapshot !== i.snapshot || !f()) {
        Ge(i, { reason: "Course unavailable or changed. Plot a new course." });
        return;
      }
      const le = ((A = i.resume) == null ? void 0 : A.requestId) ?? i.requestId, se = ae.scope.from.id, Se = ae.actual.path[U];
      if (!(U ? await e.setEncounter(i.mapId, d, {
        ...Se,
        ...ht(Se, ae.navigation.grid),
        origin: se,
        destination: x,
        step: U,
        requestId: le,
        course: i.course,
        player: i.player,
        itinerary: ae.itinerary
      }) : i.travelScope === "object" ? await s(i.mapId, d, x) : await n(i.mapId, x))) throw new Error("Could not save the party location");
      i.player && game.socket.emit(Oe, { ...te, points: void 0, action: "travel-approved" }), c(U ? "Encounter! Travel paused. Choose Continue travel when ready." : `Arrived at ${i.toName}.`), await oa(ae.navigation, ae.actual, {
        mapId: i.mapId,
        systemId: d,
        requestId: le,
        origin: se,
        destination: x
      }, c, o, J, U);
    } catch (J) {
      console.error("Galaxy Map | Travel failed", J), Ge(i, { reason: "Travel could not be completed." });
    } finally {
      N.delete(i.mapId);
    }
  }
  function we(i) {
    if (!f()) return o("The primary GM can continue travel.");
    if (N.has(i)) return o("The current travel step is still running.");
    const d = oe(t(i) ?? {}), { systemId: x, encounter: S } = d.currentLocation;
    if (!S) return;
    const I = ce(S.course), j = I && de(i, x, S.destination, I, S.player, S);
    return j ? V({
      mapId: i,
      requestId: Ce("travel"),
      ...H(j.scope, x, S.player),
      course: I,
      snapshot: j.snapshot,
      player: S.player,
      resume: S
    }) : o("The course changed or is blocked. Restore it or set a new party location.");
  }
  function Je(i, d, x, S) {
    if (!f()) {
      o("The primary GM coordinates travel on this map.");
      return;
    }
    if (N.has(i) || [...h.values()].some((A) => A.mapId === i)) {
      o("Another journey is already pending on this map.");
      return;
    }
    const I = B(i, d, x, !1);
    if (!I) {
      o("The origin or travel destination is unavailable.");
      return;
    }
    const j = S ?? F(I, !1), C = de(i, d, x, j, !1);
    if (!C) {
      o("No available course to that destination.");
      return;
    }
    return V({
      mapId: i,
      requestId: Ce("travel"),
      ...H(I, d, !1),
      course: j,
      snapshot: C.snapshot,
      player: !1
    });
  }
  function Ge(i, { voterName: d = "", reason: x = "" } = {}) {
    je(i);
    const S = x || `${d || "A participant"} declined the request.`, I = {
      action: "travel-declined",
      requestId: i.requestId,
      mapId: i.mapId,
      fromName: i.fromName,
      toName: i.toName,
      voterName: d,
      reason: S,
      coordinatorId: game.user.id
    };
    i.player !== !1 && game.socket.emit(Oe, I), c(`Travel cancelled: ${S}`);
  }
  function u(i) {
    if (!f() || !(i != null && i.requestId)) return;
    const d = h.get(i.requestId);
    if (!d || !d.voterIds.includes(i.userId) || d.accepted.has(i.userId) || d.declined.has(i.userId)) return;
    i.accepted ? d.accepted.add(i.userId) : d.declined.add(i.userId);
    const x = zn(d);
    Q(d), x.outcome === "approved" ? V(d) : x.outcome === "declined" && Ge(d, {
      voterName: i.userName,
      reason: d.approvalMode === "unanimous" ? `${i.userName || "A participant"} declined the unanimous request.` : "The remaining votes cannot reach a majority."
    });
  }
  function l(i) {
    var d;
    i.requestId && p.delete(i.requestId), (d = E.get(i.requestId)) == null || d.resolve(), E.delete(i.requestId), $.delete(i.requestId);
  }
  function m(i) {
    var d, x;
    !T(i) || i.coordinatorId === ((d = game.user) == null ? void 0 : d.id) || (l(i), (x = ui.notifications) == null || x.info(i.stopping ? "Encounter! Travel paused." : `Travel approved: ${i.fromName} to ${i.toName}.`));
  }
  function P(i) {
    var d, x;
    !T(i) || i.coordinatorId === ((d = game.user) == null ? void 0 : d.id) || (l(i), (x = ui.notifications) == null || x.warn(`Travel cancelled: ${i.reason || `${i.voterName || "A participant"} declined.`}`));
  }
  return {
    requestTravelToSystem: b,
    requestTravelToObject: k,
    initiateGMTravel: Je,
    continueTravel: we,
    promptForTravelRequest: M,
    isPrimaryGMMessage: T,
    handleTravelProgress: Y,
    trackTravelRequest: ye,
    animateTravelOnOpenMaps: ve,
    handleTravelVote: u,
    handleTravelApproved: m,
    handleTravelDeclined: P
  };
}
function la(e) {
  return `
    <div class="gmf-texture-guide" data-texture-guide data-shape="${Ee(e)}">
      <figure data-guide-shape="sphere">
        <div class="gmf-uv-map gmf-uv-map--sphere" aria-hidden="true">
          <img class="gmf-uv-texture-preview" data-texture-guide-preview alt="" draggable="false" hidden />
          <b class="gmf-uv-guide-grid"></b>
          <span class="gmf-uv-pole gmf-uv-pole--north">North pole · 15%</span>
          <span class="gmf-uv-equator">Equator · 50%</span>
          <span class="gmf-uv-pole gmf-uv-pole--south">South pole · 15%</span>
          <i class="gmf-uv-seam">wrap seam</i>
        </div>
        <figcaption><strong>2048×1024 · 2:1</strong> Left and right join. Keep important details out of the pale polar bands, where the image pinches to a point.</figcaption>
      </figure>
      <figure data-guide-shape="asteroid">
        <div class="gmf-uv-map gmf-uv-map--asteroid" aria-hidden="true">
          <img class="gmf-uv-texture-preview" data-texture-guide-preview alt="" draggable="false" hidden />
          <b class="gmf-uv-guide-grid"></b>
          <span class="gmf-uv-pole gmf-uv-pole--north">Distorted pole · 15%</span>
          <span class="gmf-uv-equator">Best detail near equator · 50%</span>
          <span class="gmf-uv-pole gmf-uv-pole--south">Distorted pole · 15%</span>
          <i class="gmf-uv-seam">wrap seam</i>
        </div>
        <figcaption><strong>2048×1024 · 2:1</strong> Uses the full 8×4 grid. There are no required circles or fixed crater positions. Left and right join; place recognizable features near the equator and expect organic distortion.</figcaption>
      </figure>
      <figure data-guide-shape="donut">
        <div class="gmf-uv-map gmf-uv-map--donut" aria-hidden="true">
          <img class="gmf-uv-texture-preview" data-texture-guide-preview alt="" draggable="false" hidden />
          <b class="gmf-uv-guide-grid"></b>
          <span class="gmf-uv-donut-ring">Around ring →</span>
          <span class="gmf-uv-donut-tube">Around tube ↓</span>
          <span class="gmf-uv-donut-landmark is-outer-top">Outer bend · 0%</span>
          <span class="gmf-uv-donut-landmark is-side-a">Side A · 25%</span>
          <span class="gmf-uv-donut-landmark is-inner">Inner bend · 50%</span>
          <span class="gmf-uv-donut-landmark is-side-b">Side B · 75%</span>
          <span class="gmf-uv-donut-landmark is-outer-bottom">Outer bend · 100%</span>
        </div>
        <figcaption><strong>2048×1024 · 2:1</strong> Top and bottom meet on the outer bend. The center line becomes the inner bend; 25% and 75% become the two sides. Left/right join as the texture travels around the ring, so all four edges must be seamless.</figcaption>
      </figure>
      <figure data-guide-shape="cube">
        <div class="gmf-uv-map gmf-uv-map--cube" aria-hidden="true">
          <img class="gmf-uv-texture-preview" data-texture-guide-preview alt="" draggable="false" hidden />
          <b class="gmf-uv-guide-grid"></b>
          <span class="is-top">Top</span><span class="is-left">Left</span><span class="is-front">Front</span>
          <span class="is-right">Right</span><span class="is-back">Back</span><span class="is-bottom">Bottom</span>
        </div>
        <figcaption><strong>2048×1536 · 4:3</strong> The full 4×3 grid contains twelve 512px squares. Draw only in the six labeled squares; the six dim squares are unused.</figcaption>
      </figure>
      <figure data-guide-shape="cylinder">
        <div class="gmf-uv-map gmf-uv-map--cylinder" aria-hidden="true">
          <img class="gmf-uv-texture-preview" data-texture-guide-preview alt="" draggable="false" hidden />
          <b class="gmf-uv-guide-grid"></b>
          <span class="gmf-uv-cap gmf-uv-cap--top">Top<br>25% × 25%</span>
          <span class="gmf-uv-cylinder-side">Side band · 100% × 50%<br>left/right join</span>
          <span class="gmf-uv-cap gmf-uv-cap--bottom">Bottom<br>25% × 25%</span>
          <i class="gmf-uv-row-label is-top">25%</i><i class="gmf-uv-row-label is-middle">50%</i><i class="gmf-uv-row-label is-bottom">25%</i>
        </div>
        <figcaption><strong>2048×2048 · 1:1</strong> The middle 50% is the side. Each cap is a 512px circle.</figcaption>
      </figure>
      <figure data-guide-shape="crystal">
        <div class="gmf-uv-map gmf-uv-map--crystal" aria-hidden="true">
          <img class="gmf-uv-texture-preview" data-texture-guide-preview alt="" draggable="false" hidden />
          <b class="gmf-uv-guide-grid"></b>
          ${Array.from({ length: 4 }, (t, n) => `<span class="is-face-${n + 1}">Side ${n + 1}<br>upper</span>`).join("")}
          ${Array.from({ length: 4 }, (t, n) => `<span class="is-face-${n + 5}">Side ${n + 1}<br>lower</span>`).join("")}
          <i class="gmf-uv-grid-label is-columns">4 columns · 512px each</i>
        </div>
        <figcaption><strong>2048×1024 · 2:1</strong> Divide the image into four 512×512 columns. Each column is one continuous crystal side: its upper triangle sits directly above its matching lower triangle.</figcaption>
      </figure>
    </div>
  `;
}
let He = null;
const ot = /* @__PURE__ */ new Map();
let pe = null, dt = null;
function si(e) {
  return foundry.utils.deepClone(e);
}
function Xe(e) {
  var t;
  (t = ui.notifications) == null || t.error(`[Galaxy Map] ${e}`);
}
function ct(e) {
  var t;
  (t = ui.notifications) == null || t.info(`[Galaxy Map] ${e}`);
}
function In(e = "change galaxy maps") {
  var t;
  return (t = game.user) != null && t.isGM ? !0 : (Xe(`Only a GM can ${e}.`), !1);
}
function Ji() {
  return game.users.filter((e) => e.active);
}
function Zi() {
  return Ji().filter((e) => e.isGM).sort((e, t) => String(e.id).localeCompare(String(t.id)))[0] ?? null;
}
function Ki() {
  var e, t;
  return !!((e = game.user) != null && e.isGM && ((t = Zi()) == null ? void 0 : t.id) === game.user.id);
}
const {
  getMapStore: ri,
  saveMapStore: ai,
  getRawMap: yt,
  createMap: Qi,
  updateMap: da,
  updateMapMetadata: es,
  deleteMap: ts,
  duplicateMap: ns,
  upsertSystem: is,
  upsertObject: ss,
  savePlanetLocation: rs,
  removePlanetLocation: as,
  unlinkPlanetScene: os,
  deleteObject: wn,
  moveObject: ua,
  setPrimaryObject: fa,
  saveObjectPosition: cs,
  setObjectVisibility: ls,
  deleteSystem: xn,
  setCurrentSystem: Mn,
  setCurrentObject: En,
  setEncounter: ma,
  editSectors: pa,
  upsertRoute: ds,
  deleteRoute: Ln,
  upsertFaction: us,
  deleteFaction: Pn,
  hideFactionFromPlayers: fs,
  saveSystemPosition: ms,
  revealSystemToPlayers: ps,
  hideSystemFromPlayers: Tn,
  revealRouteToPlayers: hs,
  hideRouteFromPlayers: _n,
  importMapData: gs,
  exportMap: kn,
  getMaps: _t,
  getSystem: ha,
  getObject: ga,
  getSceneIdsForSystem: ya,
  getSceneIdsForObject: ba,
  getObjectsForScene: Sa,
  getSystemsForScene: va,
  updateOpenPlanetLocations: Ia
} = sa({ notifyError: Xe, notifyInfo: ct, requireGM: In, refreshOpenApps: xt, closeOpenMap: ka, getOpenMapViews: Vt });
function ys(e) {
  var n;
  const t = bs(e);
  return ((n = t == null ? void 0 : t.closest) == null ? void 0 : n.call(t, ".window-app, .application, .app")) ?? t;
}
function wa(e) {
  return e.map((t) => {
    var r, a;
    const n = ys(t);
    if (!n) return null;
    const s = Number.parseInt(((a = (r = globalThis.getComputedStyle) == null ? void 0 : r.call(globalThis, n)) == null ? void 0 : a.zIndex) ?? "", 10);
    return { app: t, zIndex: n.style.zIndex || (Number.isFinite(s) ? String(s) : "") };
  }).filter(Boolean);
}
function Zt(e) {
  for (const t of e) {
    const n = ys(t.app);
    !(n != null && n.isConnected) || !t.zIndex || (n.style.zIndex = t.zIndex);
  }
}
async function xt(e = null) {
  var a;
  kt.refresh(e);
  const t = [...ot.entries()].filter(([c, o]) => (o == null ? void 0 : o.rendered) && (!e || c === e)).map(([, c]) => c);
  pe != null && pe.rendered && (!e || pe.mapId === e) && t.push(pe);
  const n = [He != null && He.rendered ? He : null, ...t].filter(Boolean), s = wa(n), r = n.map((c) => Promise.resolve(c.render({ force: !0 })));
  Zt(s), await Promise.allSettled(r), Zt(s), (a = globalThis.requestAnimationFrame) == null || a.call(globalThis, () => Zt(s));
}
function Vt(e) {
  const t = [...ot.values()];
  return pe && t.push(pe), t.filter((n) => (n == null ? void 0 : n.rendered) && n.mapId === e);
}
function bs(e) {
  return e.element ?? null;
}
const {
  requestTravelToSystem: qn,
  requestTravelToObject: Cn,
  initiateGMTravel: Ss,
  continueTravel: vs,
  promptForTravelRequest: oi,
  isPrimaryGMMessage: xa,
  handleTravelProgress: Ma,
  trackTravelRequest: Ea,
  animateTravelOnOpenMaps: La,
  handleTravelVote: Pa,
  handleTravelApproved: Ta,
  handleTravelDeclined: _a
} = ca({
  onAnimation: (e) => kt.travel(e),
  getRawMap: yt,
  setCurrentSystem: Mn,
  setCurrentObject: En,
  setEncounter: ma,
  getOpenMapViews: Vt,
  getAppHtml: bs,
  notifyInfo: ct,
  notifyError: Xe,
  getActiveUsers: Ji,
  getPrimaryGM: Zi,
  isPrimaryGM: Ki
});
function ka(e) {
  const t = ot.get(e);
  t && t.close(), (pe == null ? void 0 : pe.mapId) === e && pe.close();
}
function We(e, t = {}) {
  var o;
  const n = yt(e);
  if (!n)
    return Xe(`Map "${e}" was not found.`), null;
  const s = !((o = game.user) != null && o.isGM) || t.playerMode === !0;
  if (s && n.visibility !== "players" && !t.broadcast)
    return Xe("That galaxy map is not visible to players."), null;
  const r = s ? `player:${e}` : e, a = s && (pe == null ? void 0 : pe.mapId) === e ? pe : ot.get(r);
  if (a != null && a.rendered)
    return a.bringToFront(), a;
  const c = new Fa({ mapId: e, playerMode: s });
  return s ? pe = c : ot.set(r, c), c.render({ force: !0 }), c;
}
async function qa(e, t, n = {}) {
  var r;
  if (!e || !t) return !1;
  const s = We(e, {
    playerMode: n.playerMode ?? !((r = game.user) != null && r.isGM),
    broadcast: n.broadcast === !0
  });
  return s != null && s.focusSystem ? s.focusSystem(t, n) : !1;
}
async function Is(e, t = {}, n = {}) {
  var c, o;
  const s = String(t.systemId || ""), r = String(t.objectId || "");
  if (!e || !s) return !1;
  const a = We(e, { playerMode: n.playerMode ?? !((c = game.user) != null && c.isGM), broadcast: n.broadcast === !0 });
  return a ? r && a.focusLocation ? a.focusLocation(s, r, n) : (o = a.focusSystem) == null ? void 0 : o.call(a, s, n) : !1;
}
function Ca(e, t = "") {
  var s;
  let n = !1;
  for (const r of Vt(e))
    n = ((s = r.clearSystemFocus) == null ? void 0 : s.call(r, t)) || n;
  return n;
}
function On() {
  return In("open the map manager") ? (He || (He = new Aa()), He.render({ force: !0 }), He) : null;
}
function An() {
  const e = ws();
  return e.length ? e.length === 1 ? We(e[0].id, { playerMode: !0 }) : (dt || (dt = new $a()), dt.render({ force: !0 }), dt) : (ct("No galaxy map is currently visible to players."), null);
}
function ws() {
  return _t().filter((e) => e.visibility === "players").sort((e, t) => e.title.localeCompare(t.title));
}
function Oa() {
  var t;
  const e = _t().sort((n, s) => n.title.localeCompare(s.title));
  return (t = game.user) != null && t.isGM ? e.length === 1 ? We(e[0].id) : On() : An();
}
function xs(e) {
  if (In("broadcast galaxy maps")) {
    if (!yt(e)) {
      Xe(`Map "${e}" was not found.`);
      return;
    }
    game.socket.emit(Oe, { action: "open", mapId: e }), ct("Map broadcast sent to players.");
  }
}
const Aa = lr({
  templateRoot: $e,
  getMaps: _t,
  prepareMapForManager: Wr,
  getRawMap: yt,
  importMapData: gs,
  exportMap: kn,
  duplicateMap: ns,
  deleteMap: ts,
  createMap: Qi,
  deleteSystem: xn,
  deleteObject: wn,
  deleteRoute: Ln,
  deleteFaction: Pn,
  openMap: We,
  showMapToPlayers: xs,
  hideSystemFromPlayers: Tn,
  hideRouteFromPlayers: _n,
  hideFactionFromPlayers: fs,
  notifyError: Xe,
  clearManagerApp: (e) => {
    He === e && (He = null);
  }
}), $a = ta({
  templateRoot: $e,
  getVisibleMaps: ws,
  openMap: We,
  clearChooser: (e) => {
    dt === e && (dt = null);
  }
}), kt = Cs({
  getRawMap: yt,
  getMaps: _t,
  openMap: We,
  focusLocation: Is,
  notifyError: Xe,
  initiateGMTravel: Ss,
  continueTravel: vs,
  requestTravelToObject: Cn,
  requestTravelToSystem: qn,
  closeDetails: async (e) => {
    for (const t of Vt(e)) t.planetSystemId && await t.close();
  }
}), Fa = ea({
  immersive: kt,
  templateRoot: $e,
  getRawMap: yt,
  prepareMapForDisplay: Xr,
  upsertSystem: is,
  upsertObject: ss,
  upsertRoute: ds,
  editSectors: pa,
  upsertFaction: us,
  updateMapMetadata: es,
  deleteFaction: Pn,
  getTextureGuideMarkup: la,
  activateObjectEditorControls: ia,
  revealSystemToPlayers: ps,
  revealRouteToPlayers: hs,
  hideSystemFromPlayers: Tn,
  setObjectVisibility: ls,
  hideRouteFromPlayers: _n,
  deleteSystem: xn,
  deleteObject: wn,
  deleteRoute: Ln,
  setCurrentSystem: Mn,
  setCurrentObject: En,
  requestTravelToSystem: qn,
  requestTravelToObject: Cn,
  initiateGMTravel: Ss,
  continueTravel: vs,
  exportMap: kn,
  notifyInfo: ct,
  notifyError: Xe,
  saveSystemPosition: ms,
  saveObjectPosition: cs,
  savePlanetLocation: rs,
  removePlanetLocation: as,
  unlinkPlanetScene: os,
  clearMapView: (e) => {
    e.playerMode && pe === e && (pe = null);
    for (const [t, n] of ot.entries())
      n === e && ot.delete(t);
  }
});
function Ra() {
  const e = game.modules.get("holosuite-core"), t = e != null && e.active ? e.api : null;
  return t != null && t.registerApp ? (t.registerApp({
    brandingInApp: !0,
    id: ge,
    title: "Galaxy Map",
    icon: "fa-solid fa-route",
    premium: !1,
    description: "Open cinematic campaign maps and navigation charts.",
    open: () => {
      var n;
      return (n = game.user) != null && n.isGM ? On() : An();
    }
  }), !0) : !1;
}
Hooks.once("init", async () => {
  game.settings.register(ge, ci, {
    name: "Enable Factions",
    hint: "Show faction controls, ratings, and territories on galaxy maps. Turning this off keeps existing faction data.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    requiresReload: !0,
    onChange: () => xt()
  });
  for (const e of ["reputation", "prominence"]) {
    const { setting: t, title: n, icon: s, labelsSetting: r, percentagesSetting: a } = gt[e];
    for (const [c, o, g] of [[r, "Labels", !0], [a, "Percentages", !1]])
      game.settings.register(ge, c, {
        name: `Show ${n} ${o}`,
        hint: g ? `Show the named rating in the ${n} tab.` : `Show a bar and numeric percentage in the ${n} tab.`,
        scope: "world",
        config: Be(),
        type: Boolean,
        default: g,
        onChange: () => xt()
      });
    game.settings.register(ge, t, {
      scope: "world",
      config: !1,
      type: Object,
      default: { ratings: Ni(e) },
      onChange: () => xt()
    }), Be() && game.settings.registerMenu(ge, `faction${n}`, {
      name: `Faction ${n}`,
      label: `Edit ${n} Ratings`,
      hint: `Rename, add, or remove the ${e} ratings available on galaxy maps in this world.`,
      icon: s,
      type: na($e, e),
      restricted: !0
    });
  }
  game.settings.register(ge, Kt, {
    onChange: () => kt.refresh(),
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(ge, Ft, {
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(ge, Qt, {
    scope: "world",
    config: !1,
    type: Boolean,
    default: !1
  }), Handlebars.registerHelper("gmfEq", (e, t) => e === t), Handlebars.registerHelper("gmfJson", (e) => JSON.stringify(e, null, 2)), Handlebars.registerHelper("gmfPercent", (e) => `${Number(e).toFixed(3)}%`), Handlebars.registerHelper("gmfFallback", (e, t) => e || t), Hooks.on("renderDialog", (e, t) => {
    var r, a;
    const n = Di(t), s = ((r = n == null ? void 0 : n.closest) == null ? void 0 : r.call(n, ".window-app, .application, .app")) ?? n;
    (a = s == null ? void 0 : s.classList) != null && a.contains("galaxy-map") && rr(e, t);
  }), await loadTemplates([
    `${$e}/map-manager.hbs`,
    `${$e}/galaxy-map.hbs`,
    `${$e}/map-context-menu.hbs`,
    `${$e}/celestial-icon.hbs`,
    `${$e}/object-appearance-panel.hbs`,
    `${$e}/system-details.hbs`,
    `${$e}/faction-panel.hbs`,
    `${$e}/player-map-chooser.hbs`
  ]);
});
Hooks.once("ready", async () => {
  kt.install(), game.galaxyMap = {
    openMap: We,
    focusSystem: qa,
    focusLocation: Is,
    clearSystemFocus: Ca,
    openMapManager: On,
    openGalaxyMapFromSceneControls: Oa,
    openPlayerMapChooser: An,
    createMap: Qi,
    getMaps: _t,
    getSystem: ha,
    getObject: ga,
    getSceneIdsForSystem: ya,
    getSystemsForScene: va,
    getSceneIdsForObject: ba,
    getObjectsForScene: Sa,
    showMapToPlayers: xs,
    updateMap: da,
    updateMapMetadata: es,
    deleteMap: ts,
    duplicateMap: ns,
    upsertSystem: is,
    deleteSystem: xn,
    upsertObject: ss,
    deleteObject: wn,
    moveObject: ua,
    setPrimaryObject: fa,
    upsertRoute: ds,
    deleteRoute: Ln,
    upsertFaction: us,
    deleteFaction: Pn,
    saveSystemPosition: ms,
    saveObjectPosition: cs,
    savePlanetLocation: rs,
    removePlanetLocation: as,
    unlinkPlanetScene: os,
    setCurrentSystem: Mn,
    setCurrentObject: En,
    revealSystemToPlayers: ps,
    revealRouteToPlayers: hs,
    hideSystemFromPlayers: Tn,
    setObjectVisibility: ls,
    hideRouteFromPlayers: _n,
    hideFactionFromPlayers: fs,
    requestTravelToSystem: qn,
    requestTravelToObject: Cn,
    importMapData: gs,
    exportMap: kn
  };
  const e = game.modules.get(ge);
  if (e && (e.api = game.galaxyMap), Ra(), Ki()) {
    const t = ri();
    if (Object.values(t).some((s) => Number((s == null ? void 0 : s.schemaVersion) || 1) < et)) {
      const s = si(game.settings.get(ge, Ft) ?? {});
      Object.keys(s).length || await game.settings.set(ge, Ft, t);
      const r = Object.fromEntries(Object.entries(t).map(([a, c]) => [a, oe(c)]));
      await ai(r), ct('Your galaxy maps were updated to the new format. Everything from the old single map is now inside a system called "System 1", and a backup of the old data was kept.');
    }
    if (!game.settings.get(ge, Qt)) {
      const s = si(game.settings.get(ge, Ft) ?? {}), r = ri();
      let a = 0;
      for (const [c, o] of Object.entries(s)) {
        if (!r[c]) continue;
        const g = oe(r[c]);
        for (const y of (o == null ? void 0 : o.systems) ?? []) {
          const f = qi(y == null ? void 0 : y.planetLocations);
          if (!f.length) continue;
          const h = g.systems.flatMap((p) => p.objects).find((p) => p.id === y.id || p.id === `${y.id}-object`);
          !h || h.planetLocations.length || (h.planetLocations = f.filter((p) => h.sceneIds.includes(p.sceneId)), a += h.planetLocations.length);
        }
        r[c] = oe(g);
      }
      a && (await ai(r), ct(`Restored ${a} surface location${a === 1 ? "" : "s"} that went missing in an earlier update.`)), await game.settings.set(ge, Qt, !0);
    }
  }
  game.socket.on(Oe, (t = {}) => {
    var n, s, r, a, c;
    if (t.action === "travel-request") {
      const o = Ea(t);
      o && (game.socket.emit(Oe, o), oi(o));
      return;
    }
    if (t.action === "travel-ballot") {
      xa(t) && t.coordinatorId !== ((n = game.user) == null ? void 0 : n.id) && oi(t);
      return;
    }
    if (t.action === "travel-vote") {
      Pa(t);
      return;
    }
    if (t.action === "travel-progress") {
      Ma(t);
      return;
    }
    if (t.action === "travel-approved") {
      Ta(t);
      return;
    }
    if (t.action === "travel-declined") {
      _a(t);
      return;
    }
    if (t.action === "travel-animation") {
      t.coordinatorId !== ((s = game.user) == null ? void 0 : s.id) && La(t);
      return;
    }
    if (t.action === "planet-locations") {
      Ia(t.mapId, t.systemId, t.objectId);
      return;
    }
    if (t.action === "refresh") {
      (r = game.user) != null && r.isGM ? xt(t.mapId) : (pe == null ? void 0 : pe.mapId) === t.mapId && pe.render({ force: !0 });
      return;
    }
    (a = game.user) != null && a.isGM || (t.action === "open" && t.mapId && (pe == null || pe.close(), We(t.mapId, { playerMode: !0, broadcast: !0 })), t.action === "notify" && ((c = ui.notifications) == null || c.info(t.message || "New system discovered."), (pe == null ? void 0 : pe.mapId) === t.mapId && pe.render({ force: !0 })));
  }), console.log(`${ge} | Ready. API available at game.galaxyMap.`);
});
export {
  fi as D,
  bt as G,
  Nt as T,
  Be as a,
  zi as b,
  jt as c,
  he as d,
  Na as e,
  Lt as f,
  Ue as g,
  zt as h,
  Bs as i,
  ut as j,
  Xr as k,
  Hr as l,
  Jr as m,
  Zr as n,
  Ii as o,
  pn as p,
  wt as q,
  Yi as r,
  qr as t,
  dr as u
};
