var Ts = Object.defineProperty;
var _s = (e, t, n) => t in e ? Ts(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var re = (e, t, n) => _s(e, typeof t != "symbol" ? t + "" : t, n);
const he = "galaxy-map", Ft = "maps", ai = "enableFactions", ks = "showProminencePercentages", qs = "reputationRatings", Cs = "prominenceRatings", Rt = "schemaV1Backup", Qt = "surfaceLocationRecoveryV2", Ae = `module.${he}`, $e = `modules/${he}/templates`;
function As(e) {
  return (e == null ? void 0 : e.version) !== 1 || typeof e.mapId != "string" || !e.mapId.trim() ? null : e.scope === "galaxy" ? { version: 1, mapId: e.mapId, scope: "galaxy", systemId: "" } : e.scope === "system" && typeof e.systemId == "string" && e.systemId.trim() ? { version: 1, mapId: e.mapId, scope: "system", systemId: e.systemId } : null;
}
const Qe = (e) => {
  var t;
  return As((t = e == null ? void 0 : e.getFlag) == null ? void 0 : t.call(e, he, "immersive"));
};
function Os(e, t, n) {
  let s;
  async function r() {
    const m = e.folders.find((g) => g.type === "Scene" && g.name === "GalaxyMap" && !g.folder);
    return m || (s ?? (s = n({ name: "GalaxyMap", type: "Scene", color: "#87CEFA" }).finally(() => {
      s = void 0;
    })), s);
  }
  const a = /* @__PURE__ */ new Map();
  function l(m, g = "") {
    return e.scenes.find((f) => {
      const h = Qe(f);
      return (h == null ? void 0 : h.mapId) === m && h.systemId === g;
    });
  }
  function o(m, g = "") {
    if (!e.user.isGM || !(m != null && m.id)) throw Error("A GM and an existing map are required.");
    const f = m.systems.find((_) => _.id === g);
    if (g && !f) throw Error("Missing system.");
    const h = JSON.stringify([m.id, g]), y = l(m.id, g);
    if (y) return Promise.resolve(y);
    if (!a.has(h)) {
      const _ = { version: 1, mapId: m.id, scope: f ? "system" : "galaxy", ...f && { systemId: g } };
      a.set(h, r().then((N) => t({
        folder: N.id,
        name: f ? m.title + " / " + f.name + " · 3D" : m.title + " · 3D",
        navigation: !0,
        navName: "Galaxy Map · 3D",
        active: !1,
        grid: { type: 0 },
        backgroundColor: "#03070b",
        thumb: "icons/svg/compass.svg",
        flags: { [he]: { immersive: _ } }
      })).finally(() => a.delete(h)));
    }
    return a.get(h);
  }
  return { find: l, ensure: o };
}
function $s(e, t = () => import("./renderer-BRZoCwp-.js")) {
  const n = Os({
    get scenes() {
      return game.scenes;
    },
    get folders() {
      return game.folders;
    },
    get user() {
      return game.user;
    }
  }, (C) => CONFIG.Scene.documentClass.create(C), (C) => CONFIG.Folder.documentClass.create(C));
  let s = 0, r, a, l = "", o = !1;
  const m = /* @__PURE__ */ new Set();
  function g() {
    s++, m.clear(), r == null || r.dispose(), r = void 0, a == null || a.remove(), a = void 0, l = "";
  }
  function f(C, $) {
    g();
    const z = {
      canvas: "Enable Foundry canvas to open the immersive scene.",
      startup: "The immersive view could not start. Check Foundry canvas and WebGL 2 support.",
      context: "The immersive view lost its WebGL context. The 2D map is available.",
      render: "The immersive chart could not be drawn. The 2D map is available."
    };
    e.notifyError(z[$]), C && e.getRawMap(C) && e.openMap(C);
  }
  async function h(C) {
    var b, q, j, w;
    g();
    const $ = C == null ? void 0 : C.scene, z = Qe($);
    if (!z) return;
    const F = s;
    l = z.mapId;
    const B = ((b = C.app) == null ? void 0 : b.canvas) ?? ((q = C.app) == null ? void 0 : q.view);
    if (!(B != null && B.parentElement)) return f(l, "canvas");
    try {
      const { mount: E } = await t();
      if (F !== s || !B.isConnected || (await ((j = e.closeDetails) == null ? void 0 : j.call(e, z.mapId)), F !== s || !B.isConnected)) return;
      a = document.createElement("section"), a.className = "gmf-immersive", a.dataset.holosuiteBranding = he, a.style.zIndex = getComputedStyle(B).zIndex, B.after(a);
      const U = (w = document.getElementById) == null ? void 0 : w.call(document, "sidebar"), Q = () => {
        if (F !== s) return;
        const X = B.getBoundingClientRect(), se = U == null ? void 0 : U.getBoundingClientRect(), de = se && se.width > 180 && se.left > X.left + 320 && se.height > X.height * 0.5 ? Math.min(X.width, se.left - X.left) : X.width;
        Object.assign(a.style, {
          left: X.left + "px",
          top: X.top + "px",
          width: de + "px",
          height: X.height + "px"
        });
      };
      Q(), r = E(a, z, {
        ...e,
        fit: Q,
        view: B,
        sidebar: U,
        exit: () => {
          g();
          const X = document.createElement("button");
          X.type = "button", X.className = "gmf-resume", X.textContent = "Resume 3D", X.style.zIndex = getComputedStyle(B).zIndex, X.onclick = async () => {
            var se, de;
            await ((se = e.closeDetails) == null ? void 0 : se.call(e, z.mapId)), a === X && ((de = C.scene) == null ? void 0 : de.id) === $.id && h(C);
          }, B.after(X), a = X;
        },
        fail: (X = "render") => {
          F === s && f(z.mapId, X);
        },
        repair: async (X) => {
          !game.user.isGM || !e.getRawMap(X) || await $.setFlag(he, "immersive", { version: 1, mapId: X, scope: "galaxy", systemId: "" });
        }
      });
    } catch (E) {
      if (F !== s) return;
      console.error("Galaxy Map | Immersive mount failed", E), f(z.mapId, "startup");
    }
  }
  let y;
  function _(C) {
    const $ = y;
    $ && (y = void 0, requestAnimationFrame(() => {
      const { target: z, loading: F } = $;
      !C.ready || C.loading || C.scene !== F || game.scenes.viewed !== F || game.scenes.active !== z || z === F || z.view().catch((B) => console.warn("Galaxy Map | Scene switch failed", B));
    }));
  }
  function N() {
    var C;
    Hooks.on("canvasReady", ($) => (_($), h($))), Hooks.on("canvasTearDown", g), Hooks.on("updateScene", ($, z) => {
      var F, B, b;
      if (z.active && game.settings.get("core", "noCanvas") && Qe($)) return f(Qe($).mapId, "canvas");
      if (z.active) {
        const q = globalThis.canvas;
        y = q != null && q.loading && (Qe($) || Qe(q.scene)) ? { target: $, loading: q.scene } : void 0, q != null && q.ready && _(q);
      }
      $.id === ((B = (F = globalThis.canvas) == null ? void 0 : F.scene) == null ? void 0 : B.id) && ((b = z.flags) != null && b[he]) && h(canvas);
    }), window.addEventListener("pagehide", g), (C = globalThis.canvas) != null && C.ready ? h(canvas) : game.settings.get("core", "noCanvas") && Qe(game.scenes.active) && f(Qe(game.scenes.active).mapId, "canvas");
  }
  async function G(C, $, z) {
    var F, B;
    if (!(o || !game.user.isGM)) {
      o = !0;
      try {
        const b = await n.ensure(e.getRawMap(C), $);
        if (!b) return;
        if (game.settings.get("core", "noCanvas")) return e.notifyError("Enable Foundry canvas to open the immersive scene.");
        await z.close(), ((B = (F = globalThis.canvas) == null ? void 0 : F.scene) == null ? void 0 : B.id) === b.id && canvas.ready ? await h(canvas) : await b.view();
      } catch (b) {
        console.error(b), e.notifyError("Could not open the immersive scene. Check scene permissions and canvas settings.");
      } finally {
        o = !1;
      }
    }
  }
  return {
    install: N,
    open: G,
    start: h,
    stop: g,
    find: n.find,
    setPlanetView(C, $) {
      if (!r) return;
      const z = m.size > 0;
      $ ? m.add(C) : m.delete(C), z !== m.size > 0 && r.setPaused(!z);
    },
    refresh: (C) => {
      if (!(!r || C && C !== l))
        try {
          r.refresh();
        } catch ($) {
          console.error("Galaxy Map | Immersive refresh failed", $), f(l, "render");
        }
    },
    travel: (C) => {
      C.mapId === l && (r == null || r.travel(C));
    }
  };
}
function at(e, t, n, s) {
  const r = e === "" || e == null ? NaN : Number(e);
  return Number.isFinite(r) ? Math.min(s, Math.max(n, r)) : t;
}
function oi(e = {}) {
  return {
    elevation: at(e.elevation, 0, -200, 200),
    scale3d: at(e.scale3d, 1, 0.1, 12)
  };
}
function ci(e = {}) {
  return {
    ...oi(e),
    inclination: at(e.inclination, 0, -90, 90),
    axialTilt: at(e.axialTilt, 0, -180, 180),
    rotationSpeed: at(e.rotationSpeed, 1.5, -90, 90)
  };
}
function Gt(e = {}, t = !1) {
  const n = (s, r) => t && (e[s] == null || e[s] === "") ? null : r;
  return {
    skyImage: typeof e.skyImage == "string" ? e.skyImage.trim().replace(/^modules\/galaxy-map\/assets\/space-panorama\.png$/, li) : "",
    skyBrightness: n("skyBrightness", at(e.skyBrightness, 70, 0, 200)),
    territoryThickness: n("territoryThickness", at(e.territoryThickness, 9, 1, 100))
  };
}
const li = "modules/galaxy-map/assets/space-panorama.webp";
function Ba(e, t) {
  return {
    panorama: (t == null ? void 0 : t.skyImage) || e.skyImage || li,
    brightness: ((t == null ? void 0 : t.skyBrightness) ?? e.skyBrightness ?? 70) / 100,
    thickness: (t == null ? void 0 : t.territoryThickness) ?? e.territoryThickness ?? 9
  };
}
const It = [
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
], di = [
  ...It,
  { value: "color", label: "Flat color" },
  { value: "custom", label: "Custom texture" },
  { value: "none", label: "No detail view" }
], Fs = [
  { value: "sphere", label: "Sphere" },
  { value: "cube", label: "Cube" },
  { value: "donut", label: "Donut" },
  { value: "asteroid", label: "Asteroid" },
  { value: "crystal", label: "Crystal" },
  { value: "cylinder", label: "Cylinder" }
], Rs = [
  { value: "smooth", label: "Smooth" },
  { value: "matte", label: "Matte" },
  { value: "holographic", label: "Holographic" }
];
function zt(e) {
  return Fs.some((t) => t.value === e) ? String(e) : "sphere";
}
function fi(e) {
  return Rs.some((t) => t.value === e) ? String(e) : "smooth";
}
function cn(e) {
  return e === "auto" ? "ice" : di.some((t) => t.value === e) ? String(e) : "ice";
}
const mi = /* @__PURE__ */ new Set(["color", "custom", "none"]), Nn = {
  sphere: It.map((e) => e.value).filter((e) => !["prison", "anomaly", "cube", "donut-planet"].includes(e)),
  cube: ["cube"],
  donut: ["donut-planet"],
  asteroid: ["asteroid"],
  crystal: ["anomaly"],
  cylinder: ["prison"]
};
function pi(e) {
  const t = new Set(Nn[zt(e)] ?? Nn.sphere);
  return di.filter((n) => t.has(n.value) || mi.has(n.value));
}
function hi(e, t) {
  var r;
  const n = cn(e), s = pi(t);
  return s.some((a) => a.value === n) ? n : ((r = s.find((a) => !mi.has(a.value))) == null ? void 0 : r.value) ?? "color";
}
function js(e) {
  return e === "black-hole";
}
function Ue(e, t = "") {
  if (!e || e.obscured || e.planetPreset === "none") return null;
  const n = cn(e.planetPreset), s = It.find((l) => l.value === t) ?? It.find((l) => l.value === n) ?? It[0], r = !t && n === "custom" && !!e.planetTexture, a = !t && n === "color";
  return {
    texture: a ? null : r ? e.planetTexture : `modules/galaxy-map/assets/planets/${s.texture}`,
    label: a ? "Flat color" : r ? "Custom texture" : s.label,
    preset: a ? "color" : r ? "custom" : s.value,
    color: a ? e.planetColor || "#58d8ff" : s.color,
    shape: zt(e.planetShape),
    finish: fi(e.planetFinish)
  };
}
const ln = [
  { value: "gm", label: "GM approval" },
  { value: "majority", label: "Majority vote" },
  { value: "unanimous", label: "Unanimous agreement" }
];
function dn(e) {
  return ln.some((t) => t.value === e) ? String(e) : "unanimous";
}
function Ns(e, t, n, s) {
  const r = dn(s), a = [...new Map((e ?? []).filter((h) => h == null ? void 0 : h.id).map((h) => [String(h.id), h])).values()], l = r === "gm" ? n != null && n.id ? [n] : [] : a.filter((h) => String(h.id) !== String(t)), o = l.map((h) => String(h.id)), m = Object.fromEntries(l.map((h) => [String(h.id), String(h.name || "Navigator").slice(0, 80)])), g = o.length + (r === "gm" ? 0 : 1), f = r === "gm" ? 1 : r === "majority" ? Math.floor(g / 2) + 1 : g;
  return { approvalMode: r, voterIds: o, voterNames: m, participantCount: g, requiredApprovals: f };
}
function Dn(e) {
  const t = dn(e == null ? void 0 : e.approvalMode), n = [...new Set(((e == null ? void 0 : e.voterIds) ?? []).map((f) => String(f)))], s = new Set([...(e == null ? void 0 : e.accepted) ?? []].map((f) => String(f))), r = new Set([...(e == null ? void 0 : e.declined) ?? []].map((f) => String(f))), a = t === "gm" ? 0 : 1, l = Math.max(1, Number(e == null ? void 0 : e.requiredApprovals) || (t === "unanimous" ? n.length + 1 : 1)), o = a + n.filter((f) => s.has(f)).length, m = n.filter((f) => r.has(f)).length, g = n.filter((f) => !s.has(f) && !r.has(f));
  return o >= l ? { outcome: "approved", acceptedCount: o, declinedCount: m, required: l, pendingIds: g } : t === "unanimous" && m > 0 ? { outcome: "declined", acceptedCount: o, declinedCount: m, required: l, pendingIds: g } : o + g.length < l ? { outcome: "declined", acceptedCount: o, declinedCount: m, required: l, pendingIds: g } : { outcome: "pending", acceptedCount: o, declinedCount: m, required: l, pendingIds: g };
}
const gi = 16 / 9;
function ft() {
  var t;
  const e = typeof game > "u" || (t = game.time) == null ? void 0 : t.serverTime;
  return Number.isFinite(e) ? e : Date.now();
}
function mt(e, t, n, s) {
  const r = Number(e);
  return Number.isFinite(r) ? Math.min(s, Math.max(n, r)) : t;
}
function un(e) {
  return (e % 360 + 360) % 360;
}
function Ds(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of Array.isArray(e) ? e : [])
    typeof (n == null ? void 0 : n.id) != "string" || !n.id || t.has(n.id) || t.set(n.id, { id: n.id, radius: mt(n.radius ?? 15, 15, 1, 100) });
  return [...t.values()];
}
function Gs(e) {
  if (!(typeof (e == null ? void 0 : e.centerId) != "string" || !e.centerId || typeof e.orbitId != "string" || !e.orbitId))
    return {
      centerId: e.centerId,
      orbitId: e.orbitId,
      angle: un(mt(e.angle, 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)),
      period: Number(e.period) > 0 ? mt(e.period, 60, 5, 3600) : 0,
      clockwise: e.clockwise !== !1,
      epoch: mt(e.epoch, 0, 0, Number.MAX_SAFE_INTEGER)
    };
}
function fn(e, t, n) {
  const s = new Map(e.map((r) => [r.id, r]));
  return yi(s, t, n);
}
function yi(e, t, n) {
  var l;
  const s = e.get(n.centerId);
  if (!((l = s == null ? void 0 : s.orbits) != null && l.some((o) => o.id === n.orbitId))) return !1;
  const r = /* @__PURE__ */ new Set([t]);
  let a = s;
  for (; a; ) {
    if (r.has(a.id)) return !1;
    r.add(a.id), a = a.orbit ? e.get(a.orbit.centerId) : void 0;
  }
  return !0;
}
function bi(e, t, n = !0) {
  if (!n || !e.period) return e.angle;
  const s = (t - e.epoch) % (e.period * 1e3);
  return un(e.angle + s / (e.period * 1e3) * 360 * (e.clockwise ? 1 : -1));
}
function Si(e, t) {
  return { x: e / Math.max(1, t), y: e * Math.min(1, t) };
}
function vi(e, t, n) {
  return un(Math.atan2(e.y - t.y, (e.x - t.x) * n) * 180 / Math.PI);
}
function Nt(e, t = /* @__PURE__ */ new Set()) {
  const n = new Map(e.map((o) => [o.id, o])), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
  function l(o) {
    var f;
    if (a.has(o.id) || (a.add(o.id), !o.orbit)) return;
    const m = n.get(o.orbit.centerId), g = (f = m == null ? void 0 : m.orbits) == null ? void 0 : f.find((h) => {
      var y;
      return h.id === ((y = o.orbit) == null ? void 0 : y.orbitId);
    });
    if (m && g && yi(n, o.id, o.orbit) && (l(m), !r.has(m.id) && !t.has(m.id))) {
      t.has(o.id) || s.set(o.id, { orbit: g, attachment: o.orbit });
      return;
    }
    r.add(o.id);
  }
  return e.forEach(l), {
    attachments: s,
    rings: e.flatMap((o) => r.has(o.id) || t.has(o.id) ? [] : (o.orbits ?? []).map((m) => ({ centerId: o.id, ...m }))),
    animated: [...s.values()].some(({ attachment: o }) => o.period > 0),
    positions(o, m, g = !0, f) {
      const h = /* @__PURE__ */ new Map();
      function y(_) {
        const N = h.get(_.id);
        if (N) return N;
        const G = s.get(_.id), C = (f == null ? void 0 : f.id) === _.id ? f.point : _;
        let $ = { x: C.x, y: C.y };
        if (G) {
          const z = y(n.get(G.attachment.centerId)), B = ((f == null ? void 0 : f.id) === _.id ? f.angle ?? vi(C, z, o) : bi(G.attachment, m, g)) * Math.PI / 180, b = Si(G.orbit.radius, o);
          $ = { x: z.x + b.x * Math.cos(B), y: z.y + b.y * Math.sin(B) };
        }
        return h.set(_.id, $), $;
      }
      return e.forEach(y), h;
    }
  };
}
function Xt(e, t) {
  t && (e.x = mt(t.x, e.x, 0, 100), e.y = mt(t.y, e.y, 0, 100)), delete e.orbit;
}
const St = 16 / 9, Ii = [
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
function be(e) {
  return `${e.q},${e.r}`;
}
function mn(e) {
  if (!/^-?\d{1,4},-?\d{1,4}$/.test(e)) return null;
  const [t, n] = e.split(",").map(Number);
  return { q: t, r: n };
}
function wi(e, t) {
  const n = e.q - t.q, s = e.r - t.r;
  return Math.max(Math.abs(n), Math.abs(s), Math.abs(n + s));
}
function en(e, t) {
  const n = -e - t;
  let s = Math.round(e), r = Math.round(t);
  const a = Math.abs(s - e), l = Math.abs(r - t), o = Math.abs(Math.round(n) - n);
  return a > l && a > o ? s = -r - Math.round(n) : l > o && (r = -s - Math.round(n)), { q: s || 0, r: r || 0 };
}
function zs(e, t, n) {
  const s = e.orientation === "flat", r = s ? 2 + 1.5 * (t - 1) : Math.sqrt(3) * (t + (n > 1 ? 0.5 : 0)), a = s ? Math.sqrt(3) * (n + (t > 1 ? 0.5 : 0)) : 2 + 1.5 * (n - 1), l = Math.min(100 * e.aspect / r, 100 / a);
  return {
    ...e,
    columns: t,
    rows: n,
    size: l,
    originX: 50 - (r / 2 - (s ? 1 : Math.sqrt(3) / 2)) * l / e.aspect,
    originY: 50 - (a / 2 - (s ? Math.sqrt(3) / 2 : 1)) * l
  };
}
function Bs(e, t, n) {
  return n.orientation === "flat" ? { q: e, r: t - Math.floor(e / 2) } : { q: e - Math.floor(t / 2), r: t };
}
function Et(e, t) {
  const n = (e.x - t.originX) * t.aspect / t.size, s = (e.y - t.originY) / t.size;
  return t.orientation === "flat" ? en(2 * n / 3, s / Math.sqrt(3) - n / 3) : en(n / Math.sqrt(3) - s / 3, 2 * s / 3);
}
function gt(e, t) {
  const { q: n, r: s } = e, r = t.orientation === "flat";
  return {
    x: t.originX + t.size / t.aspect * (r ? 1.5 * n : Math.sqrt(3) * (n + s / 2)),
    y: t.originY + t.size * (r ? Math.sqrt(3) * (s + n / 2) : 1.5 * s)
  };
}
function Bt(e, t) {
  const n = gt(e, t);
  return Array.from({ length: 6 }, (s, r) => {
    const a = (r + (t.orientation === "point" ? 0.5 : 0)) * Math.PI / 3;
    return { x: n.x + t.size * Math.cos(a) / t.aspect, y: n.y + t.size * Math.sin(a) };
  });
}
function Lt(e) {
  return e.x >= 0 && e.x <= 100 && e.y >= 0 && e.y <= 100;
}
function pt(e, t) {
  const n = gt(e, t);
  if (Lt(n)) return !0;
  const s = t.orientation === "flat", r = Math.abs(n.x - 50) * t.aspect, a = Math.abs(n.y - 50), l = 50 * t.aspect, o = 50, m = Math.sqrt(3) * t.size / 2;
  if (r > l + (s ? t.size : m) || a > o + (s ? m : t.size)) return !1;
  const g = s ? Math.sqrt(3) / 2 : 0.5, f = s ? 0.5 : Math.sqrt(3) / 2;
  return g * r + f * a <= g * l + f * o + m + 1e-8;
}
function xi(e, t) {
  const n = wi(e, t);
  return n ? Array.from({ length: n + 1 }, (s, r) => en(
    (e.q * (n - r) + t.q * r) / n + 1e-7,
    (e.r * (n - r) + t.r * r) / n + 1e-7
  )) : [e];
}
function Hs(e) {
  const t = e.slice(0, 1);
  for (let n = 1; n < e.length; n++) t.push(...xi(e[n - 1], e[n]).slice(1));
  return t;
}
function Us(e) {
  return Ii.map(({ q: t, r: n }) => ({ q: e.q + t, r: e.r + n }));
}
function Ye(e) {
  return [e.orientation, e.size, e.originX, e.originY, e.aspect].join("/");
}
function At(e, t) {
  if (!t.enabled || !t.snap) return e;
  const n = gt(Et(e, t), t);
  return Lt(n) ? n : e;
}
const Mi = 1e12, ze = (e, t = 4e3) => typeof e == "string" ? e.trim().slice(0, t) : "", Ei = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "", st = (e, t = 0) => Fe(e, t, 0, Mi), Li = (e) => Fe(e, 1, 1e-9, Mi);
function ht(e = {}) {
  return {
    name: ze(e.name, 120),
    color: Ei(e.color),
    description: ze(e.description),
    notes: ze(e.notes),
    fuelMultiplier: st(e.fuelMultiplier, 1),
    timeMultiplier: st(e.timeMultiplier, 1),
    extraFuel: st(e.extraFuel),
    extraHours: st(e.extraHours),
    blocked: e.blocked === !0,
    visibility: e.visibility === "gm" ? "gm" : "players",
    factionId: ze(e.factionId, 120),
    encounterChance: Fe(e.encounterChance, 0, 0, 100),
    pauseOnEncounter: e.pauseOnEncounter === !0,
    macroUuid: ze(e.macroUuid, 512),
    macroEnabled: e.macroEnabled === !0
  };
}
const Pi = ht(), Vs = Object.keys(Pi);
function Gn(e, t) {
  return {
    id: t,
    name: ze(e == null ? void 0 : e.name, 100) || (t === "default" ? "Default" : t),
    fuelRate: st(e == null ? void 0 : e.fuelRate, 1),
    fuelLabel: ze(e == null ? void 0 : e.fuelLabel, 32) || "fuel",
    speed: Li(e == null ? void 0 : e.speed),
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
    aspect: Fe(n == null ? void 0 : n.aspect, St, 0.1, 10),
    reference: (n == null ? void 0 : n.reference) === !0 || s,
    color: Ei(n == null ? void 0 : n.color) || "#58d8ff",
    opacity: Fe(n == null ? void 0 : n.opacity, 0.25, 0, 1),
    distance: Li(n == null ? void 0 : n.distance),
    unit: ze(n == null ? void 0 : n.unit, 32) || "hex",
    snap: (n == null ? void 0 : n.snap) === !0,
    playersShow: (n == null ? void 0 : n.playersShow) === !0
  };
  const a = Fe(n == null ? void 0 : n.columns, 0, 1, 100), l = Fe(n == null ? void 0 : n.rows, 0, 1, 100);
  Number.isInteger(a) && Number.isInteger(l) && a && l && (r = zs(r, a, l));
  const o = {};
  for (const [g, f] of Object.entries((e == null ? void 0 : e.sectors) ?? {})) {
    const h = mn(g);
    if (!h || !f || typeof f != "object" || !pt(h, r)) continue;
    const y = ht(f);
    Vs.some((_) => y[_] !== Pi[_]) && (o[be(h)] = y);
  }
  const m = /* @__PURE__ */ new Map([["default", Gn(null, "default")]]);
  for (const g of Array.isArray(e == null ? void 0 : e.profiles) ? e.profiles.slice(0, 64) : []) {
    const f = ze(g == null ? void 0 : g.id, 80);
    f && m.set(f, Gn(g, f));
  }
  return {
    grid: r,
    sectors: o,
    profiles: [...m.values()],
    mode: (e == null ? void 0 : e.mode) === "hex" || (e == null ? void 0 : e.mode) === "hybrid" ? e.mode : "classic",
    territory: (e == null ? void 0 : e.territory) === "hex" ? "hex" : "automatic"
  };
}
function jt(e, t) {
  return Object.keys(e.sectors).length > 0 && Ye(e.grid) !== Ye(t.grid);
}
const Ht = 32;
function pn(e) {
  return Array.isArray(e) ? e.slice(0, Ht).flatMap((t) => {
    const n = Fe(t == null ? void 0 : t.x, NaN, 0, 100), s = Fe(t == null ? void 0 : t.y, NaN, 0, 100);
    return Number.isFinite(n) && Number.isFinite(s) ? [{ x: n, y: s }] : [];
  }) : [];
}
function tn(e) {
  return {
    calculation: e.calculation === "calculated" || e.calculation === "modified" ? e.calculation : "manual",
    profileId: ze(e.profileId, 80) || "default",
    fuelMultiplier: st(e.fuelMultiplier, 1),
    timeMultiplier: st(e.timeMultiplier, 1),
    waypoints: pn(e.waypoints)
  };
}
function Ti(e, t) {
  return t ? Object.fromEntries(Object.entries(e.sectors).filter(([, n]) => n.visibility === "players").map(([n, s]) => [n, { ...s, notes: "", macroEnabled: !1, macroUuid: "", encounterChance: 0, pauseOnEncounter: !1 }])) : e.sectors;
}
const et = 4, Ys = ["core", "colony", "frontier", "ruins", "restricted", "unknown"], Xs = ["star", "planet", "moon", "station", "asteroid", "anomaly", "black-hole", "other"], _i = ["undiscovered", "known", "visited", "danger", "locked"], Ws = ["safe", "dangerous", "restricted", "smuggler", "unknown"], nn = ["gm", "players"], ki = ["inherit", ...nn], Js = [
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
], hn = Js.map((e) => e.value), gn = hn, Wt = 0.2, Jt = 10, Dt = 2400, Zs = 6e4;
function Ce(e = "gmf") {
  return `${e}-${foundry.utils.randomID(10)}`;
}
function Tt(e, t = "players") {
  const n = nn.includes(t) ? t : "players";
  return nn.includes(e) ? e : n;
}
function Ks(e) {
  return ki.includes(e) ? String(e) : "inherit";
}
function Qs(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "#58d8ff";
}
function sn(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "";
}
function Re(e, t = 0) {
  const n = Number(e);
  return Number.isFinite(n) ? n : t;
}
function er(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  return [...new Set(t.map((n) => String(n).trim()).filter(Boolean))];
}
function Ie(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function zn(e, t) {
  return !Array.isArray(e) || e.length < 3 ? [...t] : e.slice(0, 3).map((n, s) => Ie(Re(n, t[s]), -2.5, 2.5));
}
function qi(e = {}) {
  const t = zn(e.normal, [0, 0, 1]), n = Math.hypot(...t) || 1;
  return {
    id: String(e.id || Ce("location")),
    sceneId: String(e.sceneId || "").trim(),
    shape: zt(e.shape),
    position: zn(e.position, [0, 0, 1]),
    normal: t.map((s) => s / n),
    surfaceVersion: 1
  };
}
function Ci(e) {
  const t = /* @__PURE__ */ new Set();
  return (Array.isArray(e) ? e : []).slice(0, 64).map(qi).filter((n) => {
    const s = `${n.sceneId}:${n.shape}`;
    return !n.sceneId || t.has(s) ? !1 : (t.add(s), !0);
  });
}
function Ai(e = {}) {
  return Xs.includes(e.kind) ? e.kind : e.type === "station" || e.iconStyle === "station" ? "station" : e.type === "anomaly" ? "anomaly" : e.iconStyle === "star" ? "star" : e.iconStyle === "black-hole" ? "black-hole" : e.planetShape === "asteroid" ? "asteroid" : ["planet", "terrestrial", "gas-giant", "ice-world", "volcanic", "artificial", "ringed"].includes(e.iconStyle) ? "planet" : "other";
}
function rn(e = {}) {
  const t = er(e.sceneIds === void 0 ? e.sceneId : e.sceneIds), n = String(e.planetTexture || "").trim(), s = zt(e.planetShape), r = cn(e.planetPreset), a = hi(r, s), l = n && !["none", "color"].includes(a) ? "custom" : a, o = Ai(e), m = Ds(e.orbits), g = Gs(e.orbit);
  return {
    id: String(e.id || Ce("object")),
    name: String(e.name || "Unnamed Object"),
    kind: o,
    x: Ie(Re(e.x, 50), 0, 100),
    y: Ie(Re(e.y, 50), 0, 100),
    status: _i.includes(e.status) ? e.status : "known",
    visibility: Ks(e.visibility),
    factionId: String(e.factionId || ""),
    description: String(e.description || ""),
    image: String(e.image || ""),
    sceneIds: t,
    planetLocations: Ci(e.planetLocations).filter((h) => t.includes(h.sceneId)),
    journalId: String(e.journalId || ""),
    notes: String(e.notes || "").trim(),
    ...ci(e),
    iconColor: sn(e.iconColor),
    iconSize: Ie(Re(e.iconSize, 28), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: hn.includes(e.iconStyle) ? e.iconStyle : o === "star" ? "star" : o === "station" ? "station" : "planet",
    pulse: e.pulse !== !1,
    planetPreset: l,
    planetShape: s,
    planetFinish: fi(e.planetFinish),
    planetTexture: n,
    planetColor: sn(e.planetColor) || "#58d8ff",
    ...m.length ? { orbits: m } : {},
    ...g ? { orbit: g } : {}
  };
}
const Bn = rn;
function Oi(e = {}) {
  var m;
  const t = Array.isArray(e.objects) ? e.objects.map(rn) : [], n = t.filter((g) => g.orbit && !fn(t, g.id, g.orbit));
  for (const g of n) delete g.orbit;
  const s = new Set(t.map((g) => g.id)), r = (Array.isArray(e.routes) ? e.routes : []).map(yn).filter((g) => g.fromSystemId !== g.toSystemId && s.has(g.fromSystemId) && s.has(g.toSystemId)), a = t.some((g) => g.id === e.primaryObjectId) ? String(e.primaryObjectId) : ((m = t[0]) == null ? void 0 : m.id) ?? "", l = t.find((g) => g.id === a) ?? rn(e), o = {
    id: String(e.id || Ce("system")),
    name: String(e.name || "Unnamed System"),
    x: Ie(Re(e.x, 50), 0, 100),
    y: Ie(Re(e.y, 50), 0, 100),
    type: Ys.includes(e.type) ? e.type : "unknown",
    factionId: String(e.factionId || ""),
    status: _i.includes(e.status) ? e.status : "known",
    description: String(e.description || ""),
    visibility: Tt(e.visibility, "players"),
    notes: String(e.notes || "").trim(),
    ...oi(e),
    ...Gt(e, !0),
    backgroundImage: String(e.backgroundImage || "").trim(),
    iconColor: sn(e.iconColor),
    iconSize: Ie(Re(e.iconSize, 30), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: hn.includes(e.iconStyle) ? e.iconStyle : "star",
    pulse: e.pulse !== !1,
    primaryObjectId: a,
    objects: t,
    routes: r,
    navigation: Ve(e.navigation)
  };
  for (const [g, f] of Object.entries({
    image: l.image,
    sceneIds: [...l.sceneIds],
    planetLocations: [...l.planetLocations],
    journalId: l.journalId,
    planetPreset: l.planetPreset,
    planetShape: l.planetShape,
    planetFinish: l.planetFinish,
    planetTexture: l.planetTexture,
    planetColor: l.planetColor
  })) Object.defineProperty(o, g, { value: f, enumerable: !1, configurable: !0 });
  return o;
}
function yn(e = {}) {
  return {
    id: String(e.id || Ce("route")),
    fromSystemId: String(e.fromSystemId || ""),
    toSystemId: String(e.toSystemId || ""),
    type: Ws.includes(e.type) ? e.type : "unknown",
    travelTime: String(e.travelTime || ""),
    fuelCost: Re(e.fuelCost, 0),
    visibility: Tt(e.visibility, "players"),
    notes: String(e.notes || ""),
    ...tn(e)
  };
}
function wt(e) {
  return typeof e == "number" && Number.isInteger(e) && e >= 0 && e <= 100;
}
function $i(e = {}) {
  const t = e.kind === "minor" ? "minor" : "major", n = Object.fromEntries(Object.entries(e.systemProminence ?? {}).filter(([, s]) => typeof s == "string" && s && s !== "Unrated"));
  return {
    ...e,
    id: String(e.id || Ce("faction")),
    name: String(e.name || "Unaffiliated"),
    color: Qs(e.color),
    description: String(e.description || ""),
    visibility: Tt(e.visibility, "players"),
    emblem: String(e.emblem || "").trim(),
    tagline: String(e.tagline || "").trim(),
    type: String(e.type || "").trim(),
    headquartersSystemId: String(e.headquartersSystemId || ""),
    gmNotes: String(e.gmNotes || ""),
    kind: t,
    parentFactionId: t === "minor" ? String(e.parentFactionId || "") : "",
    prominence: typeof e.prominence == "string" && e.prominence ? e.prominence : "Unrated",
    systemProminence: n,
    prominencePercent: wt(e.prominencePercent) ? e.prominencePercent : null,
    systemProminencePercent: Object.fromEntries(Object.entries(e.systemProminencePercent ?? {}).filter(([, s]) => wt(s))),
    reputation: typeof e.reputation == "string" && e.reputation ? e.reputation : "Neutral",
    reputationPercent: wt(e.reputationPercent) ? e.reputationPercent : null
  };
}
function bn(e = {}) {
  return `${String(e.id || "galaxy")}-system-1`;
}
function tr(e = {}) {
  const t = String(e.id || e.objectId || Ce("object")), n = Ai(e);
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
function Fi(e, t, n = "", s = bn(e), r = []) {
  var l;
  const a = t.some((o) => o.id === n) ? n : ((l = t[0]) == null ? void 0 : l.id) ?? "";
  return {
    id: s,
    name: "System 1",
    x: 50,
    y: 50,
    type: "core",
    factionId: "",
    status: "known",
    description: "",
    visibility: Tt(e.visibility, "players"),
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
function nr(e, t) {
  var l;
  const s = (Array.isArray(e.systems) ? e.systems : []).map(tr), r = String(e.currentSystemId || ((l = s[0]) == null ? void 0 : l.id) || ""), a = Fi(e, s, r, bn(e), Array.isArray(e.routes) ? e.routes : []);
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
function Hn(e) {
  return !!(e != null && e.id && (e == null ? void 0 : e.primaryObjectId) === `${e.id}-object` && Array.isArray(e.objects) && e.objects.some((t) => t.id === e.primaryObjectId));
}
function ir(e) {
  var B, b, q, j;
  const t = Array.isArray(e.systems) ? e.systems : [], n = t.filter(Hn), s = t.filter((w) => !Hn(w));
  if (!n.length && t.length) return { ...e, schemaVersion: et };
  const r = new Set(s.map((w) => String(w.id)));
  let a = bn(e);
  r.has(a) && (a = `${a}-legacy`);
  const l = new Set(n.map((w) => String(w.id))), o = new Map(n.map((w) => [String(w.id), String(w.primaryObjectId)])), m = n.flatMap((w) => (w.objects ?? []).map((E) => {
    const U = E.id === w.primaryObjectId;
    return {
      ...E,
      x: U ? w.x : E.x,
      y: U ? w.y : E.y,
      visibility: E.visibility === "inherit" ? w.visibility : E.visibility,
      factionId: E.factionId || w.factionId || ""
    };
  })), g = String(((B = e.currentLocation) == null ? void 0 : B.systemId) || e.currentSystemId || ""), f = n.find((w) => w.id === g), h = String(((b = e.currentLocation) == null ? void 0 : b.objectId) || (f == null ? void 0 : f.primaryObjectId) || ((q = m[0]) == null ? void 0 : q.id) || ""), y = Array.isArray(e.routes) ? e.routes : [], _ = y.filter((w) => l.has(String(w.fromSystemId)) && l.has(String(w.toSystemId))).map((w) => ({ ...w, fromSystemId: o.get(String(w.fromSystemId)), toSystemId: o.get(String(w.toSystemId)) })), N = Fi(e, m, h, a, _), G = [N, ...s], C = new Set(G.map((w) => String(w.id))), $ = /* @__PURE__ */ new Set(), z = y.filter((w) => !(l.has(String(w.fromSystemId)) && l.has(String(w.toSystemId)))).map((w) => ({
    ...w,
    fromSystemId: l.has(String(w.fromSystemId)) ? a : w.fromSystemId,
    toSystemId: l.has(String(w.toSystemId)) ? a : w.toSystemId
  })).filter((w) => {
    if (w.fromSystemId === w.toSystemId || !C.has(String(w.fromSystemId)) || !C.has(String(w.toSystemId))) return !1;
    const E = [w.fromSystemId, w.toSystemId].sort().join(":");
    return $.has(E) ? !1 : ($.add(E), !0);
  }), F = l.has(g) || !C.has(g) ? a : g;
  return {
    ...e,
    schemaVersion: et,
    migratedFromSchema: 2,
    systems: G,
    routes: z,
    currentLocation: { systemId: F, objectId: F === a ? N.primaryObjectId : ((j = e.currentLocation) == null ? void 0 : j.objectId) ?? "" },
    currentSystemId: F
  };
}
function sr(e = {}) {
  const t = Number(e.schemaVersion) || 1;
  if (t > et) throw new Error(`Galaxy Map schema ${t} is newer than supported schema ${et}.`);
  return t >= 3 ? { ...e, schemaVersion: et } : t < 2 ? nr(e, t) : ir(e);
}
function oe(e = {}) {
  var N, G, C, $, z, F, B, b, q;
  const t = sr(e), n = Array.isArray(t.systems) ? t.systems.map(Oi) : [], s = Array.isArray(t.routes) ? t.routes.map(yn) : [], r = Array.isArray(t.factions) ? t.factions.filter((j) => j && typeof j == "object").map($i) : [], a = new Set(r.filter((j) => j.kind === "major").map((j) => j.id)), l = new Set(n.map((j) => j.id));
  for (const j of r)
    (!a.has(j.parentFactionId) || j.parentFactionId === j.id) && (j.parentFactionId = ""), j.systemProminence = Object.fromEntries(Object.entries(j.systemProminence).filter(([w]) => l.has(w))), j.systemProminencePercent = Object.fromEntries(Object.entries(j.systemProminencePercent).filter(([w]) => l.has(w)));
  const o = (N = t.currentLocation) == null ? void 0 : N.encounter, m = o && Number.isInteger(o.step) && o.step > 0 && Number.isInteger(o.q) && Number.isInteger(o.r) && Number.isFinite(o.x) && Number.isFinite(o.y) && o.origin && o.destination && o.requestId && (!t.currentLocation.systemId || l.has(t.currentLocation.systemId)) ? {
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
      profileId: String(((C = o.course) == null ? void 0 : C.profileId) || "default"),
      strategy: (($ = o.course) == null ? void 0 : $.strategy) || "direct",
      waypoints: pn((z = o.course) == null ? void 0 : z.waypoints)
    }
  } : void 0, g = String(((F = t.currentLocation) == null ? void 0 : F.systemId) || t.currentSystemId || ((B = n[0]) == null ? void 0 : B.id) || ""), f = n.some((j) => j.id === g) ? g : ((b = n[0]) == null ? void 0 : b.id) ?? "", h = n.find((j) => j.id === f), y = String(((q = t.currentLocation) == null ? void 0 : q.objectId) || ""), _ = h != null && h.objects.some((j) => j.id === y) ? y : (h == null ? void 0 : h.primaryObjectId) ?? "";
  return {
    ...Gt(t),
    schemaVersion: et,
    id: String(t.id || Ce("map")),
    title: String(t.title || "Untitled Galaxy Map"),
    subtitle: String(t.subtitle || ""),
    description: String(t.description || ""),
    backgroundImage: String(t.backgroundImage || ""),
    visibility: Tt(t.visibility, "players"),
    travelApprovalMode: dn(t.travelApprovalMode),
    currentLocation: m ? { systemId: String(t.currentLocation.systemId || ""), objectId: "", encounter: m } : { systemId: f, objectId: _ },
    currentSystemId: m ? String(t.currentLocation.systemId || "") : f,
    systems: n,
    routes: s,
    factions: r,
    navigation: Ve(t.navigation)
  };
}
function _t(e, t) {
  return (t == null ? void 0 : t.visibility) === "inherit" ? (e == null ? void 0 : e.visibility) ?? "gm" : (t == null ? void 0 : t.visibility) ?? "gm";
}
const rr = "modules/galaxy-map/assets/frames/galaxy-frame-cyan.svg";
let Un = null;
const Vn = /* @__PURE__ */ new Map();
let Ot = null;
const $t = {
  default: { primary: "#69e8ff", success: "#62ffb6", background: "#03070b" },
  ember: { primary: "#ffb86b", success: "#ffe08a", background: "#0d0604" },
  violet: { primary: "#a9b8ff", success: "#7dffc4", background: "#070713" },
  "space-police": { primary: "#fff15a", success: "#9fffd1", background: "#020202" },
  red: { primary: "#ff304f", success: "#66ffc7", background: "#050103" },
  corporate: { primary: "#147dba", success: "#21875c", background: "#dce3e6" }
};
function Yn(e, t, n) {
  const s = (l) => [1, 3, 5].map((o) => Number.parseInt(l.slice(o, o + 2), 16)), r = s(e), a = s(t);
  return `rgb(${r.map((l, o) => Math.round(l * n + a[o] * (1 - n))).join(", ")})`;
}
function ar() {
  var s, r, a, l, o, m;
  const e = document.documentElement, t = ((s = e == null ? void 0 : e.dataset) == null ? void 0 : s.holosuiteDeviceStyle) || ((a = (r = document.body) == null ? void 0 : r.dataset) == null ? void 0 : a.holosuiteDeviceStyle) || "";
  if ($t[t]) return $t[t];
  const n = ((l = e == null ? void 0 : e.dataset) == null ? void 0 : l.holosuiteTheme) || ((m = (o = document.body) == null ? void 0 : o.dataset) == null ? void 0 : m.holosuiteTheme) || "default";
  return $t[n] ?? $t.default;
}
async function Ri(e) {
  const { primary: t, success: n, background: s } = ar(), r = Yn(t, s, 0.58), a = Yn(t, s, 0.34), l = [t, n, r, a, s].join("|");
  e.dataset.gmfFramePalette = l;
  let o = Vn.get(l);
  if (!o)
    try {
      Un ?? (Un = fetch(rr).then((f) => {
        if (!f.ok) throw new Error(`Galaxy frame request failed (${f.status})`);
        return f.text();
      }));
      let m = await Un;
      m = m.replace(/<script\b[\s\S]*?<\/script>/gi, "");
      const g = /* @__PURE__ */ new Map([
        ["#18ebed", t],
        ["#28f3f5", t],
        ["#3be8e4", t],
        ["#64f4f1", n],
        ["#1490ab", r],
        ["#22788b", a],
        ["#042228", s]
      ]);
      for (const [f, h] of g) m = m.replace(new RegExp(f, "gi"), h);
      o = URL.createObjectURL(new Blob([m], { type: "image/svg+xml" })), Vn.set(l, o);
    } catch {
      return;
    }
  e.isConnected && e.dataset.gmfFramePalette === l && e.style.setProperty("--gmf-frame-image", `url("${o}")`);
}
function or() {
  if (Ot) return;
  Ot = new MutationObserver(() => {
    document.querySelectorAll(".gmf-manager-window, .gmf-map-window, .gmf-crud-dialog").forEach((t) => void Ri(t));
  });
  const e = { attributes: !0, attributeFilter: ["data-holosuite-theme", "data-holosuite-device-style"] };
  Ot.observe(document.documentElement, e), document.body && Ot.observe(document.body, e);
}
function ji(e) {
  return e instanceof HTMLElement ? e : (e == null ? void 0 : e[0]) instanceof HTMLElement ? e[0] : null;
}
function Ni(e) {
  var t, n;
  return e ? (t = e.matches) != null && t.call(e, ".window-app, .application, .app") ? e : (n = e.closest) == null ? void 0 : n.call(e, ".window-app, .application, .app") : null;
}
function Ut(e, t) {
  const n = ji(t), s = Ni(n);
  s && (or(), Ri(s));
  const r = Array.from((n == null ? void 0 : n.querySelectorAll("[data-gmf-window-drag]")) ?? []);
  if (!(!n || !s || !r.length)) {
    n.querySelectorAll("[data-action='close-window']").forEach((a) => {
      a.dataset.gmfCloseBound !== "true" && (a.dataset.gmfCloseBound = "true", a.addEventListener("click", () => {
        var l;
        return (l = e.close) == null ? void 0 : l.call(e);
      }));
    });
    for (const a of r)
      a.dataset.gmfDragBound !== "true" && (a.dataset.gmfDragBound = "true", a.addEventListener("pointerdown", (l) => {
        var G, C, $;
        if (l.button !== 0) return;
        const o = l.target;
        if ((G = o == null ? void 0 : o.closest) != null && G.call(o, "button, input, select, textarea, a, [data-action]")) return;
        const m = s.getBoundingClientRect(), g = l.clientX, f = l.clientY, h = m.left, y = m.top;
        (C = e.bringToFront ?? e.bringToTop) == null || C.call(e), ($ = a.setPointerCapture) == null || $.call(a, l.pointerId), a.classList.add("is-dragging");
        const _ = (z) => {
          var j;
          const F = s.getBoundingClientRect().width, B = s.getBoundingClientRect().height, b = Math.max(0, Math.min(window.innerWidth - Math.min(F, 80), h + z.clientX - g)), q = Math.max(0, Math.min(window.innerHeight - Math.min(B, 48), y + z.clientY - f));
          (j = e.setPosition) == null || j.call(e, { left: b, top: q });
        }, N = () => {
          a.classList.remove("is-dragging"), a.removeEventListener("pointermove", _), a.removeEventListener("pointerup", N), a.removeEventListener("pointercancel", N);
        };
        a.addEventListener("pointermove", _), a.addEventListener("pointerup", N), a.addEventListener("pointercancel", N);
      }));
  }
}
function cr(e, t) {
  var g, f;
  const n = ji(t), s = Ni(n), r = (g = s == null ? void 0 : s.querySelector) == null ? void 0 : g.call(s, ":scope > .window-content");
  if (!n || !s || !r || r.querySelector(":scope > .gmf-dialog-header")) return;
  const a = document.createElement("header");
  a.className = "gmf-dialog-header", a.dataset.gmfWindowDrag = "true";
  const l = document.createElement("div");
  l.className = "gmf-dialog-header__identity", l.innerHTML = '<span class="gmf-dialog-header__orb"><i class="fa-solid fa-satellite"></i></span><span><small>GALAXY MAP // CONTROL PANEL</small><strong></strong></span>';
  const o = l.querySelector("strong");
  o && (o.textContent = (e == null ? void 0 : e.title) || ((f = s.querySelector(".window-title")) == null ? void 0 : f.textContent) || "Galaxy Map");
  const m = document.createElement("button");
  m.type = "button", m.className = "gmf-window-close", m.dataset.action = "close-window", m.title = "Close", m.setAttribute("aria-label", "Close window"), m.innerHTML = '<i class="fa-solid fa-xmark"></i>', a.append(l, m), r.prepend(a), Ut(e, s);
}
const rt = {
  classes: ["galaxy-map", "gmf-crud-dialog"]
};
function Vt() {
  const { ApplicationV2: e, HandlebarsApplicationMixin: t } = foundry.applications.api;
  return t(e);
}
function Be() {
  var e;
  return ((e = game.settings) == null ? void 0 : e.get(he, ai)) !== !1;
}
const yt = {
  reputation: {
    setting: qs,
    title: "Reputation",
    icon: "fa-solid fa-users",
    labelsSetting: "showReputationLabels",
    percentagesSetting: "showReputationPercentages",
    defaults: ["Hostile", "Unfriendly", "Neutral", "Friendly", "Allied"]
  },
  prominence: {
    setting: Cs,
    title: "Prominence",
    icon: "fa-solid fa-layer-group",
    labelsSetting: "showProminenceLabels",
    percentagesSetting: ks,
    defaults: ["Absent", "Limited", "Established", "Influential", "Dominant"]
  }
};
function Xn(e) {
  var s, r;
  const { labelsSetting: t, percentagesSetting: n } = yt[e];
  return {
    showLabels: ((s = game.settings) == null ? void 0 : s.get(he, t)) !== !1,
    showPercentages: ((r = game.settings) == null ? void 0 : r.get(he, n)) === !0
  };
}
function Di(e) {
  return yt[e].defaults.map((t) => ({ id: t, label: t }));
}
function an(e) {
  var n, s;
  const t = (s = (n = game.settings) == null ? void 0 : n.get(he, yt[e].setting)) == null ? void 0 : s.ratings;
  return Array.isArray(t) ? t.filter((r) => typeof (r == null ? void 0 : r.id) == "string" && r.id && typeof r.label == "string" && r.label.trim()) : Di(e);
}
function lr(e) {
  return String(e || "galaxy-map").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "galaxy-map";
}
function dr(e, t) {
  const n = JSON.stringify(t, null, 2), s = globalThis.saveDataToFile;
  if (typeof s == "function") {
    s(n, "application/json", e);
    return;
  }
  const r = new Blob([n], { type: "application/json" }), a = URL.createObjectURL(r), l = document.createElement("a");
  l.href = a, l.download = e, document.body.appendChild(l), l.click(), l.remove(), setTimeout(() => URL.revokeObjectURL(a), 0);
}
function Ee(e) {
  const t = document.createElement("div");
  return t.textContent = String(e ?? ""), t.innerHTML;
}
function Gi(e) {
  return (e == null ? void 0 : e[0]) ?? e ?? null;
}
function Wn(e) {
  e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function ur(e = globalThis) {
  var r, a, l;
  const t = (l = (a = (r = e.foundry) == null ? void 0 : r.applications) == null ? void 0 : a.apps) == null ? void 0 : l.FilePicker, n = t == null ? void 0 : t.implementation;
  if (typeof n == "function") return n;
  if (typeof t == "function") return t;
  const s = typeof FilePicker == "function" ? FilePicker : e.FilePicker;
  return typeof s == "function" ? s : null;
}
function zi(e) {
  const t = (n) => n ? e.querySelector(`[name="${n}"]`) : null;
  e.querySelectorAll("[data-browse-target]").forEach((n) => {
    n.addEventListener("click", (s) => {
      s.preventDefault();
      const r = t(n.dataset.browseTarget);
      if (!r) return;
      const a = ur();
      if (!a) {
        console.error("galaxy-map | Foundry FilePicker is unavailable.");
        return;
      }
      new a({
        type: "image",
        current: r.value,
        callback: (l) => {
          r.value = l, Wn(r);
        }
      }).browse();
    });
  }), e.querySelectorAll("[data-clear-target]").forEach((n) => {
    n.addEventListener("click", (s) => {
      s.preventDefault();
      const r = t(n.dataset.clearTarget);
      r && (r.value = "", Wn(r));
    });
  });
}
function fr(e) {
  var b;
  const {
    templateRoot: t,
    getMaps: n,
    prepareMapForManager: s,
    getRawMap: r,
    importMapData: a,
    exportMap: l,
    duplicateMap: o,
    deleteMap: m,
    createMap: g,
    deleteSystem: f,
    deleteObject: h,
    deleteRoute: y,
    deleteFaction: _,
    openMap: N,
    showMapToPlayers: G,
    hideSystemFromPlayers: C,
    hideRouteFromPlayers: $,
    hideFactionFromPlayers: z,
    notifyError: F,
    clearManagerApp: B
  } = e;
  return b = class extends Vt() {
    constructor(w = {}) {
      super(w);
      re(this, "selectedMapId");
      re(this, "activeTab");
      re(this, "expandedSystemId");
      this.selectedMapId = w.selectedMapId ?? null, this.activeTab = ["systems", "routes", "factions"].includes(w.activeTab) ? w.activeTab : "systems", this.expandedSystemId = w.expandedSystemId;
    }
    async _prepareContext(w) {
      var se, de;
      const E = await super._prepareContext(w), U = !Be();
      U && this.activeTab === "factions" && (this.activeTab = "systems");
      const Q = n().sort((Se, ve) => Se.title.localeCompare(ve.title));
      (!this.selectedMapId || !Q.some((Se) => Se.id === this.selectedMapId)) && (this.selectedMapId = ((se = Q[0]) == null ? void 0 : se.id) ?? null);
      const X = this.selectedMapId ? s(r(this.selectedMapId)) : null;
      if (X) {
        const Se = new Set(X.systems.map((ve) => ve.id));
        this.expandedSystemId && !Se.has(this.expandedSystemId) && (this.expandedSystemId = void 0), this.expandedSystemId === void 0 && (this.expandedSystemId = ((de = X.systems[0]) == null ? void 0 : de.id) ?? null), X.systems = X.systems.map((ve) => ({
          ...ve,
          isExpanded: ve.id === this.expandedSystemId
        }));
      }
      return {
        ...E,
        maps: Q,
        selectedMap: X,
        selectedMapId: this.selectedMapId,
        activeTab: this.activeTab,
        factionsDisabled: U,
        showSystems: this.activeTab === "systems",
        showRoutes: this.activeTab === "routes",
        showFactions: this.activeTab === "factions",
        hasMaps: Q.length > 0
      };
    }
    _attachPartListeners(w, E, U) {
      var Q, X, se, de, Se, ve, je;
      super._attachPartListeners(w, E, U), Ut(this, E), (Q = E.querySelector("[data-action='create-map']")) == null || Q.addEventListener("click", () => this._onCreateMap()), (X = E.querySelector("[data-action='edit-map-metadata']")) == null || X.addEventListener("click", () => {
        this._openViewportEditor("map");
      }), (se = E.querySelector("[data-action='create-system']")) == null || se.addEventListener("click", () => {
        this._openViewportEditor("system");
      }), (de = E.querySelector("[data-action='create-route']")) == null || de.addEventListener("click", () => {
        this._openViewportEditor("route");
      }), (Se = E.querySelector("[data-action='create-faction']")) == null || Se.addEventListener("click", () => {
        this._openViewportEditor("faction");
      }), E.querySelectorAll("[data-manager-tab]").forEach((V) => {
        V.addEventListener("click", () => {
          const we = V.dataset.managerTab;
          !["systems", "routes", "factions"].includes(we) || we === this.activeTab || (this.activeTab = we, this.render({ force: !0 }));
        });
      }), E.querySelectorAll("[data-toggle-system]").forEach((V) => {
        V.addEventListener("click", () => {
          const we = V.dataset.toggleSystem;
          this.expandedSystemId = this.expandedSystemId === we ? null : we, this.render({ force: !0 });
        });
      }), E.querySelectorAll("[data-edit-system]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("system", { id: V.dataset.editSystem }));
      }), E.querySelectorAll("[data-create-object]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("entity", { systemId: V.dataset.createObject }));
      }), E.querySelectorAll("[data-edit-object]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("entity", { systemId: V.dataset.objectSystem, id: V.dataset.editObject }));
      }), E.querySelectorAll("[data-delete-object]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteObject(V.dataset.objectSystem, V.dataset.deleteObject));
      }), E.querySelectorAll("[data-show-system]").forEach((V) => {
        V.addEventListener("click", () => C(this.selectedMapId, V.dataset.showSystem, !1));
      }), E.querySelectorAll("[data-hide-system]").forEach((V) => {
        V.addEventListener("click", () => C(this.selectedMapId, V.dataset.hideSystem, !0));
      }), E.querySelectorAll("[data-delete-system]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteSystem(V.dataset.deleteSystem));
      }), E.querySelectorAll("[data-edit-route]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("route", { id: V.dataset.editRoute, systemId: V.dataset.routeSystem }));
      }), E.querySelectorAll("[data-show-route]").forEach((V) => {
        V.addEventListener("click", () => $(this.selectedMapId, V.dataset.showRoute, !1, V.dataset.routeSystem));
      }), E.querySelectorAll("[data-hide-route]").forEach((V) => {
        V.addEventListener("click", () => $(this.selectedMapId, V.dataset.hideRoute, !0, V.dataset.routeSystem));
      }), E.querySelectorAll("[data-delete-route]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteRoute(V.dataset.deleteRoute, V.dataset.routeSystem));
      }), E.querySelectorAll("[data-edit-faction]").forEach((V) => {
        V.addEventListener("click", () => this._openViewportEditor("faction", { id: V.dataset.editFaction }));
      }), E.querySelectorAll("[data-show-faction]").forEach((V) => {
        V.addEventListener("click", () => z(this.selectedMapId, V.dataset.showFaction, !1));
      }), E.querySelectorAll("[data-hide-faction]").forEach((V) => {
        V.addEventListener("click", () => z(this.selectedMapId, V.dataset.hideFaction, !0));
      }), E.querySelectorAll("[data-delete-faction]").forEach((V) => {
        V.addEventListener("click", () => this._confirmDeleteFaction(V.dataset.deleteFaction));
      }), (ve = E.querySelector("[data-action='export-map']")) == null || ve.addEventListener("click", () => {
        this.selectedMapId && l(this.selectedMapId);
      }), (je = E.querySelector("[data-action='import-map']")) == null || je.addEventListener("click", () => this._onImportMap()), E.querySelectorAll("[data-select-map]").forEach((V) => {
        V.addEventListener("click", () => {
          this.selectedMapId = V.dataset.selectMap, this.expandedSystemId = void 0, this.render({ force: !0 });
        });
      }), E.querySelectorAll("[data-open-map]").forEach((V) => {
        V.addEventListener("click", () => N(V.dataset.openMap));
      }), E.querySelectorAll("[data-show-map]").forEach((V) => {
        V.addEventListener("click", () => G(V.dataset.showMap));
      }), E.querySelectorAll("[data-duplicate-map]").forEach((V) => {
        V.addEventListener("click", async () => {
          const we = await o(V.dataset.duplicateMap);
          we && (this.selectedMapId = we.id, this.render({ force: !0 }));
        });
      }), E.querySelectorAll("[data-delete-map]").forEach((V) => {
        V.addEventListener("click", async () => {
          const we = V.dataset.deleteMap, Je = r(we);
          await Dialog.confirm({
            title: "Delete Galaxy Map",
            content: `<p>Delete <strong>${Ee((Je == null ? void 0 : Je.title) ?? we)}</strong>? This cannot be undone.</p>`
          }, rt) && (await m(we), this.selectedMapId === we && (this.selectedMapId = null), this.render({ force: !0 }));
        });
      });
    }
    _onImportMap() {
      const w = document.createElement("input");
      w.type = "file", w.accept = ".json,application/json", w.addEventListener("change", async () => {
        var U;
        const E = (U = w.files) == null ? void 0 : U[0];
        if (E)
          try {
            const Q = JSON.parse(await E.text());
            if (!Q || typeof Q != "object" || Array.isArray(Q))
              throw new Error("The selected file does not contain a Galaxy Map object.");
            const X = await a(Q);
            if (!X) return;
            this.selectedMapId = X.id, this.expandedSystemId = void 0, this.render({ force: !0 });
          } catch (Q) {
            const X = Q instanceof Error ? Q.message : "The selected file could not be read.";
            F(`Could not import map: ${X}`);
          }
      }, { once: !0 }), w.click();
    }
    async _onCreateMap() {
      const w = await g({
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
      w && (this.selectedMapId = w.id, this.render({ force: !0 }));
    }
    _openViewportEditor(w, E = {}) {
      var U, Q;
      this.selectedMapId && ((Q = (U = N(this.selectedMapId)) == null ? void 0 : U.openEditor) == null || Q.call(U, w, E));
    }
    async _confirmDeleteSystem(w) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, rt) && await f(this.selectedMapId, w);
    }
    async _confirmDeleteObject(w, E) {
      await Dialog.confirm({
        title: "Delete Location",
        content: "<p>Delete this location and its linked content from the system?</p>"
      }) && await h(this.selectedMapId, w, E);
    }
    async _confirmDeleteRoute(w, E = "") {
      await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, rt) && await y(this.selectedMapId, w, E);
    }
    async _confirmDeleteFaction(w) {
      await Dialog.confirm({
        title: "Delete Faction",
        content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>"
      }, rt) && await _(this.selectedMapId, w);
    }
    async close(w = {}) {
      return B(this), super.close(w);
    }
  }, re(b, "DEFAULT_OPTIONS", {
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
  }), re(b, "PARTS", {
    main: {
      template: `${t}/map-manager.hbs`
    }
  }), b;
}
function mr(e, t) {
  if (!(e != null && e.grid.enabled) || e.territory !== "hex") return !1;
  const n = new Set(t.map((s) => s.id));
  return Object.values(e.sectors).some((s) => n.has(s.factionId));
}
const pr = 22;
function hr(e) {
  const t = [];
  for (const n of e) {
    const s = t.find((r) => r.every((a) => Math.hypot(n[0] - a[0], n[1] - a[1]) <= pr));
    s ? s.push(n) : t.push([n]);
  }
  return t;
}
const Jn = (e, t) => e[0] - t[0] || e[1] - t[1];
function Zn(e) {
  return e.sort(Jn).filter((t, n) => n === 0 || Jn(t, e[n - 1]) !== 0);
}
function gr(e) {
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
function Bi(e, t, { cluster: n = !0 } = {}) {
  const s = /* @__PURE__ */ new Map();
  for (const o of e) {
    if (!o.factionId || o.obscured || !Number.isFinite(o.x) || !Number.isFinite(o.y)) continue;
    const m = s.get(o.factionId) ?? [];
    m.push([Math.max(0, Math.min(100, o.x)), Math.max(0, Math.min(100, o.y))]), s.set(o.factionId, m);
  }
  const r = n ? 5 : 7, a = n ? 7 : 9, l = (o) => Math.round(Math.max(1, Math.min(99, o)) * 100) / 100;
  return t.filter((o) => o.kind !== "minor").flatMap(({ id: o, name: m, color: g }) => {
    const f = Zn(s.get(o) ?? []);
    return f.length ? (n ? hr(f) : [f]).map((h) => {
      const y = Zn(h.flatMap(([G, C]) => Array.from({ length: 12 }, ($, z) => {
        const F = z * Math.PI / 6;
        return [l(G + Math.cos(F) * r), l(C + Math.sin(F) * a)];
      }))), _ = gr(y), N = _.reduce(({ left: G, right: C, top: $ }, [z, F]) => ({
        left: Math.min(G, z),
        right: Math.max(C, z),
        top: Math.min($, F)
      }), { left: 100, right: 0, top: 100 });
      return {
        id: o,
        name: m,
        color: g,
        hull: _,
        members: h,
        points: _.map((G) => G.join(",")).join(" "),
        labelX: Math.max(12, Math.min(88, (N.left + N.right) / 2)),
        labelY: Math.max(3, N.top + 1)
      };
    }) : [];
  });
}
function Hi() {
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
function yr(e) {
  const t = Hi();
  if (!t || !Array.isArray(e == null ? void 0 : e.sceneIds)) return [];
  const n = /* @__PURE__ */ new Set(), s = [];
  try {
    for (const r of e.sceneIds)
      for (const a of t.getBountiesForScene(String(r)) ?? []) {
        const l = String((a == null ? void 0 : a.id) ?? "");
        !l || n.has(l) || (n.add(l), s.push({
          id: l,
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
function br(e) {
  try {
    const t = Hi();
    return typeof (t == null ? void 0 : t.openBounty) == "function" && t.openBounty(String(e)) !== !1;
  } catch {
    return !1;
  }
}
const it = /* @__PURE__ */ new Map(), Sr = 40, vr = 192;
function Ir(e) {
  return new Promise((t, n) => {
    const s = new Image();
    s.onload = () => t(s), s.onerror = () => n(new Error("Image unavailable")), s.src = e;
  });
}
async function wr(e) {
  if (!e) return null;
  try {
    const t = await Ir(e), n = Math.min(1, vr / Math.max(t.naturalWidth || t.width, t.naturalHeight || t.height)), s = Math.max(2, Math.round((t.naturalWidth || t.width) * n)), r = Math.max(2, Math.round((t.naturalHeight || t.height) * n)), a = document.createElement("canvas");
    a.width = s, a.height = r;
    const l = a.getContext("2d", { willReadFrequently: !0 });
    if (!l) return null;
    l.drawImage(t, 0, 0, s, r);
    const o = l.getImageData(0, 0, s, r), m = l.createImageData(s, r), g = new Float32Array(s * r);
    for (let h = 0; h < g.length; h++) {
      const y = h * 4;
      g[h] = o.data[y] * 0.299 + o.data[y + 1] * 0.587 + o.data[y + 2] * 0.114;
    }
    const f = (h, y) => g[y * s + h];
    for (let h = 1; h < r - 1; h++)
      for (let y = 1; y < s - 1; y++) {
        const _ = -f(y - 1, h - 1) + f(y + 1, h - 1) - 2 * f(y - 1, h) + 2 * f(y + 1, h) - f(y - 1, h + 1) + f(y + 1, h + 1), N = -f(y - 1, h - 1) - 2 * f(y, h - 1) - f(y + 1, h - 1) + f(y - 1, h + 1) + 2 * f(y, h + 1) + f(y + 1, h + 1), G = Math.hypot(_, N), C = Math.max(0, Math.min(235, (G - 34) * 2.1)), $ = (h * s + y) * 4;
        m.data[$] = 104, m.data[$ + 1] = 241, m.data[$ + 2] = 255, m.data[$ + 3] = C;
      }
    return l.clearRect(0, 0, s, r), l.putImageData(m, 0, 0), a.toDataURL("image/png");
  } catch {
    return null;
  }
}
function xr(e, t = "") {
  const n = `${t}\0${e}`, s = it.get(n);
  if (s)
    return it.delete(n), it.set(n, s), s;
  for (; it.size >= Sr; ) {
    const a = it.keys().next().value;
    if (a === void 0) break;
    it.delete(a);
  }
  const r = wr(e);
  return it.set(n, r), r;
}
function Mr({ root: e, stage: t, resolveItems: n, onOpen: s }) {
  const r = e.querySelector("[data-intel-layer]");
  if (!r) return null;
  const a = new AbortController(), l = a.signal, o = document.createElement("aside");
  o.className = "gmf-intel-callout", o.setAttribute("aria-label", "Bounty intel"), o.hidden = !0, o.innerHTML = `
    <span class="gmf-intel-callout__connector" aria-hidden="true"></span>
    <div class="gmf-intel-callout__stack" data-intel-list role="group" aria-label="Matching bounties"></div>`, r.append(o);
  let m = [], g = null, f = null, h = null, y = 0, _ = 0;
  const N = () => {
    f && clearTimeout(f), f = null;
  }, G = () => {
    y++, h && clearTimeout(h), h = null, f = null, g = null, m = [], _++, o.hidden = !0, o.classList.remove("is-visible", "is-left");
  }, C = (b = 180) => {
    N(), y++, h && clearTimeout(h), h = null, f = setTimeout(G, b);
  }, $ = () => {
    if (!g || o.hidden) return;
    const b = t.getBoundingClientRect(), q = g.getBoundingClientRect();
    o.style.setProperty("--gmf-intel-stack-height", `${Math.max(80, b.height - 72)}px`);
    const j = o.offsetWidth || 224, w = o.offsetHeight || 126, E = q.right - b.left + j + 24 > b.width, U = E ? q.left - b.left - j - 18 : q.right - b.left + 18, Q = Math.max(48, Math.min(b.height - w - 12, q.top - b.top + q.height / 2 - w / 2));
    o.classList.toggle("is-left", E), o.style.left = `${Math.max(8, U)}px`, o.style.top = `${Q}px`;
  }, z = () => {
    const b = o.querySelector("[data-intel-list]");
    if (!b || !m.length) return G();
    b.replaceChildren();
    const q = ++_;
    m.forEach((j, w) => {
      const E = document.createElement("button");
      E.type = "button", E.className = "gmf-intel-callout__body", E.dataset.intelOpen = j.id, E.style.setProperty("--gmf-intel-index", String(w)), E.style.setProperty("--gmf-intel-delay", `${w * 55}ms`), E.innerHTML = `
        <span class="gmf-intel-callout__portrait"><img alt="" hidden /><i class="fa-solid fa-crosshairs"></i></span>
        <span class="gmf-intel-callout__copy"><small></small><strong></strong><span></span></span>`;
      const U = E.querySelector("strong"), Q = E.querySelector("small"), X = E.querySelector(".gmf-intel-callout__copy > span"), se = E.querySelector("img"), de = E.querySelector("i");
      U && (U.textContent = j.name), Q && (Q.textContent = `BOUNTY // ${(j.statusLabel || "INTEL").toUpperCase()}`), X && (X.textContent = j.reward || ""), E.addEventListener("click", () => s(j.id), { signal: l }), j.image && se && (se.src = j.image, se.classList.add("is-css-fallback"), se.hidden = !1, de && (de.hidden = !0), se.onerror = () => {
        q === _ && (se.hidden = !0, de && (de.hidden = !1));
      }, xr(j.image, j.id).then((Se) => {
        !Se || q !== _ || !E.isConnected || (se.classList.remove("is-css-fallback"), se.src = Se);
      })), b.append(E);
    }), $();
  }, F = async (b) => {
    N(), g = b;
    const q = ++y;
    let j = [];
    try {
      j = await n(b.dataset.systemId ?? "");
    } catch {
    }
    if (!(q !== y || g !== b)) {
      if (!j.length) return G();
      m = j, o.hidden = !1, z(), requestAnimationFrame(() => {
        $(), o.classList.add("is-visible");
      });
    }
  }, B = (b) => {
    N(), y++, h && clearTimeout(h), h = setTimeout(() => {
      h = null, F(b);
    }, 90);
  };
  return e.querySelectorAll("[data-system-id]").forEach((b) => {
    b.addEventListener("pointerenter", () => B(b), { signal: l }), b.addEventListener("pointerleave", () => C(), { signal: l }), b.addEventListener("focus", () => B(b), { signal: l }), b.addEventListener("blur", () => C(), { signal: l }), b.addEventListener("pointerdown", () => G(), { signal: l });
  }), o.addEventListener("pointerenter", N, { signal: l }), o.addEventListener("pointerleave", () => C(), { signal: l }), o.addEventListener("click", (b) => b.stopPropagation(), { signal: l }), t.addEventListener("wheel", () => requestAnimationFrame($), { signal: l }), window.addEventListener("resize", $, { signal: l }), {
    dispose() {
      y++, f && clearTimeout(f), h && clearTimeout(h), a.abort(), o.remove();
    }
  };
}
function Er({ host: e }) {
  const t = document.createElement("aside");
  t.className = "gmf-location-callout", t.hidden = !0, t.innerHTML = `
    <span class="gmf-location-callout__connector" aria-hidden="true"></span>
    <strong data-location-name></strong>`, e.append(t);
  let n = null, s = { x: 0, y: 0, visible: !1 }, r = null;
  const a = () => {
    r && clearTimeout(r), r = null;
  }, l = () => {
    a(), n = null, t.hidden = !0, t.classList.remove("is-visible", "is-left");
  }, o = () => {
    if (!n || t.hidden || !s.visible) return;
    const f = t.offsetWidth || 180, h = t.offsetHeight || 24, y = s.x + f + 76 > e.clientWidth, _ = y ? s.x - f - 64 : s.x + 64, N = Math.max(8, Math.min(e.clientHeight - h - 8, s.y - h / 2));
    t.classList.toggle("is-left", y), t.style.left = `${Math.max(8, _)}px`, t.style.top = `${N}px`;
  }, m = (f) => {
    a(), n = f;
    const h = t.querySelector("[data-location-name]");
    h && (h.textContent = f.missing ? "Missing linked scene" : f.accessible ? f.name : "Restricted location"), t.hidden = !1, o(), requestAnimationFrame(() => {
      o(), t.classList.add("is-visible");
    });
  }, g = (f = 180) => {
    a(), r = setTimeout(l, f);
  };
  return {
    show: m,
    scheduleHide: g,
    hide: l,
    setAnchor(f) {
      if (s = f, !f.visible) return g(40);
      o();
    },
    dispose() {
      l(), t.remove();
    }
  };
}
function Lr(e, t, n, s) {
  const r = n.querySelector("[data-ship-layer]"), a = n.querySelector(".gmf-map-stage");
  if (!r || !a) return Promise.resolve();
  const l = (r.parentElement ?? a).getBoundingClientRect(), o = (t.x - e.x) * l.width / 100, m = (t.y - e.y) * l.height / 100, g = Math.atan2(m, o) * 180 / Math.PI, f = document.createElement("div");
  if (f.className = "gmf-travel-ship", f.innerHTML = '<i class="fa-solid fa-rocket"></i>', f.style.left = `${e.x}%`, f.style.top = `${e.y}%`, f.style.setProperty("--gmf-ship-angle", `${g}deg`), r.replaceChildren(f), s && s.length > 2 && typeof f.animate == "function" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const h = [e, ...s.slice(1, -1), t], y = [];
    let _ = 0;
    for (let N = 1; N < h.length; N++) {
      const G = h[N - 1], C = h[N], $ = (C.x - G.x) * l.width, z = (C.y - G.y) * l.height, F = Math.hypot($, z);
      if (!F) continue;
      const b = `translate(-50%, -50%) rotate(${Math.atan2(z, $) * 180 / Math.PI}deg)`;
      y.push({ left: `${G.x}%`, top: `${G.y}%`, transform: b, offset: _ }), _ += F, y.push({ left: `${C.x}%`, top: `${C.y}%`, transform: b, offset: _ });
    }
    if (_ > 0) {
      for (const G of y) G.offset /= _;
      return f.animate(y, { duration: Dt, fill: "forwards", easing: "linear" }).finished.then(() => f.remove(), () => f.remove());
    }
  }
  return new Promise((h) => {
    let y = !1;
    const _ = () => {
      y || (y = !0, f.removeEventListener("transitionend", _), f.classList.add("is-arrived"), globalThis.setTimeout(() => {
        f.remove(), h();
      }, 260));
    };
    f.addEventListener("transitionend", _, { once: !0 }), requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        f.style.left = `${t.x}%`, f.style.top = `${t.y}%`;
      });
    }), globalThis.setTimeout(_, Dt);
  });
}
function Pr(e, t, n) {
  const s = e.querySelector(".gmf-orbits"), r = s ? t.rings.map((z) => {
    const F = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    return F.setAttribute("vector-effect", "non-scaling-stroke"), s.append(F), { ...z, ellipse: F };
  }) : [], a = Array.from(e.querySelectorAll(".gmf-system[data-system-id]")), l = Array.from(e.querySelectorAll("[data-route-from][data-route-to]")), o = new Map(l.filter((z) => z.tagName.toLowerCase() === "polyline").map((z) => [z, (z.getAttribute("points") ?? "").trim().split(/\s+/).slice(1, -1).join(" ")])), m = e.querySelector("[data-route-preview]"), g = Array.from(e.querySelectorAll("[data-territory-faction]")), f = Array.from(e.querySelectorAll("[data-territory-label]")), h = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  let y = gi, _ = null, N;
  const G = (z = ft()) => t.positions(y, z, !h.matches, N);
  function C() {
    const z = G();
    for (const F of a) {
      const B = z.get(F.dataset.systemId);
      if (!B) continue;
      const b = `${Number(B.x.toFixed(5))}%`, q = `${Number(B.y.toFixed(5))}%`;
      F.style.left !== b && (F.style.left = b), F.style.top !== q && (F.style.top = q);
    }
    if (m && m.dataset.start && m.dataset.end) {
      const F = z.get(m.dataset.start), B = z.get(m.dataset.end);
      if (F && B) {
        const b = `${F.x},${F.y} ${m.dataset.bends} ${B.x},${B.y}`;
        m.getAttribute("points") !== b && m.setAttribute("points", b);
      }
    }
    for (const F of l) {
      const B = z.get(F.dataset.routeFrom), b = z.get(F.dataset.routeTo);
      if (B && b && o.has(F)) {
        const q = `${B.x},${B.y} ${o.get(F)} ${b.x},${b.y}`;
        F.getAttribute("points") !== q && F.setAttribute("points", q);
      } else B && b && (Ke(F, "x1", B.x), Ke(F, "y1", B.y), Ke(F, "x2", b.x), Ke(F, "y2", b.y));
    }
    for (const { centerId: F, radius: B, ellipse: b } of r) {
      const q = z.get(F), j = Si(B, y);
      Ke(b, "cx", q.x), Ke(b, "cy", q.y), Ke(b, "rx", j.x), Ke(b, "ry", j.y);
    }
    if (n && g.length) {
      const F = Bi(n.members.map((B) => ({
        ...B,
        ...z.get(B.id)
      })), n.factions, { cluster: !1 });
      for (const B of F) {
        const b = g.find((j) => j.dataset.territoryFaction === B.id);
        b && b.getAttribute("points") !== B.points && b.setAttribute("points", B.points);
        const q = f.find((j) => j.dataset.territoryLabel === B.id);
        q && (q.style.left = `${B.labelX}%`, q.style.top = `${B.labelY}%`);
      }
    }
  }
  function $() {
    _ !== null && cancelAnimationFrame(_), _ = null, e.isConnected && (C(), t.animated && !h.matches && (_ = requestAnimationFrame($)));
  }
  return h.addEventListener("change", $), {
    get aspect() {
      return y;
    },
    get motion() {
      return !h.matches;
    },
    setAspect(z) {
      Number.isFinite(z) && z > 0 && (y = z), $();
    },
    previewDrag(z, F) {
      N = { id: z, point: F }, C();
    },
    finishDrag(z, F) {
      var j;
      const B = (j = t.attachments.get(z)) == null ? void 0 : j.attachment, b = B && G().get(B.centerId);
      if (!B || !b) return;
      const q = vi(F, b, y);
      return N = { id: z, point: F, angle: q }, { centerId: B.centerId, orbitId: B.orbitId, angle: q };
    },
    cancelDrag() {
      N = void 0, C();
    },
    position(z, F) {
      return t.attachments.has(z) ? G(F).get(z) : void 0;
    },
    dispose() {
      _ !== null && cancelAnimationFrame(_), h.removeEventListener("change", $);
    }
  };
}
function Ke(e, t, n) {
  const s = String(n);
  e.getAttribute(t) !== s && e.setAttribute(t, s);
}
function Tr(e, t) {
  const n = e.querySelector("[data-orbit-editor]");
  if (!n) return;
  const s = n.querySelector("[data-orbit-rows]"), r = n.querySelector("[data-orbit-row-template]"), a = n.querySelector("[data-orbit-attachment]"), l = n.querySelector("[data-orbit-placement]"), o = n.querySelector("[data-orbit-angle]"), m = n.querySelector("[data-orbit-motion]"), g = n.querySelector("[data-orbit-speed]"), f = n.querySelector("[data-orbit-period]");
  function h(N, G = !1) {
    const C = r.content.firstElementChild.cloneNode(!0), $ = C.querySelector("[data-orbit-radius]");
    C.dataset.orbitId = N.id, $.value = String(N.radius), C.querySelector("[data-remove-orbit]").addEventListener("click", () => C.remove()), s.append(C), G && $.focus();
  }
  for (const N of t.orbits ?? []) h(N);
  n.querySelector("[data-add-orbit]").addEventListener("click", () => {
    h({ id: Ce("orbit"), radius: Math.min(100, 15 + s.childElementCount * 10) }, !0);
  });
  const y = t.orbit;
  y && (o.value = String(y.angle), y.period && (m.value = y.clockwise ? "clockwise" : "counterclockwise", f.value = String(y.period)));
  function _() {
    l.hidden = !a.value;
    const N = e.querySelector('[name="elevation"]'), G = e.querySelector('[name="inclination"]');
    N && (N.disabled = !l.hidden), G && (G.disabled = l.hidden), o.disabled = l.hidden, g.hidden = m.value === "fixed", f.disabled = l.hidden || g.hidden;
  }
  return a.addEventListener("change", _), m.addEventListener("change", _), _(), () => {
    const N = Array.from(s.querySelectorAll("[data-orbit-row]"), (q) => ({
      id: q.dataset.orbitId,
      radius: Number(q.querySelector("[data-orbit-radius]").value)
    })), G = t.orbits ?? [], $ = N.length !== G.length || N.some((q, j) => q.id !== G[j].id || q.radius !== G[j].radius) ? { orbits: N } : {};
    if (!a.value) return y ? { ...$, orbit: null } : $;
    const [z, F] = JSON.parse(a.value), B = {
      centerId: z,
      orbitId: F,
      angle: Number(o.value),
      period: g.hidden ? 0 : Number(f.value),
      clockwise: g.hidden ? (y == null ? void 0 : y.clockwise) ?? !0 : m.value === "clockwise"
    };
    return y && Object.entries(B).every(([q, j]) => y[q] === j) ? $ : { ...$, orbit: { ...B, epoch: ft() } };
  };
}
const _r = 8e4, Ui = 3e4;
class kr {
  constructor() {
    re(this, "items", []);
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
function qr(e, t, n, s) {
  if (!pt(e, n) || !pt(t, n)) return null;
  const r = be(e), a = be(t), l = /* @__PURE__ */ new Map([[r, 0]]), o = /* @__PURE__ */ new Map(), m = new kr();
  m.push({ hex: e, key: r, cost: 0 });
  for (let g = 0; m.items.length && g < _r; g++) {
    const f = m.pop();
    if (f.cost === l.get(f.key)) {
      if (f.key === a) {
        const h = [f.hex];
        let y = o.get(f.key);
        for (; y; )
          h.push(y.hex), y = o.get(y.key);
        return h.reverse();
      }
      for (const h of Us(f.hex)) {
        if (!pt(h, n)) continue;
        const y = be(h), _ = f.cost + s(y);
        !Number.isFinite(_) || _ >= (l.get(y) ?? 1 / 0) || (l.set(y, _), o.set(y, f), m.push({ hex: h, key: y, cost: _ }));
      }
    }
  }
  return null;
}
const Vi = { minutes: 1 / 60, hours: 1, days: 24 };
function Yi(e, t) {
  return t && (e == null ? void 0 : e.visibility) !== "players" ? void 0 : e;
}
function Xi(e, t, n) {
  return {
    fuel: e * t.fuelRate * ((n == null ? void 0 : n.fuelMultiplier) ?? 1) + ((n == null ? void 0 : n.extraFuel) ?? 0),
    hours: e / t.speed * Vi[t.timeUnit] * ((n == null ? void 0 : n.timeMultiplier) ?? 1) + ((n == null ? void 0 : n.extraHours) ?? 0)
  };
}
function Cr(e, t, n, s, { player: r, onUnavailable: a } = {}) {
  let l = 0, o = 0;
  if (!e.length || e.length > Ui + 1) return null;
  for (let f = 0; f < e.length; f++) {
    if (!pt(e[f], t.grid)) return null;
    if (!f) continue;
    if (wi(e[f - 1], e[f]) !== 1) return null;
    const h = Yi(t.sectors[be(e[f])], r);
    if (h != null && h.blocked)
      return a == null || a("This course crosses a blocked sector."), null;
    const y = Xi(t.grid.distance, n, h);
    l += y.fuel, o += y.hours;
  }
  (s == null ? void 0 : s.calculation) === "modified" && (l *= s.fuelMultiplier, o *= s.timeMultiplier);
  const m = e.length - 1, g = m * t.grid.distance;
  return [l, o, g].every((f) => Number.isFinite(f) && f >= 0) ? { fuel: l, hours: o, steps: m, distance: g } : null;
}
function Pt(e) {
  const t = (r) => new Intl.NumberFormat(void 0, { maximumSignificantDigits: 7 }).format(r), n = e.hex ? `${t(e.steps)} ${e.steps === 1 ? "sector" : "sectors"} · ` : "", s = e.hours === null ? e.travelTime || "Unknown time" : `${t(e.hours / Vi[e.timeUnit])} ${e.timeUnit}`;
  return `${n}${t(e.fuel)} ${e.fuelLabel} · ${s}`;
}
function Wi(e, t, n) {
  return e.fromSystemId === t && e.toSystemId === n || e.toSystemId === t && e.fromSystemId === n;
}
function Ar(e, t) {
  return t ? Nt(t).positions(e.navigation.grid.aspect, 0, !1) : /* @__PURE__ */ new Map();
}
function on(e, t, n, s = !1) {
  return [{ x: t.x, y: t.y }, ...s ? [...e.waypoints].reverse() : e.waypoints, { x: n.x, y: n.y }];
}
function xt(e, t, n, s, r = {}) {
  var j;
  function a(w) {
    var E;
    return (E = r.onUnavailable) == null || E.call(r, w), null;
  }
  if (!t || !n || t.id === n.id) return null;
  const l = e.navigation, o = l.grid, m = s.routeId ? e.routes.find((w) => w.id === s.routeId && Wi(w, t.id, n.id) && (!r.player || w.visibility === "players")) : void 0;
  if (s.routeId && !m || !m && (!o.enabled || l.mode === "classic"))
    return a("No saved route is available for this journey.");
  const g = (m == null ? void 0 : m.calculation) === "manual";
  if (!o.enabled && !g) return a("Enable grid features to calculate travel costs.");
  const f = l.profiles.find((w) => w.id === ((m == null ? void 0 : m.profileId) ?? s.profileId ?? "default"));
  if (!f && !g) return a("The selected ship profile is missing.");
  const h = f ?? l.profiles[0], y = {
    manual: g,
    hex: o.enabled,
    fuelLabel: g ? "fuel" : h.fuelLabel,
    timeUnit: h.timeUnit,
    distanceUnit: o.unit,
    routeType: (m == null ? void 0 : m.type) ?? "Hex course",
    travelTime: g ? m.travelTime : ""
  };
  if (!o.enabled)
    return {
      ...y,
      path: [],
      points: on(m, t, n, m.fromSystemId !== t.id),
      steps: 0,
      distance: 0,
      fuel: m.fuelCost,
      hours: null
    };
  const _ = Ar(e, r.objects), N = _.get(t.id) ?? { x: t.x, y: t.y }, G = _.get(n.id) ?? { x: n.x, y: n.y }, C = s.waypoints ?? [];
  if (!Array.isArray(C) || C.length > Ht || C.some((w) => !w || !Number.isFinite(w.x) || !Number.isFinite(w.y) || !Lt(w))) return null;
  const $ = m ? on(m, N, G, m.fromSystemId !== t.id) : [N, ...C.map(({ x: w, y: E }) => ({ x: w, y: E })), G], z = $.map((w) => Et({ x: Math.max(0, Math.min(100, w.x)), y: Math.max(0, Math.min(100, w.y)) }, o)), F = !!m || !s.strategy || s.strategy === "direct", B = ((j = r.approvedPath) == null ? void 0 : j.slice()) ?? [];
  if (!r.approvedPath)
    if (F) B.push(...Hs(z));
    else {
      if (!["shortest", "fuel", "fastest"].includes(s.strategy)) return null;
      B.push(z[0]);
      const w = (E) => {
        const U = Yi(l.sectors[E], r.player);
        if (U != null && U.blocked) return 1 / 0;
        const Q = Xi(o.distance, h, U);
        return s.strategy === "fuel" ? Q.fuel : s.strategy === "fastest" ? Q.hours : 1;
      };
      for (let E = 1; E < z.length; E++) {
        const U = qr(z[E - 1], z[E], o, w);
        if (!U || B.length + U.length - 1 > Ui + 1) return null;
        B.push(...U.slice(1));
      }
    }
  if (!B.length || be(B[0]) !== be(z[0]) || be(B.at(-1)) !== be(z.at(-1))) return null;
  const b = Cr(B, l, h, m, r);
  if (!b) return null;
  const q = [N];
  if (F) q.push(...$.slice(1));
  else {
    let w = 0;
    for (let E = 1; E < z.length; E++) {
      for (; w < B.length && be(B[w]) !== be(z[E]); )
        w++, w < B.length && be(B[w]) !== be(z[E]) && q.push(gt(B[w], o));
      if (w === B.length) return null;
      q.push($[E]);
    }
  }
  return {
    ...y,
    ...b,
    path: B,
    points: q,
    fuel: g ? m.fuelCost : b.fuel,
    hours: g ? null : b.hours
  };
}
function Or(e, t, n, s) {
  var h;
  if ((h = e.currentLocation) != null && h.encounter) return null;
  const r = t ? e.systems.find((y) => y.id === t) : null;
  if (t && (!r || e.currentLocation.systemId !== t)) return null;
  const a = r ?? e, l = (r == null ? void 0 : r.objects) ?? e.systems, o = l.find((y) => y.id === (r ? e.currentLocation.objectId : e.currentSystemId)), m = l.find((y) => y.id === n);
  if (!o || !m || o.id === m.id) return null;
  const g = (y) => (r ? _t(r, y) : y.visibility) === "players";
  if (s && (e.visibility !== "players" || r && r.visibility !== "players" || !g(o) || !g(m))) return null;
  const f = r ? l.filter((y) => !s || g(y)) : void 0;
  return { owner: a, from: o, to: m, objects: f, player: s };
}
function dt(e) {
  return JSON.stringify([
    e.path.map(be),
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
function $r(e, t = "default") {
  return tt(e.map((n) => [n.id, n.name]), t);
}
function _e(e, t, n, s = "text", r = "") {
  return `<label>${t}<input type="${s}" name="${e}" value="${Ee(n)}" ${r}></label>`;
}
function Zt(e, t, n) {
  return `<label><input type="checkbox" name="${e}"${n ? " checked" : ""}> ${t}</label>`;
}
function Fr(e) {
  return e ? new Promise((t) => {
    const n = new Image(), s = globalThis.setTimeout(() => r(St), 3e3);
    function r(a) {
      globalThis.clearTimeout(s), n.onload = n.onerror = null, t(a);
    }
    n.onload = () => r(n.naturalWidth / n.naturalHeight || St), n.onerror = () => r(St), n.src = e;
  }) : Promise.resolve(St);
}
function Rr(e, t, n) {
  var _, N, G;
  const s = e.querySelector("[data-navigation-settings]");
  if (!s) return;
  const r = Ve(t.navigation), { grid: a } = r, l = a.enabled || n && ((N = (_ = t.navigation) == null ? void 0 : _.grid) == null ? void 0 : N.enabled) == null;
  s.innerHTML = `<details class="gmf-navigation-settings">
    <summary>Navigation</summary>
    ${Zt("hex-enabled", "Enable grid features", l)}
    <fieldset class="gmf-grid-options" aria-label="Grid settings" data-grid-options>
    <div class="gmf-panel-create__grid">
      ${_e("hex-columns", "Columns", a.columns ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
      ${_e("hex-rows", "Rows", a.rows ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
    </div>
    <p class="gmf-empty-copy">Set both numbers to centre the grid. Hexes outside it appear fainter.</p>
    <div class="gmf-panel-create__grid">
      <label>Orientation<select name="hex-orientation">${tt([["flat", "Flat-top"], ["point", "Point-top"]], a.orientation)}</select></label>
    </div>
    <details><summary>Fine-tune grid placement</summary>
    <p class="gmf-empty-copy">Clear Columns and Rows to set the size and position by hand.</p>
    <div class="gmf-panel-create__grid">
      ${_e("hex-size", "Hex radius (% of map height)", Math.max(1, a.size), "number", 'min="1" max="50" step="any" required')}
      ${_e("hex-originX", "Start from left (%)", a.originX, "number", 'min="-100" max="100" step="any" required')}
      ${_e("hex-originY", "Start from top (%)", a.originY, "number", 'min="-100" max="100" step="any" required')}
      ${_e("hex-aspect", "Map proportions (width ÷ height)", a.reference ? a.aspect : "", "number", 'min="0.1" max="10" step="any" placeholder="Use background"')}
    </div></details>
    <div class="gmf-panel-create__grid">
      ${_e("hex-color", "Grid colour", a.color, "color")}
      ${_e("hex-opacity", "Line opacity (0–1)", a.opacity, "number", 'min="0" max="1" step="any" required')}
      ${_e("hex-distance", "Distance per hex", a.distance, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
      ${_e("hex-unit", "Distance unit", a.unit, "text", 'maxlength="32" required')}
      <label>Faction territories<select name="hex-territory">${tt([["automatic", "Automatic"], ["hex", "Painted sectors"]], r.territory)}</select></label>
    </div>
    ${Zt("hex-playersShow", "Players can show or hide the grid", a.playersShow)}
    ${Zt("hex-snap", "Centre markers on hexes", a.snap)}
    <details><summary>Ship speeds and fuel</summary>
      <div data-hex-profiles></div>
      <button type="button" data-hex-profile-add>Add ship profile</button>
    </details>
    </fieldset>
  </details>`;
  const o = (C) => s.querySelector(`[name="hex-${C}"]`);
  function m() {
    const C = !!(o("columns").value || o("rows").value);
    o("columns").required = o("rows").required = C;
    for (const $ of ["size", "originX", "originY"]) o($).disabled = C;
  }
  const g = s.querySelector("[data-grid-options]");
  function f() {
    g.hidden = g.disabled = !o("enabled").checked;
  }
  o("enabled").addEventListener("change", f), f(), o("columns").addEventListener("input", m), o("rows").addEventListener("input", m), m();
  const h = s.querySelector("[data-hex-profiles]");
  function y(C) {
    var z;
    const $ = document.createElement("fieldset");
    $.dataset.profileId = C.id, $.className = "gmf-nav-profile", $.innerHTML = `<legend>${C.id === "default" ? "Default profile" : "Ship profile"}</legend>
      <div class="gmf-panel-create__grid">
        ${_e("profile-name", "Name", C.name, "text", 'maxlength="100" required')}
        ${_e("profile-fuelRate", "Fuel per distance unit", C.fuelRate, "number", 'min="0" max="1000000000000" step="any" required')}
        ${_e("profile-fuelLabel", "Fuel label", C.fuelLabel, "text", 'maxlength="32" required')}
        ${_e("profile-speed", "Distance per minute, hour or day", C.speed, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
        <label>Time unit<select name="profile-timeUnit">${tt([["minutes", "Minutes"], ["hours", "Hours"], ["days", "Days"]], C.timeUnit)}</select></label>
      </div>${C.id === "default" ? "" : '<button type="button" data-profile-remove>Remove profile</button>'}`, (z = $.querySelector("[data-profile-remove]")) == null || z.addEventListener("click", () => $.remove()), h.append($);
  }
  return r.profiles.forEach(y), (G = s.querySelector("[data-hex-profile-add]")) == null || G.addEventListener("click", () => {
    h.childElementCount >= 64 || y({ id: crypto.randomUUID(), name: "Ship", speed: 1, fuelRate: 1, fuelLabel: "fuel", timeUnit: "hours" });
  }), async (C) => {
    const $ = (w) => C[`hex-${w}`], z = $("enabled") === "on";
    function F(w, E) {
      for (const U of Object.keys(C)) (U.startsWith("hex-") || U.startsWith("profile-")) && delete C[U];
      return Object.assign(C, { navigation: w, confirmedGridGeometry: E }), !0;
    }
    if (!z) return F({ ...r, grid: { ...a, enabled: !1 } });
    const B = $("aspect") || await Fr(C.backgroundImage), b = Array.from(h.querySelectorAll("[data-profile-id]"), (w) => ({
      id: w.dataset.profileId,
      ...Object.fromEntries(Array.from(
        w.querySelectorAll("[name]"),
        (E) => [E.name.slice(8), E.value]
      ))
    })), q = Ve({
      mode: r.mode,
      territory: $("territory"),
      profiles: b,
      grid: {
        columns: $("columns"),
        rows: $("rows"),
        enabled: z,
        aspect: B,
        reference: !!$("aspect") || z,
        orientation: $("orientation"),
        size: $("size"),
        originX: $("originX"),
        originY: $("originY"),
        color: $("color"),
        opacity: $("opacity"),
        distance: $("distance"),
        unit: $("unit"),
        snap: $("snap") === "on",
        playersShow: $("playersShow") === "on"
      }
    });
    $("columns") || Object.assign(q.grid, { columns: null, rows: null });
    let j;
    if (jt(r, q)) {
      if (!await Dialog.confirm({
        title: "Clear edited sectors?",
        content: "<p>Changing the grid will clear all sector edits, including faction control. Your waypoints will stay in place.</p>"
      })) return !1;
      j = Ye(a);
    }
    return F(q, j);
  };
}
function vt(e) {
  const t = e.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  if (t.length > Ht) return null;
  const n = t.map((r) => r.split(","));
  if (n.some((r) => r.length !== 2)) return null;
  const s = pn(n.map(([r, a]) => ({ x: r, y: a })));
  return s.length === t.length ? s : null;
}
function jr(e, t, n, s, r = 8) {
  let a, l = r ** 2;
  for (let o = 0; o < e.length - 1; o++) {
    const m = e[o], g = e[o + 1], f = (g.x - m.x) * n / 100, h = (g.y - m.y) * s / 100, y = f * f + h * h;
    if (!y) continue;
    const _ = (t.x - m.x) * n / 100, N = (t.y - m.y) * s / 100, G = Math.max(0, Math.min(1, (_ * f + N * h) / y)), C = (_ - G * f) ** 2 + (N - G * h) ** 2;
    C >= l || (l = C, a = { index: o, x: m.x + G * (g.x - m.x), y: m.y + G * (g.y - m.y) });
  }
  return a;
}
function Nr(e, t, n, s, r, a) {
  const l = e.querySelector("[data-route-navigation]");
  if (!l || !n) return;
  const o = tn(t), m = n.navigation.profiles, g = !m.some((q) => q.id === o.profileId);
  l.innerHTML = `<details class="gmf-navigation-settings" open>
    <summary>Waypoints and travel costs</summary>
    <p class="gmf-empty-copy">Click the gold route line to insert a stop. Drag a numbered stop to move it or right-click to remove it.</p>
    <label>Waypoints<textarea class="gmf-waypoint-coordinates" name="routeWaypoints" rows="3" wrap="off" placeholder="25,40&#10;60,75">${o.waypoints.map((q) => `${q.x},${q.y}`).join(`
`)}</textarea></label>
    <p class="gmf-empty-copy">One X,Y pair per line. 25,40 means 25% from the left and 40% from the top of the map.</p>
    <div class="gmf-panel-create__grid">
      <label>Travel costs<select name="calculation">${tt([["manual", "Set by GM"], ["calculated", "Use ship rates"], ["modified", "Adjust ship rates"]], o.calculation)}</select></label>
      <label>Ship<select name="profileId">${g ? tt([[o.profileId, "Missing profile"]], o.profileId) : ""}${$r(m, o.profileId)}</select></label>
      ${_e("fuelMultiplier", "Fuel ×", o.fuelMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
      ${_e("timeMultiplier", "Time ×", o.timeMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
    </div>
    <output data-route-estimate></output>
  </details>`;
  const f = l.querySelector("[data-route-estimate]"), h = a.querySelector("[data-route-preview]"), y = a.querySelector(".gmf-map-viewport"), _ = l.querySelector("textarea");
  let N;
  function G(q = N, j = !1) {
    N = q;
    const E = _.value.split(`
`).flatMap((de, Se) => de.trim() ? [Se] : []), U = q === void 0 ? void 0 : E[q];
    if (U === void 0) {
      _.removeAttribute("data-highlight-stop");
      return;
    }
    const Q = getComputedStyle(_), X = parseFloat(Q.lineHeight), se = parseFloat(Q.paddingTop) + U * X;
    j && (se < _.scrollTop ? _.scrollTop = se : se + X > _.scrollTop + _.clientHeight && (_.scrollTop = se + X - _.clientHeight)), _.style.setProperty("--gmf-stop-top", `${se - _.scrollTop}px`), _.style.setProperty("--gmf-stop-bottom", `${se + X - _.scrollTop}px`), _.setAttribute("data-highlight-stop", String(q + 1));
  }
  _.addEventListener("scroll", () => G());
  function C() {
    N = void 0, G();
  }
  const $ = [];
  function z(q) {
    _.value = q.map((j) => j.x + "," + j.y).join(`
`), _.dispatchEvent(new Event("input", { bubbles: !0 }));
  }
  function F(q) {
    if (y) {
      for (; $.length > q.length; ) $.pop().remove();
      N !== void 0 && N >= q.length && C(), q.forEach((j, w) => {
        if (!$[w]) {
          const E = document.createElement("button");
          E.type = "button", E.className = "gmf-waypoint", E.textContent = String(w + 1), E.onpointerenter = () => G(w, !0), E.onpointerleave = C, E.onfocus = () => G(w, !0), E.onblur = C, E.title = `Stop ${w + 1} · Drag to move, right-click to remove`;
          const U = () => {
            const Q = vt(_.value);
            Q && (C(), Q.splice(w, 1), z(Q));
          };
          E.oncontextmenu = (Q) => {
            Q.preventDefault(), Q.stopPropagation(), U();
          }, E.onkeydown = (Q) => {
            Q.key === "Delete" && (Q.preventDefault(), U());
          }, E.onpointerdown = (Q) => {
            if (Q.stopPropagation(), Q.button !== 0 || !Q.isPrimary) return;
            Q.preventDefault();
            const X = vt(_.value);
            if (!X) return;
            const se = X[w], de = y.getBoundingClientRect(), Se = (ve) => Number(Math.max(0, Math.min(100, ve)).toFixed(3));
            E.setPointerCapture(Q.pointerId), E.onpointermove = (ve) => {
              ve.pointerId === Q.pointerId && (X[w] = {
                x: Se(se.x + 100 * (ve.clientX - Q.clientX) / de.width),
                y: Se(se.y + 100 * (ve.clientY - Q.clientY) / de.height)
              }, z(X));
            }, E.onlostpointercapture = () => {
              E.onpointermove = null;
            }, E.onpointercancel = () => {
              X[w] = se, z(X);
            };
          }, E.style.setProperty("--gmf-inverse-zoom", String(1 / (Number(y.dataset.gmfZoom) || 1))), y.append(E), $.push(E);
        }
        $[w].style.left = j.x + "%", $[w].style.top = j.y + "%";
      });
    }
  }
  function B(q) {
    if (!y || q.target.closest(".gmf-waypoint")) return;
    const j = y.getBoundingClientRect(), w = { x: 100 * (q.clientX - j.left) / j.width, y: 100 * (q.clientY - j.top) / j.height };
    if (w.x < 0 || w.x > 100 || w.y < 0 || w.y > 100) return;
    const E = h ? Array.from(h.points) : [];
    return jr(E, w, j.width, j.height);
  }
  y == null || y.addEventListener("pointerdown", (q) => {
    q.button !== 0 || !q.isPrimary || !B(q) || (q.preventDefault(), q.stopImmediatePropagation());
  }, !0), y == null || y.addEventListener("click", (q) => {
    const j = B(q);
    if (q.button !== 0 || !j) return;
    q.stopImmediatePropagation();
    const w = vt(_.value);
    if (!w || w.length >= Ht) {
      f.textContent = "Check your coordinates. A route can have up to 32 stops.";
      return;
    }
    const { x: E, y: U } = j;
    w.splice(j.index, 0, { x: Number(E.toFixed(3)), y: Number(U.toFixed(3)) }), z(w);
  }, !0), y == null || y.addEventListener("dblclick", (q) => {
    B(q) && q.stopImmediatePropagation();
  }, !0);
  function b() {
    const q = Object.fromEntries(new FormData(e));
    h && (h.removeAttribute("points"), delete h.dataset.start);
    for (const se of ["profileId", "fuelMultiplier", "timeMultiplier"]) {
      const de = l.querySelector(`[name="${se}"]`).closest("label");
      de.hidden = se === "profileId" ? q.calculation === "manual" : q.calculation !== "modified";
    }
    const j = vt(String(q.routeWaypoints ?? ""));
    if (F(j ?? []), G(), !j) {
      f.textContent = "Enter up to 32 waypoint pairs between 0 and 100.";
      return;
    }
    const w = {
      ...tn({ ...q, waypoints: j }),
      id: "editing-route",
      fromSystemId: q.fromSystemId,
      toSystemId: q.toSystemId,
      visibility: "gm",
      type: q.type,
      fuelCost: Number(q.fuelCost),
      travelTime: q.travelTime
    }, E = s.find((se) => se.id === w.fromSystemId), U = s.find((se) => se.id === w.toSystemId);
    h && E && U && E !== U && (h.dataset.start = E.id, h.dataset.end = U.id, h.dataset.bends = j.map((se) => se.x + "," + se.y).join(" "), h.setAttribute("points", `${E.x},${E.y} ${h.dataset.bends} ${U.x},${U.y}`));
    let Q = "Travel is unavailable for this course.";
    const X = xt({ ...n, routes: [w] }, E, U, { routeId: w.id }, {
      objects: r ? s : void 0,
      onUnavailable: (se) => {
        Q = se;
      }
    });
    f.textContent = X ? `${Pt(X)}${r && X.hex ? " · Estimates use saved orbit positions" : ""}` : !E || !U || E === U ? "Choose two different locations." : Q;
  }
  e.addEventListener("input", b), b();
}
const Dr = (e) => e.map(({ x: t, y: n }) => `${t},${n}`).join(" ");
let Gr = 0;
function Ji(e) {
  const t = new Map(e), n = [];
  for (const s of t.keys()) {
    const r = [s];
    let a = s;
    for (; t.has(a); ) {
      const l = t.get(a);
      if (t.delete(a), a = l, a === s) break;
      r.push(a);
    }
    n.push("M" + r.join("L") + "Z");
  }
  return n.join("");
}
function zr(e) {
  const { columns: t, rows: n, orientation: s } = e;
  if (!t || !n) return "M0 0H100V100H0Z";
  const r = s === "flat", a = [], l = (o, m) => {
    const g = Bs(o, m, e), f = Bt(g, e).map(({ x: h, y }) => h.toFixed(7) + " " + y.toFixed(7));
    for (let h = 0; h < 6; h++) {
      const y = Ii[((r ? 6 : 5) - h) % 6], _ = g.q + y.q, N = g.r + y.r, G = r ? _ : _ + Math.floor(N / 2), C = r ? N + Math.floor(_ / 2) : N;
      (G < 0 || G >= t || C < 0 || C >= n) && a.push([f[h], f[(h + 1) % 6]]);
    }
  };
  for (let o = 0; o < t; o++)
    l(o, 0), n > 1 && l(o, n - 1);
  for (let o = 1; o < n - 1; o++)
    l(0, o), t > 1 && l(t - 1, o);
  return Ji(a);
}
function Br(e, t, n, s, r, a, l) {
  const o = e.querySelector("[data-grid-extent]");
  !o || !s || !r || (o.setAttribute("x", String(-a * 100 / s)), o.setAttribute("y", String(-l * 100 / r)), o.setAttribute("width", String(t * 100 / s)), o.setAttribute("height", String(n * 100 / r)));
}
function Hr(e) {
  const t = `gmf-hex-pattern-${++Gr}`, n = e.orientation === "flat", s = e.size * (n ? 3 : Math.sqrt(3)) / e.aspect, r = e.size * (n ? Math.sqrt(3) : 3), a = { ...e, originX: 0, originY: 0 }, l = /* @__PURE__ */ new Map();
  for (let o = -2; o <= 3; o++)
    for (let m = -2; m <= 3; m++) {
      const g = Bt({ q: o, r: m }, a).map((f) => `${f.x.toFixed(7)},${f.y.toFixed(7)}`);
      g.forEach((f, h) => {
        const y = g[(h + 1) % 6];
        l.set([f, y].sort().join("/"), `M${f} L${y}`);
      });
    }
  return `<defs><pattern id="${t}" patternTransform="translate(${e.originX} ${e.originY})" width="${s}" height="${r}" patternUnits="userSpaceOnUse">
    <path d="${[...l.values()].join(" ")}" fill="none" stroke="${e.color}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
  </pattern></defs><g opacity="${e.opacity}" fill="url(#${t})">
    <rect data-grid-extent width="100" height="100" opacity=".75"/>
    <path d="${zr(e)}"/>
  </g>`;
}
function Ur(e, t) {
  const { grid: n } = e.navigation, s = new Map(e.factions.map((m) => [m.id, m])), r = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = [];
  for (const [m, g] of Object.entries(t)) {
    const f = e.showTerritories && e.navigation.territory === "hex" ? s.get(g.factionId) : null;
    if (!f && !g.color && !g.blocked && !e.tool) continue;
    const y = Bt(mn(m), n).map((_) => Math.round(_.x * 1e7) / 1e7 + "," + Math.round(_.y * 1e7) / 1e7);
    if (f) {
      let _ = r.get(f.id);
      _ || r.set(f.id, _ = { faction: f, edges: /* @__PURE__ */ new Map() });
      for (let N = 0; N < y.length; N++) {
        const G = y[N], C = y[(N + 1) % 6], $ = G < C ? G + "/" + C : C + "/" + G;
        _.edges.has($) ? _.edges.delete($) : _.edges.set($, [G, C]);
      }
    }
    if (g.color) {
      let _ = a.get(g.color);
      _ || a.set(g.color, _ = []), _.push("M" + y.join("L") + "Z");
    }
    if (g.blocked || e.tool === "sector") {
      const _ = g.blocked ? "#ff7575" : "#a0c9d6";
      l.push(`<polygon points="${y.join(" ")}" fill="none"
        stroke="${_}" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
    }
  }
  const o = [];
  for (const { faction: m, edges: g } of r.values()) {
    const f = e.highlightedFactionId && e.highlightedFactionId !== m.id, h = Ee(m.color), y = Ji(g.values());
    o.push(`<path d="${y}" fill="${h}" opacity="${f ? 0.06 : 0.24}"/>`), l.push(`<path d="${y}" fill="none" stroke="${h}" opacity="${f ? 0.2 : 0.85}"
      stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
  }
  for (const [m, g] of a) o.push(`<path d="${g.join("")}" fill="${m}" fill-opacity="0.24"/>`);
  return o.join("") + l.join("");
}
const Zi = [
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
  ["macroUuid", "Macro", "Macro"],
  ["macroEnabled", "Run macro on arrival", "macro"]
];
function Vr(e, t) {
  const n = game.macros.contents.map((r) => [r.uuid, r.folder ? r.folder.name + " / " + r.name : r.name]);
  n.sort((r, a) => r[1].localeCompare(a[1]));
  const s = !!t && !n.some(([r]) => r === t);
  return `<select data-document-picker="Macro" data-sector-value="${e}">
    ${tt([["", "None"], ...n, ["custom", "Other document…"]], s ? "custom" : t)}
    </select><input data-document-uuid="${e}" aria-label="Macro UUID" type="text"
      placeholder="Paste or drop a Macro UUID" value="${s ? Ee(t) : ""}" ${s ? "required" : "hidden disabled"}>`;
}
function Kn(e, t) {
  const n = ht();
  return Zi.map(([s, r, a]) => {
    const l = e[s], o = `data-sector-value="${s}"`, m = a === "visibility" ? [["players", "Players"], ["gm", "GM only"]] : a === "faction" ? [["", "None"], ...t.map((f) => [f.id, f.name])] : a === "blocked" ? [["false", "Allowed"], ["true", "Blocked"]] : a === "macro" || a === "toggle" ? [["false", "Off"], ["true", "Enabled"]] : void 0, g = a === "Macro" ? Vr(s, String(l)) : a === "color" ? `<span class="gmf-sector-colour">
          <input type="color" data-colour-picker value="${l || "#58d8ff"}" aria-label="Pick sector colour">
          <input type="text" ${o} value="${Ee(l)}" placeholder="None" pattern="#[a-fA-F0-9]{6}" aria-label="Colour hex code">
          <button type="button" data-clear-colour title="Clear colour" aria-label="Clear colour"><i class="fa-solid fa-xmark"></i></button>
        </span>` : m ? `<select ${o}>${tt(m, String(l))}</select>` : a === "textarea" ? `<textarea ${o} rows="2">${Ee(l)}</textarea>` : `<input ${o} type="${a ?? "text"}" value="${Ee(l)}"
        ${a === "number" ? `min="0" max="${s === "encounterChance" ? 100 : 1e12}" step="any"` : ""}>`;
    return `<div class="gmf-sector-field"><label title="Include this property"><input type="checkbox" data-sector-include="${s}"${l !== n[s] ? " checked" : ""} aria-label="Apply ${r}"></label>
      <label>${r}${g}</label></div>`;
  }).join("");
}
function Yr(e, t) {
  var z;
  const n = e.querySelector(".gmf-hex-layer"), s = e.querySelector(".gmf-map-stage"), r = e.querySelector(".gmf-map-viewport");
  if (!n || !s || !r) return;
  const { navigation: a, tool: l } = t, { grid: o } = a, m = Ti(a, t.player);
  n.innerHTML = `${t.showGrid ? Hr(o) : ""}${Ur(t, m)}<g data-hex-highlight></g>`;
  const g = n.querySelector("[data-hex-highlight]"), f = e.querySelector("[data-hex-panel]"), h = e.querySelector("[data-hex-hover]"), y = /* @__PURE__ */ new Map();
  let _ = "", N = null;
  function G(F) {
    const B = r.getBoundingClientRect();
    return { x: (F.clientX - B.left) / B.width * 100, y: (F.clientY - B.top) / B.height * 100 };
  }
  function C() {
    g.innerHTML = [...y.values()].map((F) => `<polygon class="gmf-hex-selected" points="${Dr(Bt(F, o))}"/>`).join("");
  }
  if (f && l === "sector") {
    f.innerHTML = `<h3>Edit sectors</h3><p>Click or drag to select hexes. Shift adds to the selection. Uncheck a setting to clear it. For groups, only checked settings change. Drag with the middle mouse button to pan.</p>
      <output data-hex-result>Choose a hex.</output><form class="gmf-panel-create" data-sector-form>
        <div data-sector-fields>${Kn(ht(), t.factions)}</div>
        <button type="submit" disabled>Apply changes</button>
        <button type="button" data-hex-reset disabled>Reset selected sectors</button>
      </form>`;
    const F = f.querySelector("form"), B = () => F.querySelector('[data-sector-value="color"]'), b = (w) => {
      B().value = w, B().dispatchEvent(new Event("input", { bubbles: !0 }));
    };
    F.addEventListener("click", (w) => {
      w.target.closest("[data-clear-colour]") && b("");
    }), F.addEventListener("change", (w) => {
      const E = w.target;
      if (!E.dataset.documentPicker) return;
      const U = E.nextElementSibling;
      U.hidden = U.disabled = E.value !== "custom", U.required = !U.disabled, U.disabled || U.focus(), F.querySelector(`[data-sector-include="${E.dataset.sectorValue}"]`).checked = !0;
    }), F.addEventListener("dragover", (w) => {
      var E;
      (E = w.target.closest(".gmf-sector-field")) != null && E.querySelector("[data-document-picker]") && w.preventDefault();
    }), F.addEventListener("drop", (w) => {
      var Q, X;
      const E = (Q = w.target.closest(".gmf-sector-field")) == null ? void 0 : Q.querySelector("[data-document-picker]");
      if (!E) return;
      w.preventDefault(), w.stopPropagation();
      let U;
      try {
        U = JSON.parse(((X = w.dataTransfer) == null ? void 0 : X.getData("text/plain")) || "");
      } catch {
        return;
      }
      (U == null ? void 0 : U.type) !== E.dataset.documentPicker || typeof U.uuid != "string" || !U.uuid || (E.value = Array.from(E.options).some((se) => se.value === U.uuid) ? U.uuid : "custom", E.nextElementSibling.value = U.uuid, E.dispatchEvent(new Event("change", { bubbles: !0 })));
    }), F.addEventListener("input", (w) => {
      const E = w.target;
      if (E.hasAttribute("data-colour-picker")) return b(E.value);
      const U = E.dataset.sectorValue || E.dataset.documentUuid;
      U === "color" && (F.querySelector("[data-colour-picker]").value = /^#[a-f0-9]{6}$/i.test(E.value) ? E.value : "#58d8ff"), U && (F.querySelector(`[data-sector-include="${U}"]`).checked = !0);
    });
    let q = !1;
    const j = async (w) => {
      if (!(q || !y.size)) {
        q = !0;
        try {
          await t.edit([...y.keys()], w);
        } catch (E) {
          console.error("Galaxy Map | Sector save failed", E), f.querySelector("[data-hex-result]").textContent = "The sector changes could not be saved.";
        } finally {
          q = !1;
        }
      }
    };
    F.addEventListener("submit", (w) => {
      w.preventDefault();
      const E = {}, U = ht(), Q = y.size === 1 ? a.sectors[y.keys().next().value] : null;
      for (const [X, , se] of Zi) {
        if (!F.querySelector(`[data-sector-include="${X}"]`).checked) {
          Q && Q[X] !== U[X] && (E[X] = U[X]);
          continue;
        }
        const de = F.querySelector(`[data-sector-value="${X}"]`), Se = de.dataset.documentPicker && de.value === "custom" ? de.nextElementSibling.value.trim() : de.value;
        E[X] = se === "blocked" || se === "macro" || se === "toggle" ? Se === "true" : Se;
      }
      Object.keys(E).length && j(E);
    }), (z = F.querySelector("[data-hex-reset]")) == null || z.addEventListener("click", () => void j(null));
  }
  if (s.addEventListener("pointermove", (F) => {
    const B = G(F);
    if (!Lt(B)) {
      h && (h.textContent = ""), _ = "";
      return;
    }
    const b = Et(B, o), q = be(b), j = m[q];
    if (h && q !== _ && (t.showGrid || l || j != null && j.name || j != null && j.description || j != null && j.blocked) ? h.textContent = [j == null ? void 0 : j.name, j == null ? void 0 : j.description, (j == null ? void 0 : j.blocked) && "Blocked"].filter(Boolean).join(" · ") : h && q !== _ && (h.textContent = ""), _ = q, !(!N || N.id !== F.pointerId || q === be(N.last))) {
      for (const w of xi(N.last, b)) y.set(be(w), w);
      N.last = b, C();
    }
  }), s.addEventListener("pointerleave", () => {
    h && (h.textContent = ""), _ = "";
  }), !l) return;
  s.addEventListener("click", (F) => {
    F.button !== 0 || F.target.closest("[data-gmf-context-menu]") || F.stopImmediatePropagation();
  }, !0), s.addEventListener("pointerdown", (F) => {
    if (F.button !== 0 || !F.isPrimary || F.target.closest("[data-gmf-context-menu]")) return;
    const B = G(F);
    if (!Lt(B)) return;
    F.preventDefault(), F.stopImmediatePropagation();
    const b = Et(B, o);
    N = { id: F.pointerId, before: new Map(y), last: b }, F.shiftKey || y.clear(), F.shiftKey && y.has(be(b)) ? y.delete(be(b)) : y.set(be(b), b), s.setPointerCapture(F.pointerId), C();
  }, !0);
  function $(F) {
    if (!N || N.id !== F.pointerId) return;
    if (F.type !== "pointerup") {
      y.clear();
      for (const [b, q] of N.before) y.set(b, q);
    }
    N = null, C();
    const B = f.querySelector("[data-sector-fields]");
    if (F.type === "pointerup") {
      const [b] = y.keys(), q = y.size === 1 ? a.sectors[b] : void 0;
      B.innerHTML = Kn(q ?? ht(), t.factions);
    }
    f.querySelector("[data-hex-result]").textContent = `${y.size} selected`, f.querySelectorAll("form button[type=submit], [data-hex-reset]").forEach((b) => {
      b.disabled = !y.size;
    });
  }
  s.addEventListener("pointerup", $), s.addEventListener("pointercancel", $), s.addEventListener("lostpointercapture", $);
}
function Qn(e, t) {
  return { ...e, sectors: Ti(e, t) };
}
function Xr(e, t, n, s, r) {
  const { grid: a } = t.navigation;
  for (const l of e) {
    if (l.waypoints.length) {
      const g = on(l, l.from, l.to);
      l.navigationPoints = g.map((f) => `${f.x},${f.y}`).join(" ");
    }
    if (l.id !== r || !a.enabled && l.calculation === "manual") continue;
    let o = "Travel is unavailable for this course.";
    const m = xt(t, l.from, l.to, { routeId: l.id }, {
      player: s,
      objects: n,
      onUnavailable: (g) => {
        o = g;
      }
    });
    l.navigationEstimate = m ? [Pt(m), n && m.hex && "Estimates use saved orbit positions"].filter(Boolean).join(" · ") : o;
  }
}
function Wr(e) {
  return e.visibility === "players";
}
function Jr(e, t) {
  return t && e.status === "undiscovered";
}
function ei(e, t, n, s) {
  const r = n ? void 0 : t.get(e.factionId);
  return {
    factionId: (r == null ? void 0 : r.id) ?? "",
    factionName: (r == null ? void 0 : r.name) ?? (n || s ? "" : "Unaffiliated"),
    factionColor: !n && e.iconColor || (r == null ? void 0 : r.color) || "#58d8ff"
  };
}
function Zr(e, t) {
  return t === "planet" ? { station: "station", anomaly: "diamond", ruins: "diamond", unknown: "diamond" }[e] ?? t : t;
}
function Kr(e, { playerMode: t = !1, selectedSystemId: n = null, selectedRouteId: s = null, factionsDisabled: r = !1 } = {}) {
  var z, F, B;
  t = t || !((z = game.user) != null && z.isGM);
  const a = oe(e), l = t ? a.systems.filter(Wr) : a.systems, o = new Set(l.map((b) => b.id)), m = r ? [] : a.factions.filter((b) => !t || b.visibility === "players"), g = new Map(m.filter((b) => b.kind === "major").map((b) => [b.id, b])), f = l.map((b) => {
    const q = Jr(b, t), j = q ? "unknown" : b.type, w = q ? "diamond" : Zr(j, b.iconStyle), E = q ? "" : b.markerImage;
    return {
      ...b,
      navigation: Qn(b.navigation, t),
      image: b.image,
      sceneIds: [...b.sceneIds],
      journalId: b.journalId,
      planetPreset: b.planetPreset,
      planetShape: b.planetShape,
      planetTexture: b.planetTexture,
      planetColor: b.planetColor,
      iconStyle: w,
      displayMarkerImage: E,
      hasCustomMarker: !!E,
      displayName: q ? "???" : b.name,
      displayDescription: q ? "Unresolved sensor contact. Details are not available." : b.description,
      displayType: j,
      displayStatus: q ? "undiscovered" : b.status,
      ...ei(b, g, q, r),
      objects: b.objects.filter((U) => !t || _t(b, U) === "players").map((U) => ({
        ...U,
        ...ei(U, g, q || t && U.status === "undiscovered", r)
      })),
      obscured: q,
      isCurrent: b.id === a.currentSystemId,
      isSelected: b.id === n,
      gmOnly: b.visibility === "gm",
      animatedCelestial: !E && gn.includes(w),
      hasAlert: ["danger", "locked"].includes(q ? "undiscovered" : b.status),
      alertLabel: b.status === "danger" ? "Hazard advisory" : b.status === "locked" ? "Restricted access" : "",
      hasJournal: !!(!q && b.journalId),
      hasScenes: !!(!q && b.sceneIds.length),
      showImage: !!(!q && b.image),
      canInspectSystem: !!Ue({ ...b, obscured: q })
    };
  }), h = f.filter((b) => !b.obscured), y = m.map((b) => {
    const q = h.find((V) => V.id === b.headquartersSystemId), { id: j, name: w, color: E, emblem: U, tagline: Q, type: X, description: se, visibility: de, kind: Se, prominence: ve, reputation: je } = b;
    return {
      id: j,
      name: w,
      color: E,
      emblem: U,
      tagline: Q,
      type: X,
      description: se,
      visibility: de,
      kind: Se,
      prominence: ve,
      reputation: je,
      prominencePercent: b.prominencePercent,
      reputationPercent: b.reputationPercent,
      systemProminencePercent: Object.fromEntries(h.filter((V) => Object.hasOwn(b.systemProminencePercent, V.id)).map((V) => [V.id, b.systemProminencePercent[V.id]])),
      parentFactionId: g.has(b.parentFactionId) ? b.parentFactionId : "",
      systemProminence: Object.fromEntries(h.filter((V) => Object.hasOwn(b.systemProminence, V.id)).map((V) => [V.id, b.systemProminence[V.id]])),
      gmNotes: t ? void 0 : b.gmNotes,
      headquarters: q ? { id: q.id, name: q.displayName } : null,
      controlledSystems: h.filter((V) => V.factionId === j).map((V) => ({ id: V.id, name: V.displayName }))
    };
  }), _ = a.routes.filter((b) => !t || b.visibility === "players").filter((b) => o.has(b.fromSystemId) && o.has(b.toSystemId)).map((b) => {
    const q = f.find((w) => w.id === b.fromSystemId), j = f.find((w) => w.id === b.toSystemId);
    return {
      ...b,
      from: q,
      to: j,
      fromName: (q == null ? void 0 : q.displayName) ?? b.fromSystemId,
      toName: (j == null ? void 0 : j.displayName) ?? b.toSystemId,
      isSelected: b.id === s,
      connectsCurrent: b.fromSystemId === a.currentSystemId || b.toSystemId === a.currentSystemId,
      gmOnly: b.visibility === "gm"
    };
  }), N = _.find((b) => b.id === s) ?? null, G = N ? null : f.find((b) => b.id === n) ?? null;
  G && (G.isSelected = !0);
  const C = f.find((b) => b.id === a.currentSystemId) ?? (a.currentLocation.encounter ? null : f[0]) ?? null, $ = !a.currentLocation.encounter && G && C && G.id !== C.id ? _.find((b) => b.fromSystemId === C.id && b.toSystemId === G.id || b.toSystemId === C.id && b.fromSystemId === G.id) : null;
  return G && (G.canTravel = !!$, G.travelRouteId = ($ == null ? void 0 : $.id) ?? "", G.isCurrent = G.id === (C == null ? void 0 : C.id), G.isDestination = !!($ && !G.isCurrent)), _.forEach((b) => {
    b.isActive = b.isSelected || b.id === ($ == null ? void 0 : $.id);
  }), {
    ...a,
    currentLocation: t && a.currentLocation.encounter ? { systemId: a.currentLocation.systemId, objectId: "", encounter: {
      x: a.currentLocation.encounter.x,
      y: a.currentLocation.encounter.y
    } } : a.currentLocation,
    navigation: Qn(a.navigation, t),
    systems: f,
    routes: _,
    factions: y,
    selectedSystem: G,
    selectedRoute: N,
    currentSystem: C,
    selectedType: N ? "route" : G ? "system" : null,
    playerMode: t,
    isGM: ((F = game.user) == null ? void 0 : F.isGM) ?? !1,
    canEdit: ((B = game.user) == null ? void 0 : B.isGM) && !t
  };
}
function Qr(e) {
  var r;
  if (!e) return null;
  const t = oe(e), n = new Map(t.systems.map((a) => [a.id, a])), s = new Map(t.factions.map((a) => [a.id, a]));
  return {
    ...t,
    travelApprovalModeLabel: ((r = ln.find((a) => a.value === t.travelApprovalMode)) == null ? void 0 : r.label) ?? "Unanimous agreement",
    factions: t.factions.map((a) => ({
      ...a,
      systemCount: t.systems.filter((l) => l.factionId === a.id).length
    })),
    systems: t.systems.map((a) => {
      var l;
      return {
        ...a,
        factionName: ((l = s.get(a.factionId)) == null ? void 0 : l.name) ?? "Unaffiliated"
      };
    }),
    routes: [
      ...t.routes.map((a) => {
        var l, o;
        return {
          ...a,
          systemId: "",
          scopeLabel: "Galaxy route",
          fromName: ((l = n.get(a.fromSystemId)) == null ? void 0 : l.name) ?? a.fromSystemId,
          toName: ((o = n.get(a.toSystemId)) == null ? void 0 : o.name) ?? a.toSystemId
        };
      }),
      ...t.systems.flatMap((a) => {
        const l = new Map(a.objects.map((o) => [o.id, o]));
        return a.routes.map((o) => {
          var m, g;
          return {
            ...o,
            systemId: a.id,
            scopeLabel: `Inside ${a.name}`,
            fromName: ((m = l.get(o.fromSystemId)) == null ? void 0 : m.name) ?? o.fromSystemId,
            toName: ((g = l.get(o.toSystemId)) == null ? void 0 : g.name) ?? o.toSystemId
          };
        });
      })
    ]
  };
}
function ea(e, t, n, s = "") {
  return e ? e.objects.map((r) => {
    var o;
    const a = n && (e.obscured || r.status === "undiscovered"), l = a ? "" : r.markerImage;
    return {
      ...r,
      systemId: e.id,
      displayName: a ? "???" : r.name,
      displayDescription: a ? "Unresolved sensor contact. Details are not available." : r.description,
      displayType: a ? "unknown" : r.kind,
      displayStatus: a ? "undiscovered" : r.status,
      displayMarkerImage: l,
      hasCustomMarker: !!l,
      obscured: a,
      gmOnly: _t(e, r) === "gm",
      isSelected: r.id === s,
      isCurrent: ((o = t == null ? void 0 : t.currentLocation) == null ? void 0 : o.objectId) === r.id,
      animatedCelestial: !l && gn.includes(r.iconStyle),
      hasJournal: !!(!a && r.journalId),
      hasScenes: !!(!a && r.sceneIds.length),
      showImage: !!(!a && r.image),
      canInspectSystem: !!Ue({ ...r, obscured: a })
    };
  }) : [];
}
function ta(e, t, n, s = "") {
  const r = new Set(t.map((a) => a.id));
  return e ? (e.routes ?? []).filter((a) => (!n || a.visibility === "players") && r.has(a.fromSystemId) && r.has(a.toSystemId)).map((a) => {
    const l = t.find((m) => m.id === a.fromSystemId), o = t.find((m) => m.id === a.toSystemId);
    return {
      ...a,
      from: l,
      to: o,
      fromName: (l == null ? void 0 : l.displayName) ?? a.fromSystemId,
      toName: (o == null ? void 0 : o.displayName) ?? a.toSystemId,
      isSelected: a.id === s,
      isActive: a.id === s,
      gmOnly: a.visibility === "gm"
    };
  }) : [];
}
function na(e) {
  var n, s;
  return (((s = (n = foundry.applications) == null ? void 0 : n.ux) == null ? void 0 : s.TextEditor) ?? globalThis.TextEditor).getDragEventData(e) ?? {};
}
async function Ki(e) {
  var a, l, o, m, g, f, h, y;
  const t = na(e), n = globalThis.fromUuid, s = t.uuid && n ? await n(t.uuid) : null;
  if (["Scene", "JournalEntry"].includes(s == null ? void 0 : s.documentName)) return s;
  const r = String(t.sceneId || t.journalId || t.id || "");
  return r ? t.type === "Scene" ? ((l = (a = game.scenes) == null ? void 0 : a.get) == null ? void 0 : l.call(a, r)) ?? null : ["JournalEntry", "Journal"].includes(t.type) ? ((m = (o = game.journal) == null ? void 0 : o.get) == null ? void 0 : m.call(o, r)) ?? null : ((f = (g = game.scenes) == null ? void 0 : g.get) == null ? void 0 : f.call(g, r)) ?? ((y = (h = game.journal) == null ? void 0 : h.get) == null ? void 0 : y.call(h, r)) ?? null : null;
}
async function ia(e) {
  const t = await Ki(e);
  return (t == null ? void 0 : t.documentName) === "Scene" ? t : null;
}
function sa(e) {
  var we;
  const {
    templateRoot: t,
    getRawMap: n,
    prepareMapForDisplay: s,
    upsertSystem: r,
    upsertObject: a,
    upsertRoute: l,
    editSectors: o,
    upsertFaction: m,
    updateMapMetadata: g,
    deleteFaction: f,
    getTextureGuideMarkup: h,
    activateObjectEditorControls: y,
    revealSystemToPlayers: _,
    revealRouteToPlayers: N,
    hideSystemFromPlayers: G,
    setObjectVisibility: C,
    hideRouteFromPlayers: $,
    deleteSystem: z,
    deleteObject: F,
    deleteRoute: B,
    setCurrentSystem: b,
    setCurrentObject: q,
    requestTravelToSystem: j,
    requestTravelToObject: w,
    exportMap: E,
    initiateGMTravel: U,
    notifyInfo: Q,
    notifyError: X,
    saveSystemPosition: se,
    saveObjectPosition: de,
    savePlanetLocation: Se,
    removePlanetLocation: ve,
    unlinkPlanetScene: je,
    clearMapView: V
  } = e;
  return we = class extends Vt() {
    constructor(u = {}) {
      var d, x;
      const c = u.mapId, p = !((d = game.user) != null && d.isGM) || u.playerMode === !0, P = (x = globalThis.window) == null ? void 0 : x.innerWidth, i = P >= 1e3 ? Math.min(1120, P - 340) : 1120;
      super({
        ...u,
        position: { width: i, height: Math.round(i * 760 / 1120), ...u.position },
        id: `galaxy-map-view-${p ? "player" : "gm"}-${c}`
      });
      re(this, "mapId");
      re(this, "playerMode");
      re(this, "selectedSystemId");
      re(this, "selectedRouteId");
      re(this, "activeSystemId");
      re(this, "selectedObjectId");
      re(this, "zoom");
      re(this, "_panInsetX", 0);
      re(this, "_panInsetY", 0);
      re(this, "panX");
      re(this, "panY");
      re(this, "_drag");
      re(this, "_contextTarget");
      re(this, "_boundContextClose");
      re(this, "externalFocus");
      re(this, "_externalFocusTimeout");
      re(this, "_pendingFocusZoom");
      re(this, "showTerritories", !0);
      re(this, "showGalaxyTerritories", !1);
      re(this, "selectedFactionId", "");
      re(this, "showRoutes", !0);
      re(this, "hexTool", "");
      re(this, "hexScope", null);
      re(this, "gridVisibility", /* @__PURE__ */ new Map());
      re(this, "hardContrast", !1);
      re(this, "planetSystemId", null);
      re(this, "planetStatic", !1);
      re(this, "_planetStaticViewKey", null);
      re(this, "_planetRenderer", null);
      re(this, "_planetGeneration", 0);
      re(this, "_planetReturnFocus", !1);
      re(this, "_bountyIntelCallout", null);
      re(this, "_planetLocationCallout", null);
      re(this, "creationPanel", null);
      re(this, "factionRegistry", !1);
      re(this, "factionPanelOpen", !1);
      re(this, "factionPanelTab", "prominence");
      re(this, "_selectionTimer", null);
      re(this, "_worldWidth", 0);
      re(this, "_worldHeight", 0);
      re(this, "_orbitLayer", null);
      re(this, "showOrbits", !0);
      re(this, "_viewportResizeObserver", null);
      re(this, "_viewportStage", null);
      re(this, "_baseWindowHeight", null);
      re(this, "_inspectorResize");
      this.mapId = c, this.playerMode = p, this.selectedSystemId = u.selectedSystemId ?? null, this.selectedRouteId = u.selectedRouteId ?? null, this.activeSystemId = u.activeSystemId ?? null, this.selectedObjectId = u.selectedObjectId ?? null, this.zoom = 1, this.panX = 0, this.panY = 0, this._drag = null, this._contextTarget = null, this._boundContextClose = null, this.externalFocus = null, this._externalFocusTimeout = null, this._pendingFocusZoom = null;
    }
    get title() {
      const u = n(this.mapId), c = this.playerMode ? "Player View" : "GM View";
      return u ? `${u.title} - ${c}` : `Galaxy Map - ${c}`;
    }
    async _prepareContext(u) {
      var ie, pe, Le, ke, Oe, Ne, Ge, Ze, lt, An, On, $n, Fn, Rn, jn;
      const c = await super._prepareContext(u), p = !Be();
      p && (this.factionPanelOpen = !1, this.factionRegistry = !1, this.selectedFactionId = "", ((ie = this.creationPanel) == null ? void 0 : ie.kind) === "faction" && (this.creationPanel = null));
      const P = n(this.mapId), i = P ? s(P, {
        factionsDisabled: p,
        playerMode: this.playerMode,
        selectedSystemId: this.selectedSystemId,
        selectedRouteId: this.selectedRouteId
      }) : null, d = i == null ? void 0 : i.factions.find((K) => K.id === this.selectedFactionId), x = d ? {
        ...d,
        parentName: (pe = i == null ? void 0 : i.factions.find((K) => K.id === d.parentFactionId)) == null ? void 0 : pe.name
      } : null;
      x || (this.selectedFactionId = ""), i != null && i.systems && (i.systems = i.systems.map((K) => ({
        ...K,
        displayType: "system",
        animatedCelestial: !1,
        hasCustomMarker: !!K.displayMarkerImage
      })), i.selectedSystem && (i.selectedSystem = i.systems.find((K) => K.id === i.selectedSystem.id) ?? null)), i != null && i.systems && this.externalFocus && (i.systems = i.systems.map((K) => K.id === this.externalFocus.systemId ? { ...K, isExternalFocus: !0, externalFocus: this.externalFocus } : K), ((Le = i.selectedSystem) == null ? void 0 : Le.id) === this.externalFocus.systemId && (i.selectedSystem = i.systems.find((K) => K.id === this.externalFocus.systemId))), !this.activeSystemId && this.selectedSystemId && !(i != null && i.selectedSystem) && (this.selectedSystemId = null);
      const S = (i == null ? void 0 : i.systems) ?? [], I = S.find((K) => K.id === this.activeSystemId) ?? null;
      I && (i.backgroundImage = I.obscured ? "" : I.backgroundImage || "");
      const D = ea(I, i, this.playerMode, this.selectedObjectId);
      I && this.selectedObjectId && !D.some((K) => K.id === this.selectedObjectId) && (this.selectedObjectId = null);
      const A = D.find((K) => K.id === this.selectedObjectId) ?? null, R = ta(I, D, this.playerMode, this.selectedRouteId), W = R.find((K) => K.id === this.selectedRouteId) ?? null, Z = D.find((K) => K.isCurrent) ?? null, ne = A && Z && A.id !== Z.id ? R.find((K) => K.fromSystemId === Z.id && K.toSystemId === A.id || K.toSystemId === Z.id && K.fromSystemId === A.id) : null;
      A && (A.canTravel = !!ne, A.isDestination = !!(ne && !A.isCurrent), A.travelRouteId = (ne == null ? void 0 : ne.id) ?? ""), R.forEach((K) => {
        K.isActive = K.isSelected || K.id === (ne == null ? void 0 : ne.id);
      }), I && (i.systems = D, i.routes = R, i.selectedSystem = W ? null : A, i.selectedRoute = W, i.currentSystem = Z);
      const te = (ke = I ?? i) == null ? void 0 : ke.navigation, J = (I == null ? void 0 : I.id) ?? "";
      this.hexScope !== J && (this.hexScope = J, this.hexTool = "");
      const le = D.find((K) => K.id === this.planetSystemId) ?? (I ? null : i == null ? void 0 : i.systems.find((K) => K.id === this.planetSystemId)), ce = !this.playerMode || (P == null ? void 0 : P.visibility) === "players" ? Ue(le) : null;
      ce || (this.planetSystemId = null);
      const ue = I && !ce && D.some((K) => {
        var qe;
        return (qe = K.orbits) == null ? void 0 : qe.length;
      }) ? Nt(
        D,
        new Set(D.filter((K) => K.obscured).map((K) => K.id))
      ) : null, Pe = le && ce ? `${le.id}:${ce.preset}` : null;
      Pe !== this._planetStaticViewKey && (this._planetStaticViewKey = Pe, this.planetStatic = !!(Pe && js(ce == null ? void 0 : ce.preset)));
      const ge = le && ce ? this._preparePlanetLocations(le, ce.shape) : [], v = le ?? A, L = !!((Oe = game.user) != null && Oe.isGM && !this.playerMode && I && v), T = ((v == null ? void 0 : v.sceneIds) ?? []).map((K) => {
        var qe, nt;
        return (nt = (qe = game.scenes) == null ? void 0 : qe.get) == null ? void 0 : nt.call(qe, K);
      }).filter((K) => {
        var qe, nt;
        return K && (((qe = game.user) == null ? void 0 : qe.isGM) || ((nt = K.testUserPermission) == null ? void 0 : nt.call(K, game.user, "OBSERVER")));
      }).map((K) => ({ id: K.id, uuid: K.uuid, name: K.name || "Linked Scene" })), M = v != null && v.journalId ? (Ge = (Ne = game.journal) == null ? void 0 : Ne.get) == null ? void 0 : Ge.call(Ne, v.journalId) : null, k = M && ((Ze = game.user) != null && Ze.isGM || (lt = M.testUserPermission) != null && lt.call(M, game.user, "OBSERVER")) ? { id: M.id, uuid: M.uuid, name: M.name || "Linked Journal" } : null, O = this.creationPanel ? {
        ...this.creationPanel,
        ...this.creationPanel.data,
        kind: this.creationPanel.kind,
        entityKind: (An = this.creationPanel.data) == null ? void 0 : An.kind,
        factionScale: (On = this.creationPanel.data) == null ? void 0 : On.kind,
        isSystem: this.creationPanel.kind === "system",
        isEntity: this.creationPanel.kind === "entity",
        isRoute: this.creationPanel.kind === "route",
        isFaction: this.creationPanel.kind === "faction",
        isMap: this.creationPanel.kind === "map",
        hasSpatialSettings: ["map", "system", "entity"].includes(this.creationPanel.kind),
        mapTitle: ($n = this.creationPanel.data) == null ? void 0 : $n.title,
        title: this.creationPanel.kind === "map" ? "Edit Galaxy" : `${this.creationPanel.editId ? "Edit" : "Create"} ${{ system: "System", entity: "Location", route: "Route", faction: "Faction" }[this.creationPanel.kind]}`,
        submitLabel: this.creationPanel.editId ? "Save changes" : "Create",
        systemOptions: (I ? D : (i == null ? void 0 : i.systems) ?? []).map((K) => ({ id: K.id, name: K.displayName || K.name })),
        orbitOptions: this.creationPanel.kind === "entity" ? D.flatMap((K) => (K.orbits ?? []).flatMap((qe, nt) => {
          const Ps = { centerId: K.id, orbitId: qe.id };
          if (!fn(D, this.creationPanel.editId, Ps)) return [];
          const Ct = this.creationPanel.data.orbit;
          return [{
            value: JSON.stringify([K.id, qe.id]),
            label: `${K.name} · Orbit ${nt + 1} (${qe.radius}%)`,
            selected: (Ct == null ? void 0 : Ct.centerId) === K.id && Ct.orbitId === qe.id
          }];
        })) : [],
        missingFaction: !!(this.creationPanel.data.factionId && !(i != null && i.factions.some((K) => K.id === this.creationPanel.data.factionId))),
        missingHeadquarters: !!(this.creationPanel.data.headquartersSystemId && !S.some((K) => K.id === this.creationPanel.data.headquartersSystemId)),
        headquartersOptions: this.creationPanel.kind === "faction" ? S.map((K) => ({ id: K.id, name: K.name })) : [],
        factionOptions: ((i == null ? void 0 : i.factions) ?? []).filter((K) => K.kind === "major").map((K) => ({ id: K.id, name: K.name })),
        parentFactionOptions: ((i == null ? void 0 : i.factions) ?? []).filter((K) => K.kind === "major" && K.id !== this.creationPanel.editId)
      } : null, Y = !!(te != null && te.grid.enabled && !ce && (!this.playerMode || !(I != null && I.obscured)));
      Y || (this.hexTool = "");
      const H = Y && (!this.playerMode || te.grid.playersShow), ee = H && (this.gridVisibility.get(J) ?? !0), ae = O || this.factionPanelOpen || this.factionRegistry ? "" : this.hexTool;
      i && Xr(
        i.routes,
        I ?? i,
        I ? D : void 0,
        this.playerMode,
        (Fn = i.selectedRoute) == null ? void 0 : Fn.id
      );
      const fe = this.factionPanelOpen && !ce && !O && !this.factionRegistry, me = !p && (I ? this.showTerritories : this.showGalaxyTerritories), Te = mr(te, (i == null ? void 0 : i.factions) ?? []), xe = !ce && !O && !this.factionRegistry && (x == null ? void 0 : x.kind) === "major" ? x.id : void 0, Me = fe && !x && i ? this._prepareFactionPanel(i, I) : null;
      return {
        ...c,
        immersiveLabel: i != null && i.canEdit && ((Rn = e.immersive) != null && Rn.find(this.mapId, I == null ? void 0 : I.id)) ? "Open Immersive Scene" : "Create Immersive Scene",
        map: i,
        factionsDisabled: p,
        factionDossier: x,
        showFactionPanel: fe,
        factionPanel: Me,
        highlightedFactionId: xe,
        systemView: !!(I && !ce),
        activeSystem: I,
        selectedObject: A,
        planetView: !!ce,
        planetSystem: le,
        planetAppearance: ce,
        planetLocations: ge,
        hasPlanetLocations: ge.length > 0,
        canPlacePlanetLocations: L,
        linkedPlanetScenes: T,
        linkedPlanetJournal: k,
        creationPanel: O,
        factionRegistry: this.factionRegistry,
        appearanceGuideMarkup: O != null && O.isEntity ? h(O.planetShape || "sphere") : "",
        encounter: ((jn = i == null ? void 0 : i.currentLocation) == null ? void 0 : jn.systemId) === J ? i.currentLocation.encounter : null,
        hexEnabled: Y,
        hexTool: ae,
        canShowGrid: H,
        showGrid: ee,
        hexAspect: Y ? te.grid.aspect : null,
        hexLayerSettings: Y ? {
          navigation: te,
          systemId: J,
          player: this.playerMode,
          tool: ae,
          showGrid: ee,
          showTerritories: me && Te,
          highlightedFactionId: xe,
          factions: i.factions
        } : null,
        showInspector: !!(ae || Me || O || this.factionRegistry || x || ce || i != null && i.selectedSystem || i != null && i.selectedRoute),
        territories: me && i && !ce && !Te ? Bi(i.systems, i.factions, { cluster: !I }) : [],
        showTerritories: me,
        showRoutes: this.showRoutes,
        orbitLayout: ue,
        hasOrbits: !!(ue != null && ue.rings.length),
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
    _prepareFactionPanel(u, c) {
      var R;
      const p = this.factionPanelTab === "reputation", P = p ? "reputation" : "prominence", { showLabels: i, showPercentages: d } = Xn(P), x = an(P);
      p || x.unshift({ id: "Unrated", label: "Unrated" });
      const S = /* @__PURE__ */ new Map();
      for (const W of u.factions) {
        const Z = S.get(W.parentFactionId) ?? [];
        Z.push(W), S.set(W.parentFactionId, Z);
      }
      const I = (c == null ? void 0 : c.id) ?? "", D = !!((R = game.user) != null && R.isGM && (p || !(c != null && c.obscured))), A = (S.get("") ?? []).flatMap((W) => [W, ...S.get(W.id) ?? []]).map((W) => {
        var J;
        const Z = p ? W.reputation : I ? W.systemProminence[I] ?? "Unrated" : W.prominence, ne = ((J = x.find((le) => le.id === Z)) == null ? void 0 : J.label) ?? "Unrated", te = p ? W.reputationPercent : I ? W.systemProminencePercent[I] : W.prominencePercent;
        return { ...W, ratingId: Z, value: ne, percentage: te, hasPercentage: wt(te) };
      });
      return {
        reputation: p,
        scale: P,
        title: yt[P].title,
        showLabels: i,
        showPercentages: d,
        choices: x,
        systemId: I,
        scope: (c == null ? void 0 : c.displayName) ?? u.title,
        canEdit: D,
        canManage: u.canEdit,
        showRatingControls: D && (i || u.canEdit),
        rows: A
      };
    }
    async _saveFactionPercentage(u, c, p, P) {
      var D;
      const i = P ? "reputation" : "prominence";
      if (!((D = game.user) != null && D.isGM) || !Be() || !Xn(i).showPercentages) return;
      if (p !== null && !wt(p)) {
        X(`Enter a whole ${i} percentage from 0 to 100.`);
        return;
      }
      const d = n(this.mapId);
      if (!d) return;
      const x = oe(d), S = x.factions.find((A) => A.id === u);
      if (!S || !P && c && !x.systems.some((A) => A.id === c)) {
        X("The faction or system is no longer on this map.");
        return;
      }
      let I = P ? { reputationPercent: p } : { prominencePercent: p };
      !P && c && (I = { systemProminencePercent: p === null ? Object.fromEntries(Object.entries(S.systemProminencePercent).filter(([R]) => R !== c)) : { ...S.systemProminencePercent, [c]: p } });
      try {
        await m(this.mapId, { id: u, ...I });
      } catch (A) {
        console.error(`Galaxy Map failed to save faction ${i} percentage`, A), X(`Could not save the ${i} percentage.`);
      }
    }
    async _saveFactionStanding(u, c, p, P) {
      var I;
      if (!((I = game.user) != null && I.isGM) || !Be()) return !1;
      const i = P ? "reputation" : "prominence";
      if ((P || c !== "Unrated") && !an(i).some((D) => D.id === c))
        return X(`That ${i} rating is no longer available.`), !1;
      const d = n(this.mapId);
      if (!d) return !1;
      const x = oe(d).factions.find((D) => D.id === u);
      if (!x)
        return X("That faction is no longer on this map."), !1;
      const S = P ? { reputation: c } : p ? { systemProminence: { ...x.systemProminence, [p]: c } } : { prominence: c };
      try {
        return !!await m(this.mapId, { id: u, ...S });
      } catch (D) {
        console.error("Galaxy Map failed to save faction standing", D), X("Could not save the faction change.");
      }
      return !1;
    }
    _onRender(u, c) {
      var P, i, d, x, S, I, D;
      (P = this._orbitLayer) == null || P.dispose(), this._orbitLayer = null, (i = this._bountyIntelCallout) == null || i.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), super._onRender(u, c);
      const p = this.element;
      if (p) {
        this._attachPartListeners("main", p, c), (d = p.querySelector("[data-action=immersive]")) == null || d.addEventListener("click", () => e.immersive.open(this.mapId, this.activeSystemId || "", this)), (x = this._inspectorResize) == null || x.abort(), this._inspectorResize = new AbortController(), (S = window.addEventListener) == null || S.call(window, "resize", () => this._positionInspector(), { signal: this._inspectorResize.signal }), this._positionInspector(!0), this._observeViewport(p);
        const A = p.querySelector(".gmf-map-viewport");
        if (A && u.hasOrbits && (this._orbitLayer = Pr(A, u.orbitLayout, {
          members: u.map.systems,
          factions: u.map.factions
        })), u.hexLayerSettings) {
          const R = u.hexLayerSettings;
          Yr(p, {
            ...R,
            edit: (W, Z) => o(this.mapId, R.systemId, Ye(R.navigation.grid), W, Z)
          });
        }
        if (this._applyViewportTransform(p), this._mountBountyIntelCallout(p), this.externalFocus && this._pendingFocusZoom !== null) {
          const R = oe(n(this.mapId)).systems.find((W) => W.id === this.externalFocus.systemId);
          R && this._centerOnSystem(R, p, this._pendingFocusZoom), this._pendingFocusZoom = null;
        }
        (I = e.immersive) == null || I.setPlanetView(this, !!u.planetView), u.planetView ? this._mountPlanetRenderer(p, u.planetAppearance) : this._planetReturnFocus && ((D = p.querySelector("[data-action='inspect-system']")) == null || D.focus(), this._planetReturnFocus = !1);
      }
    }
    _attachPartListeners(u, c, p) {
      var D, A, R, W, Z, ne, te, J, le, ce, ue, Pe, ge, v, L, T, M, k, O, Y, H, ee, ae, fe, me, Te, xe, Me;
      const P = (D = c.matches) != null && D.call(c, ".gmf-map-stage") ? c : (A = c.querySelector) == null ? void 0 : A.call(c, ".gmf-map-stage, .gmf-planet-stage");
      if ((P == null ? void 0 : P.dataset.gmfMapBound) === "true") return;
      P && (P.dataset.gmfMapBound = "true");
      const i = (R = P == null ? void 0 : P.matches) != null && R.call(P, ".gmf-map-stage") ? P : null;
      super._attachPartListeners(u, c, p), Ut(this, c), this._attachPlanetListeners(c), this._attachCreationPanel(c);
      const d = c.querySelector(".gmf-object-appearance-panel");
      d && (y(d), this._attachAppearancePreview(c)), (W = c.querySelector("[data-action='toggle-territories']")) == null || W.addEventListener("click", () => {
        this.activeSystemId ? this.showTerritories = !this.showTerritories : this.showGalaxyTerritories = !this.showGalaxyTerritories, this.render({ force: !0 });
      }), (Z = c.querySelector("[data-action='toggle-faction-panel']")) == null || Z.addEventListener("click", () => {
        this.factionPanelOpen = !this.factionPanelOpen, this.factionRegistry = !1, this.selectedFactionId = "", this.render({ force: !0 });
      }), c.querySelectorAll("[data-faction-panel-tab]").forEach((ie) => {
        ie.addEventListener("click", () => {
          this.factionPanelTab = ie.dataset.factionPanelTab ?? "prominence", this.render({ force: !0 });
        });
      });
      const x = c.querySelectorAll("[data-faction-rating]"), S = c.querySelectorAll(
        "[data-faction-rating], [data-faction-percentage] button[type='submit']"
      );
      x.forEach((ie) => {
        ie.addEventListener("click", async () => {
          const pe = ie.closest("[data-faction-standing]"), Le = ie.dataset.factionRating;
          if (!pe || !Le || ie.disabled) return;
          if (ie.getAttribute("aria-pressed") === "true") {
            pe.open = !1;
            return;
          }
          const { factionStanding: ke = "", prominenceSystemId: Oe = "", reputation: Ne } = pe.dataset;
          S.forEach((Ge) => {
            Ge.disabled = !0;
          });
          try {
            await this._saveFactionStanding(ke, Le, Oe, Ne === "true") && (pe.open = !1);
          } finally {
            S.forEach((Ge) => {
              Ge.disabled = !1;
            });
          }
        });
      }), c.querySelectorAll("[data-faction-percentage]").forEach((ie) => {
        const pe = ie.querySelector('input[type="number"]'), Le = ie.querySelector('button[type="submit"]');
        !pe || !Le || ie.addEventListener("submit", async (ke) => {
          if (ke.preventDefault(), Le.disabled || !ie.reportValidity()) return;
          const Oe = pe.value === "" ? null : pe.valueAsNumber, { factionPercentage: Ne = "", prominenceSystemId: Ge = "", reputation: Ze } = ie.dataset;
          S.forEach((lt) => {
            lt.disabled = !0;
          });
          try {
            await this._saveFactionPercentage(Ne, Ge, Oe, Ze === "true");
          } finally {
            S.forEach((lt) => {
              lt.disabled = !1;
            });
          }
        });
      }), c.querySelectorAll("[data-inspect-faction]").forEach((ie) => {
        ie.addEventListener("click", () => {
          this._selectionTimer && clearTimeout(this._selectionTimer), this.selectedFactionId = ie.dataset.inspectFaction ?? "", this.render({ force: !0 });
        });
      }), (ne = c.querySelector("[data-action='clear-faction']")) == null || ne.addEventListener("click", () => {
        this.selectedFactionId = "", this.render({ force: !0 });
      }), (te = c.querySelector("[data-action='toggle-routes']")) == null || te.addEventListener("click", () => {
        this.showRoutes = !this.showRoutes, this.render({ force: !0 });
      }), (J = c.querySelector("[data-action='toggle-orbits']")) == null || J.addEventListener("click", () => {
        this.showOrbits = !this.showOrbits, this.render({ force: !0 });
      }), (le = c.querySelector("[data-action='add-route']")) == null || le.addEventListener("click", () => {
        const ie = this.activeSystemId ? this.selectedObjectId : this.selectedSystemId;
        ie && this._openCreationPanel("route", { fromSystemId: ie });
      }), (ce = c.querySelector("[data-action='edit-orbits']")) == null || ce.addEventListener("click", () => {
        var ie;
        !this.playerMode && ((ie = game.user) != null && ie.isGM) && this.selectedObjectId && this._openEditPanel("entity", this.selectedObjectId, !0);
      }), (ue = c.querySelector("[data-action='continue-travel']")) == null || ue.addEventListener("click", () => e.continueTravel(this.mapId)), (Pe = c.querySelector("[data-action='toggle-hex-grid']")) == null || Pe.addEventListener("click", (ie) => {
        const pe = ie.currentTarget;
        this.gridVisibility.set(this.activeSystemId ?? "", pe.getAttribute("aria-pressed") !== "true"), this.render({ force: !0 });
      }), c.querySelectorAll("[data-hex-tool]").forEach((ie) => {
        ie.addEventListener("click", () => {
          var Le;
          const pe = ie.dataset.hexTool;
          pe === "sector" && (this.playerMode || !((Le = game.user) != null && Le.isGM)) || (this.hexTool = this.hexTool === pe ? "" : pe, this.creationPanel = null, this.factionPanelOpen = !1, this.factionRegistry = !1, this.render({ force: !0 }));
        });
      }), (ge = c.querySelector("[data-action='edit-current-layer']")) == null || ge.addEventListener("click", () => {
        var ie;
        !((ie = game.user) != null && ie.isGM) || this.playerMode || (this.activeSystemId ? this._openEditPanel("system", this.activeSystemId) : this._openCreationPanel("map", oe(n(this.mapId)), this.mapId));
      }), (v = c.querySelector("[data-action='toggle-hard-contrast']")) == null || v.addEventListener("click", (ie) => {
        var Le;
        this.hardContrast = !this.hardContrast;
        const pe = (Le = c.matches) != null && Le.call(c, ".gmf-galaxy") ? c : c.querySelector(".gmf-galaxy");
        pe == null || pe.classList.toggle("is-hard-contrast", this.hardContrast), ie.currentTarget.setAttribute("aria-pressed", String(this.hardContrast));
      }), c.querySelectorAll(".gmf-system[data-system-id]").forEach((ie) => {
        var pe, Le;
        ie.addEventListener("click", (ke) => {
          if (ie.dataset.dragged === "true") {
            ie.dataset.dragged = "false";
            return;
          }
          ke.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = globalThis.setTimeout(() => {
            this.selectedFactionId = "", this.activeSystemId ? this.selectedObjectId = ie.dataset.systemId : this.selectedSystemId = ie.dataset.systemId, this.selectedRouteId = null, this.render({ force: !0 });
          }, 180);
        }), ie.addEventListener("dblclick", (ke) => {
          var Ne;
          ke.preventDefault(), ke.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
          const Oe = ie.dataset.systemId;
          if (this.selectedFactionId = "", this.selectedRouteId = null, this.creationPanel = null, this.activeSystemId) {
            this.selectedObjectId = Oe;
            const Ge = (Ne = oe(n(this.mapId)).systems.find((Ze) => Ze.id === this.activeSystemId)) == null ? void 0 : Ne.objects.find((Ze) => Ze.id === Oe);
            Ue(Ge) && (this.planetSystemId = Oe);
          } else
            this.selectedSystemId = Oe, this.activeSystemId = Oe, this.selectedObjectId = null;
          this.render({ force: !0 });
        }), !this.playerMode && ((pe = game.user) != null && pe.isGM) && ((Le = ie.querySelector("[data-resize-marker]")) == null || Le.addEventListener("pointerdown", (ke) => this._startMarkerResize(ke, ie)), ie.addEventListener("pointerdown", (ke) => this._startSystemDrag(ke, c, ie)));
      }), this._mountBountyIntelCallout(c), c.querySelectorAll("[data-route-id]").forEach((ie) => {
        ie.addEventListener("click", (pe) => {
          var Le;
          if (pe.stopPropagation(), this.selectedFactionId = "", this.selectedRouteId = ie.dataset.routeId, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, !this.playerMode && ((Le = game.user) != null && Le.isGM)) {
            this._openEditPanel("route", ie.dataset.routeId);
            return;
          }
          this.render({ force: !0 });
        });
      }), i == null || i.addEventListener("wheel", (ie) => this._onWheelZoom(ie, c), { passive: !1 }), i == null || i.addEventListener("pointerdown", (ie) => this._startPan(ie, c)), i == null || i.addEventListener("contextmenu", (ie) => this._openContextMenu(ie, c), { capture: !0 }), c.querySelectorAll("[data-context-action]").forEach((ie) => {
        ie.addEventListener("click", (pe) => this._handleContextAction(pe, c));
      }), (L = c.querySelector("[data-action='open-journal']")) == null || L.addEventListener("click", () => this._openLinkedJournal()), (T = c.querySelector("[data-action='edit-system']")) == null || T.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._openEditPanel("entity", this.selectedObjectId) : this.selectedSystemId && this._openEditPanel("system", this.selectedSystemId);
      }), (M = c.querySelector("[data-action='open-system']")) == null || M.addEventListener("click", () => {
        this.selectedSystemId && (this.activeSystemId = this.selectedSystemId, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 }));
      }), (k = c.querySelector("[data-action='navigate-up']")) == null || k.addEventListener("click", () => {
        if (this.creationPanel = null, this.planetSystemId)
          this._disposePlanetRenderer(), this.planetSystemId = null, this._planetReturnFocus = !0;
        else if (this.activeSystemId)
          this.activeSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null;
        else return;
        this.render({ force: !0 });
      }), (O = c.querySelector("[data-action='reveal-system']")) == null || O.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? C(this.mapId, this.activeSystemId, this.selectedObjectId, "players") : this.selectedSystemId && _(this.mapId, this.selectedSystemId);
      }), (Y = c.querySelector("[data-action='hide-system']")) == null || Y.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? C(this.mapId, this.activeSystemId, this.selectedObjectId, "gm") : this.selectedSystemId && G(this.mapId, this.selectedSystemId, !0);
      }), (H = c.querySelector("[data-action='delete-system']")) == null || H.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._confirmDeleteObject(this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && this._confirmDeleteSystem(this.selectedSystemId);
      }), (ee = c.querySelector("[data-action='set-current-system']")) == null || ee.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? q(this.mapId, this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && b(this.mapId, this.selectedSystemId);
      }), (ae = c.querySelector("[data-action='travel-to-system']")) == null || ae.addEventListener("click", () => {
        this.selectedSystemId && (this.playerMode ? j(this.mapId, this.selectedSystemId) : this._travelToSystem(this.selectedSystemId, c));
      }), (fe = c.querySelector("[data-action='travel-to-object']")) == null || fe.addEventListener("click", () => {
        !this.activeSystemId || !this.selectedObjectId || (this.playerMode ? w(this.mapId, this.activeSystemId, this.selectedObjectId) : this._travelToObject(this.activeSystemId, this.selectedObjectId, c));
      }), (me = c.querySelector("[data-action='edit-route']")) == null || me.addEventListener("click", () => {
        this.selectedRouteId && this._openEditPanel("route", this.selectedRouteId);
      }), (Te = c.querySelector("[data-action='reveal-route']")) == null || Te.addEventListener("click", () => {
        this.selectedRouteId && N(this.mapId, this.selectedRouteId, this.activeSystemId ?? "");
      }), (xe = c.querySelector("[data-action='hide-route']")) == null || xe.addEventListener("click", () => {
        this.selectedRouteId && $(this.mapId, this.selectedRouteId, !0, this.activeSystemId ?? "");
      }), (Me = c.querySelector("[data-action='delete-route']")) == null || Me.addEventListener("click", () => {
        this.selectedRouteId && this._confirmDeleteRoute(this.selectedRouteId);
      });
    }
    _applyViewportTransform(u, c = !0, p) {
      var W, Z, ne, te;
      const P = u.querySelector(".gmf-map-stage");
      if (!P || P !== this._viewportStage || !P.isConnected || !((W = this.element) != null && W.contains(P))) return;
      const i = u.querySelector(".gmf-map-viewport");
      if (!i) return;
      const d = p ?? P.getBoundingClientRect();
      if (!p || !this._worldWidth || !this._worldHeight) {
        const J = i.querySelector(".gmf-map-background");
        J && (this.zoom = Math.max(1, this.zoom));
        const le = J != null && J.naturalWidth && (J != null && J.naturalHeight) ? J.naturalWidth / J.naturalHeight : null;
        le ? this._adjustWindowToBackground(P, le) : J || this._adjustWindowToBackground(P, null);
        const ce = Number((Z = i.dataset) == null ? void 0 : Z.hexAspect) || le, ue = d.width / Math.max(1, d.height);
        ce && ce > ue ? (this._worldWidth = d.width, this._worldHeight = d.width / ce) : ce ? (this._worldHeight = d.height, this._worldWidth = d.height * ce) : (this._worldWidth = d.width, this._worldHeight = d.height), i.style.width = `${this._worldWidth}px`, i.style.height = `${this._worldHeight}px`, (ne = this._orbitLayer) == null || ne.setAspect(this._worldWidth / this._worldHeight), J && J.dataset.gmfWorldImageBound !== "true" && (J.dataset.gmfWorldImageBound = "true", J.addEventListener("load", () => this._applyViewportTransform(u), { once: !0 }));
      }
      const x = this._worldWidth * this.zoom, S = this._worldHeight * this.zoom, I = Math.max(0, (d.width - x) / 2), D = Math.max(0, (d.height - S) / 2), A = Math.min(96, d.width * 0.22, d.height * 0.22), R = (J, le, ce, ue = 0) => {
        const Pe = c ? ce - ue : 0;
        return Ie(J + Pe, Math.min(le, 0) + ce - A, ce + A);
      };
      if (this.panX = R(this.panX, d.width - x, I, this._panInsetX), this.panY = R(this.panY, d.height - S, D, this._panInsetY), this._panInsetX = I, this._panInsetY = D, Br(i, d.width, d.height, x, S, this.panX, this.panY), i.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`, i.dataset && i.dataset.gmfZoom !== String(this.zoom)) {
        i.dataset.gmfZoom = String(this.zoom);
        const J = String(1 / this.zoom);
        i.querySelectorAll(".gmf-waypoint, .gmf-encounter").forEach((le) => {
          le.style.setProperty("--gmf-inverse-zoom", J);
        });
      }
      (te = u.querySelector("[data-zoom-label]")) == null || te.replaceChildren(`${Math.round(this.zoom * 100)}%`);
    }
    setPosition(u = {}) {
      var p;
      const c = (p = super.setPosition) == null ? void 0 : p.call(this, u);
      return this._positionInspector(), c;
    }
    _positionInspector(u = !1) {
      const c = this.element, p = c == null ? void 0 : c.querySelector(".gmf-galaxy");
      if (!c || !(p != null && p.querySelector(".gmf-galaxy__content--inspector > .gmf-system-panel"))) return;
      const { left: P, right: i, width: d } = c.getBoundingClientRect(), S = (parseFloat(getComputedStyle(p).getPropertyValue("--gmf-inspector-width")) || 300) + 18, I = document.documentElement.clientWidth;
      i + S <= I ? p.dataset.inspectorSide = "right" : P >= S ? p.dataset.inspectorSide = "left" : u && d + S + 6 <= I ? this.setPosition({ left: Math.max(6, I - d - S) }) : p.dataset.inspectorSide = "below";
    }
    _adjustWindowToBackground(u, c) {
      const p = u.closest(".window-app, .application, .app");
      if (!p || !this.setPosition) return;
      const P = p.getBoundingClientRect();
      if (!c) {
        this._baseWindowHeight && Math.abs(P.height - this._baseWindowHeight) > 2 && this.setPosition({ height: Math.min(this._baseWindowHeight, window.innerHeight - 24) }), this._baseWindowHeight = null;
        return;
      }
      this._baseWindowHeight ?? (this._baseWindowHeight = P.height);
      const i = u.getBoundingClientRect(), d = Ie(i.width / c, 240, window.innerHeight - 96);
      if (Math.abs(i.height - d) <= 2) return;
      const x = Ie(P.height + d - i.height, 320, window.innerHeight - 24);
      this.setPosition({ height: Math.round(x) });
    }
    _observeViewport(u) {
      var p;
      (p = this._viewportResizeObserver) == null || p.disconnect();
      const c = u.querySelector(".gmf-map-stage");
      this._viewportStage = c, c && (this._viewportResizeObserver = new ResizeObserver(() => this._applyViewportTransform(u)), this._viewportResizeObserver.observe(c));
    }
    _setZoom(u, c) {
      const p = c.querySelector(".gmf-map-background") ? 1 : Wt;
      this.zoom = Ie(u, p, Jt), this._applyViewportTransform(c);
    }
    _mountBountyIntelCallout(u) {
      var P;
      if (this._bountyIntelCallout || u.querySelector(".gmf-intel-callout")) return;
      const c = (P = u.matches) != null && P.call(u, ".gmf-map-stage") ? u : u.querySelector(".gmf-map-stage"), p = u;
      !c || !p.querySelector("[data-intel-layer]") || (this._bountyIntelCallout = Mr({
        root: p,
        stage: c,
        resolveItems: (i) => {
          var S;
          const d = oe(n(this.mapId)), x = this.activeSystemId ? (S = d.systems.find((I) => I.id === this.activeSystemId)) == null ? void 0 : S.objects.find((I) => I.id === i) : d.systems.find((I) => I.id === i);
          return x ? yr(x) : [];
        },
        onOpen: (i) => br(i)
      }));
    }
    _attachPlanetListeners(u) {
      var c, p, P, i, d, x;
      (c = u.querySelector("[data-action='inspect-system']")) == null || c.addEventListener("click", () => {
        var I, D;
        const S = n(this.mapId);
        if (!(this.playerMode && (S == null ? void 0 : S.visibility) !== "players")) {
          if (this.activeSystemId) {
            const R = (I = oe(S).systems.find((W) => W.id === this.activeSystemId)) == null ? void 0 : I.objects.find((W) => W.id === this.selectedObjectId);
            if (!Ue(R)) return;
            this.planetSystemId = this.selectedObjectId;
          } else {
            this.activeSystemId = this.selectedSystemId;
            const A = oe(S);
            this.selectedObjectId = ((D = A.systems.find((R) => R.id === this.activeSystemId)) == null ? void 0 : D.primaryObjectId) ?? null, this.planetSystemId = this.selectedObjectId;
          }
          this.render({ force: !0 });
        }
      }), (p = u.querySelector("[data-action='planet-pause']")) == null || p.addEventListener("click", () => {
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
      var c;
      return ((c = oe(n(this.mapId)).systems.find((p) => p.id === this.activeSystemId)) == null ? void 0 : c.objects.find((p) => p.id === this.planetSystemId)) ?? null;
    }
    _preparePlanetLocations(u, c) {
      return ((u == null ? void 0 : u.planetLocations) ?? []).filter((p) => p.shape === c).map((p) => {
        var d, x, S, I, D, A;
        const P = (x = (d = game.scenes) == null ? void 0 : d.get) == null ? void 0 : x.call(d, p.sceneId), i = !!(P && ((S = game.user) != null && S.isGM || (I = P.testUserPermission) != null && I.call(P, game.user, "OBSERVER")));
        return {
          ...p,
          name: P ? i || (D = game.user) != null && D.isGM ? P.name || "Linked Scene" : "Restricted location" : "Missing linked scene",
          accessible: i,
          missing: !P,
          canRemove: !!((A = game.user) != null && A.isGM && !this.playerMode)
        };
      });
    }
    _getPlanetLocationItem(u) {
      var p;
      const c = this._getPlanetObject();
      return this._preparePlanetLocations(c, (p = Ue(c)) == null ? void 0 : p.shape).find((P) => P.id === u) ?? null;
    }
    _attachPlanetLocationList(u) {
      var P;
      const c = this.element ?? u;
      u.querySelectorAll("[data-planet-scene-drag]").forEach((i) => i.addEventListener("dragstart", (d) => {
        d.dataTransfer && (d.dataTransfer.setData("text/plain", JSON.stringify({ type: "Scene", id: i.dataset.planetSceneDrag, uuid: i.dataset.planetSceneUuid })), d.dataTransfer.effectAllowed = "link");
      })), u.querySelectorAll("[data-unlink-planet-scene]").forEach((i) => i.addEventListener("click", async (d) => {
        var D, A, R;
        d.preventDefault(), d.stopPropagation();
        const x = i.dataset.unlinkPlanetScene ?? "", S = this.planetSystemId || this.selectedObjectId;
        if (!x || !this.activeSystemId || !S) return;
        const I = ((R = (A = (D = game.scenes) == null ? void 0 : D.get) == null ? void 0 : A.call(D, x)) == null ? void 0 : R.name) || "Scene";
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
          d.dataTransfer.setData("application/x-gmf-surface-location", x), d.dataTransfer.setData("text/plain", JSON.stringify({ type: "GalaxySurfaceLocation", locationId: x })), d.dataTransfer.effectAllowed = "move", (S = c.querySelector("[data-planet-location-trash]")) == null || S.classList.add("is-armed");
        }), i.addEventListener("dragend", () => {
          var d;
          return (d = c.querySelector("[data-planet-location-trash]")) == null ? void 0 : d.classList.remove("is-armed", "is-dragover");
        });
      });
      const p = c.querySelector("[data-planet-location-trash]");
      (p == null ? void 0 : p.dataset.gmfTrashBound) !== "true" && (p && (p.dataset.gmfTrashBound = "true"), p == null || p.addEventListener("dragover", (i) => {
        var d;
        (d = i.dataTransfer) != null && d.types.includes("application/x-gmf-surface-location") && (i.preventDefault(), i.dataTransfer.dropEffect = "move", p.classList.add("is-dragover"));
      }), p == null || p.addEventListener("dragleave", () => p.classList.remove("is-dragover")), p == null || p.addEventListener("drop", (i) => {
        var x;
        i.preventDefault();
        const d = ((x = i.dataTransfer) == null ? void 0 : x.getData("application/x-gmf-surface-location")) ?? "";
        p.classList.remove("is-armed", "is-dragover"), d && this._removePlanetLocation(d, u);
      })), (P = u.querySelector("[data-clear-planet-locations]")) == null || P.addEventListener("click", () => this._clearPlanetLocations(u));
    }
    _attachLinkedContentDrop(u) {
      var p, P;
      const c = u.querySelector("[data-linked-content-drop]");
      !c || !((p = game.user) != null && p.isGM) || this.playerMode || (c.addEventListener("dragover", (i) => {
        i.preventDefault(), i.dataTransfer && (i.dataTransfer.dropEffect = "link"), c.classList.add("is-document-dragover");
      }), c.addEventListener("dragleave", (i) => {
        c.contains(i.relatedTarget) || c.classList.remove("is-document-dragover");
      }), c.addEventListener("drop", async (i) => {
        var I;
        i.preventDefault(), i.stopPropagation(), c.classList.remove("is-document-dragover");
        const d = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !d) return;
        const x = await Ki(i), S = (I = oe(n(this.mapId)).systems.find((D) => D.id === this.activeSystemId)) == null ? void 0 : I.objects.find((D) => D.id === d);
        if (!x || !S) {
          X("Drop a Foundry Scene or Journal here.");
          return;
        }
        if (x.documentName === "Scene") {
          const D = [.../* @__PURE__ */ new Set([...S.sceneIds ?? [], x.id])];
          await a(this.mapId, this.activeSystemId, { ...S, sceneIds: D }), Q(`${x.name || "Scene"} linked to ${S.name}.`);
        } else if (x.documentName === "JournalEntry")
          await a(this.mapId, this.activeSystemId, { ...S, journalId: x.id }), Q(`${x.name || "Journal"} linked to ${S.name}.`);
        else {
          X("Drop a Foundry Scene or Journal here.");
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
      const c = this._getPlanetLocationItem(u), p = c ? (i = (P = game.scenes) == null ? void 0 : P.get) == null ? void 0 : i.call(P, c.sceneId) : null;
      if (!c || !p || !c.accessible) {
        X(c != null && c.missing ? "That location is unavailable." : "You do not have permission to view that scene.");
        return;
      }
      p.view ? p.view() : (d = p.sheet) == null || d.render(!0);
    }
    async _removePlanetLocation(u, c) {
      var P;
      if (!((P = game.user) != null && P.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const p = this._getPlanetLocationItem(u);
      !p || !await ve(this.mapId, this.activeSystemId, this.planetSystemId, u) || (this._syncPlanetLocations(c), Q(`${p.name} removed from the surface.`));
    }
    async _clearPlanetLocations(u) {
      var P, i;
      if (!((P = game.user) != null && P.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const c = this._getPlanetObject(), p = this._preparePlanetLocations(c, (i = Ue(c)) == null ? void 0 : i.shape);
      for (const d of p) await ve(this.mapId, this.activeSystemId, this.planetSystemId, d.id);
      this._syncPlanetLocations(u), p.length && Q(`Cleared ${p.length} surface location${p.length === 1 ? "" : "s"}.`);
    }
    async _placePlanetLocation(u, c, p) {
      var x;
      if (!((x = game.user) != null && x.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const P = await ia(u);
      if (!P) {
        X("Drop a Foundry Scene onto the 3D surface.");
        return;
      }
      const i = this._getPlanetObject();
      if (!(i != null && i.sceneIds.includes(P.id))) {
        X(`Link ${P.name || "this scene"} to the object before placing it on the surface.`);
        return;
      }
      await Se(this.mapId, this.activeSystemId, this.planetSystemId, { ...c, sceneId: P.id }) && (this._syncPlanetLocations(p), Q(`${P.name || "Scene"} placed on the ${c.shape}. Drag it again to move it.`));
    }
    _syncPlanetLocations(u) {
      var d, x, S;
      const c = this.element ?? u, p = this._getPlanetObject(), P = this._preparePlanetLocations(p, (d = Ue(p)) == null ? void 0 : d.shape);
      (x = this._planetRenderer) == null || x.setLocations((p == null ? void 0 : p.planetLocations) ?? []);
      const i = c.querySelector("[data-planet-location-list]");
      i && (i.innerHTML = P.length ? P.map((I) => `
        <div class="gmf-planet-location-row ${I.accessible ? "" : "is-restricted"}" ${I.canRemove ? `draggable="true" data-planet-location-drag="${Ee(I.id)}" title="Drag to the trash bin to remove"` : ""}>
          <button type="button" data-open-planet-location="${Ee(I.id)}" ${I.accessible ? "" : "disabled"}><i class="fa-solid ${I.accessible ? "fa-location-dot" : "fa-lock"}"></i><span>${Ee(I.name)}</span></button>
          ${I.canRemove ? `<button type="button" data-remove-planet-location="${Ee(I.id)}" title="Remove location" aria-label="Remove ${Ee(I.name)}"><i class="fa-solid fa-trash"></i></button>` : ""}
        </div>`).join("") : '<p class="gmf-planet-locations__empty">No surface locations placed.</p>', this._attachPlanetLocationList(i), (S = c.querySelector("[data-planet-location-removal]")) == null || S.toggleAttribute("hidden", P.length === 0));
    }
    refreshPlanetLocations(u, c) {
      this.activeSystemId !== u || this.planetSystemId !== c || this.element && this._syncPlanetLocations(this.element);
    }
    async focusSystem(u, c = {}) {
      var A;
      const p = oe(n(this.mapId));
      if (!p.systems.find((R) => R.id === u)) return !1;
      const i = s(p, {
        playerMode: this.playerMode,
        selectedSystemId: u,
        selectedRouteId: null
      });
      if (!((A = i == null ? void 0 : i.systems) != null && A.some((R) => R.id === u))) return !1;
      const d = String(c.focusId || u).slice(0, 80), x = ["distress", "warning", "objective", "custom"].includes(c.kind) ? c.kind : "custom", S = /^#[0-9a-f]{6}$/i.test(c.color ?? "") ? c.color : x === "distress" ? "#ff5c7a" : "#58d8ff", I = Ie(Number(c.duration) || 0, 0, 6e5), D = Ie(Number(c.zoom) || 1.45, Wt, Jt);
      return this.externalFocus = {
        id: d,
        systemId: u,
        kind: x,
        color: S,
        label: String(c.label || (x === "distress" ? "Distress signal" : "Signal located")).slice(0, 120)
      }, this.selectedFactionId = "", this.selectedSystemId = u, this.planetSystemId = null, this.selectedRouteId = null, this._pendingFocusZoom = D, this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, await this.render({ force: !0 }), this.bringToFront(), I > 0 && (this._externalFocusTimeout = globalThis.setTimeout(() => {
        var R;
        ((R = this.externalFocus) == null ? void 0 : R.id) === d && this.clearSystemFocus(d);
      }, I)), !0;
    }
    async focusLocation(u, c = "", p = {}) {
      const i = oe(n(this.mapId)).systems.find((x) => x.id === u), d = (i == null ? void 0 : i.objects.find((x) => x.id === c)) ?? (i == null ? void 0 : i.objects.find((x) => x.id === i.primaryObjectId));
      return !i || !d || this.playerMode && (i.visibility !== "players" || _t(i, d) !== "players") ? !1 : (this.selectedFactionId = "", this.activeSystemId = i.id, this.selectedSystemId = i.id, this.selectedObjectId = d.id, this.selectedRouteId = null, this.planetSystemId = p.detail === !0 && Ue(d) ? d.id : null, await this.render({ force: !0 }), this.bringToFront(), !0);
    }
    clearSystemFocus(u = "") {
      return !this.externalFocus || u && this.externalFocus.id !== u ? !1 : (this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, this._pendingFocusZoom = null, this.externalFocus = null, this.rendered && this.render({ force: !0 }), !0);
    }
    _centerOnSystem(u, c, p) {
      const P = c.querySelector(".gmf-map-stage");
      if (!P) return;
      const i = P.getBoundingClientRect();
      this.zoom = p, this.panX = i.width / 2 - Number(u.x) / 100 * this._worldWidth * p, this.panY = i.height / 2 - Number(u.y) / 100 * this._worldHeight * p, this._applyViewportTransform(c, !1);
    }
    _onWheelZoom(u, c) {
      u.preventDefault();
      const p = c.querySelector(".gmf-map-stage");
      if (!p) return;
      const P = p.getBoundingClientRect(), i = this.zoom, d = c.querySelector(".gmf-map-background") ? 1 : Wt, x = Ie(i * Math.exp(-u.deltaY * 15e-4), d, Jt), S = u.clientX - P.left, I = u.clientY - P.top, D = (S - this.panX) / i, A = (I - this.panY) / i;
      this.zoom = x, this.panX = S - D * x, this.panY = I - A * x, this._applyViewportTransform(c, !1, P);
    }
    _startPan(u, c) {
      var W;
      const p = ((W = this.creationPanel) == null ? void 0 : W.kind) === "route", P = (this.hexTool || p) && u.button === 1;
      if (u.button !== 0 && !P || !P && u.target.closest("[data-system-id], [data-route-id], button, input")) return;
      u.preventDefault();
      const i = u.clientX, d = u.clientY, x = this.panX, S = this.panY, I = c.querySelector(".gmf-map-stage").getBoundingClientRect();
      let D = !1;
      const A = (Z) => {
        D = D || Math.abs(Z.clientX - i) > 3 || Math.abs(Z.clientY - d) > 3, this.panX = x + Z.clientX - i, this.panY = S + Z.clientY - d, this._applyViewportTransform(c, !0, I);
      }, R = () => {
        window.removeEventListener("pointermove", A), window.removeEventListener("pointerup", R), window.removeEventListener("pointercancel", R), !(this.hexTool || p) && (D || (this.selectedFactionId = "", this.selectedRouteId = null, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, this.render({ force: !0 })));
      };
      window.addEventListener("pointermove", A), window.addEventListener("pointerup", R, { once: !0 }), window.addEventListener("pointercancel", R, { once: !0 });
    }
    _startSystemDrag(u, c, p) {
      var J;
      if (u.button !== 0) return;
      u.preventDefault(), u.stopPropagation(), (J = p.setPointerCapture) == null || J.call(p, u.pointerId);
      const P = u.clientX, i = u.clientY, d = this._orbitLayer, x = p.dataset.systemId, S = this.activeSystemId;
      let I = this._pointerToMapPercent(u, c), D = !1, A = null;
      const R = Array.from(c.querySelectorAll(`[data-route-from="${p.dataset.systemId}"]`)), W = Array.from(c.querySelectorAll(`[data-route-to="${p.dataset.systemId}"]`)), Z = () => {
        d ? d.previewDrag(x, I) : (p.style.left = `${I.x}%`, p.style.top = `${I.y}%`, this._updateConnectedRoutes(R, W, I.x, I.y));
      }, ne = (le) => {
        const ce = Math.abs(le.clientX - P), ue = Math.abs(le.clientY - i);
        !D && ce <= 4 && ue <= 4 || (D = !0, p.classList.add("is-dragging"), I = this._pointerToMapPercent(le, c), p.dataset.dragged = "true", !A && (A = requestAnimationFrame(() => {
          A = null, Z();
        })));
      }, te = async (le) => {
        if (A && cancelAnimationFrame(A), p.classList.remove("is-dragging"), window.removeEventListener("pointermove", ne), window.removeEventListener("pointerup", te), window.removeEventListener("pointercancel", te), (le == null ? void 0 : le.type) === "pointercancel") {
          p.dataset.dragged = "false", d ? d.cancelDrag() : D && this.render({ force: !0 });
          return;
        }
        if (!(p.isConnected === !1 || S !== this.activeSystemId) && D) {
          Z();
          const ce = d == null ? void 0 : d.finishDrag(x, I);
          if (S)
            try {
              await de(this.mapId, S, x, I.x, I.y, ce) || this.render({ force: !0 });
            } catch {
              d == null || d.cancelDrag(), X("Could not save the location position."), this.render({ force: !0 });
            }
          else await se(this.mapId, p.dataset.systemId, I.x, I.y);
        }
      };
      window.addEventListener("pointermove", ne), window.addEventListener("pointerup", te, { once: !0 }), window.addEventListener("pointercancel", te, { once: !0 });
    }
    _startMarkerResize(u, c) {
      var A;
      if (u.button !== 0) return;
      u.preventDefault(), u.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
      const p = Ie(Number(c.dataset.iconSize) || 28, 18, 56), P = c.getBoundingClientRect(), i = P.left + P.width / 2, d = P.top + P.height / 2, x = Math.hypot(u.clientX - i, u.clientY - d);
      let S = p;
      c.dataset.dragged = "true", c.classList.add("is-resizing"), (A = c.setPointerCapture) == null || A.call(c, u.pointerId);
      const I = (R) => {
        const W = Math.hypot(R.clientX - i, R.clientY - d);
        S = Ie(Math.round(p + (W - x) / Math.max(this.zoom, 0.01)), 18, 56), c.dataset.iconSize = String(S), c.style.setProperty("--gmf-system-size", `${S}px`);
      }, D = async () => {
        if (c.classList.remove("is-resizing"), window.removeEventListener("pointermove", I), window.removeEventListener("pointerup", D), window.removeEventListener("pointercancel", D), globalThis.setTimeout(() => {
          c.dataset.dragged = "false";
        }, 0), S !== p)
          if (this.activeSystemId) {
            const R = oe(n(this.mapId)).systems.find((Z) => Z.id === this.activeSystemId), W = R == null ? void 0 : R.objects.find((Z) => Z.id === c.dataset.systemId);
            W && await a(this.mapId, this.activeSystemId, { ...W, iconSize: S });
          } else
            await r(this.mapId, { id: c.dataset.systemId, iconSize: S });
      };
      window.addEventListener("pointermove", I), window.addEventListener("pointerup", D, { once: !0 }), window.addEventListener("pointercancel", D, { once: !0 });
    }
    _pointerToMapPercent(u, c) {
      const P = c.querySelector(".gmf-map-stage").getBoundingClientRect();
      return {
        x: Ie((u.clientX - P.left - this.panX) / this.zoom / this._worldWidth * 100, 0, 100),
        y: Ie((u.clientY - P.top - this.panY) / this.zoom / this._worldHeight * 100, 0, 100)
      };
    }
    _updateConnectedRoutes(u, c, p, P) {
      const i = (d, x) => {
        const S = d.getAttribute("points");
        if (S) {
          const I = S.trim().split(/\s+/);
          I[x === 1 ? 0 : I.length - 1] = `${p},${P}`, d.setAttribute("points", I.join(" "));
        } else
          d.setAttribute("x" + x, String(p)), d.setAttribute("y" + x, String(P));
      };
      u.forEach((d) => i(d, 1)), c.forEach((d) => i(d, 2));
    }
    _openContextMenu(u, c) {
      var ne;
      if (!((ne = game.user) != null && ne.isGM) || this.playerMode || u.target.closest(".gmf-context-menu, .gmf-waypoint")) return;
      u.preventDefault(), u.stopPropagation();
      const p = u.target.closest("[data-route-id]"), P = u.target.closest("[data-system-id]"), i = this._pointerToMapPercent(u, c);
      this._contextTarget = p ? { type: "route", id: p.dataset.routeId, position: i } : P ? { type: "system", id: P.dataset.systemId, position: i } : { type: "stage", id: null, position: i };
      const d = c.querySelector("[data-gmf-context-menu]");
      if (!d) return;
      d.querySelectorAll("[data-context-show]").forEach((te) => {
        te.hidden = te.dataset.contextShow !== this._contextTarget.type;
      }), d.hidden = !1;
      const x = d.offsetWidth || 184, S = d.offsetHeight || 260, D = c.querySelector(".gmf-map-stage").getBoundingClientRect(), A = u.clientX - D.left, R = u.clientY - D.top, W = Math.max(4, D.width - x - 4), Z = Math.max(4, D.height - S - 4);
      d.style.left = `${Ie(A, 4, W)}px`, d.style.top = `${Ie(R, 4, Z)}px`, this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = () => this._hideContextMenu(c), globalThis.setTimeout(() => document.addEventListener("click", this._boundContextClose, { once: !0 }), 0);
    }
    _hideContextMenu(u = null) {
      const c = u ?? this.element ?? null, p = c == null ? void 0 : c.querySelector("[data-gmf-context-menu]");
      p && (p.hidden = !0), this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = null;
    }
    async _handleContextAction(u, c) {
      u.preventDefault(), u.stopPropagation();
      const p = u.currentTarget.dataset.contextAction, P = this._contextTarget;
      this._hideContextMenu(c), P && (p === "add-system" ? this._openCreationPanel("system", { x: P.position.x, y: P.position.y }) : p === "add-entity" ? this.activeSystemId && this._openCreationPanel("entity", { x: P.position.x, y: P.position.y }) : p === "manage-factions" ? (this.creationPanel = null, this.factionRegistry = !0, this.render({ force: !0 })) : p === "add-faction" ? this._openCreationPanel("faction") : p === "edit-map-details" ? this._openCreationPanel("map", oe(n(this.mapId)), this.mapId) : p === "export-map" ? E(this.mapId) : p === "edit-system" ? this._openEditPanel("system", P.id) : p === "edit-entity" ? this.activeSystemId && this._openEditPanel("entity", P.id) : p === "add-route-from-marker" ? this._openCreationPanel("route", { fromSystemId: P.id }) : p === "reveal-system" ? await _(this.mapId, P.id) : p === "hide-system" ? await G(this.mapId, P.id, !0) : p === "delete-system" ? await this._confirmDeleteSystem(P.id) : p === "reveal-entity" ? this.activeSystemId && await C(this.mapId, this.activeSystemId, P.id, "players") : p === "hide-entity" ? this.activeSystemId && await C(this.mapId, this.activeSystemId, P.id, "gm") : p === "delete-entity" ? this.activeSystemId && await this._confirmDeleteObject(this.activeSystemId, P.id) : p === "edit-route" ? this._openEditPanel("route", P.id) : p === "reveal-route" ? await N(this.mapId, P.id, this.activeSystemId ?? "") : p === "hide-route" ? await $(this.mapId, P.id, !0, this.activeSystemId ?? "") : p === "delete-route" && await this._confirmDeleteRoute(P.id));
    }
    async _confirmDeleteSystem(u) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, rt) && await z(this.mapId, u);
    }
    async _confirmDeleteObject(u, c) {
      await Dialog.confirm({ title: "Delete Location", content: "<p>Delete this location and its linked content?</p>" }) && (await F(this.mapId, u, c), this.selectedObjectId = null);
    }
    _openCreationPanel(u, c = {}, p = null) {
      var S, I, D, A;
      if (!((S = game.user) != null && S.isGM) || this.playerMode) return;
      const P = oe(n(this.mapId)), i = this.activeSystemId ? ((I = P.systems.find((R) => R.id === this.activeSystemId)) == null ? void 0 : I.objects) ?? [] : P.systems;
      if (u === "route" && i.length < 2) {
        X(this.activeSystemId ? "Create at least two locations before adding a route." : "Create at least two systems before adding a route.");
        return;
      }
      const d = c.fromSystemId || ((D = i[0]) == null ? void 0 : D.id) || "", x = u === "map" ? { title: "Galaxy Map", subtitle: "", description: "", backgroundImage: "", visibility: "players", travelApprovalMode: "unanimous" } : u === "system" ? { name: "New System", status: "known", visibility: "gm", description: "", markerImage: "", backgroundImage: "" } : u === "entity" ? {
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
        editId: p,
        data: {
          ...x,
          ...ci(),
          ...Gt({}, u === "system"),
          ...c,
          x: Number.isFinite(Number(c.x)) ? Number(c.x) : 50,
          y: Number.isFinite(Number(c.y)) ? Number(c.y) : 50,
          fromSystemId: d,
          toSystemId: c.toSystemId || ((A = i.find((R) => R.id !== d)) == null ? void 0 : A.id) || ""
        }
      }, this.factionRegistry = !1, u === "faction" && this.selectedFactionId === p) {
        this.render({ force: !0 });
        return;
      }
      this.selectedFactionId = "", this.selectedSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 });
    }
    _openEditPanel(u, c, p = !1) {
      var d, x;
      const P = oe(n(this.mapId)), i = u === "system" ? P.systems.find((S) => S.id === c) : u === "entity" ? (d = P.systems.find((S) => S.id === this.activeSystemId)) == null ? void 0 : d.objects.find((S) => S.id === c) : u === "route" ? this.activeSystemId ? (x = P.systems.find((S) => S.id === this.activeSystemId)) == null ? void 0 : x.routes.find((S) => S.id === c) : P.routes.find((S) => S.id === c) : P.factions.find((S) => S.id === c);
      i && this._openCreationPanel(u, p ? { ...i, showOrbitEditor: p } : i, c);
    }
    openEditor(u, c = {}) {
      var p;
      return !((p = game.user) != null && p.isGM) || this.playerMode || u === "faction" && !Be() ? !1 : (this._disposePlanetRenderer(), this.planetSystemId = null, u === "entity" ? (this.activeSystemId = c.systemId || this.activeSystemId, this.selectedSystemId = this.activeSystemId) : u === "route" ? this.activeSystemId = c.systemId || null : ["map", "system", "faction"].includes(u) && (this.activeSystemId = null), u === "map" ? this._openCreationPanel("map", oe(n(this.mapId)), this.mapId) : c.id ? this._openEditPanel(u, c.id) : this._openCreationPanel(u, c.defaults || {}), !0);
    }
    _attachCreationPanel(u) {
      var x, S, I, D, A, R, W, Z;
      (x = u.querySelector("[data-action='delete-edited-route']")) == null || x.addEventListener("click", () => {
        var te;
        const ne = this.creationPanel;
        (te = game.user) != null && te.isGM && !this.playerMode && (ne == null ? void 0 : ne.kind) === "route" && ne.editId && this._confirmDeleteRoute(ne.editId, ne);
      }), (S = u.querySelector("[data-action='cancel-panel-create']")) == null || S.addEventListener("click", () => {
        this.creationPanel = null, this.render({ force: !0 });
      }), (I = u.querySelector("[data-action='close-faction-registry']")) == null || I.addEventListener("click", () => {
        this.factionRegistry = !1, this.render({ force: !0 });
      }), (D = u.querySelector("[data-action='add-inline-faction']")) == null || D.addEventListener("click", () => this._openCreationPanel("faction")), u.querySelectorAll("[data-edit-inline-faction]").forEach((ne) => {
        ne.addEventListener("click", () => this._openEditPanel("faction", ne.dataset.editInlineFaction || ""));
      }), u.querySelectorAll("[data-delete-inline-faction]").forEach((ne) => {
        ne.addEventListener("click", async () => {
          await Dialog.confirm({ title: "Delete Faction", content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>" }, rt) && (await f(this.mapId, ne.dataset.deleteInlineFaction), this.factionRegistry = !0, this.render({ force: !0 }));
        });
      });
      const c = u.querySelector("[data-panel-create-form]");
      if (!c) return;
      const p = c.querySelector('select[name="kind"]'), P = c.querySelector('select[name="parentFactionId"]');
      p && P && p.addEventListener("change", () => {
        P.disabled = p.value !== "minor";
      }), zi(c);
      const i = Tr(c, ((A = this.creationPanel) == null ? void 0 : A.data) ?? {}), d = Rr(
        c,
        ((R = this.creationPanel) == null ? void 0 : R.data) ?? {},
        c.dataset.createKind === "system" && !((W = this.creationPanel) != null && W.editId)
      );
      if (c.dataset.createKind === "route") {
        const ne = oe(n(this.mapId)), te = this.activeSystemId ? ne.systems.find((J) => J.id === this.activeSystemId) : ne;
        Nr(c, ((Z = this.creationPanel) == null ? void 0 : Z.data) ?? {}, te, (te == null ? void 0 : te.objects) ?? ne.systems, !!this.activeSystemId, u);
      }
      c.addEventListener("submit", async (ne) => {
        ne.preventDefault();
        const te = c.dataset.createKind || "", J = Object.fromEntries(new FormData(c).entries());
        u.querySelectorAll('[form="gmf-panel-editor-form"][name]').forEach((v) => {
          v instanceof HTMLInputElement && ["checkbox", "radio"].includes(v.type) && !v.checked || (J[v.name] = v.value);
        }), te === "entity" && (Object.assign(J, i == null ? void 0 : i()), J.markerImage = J.useCustomMarker === "true" ? J.markerImage ?? "" : "", delete J.useCustomMarker);
        const le = Number(J.x), ce = Number(J.y), ue = this.creationPanel, Pe = (ue == null ? void 0 : ue.data) ?? {};
        if (ue != null && ue.editId && (J.id = ue.editId), d && !await d(J) || !c.isConnected) return;
        if (te === "route") {
          const v = vt(J.routeWaypoints ?? "");
          if (!v) {
            X("Enter up to 32 waypoint pairs between 0 and 100.");
            return;
          }
          J.waypoints = v, delete J.routeWaypoints;
        }
        this.creationPanel = null;
        let ge = null;
        if (te === "map") ge = await g(this.mapId, { ...Pe, ...J });
        else if (te === "system")
          delete J.x, delete J.y, ge = await r(this.mapId, ue != null && ue.editId ? J : { ...J, x: le, y: ce });
        else if (te === "entity" && this.activeSystemId) {
          const { orbit: v, orbits: L, ...T } = Pe;
          if (ge = await a(this.mapId, this.activeSystemId, { ...T, ...J, x: le, y: ce }), !ge) {
            this.creationPanel = ue;
            return;
          }
        } else if (te === "route") {
          if (!J.fromSystemId || !J.toSystemId || J.fromSystemId === J.toSystemId) {
            X(`Choose two different ${this.activeSystemId ? "locations" : "systems"} for the route.`), this._openCreationPanel("route", { ...Pe, ...J }, (ue == null ? void 0 : ue.editId) ?? null);
            return;
          }
          ge = await l(this.mapId, { ...Pe, ...J }, this.activeSystemId ?? "");
        } else te === "faction" && (delete J.x, delete J.y, ge = await m(this.mapId, J), this.factionRegistry = !!(ge && !this.selectedFactionId && !this.factionPanelOpen));
        !ge && ["map", "system", "faction", "route"].includes(te) && (this.creationPanel = { ...ue, data: { ...Pe, ...J } }), ge != null && ge.id && (te === "system" && (this.selectedSystemId = ge.id), te === "entity" && (this.selectedObjectId = ge.id), te === "route" && (this.selectedRouteId = ge.id, this.showRoutes = !0)), this.render({ force: !0 });
      }), globalThis.setTimeout(() => {
        var ne;
        return (ne = c.querySelector("[autofocus]")) == null ? void 0 : ne.focus();
      }, 0);
    }
    _attachAppearancePreview(u) {
      const c = u.querySelector("[data-panel-marker-preview-system]"), p = u.querySelector("[data-panel-marker-preview-icon]"), P = u.querySelector("[data-panel-marker-preview-label]");
      if (!c) return;
      let i = 0;
      const d = ["name", "kind", "status", "iconStyle", "iconColor", "markerImage"].map((S) => u.querySelector(`[name="${S}"]`)), x = async () => {
        const S = (Z, ne) => {
          var te;
          return ((te = u.querySelector(`[name="${Z}"]`)) == null ? void 0 : te.value) || ne;
        }, I = S("kind", "planet"), D = S("status", "known"), A = S("iconStyle", I), R = S("markerImage", "").trim();
        c.className = `gmf-system gmf-system--${I} gmf-icon--${A} gmf-status--${D}${R ? " has-custom-marker" : ""}`, c.style.setProperty("--gmf-faction-color", S("iconColor", "#58d8ff")), c.style.setProperty("--gmf-system-size", "42px"), P && (P.textContent = S("name", "New Location"));
        const W = ++i;
        if (p && R) {
          const Z = document.createElement("img");
          Z.className = "gmf-custom-marker__image", Z.src = R, Z.alt = "", Z.draggable = !1, p.replaceChildren(Z);
        } else if (p && gn.includes(A)) {
          const Z = await globalThis.renderTemplate(`${t}/celestial-icon.hbs`, { system: { iconStyle: A } });
          W === i && (p.innerHTML = Z);
        } else p && (p.innerHTML = '<span class="gmf-system__core"></span>');
      };
      d.forEach((S) => {
        S == null || S.addEventListener("input", x), S == null || S.addEventListener("change", x);
      }), x();
    }
    async _confirmDeleteRoute(u, c) {
      const p = this.activeSystemId ?? "";
      if (!await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, rt)) return;
      await B(this.mapId, u, p) && c && this.creationPanel === c && (this.creationPanel = null, this.render({ force: !0 }));
    }
    _submitHexTravel(u, c, p) {
      return this.playerMode ? u ? w(this.mapId, u, c, p) : j(this.mapId, c, p) : U(this.mapId, u, c, p);
    }
    async _travelToSystem(u, c) {
      return this._submitHexTravel("", u);
    }
    async _travelToObject(u, c, p) {
      return this._submitHexTravel(u, c);
    }
    _animateShipTravel(u, c, p, P) {
      var S, I;
      const i = ft(), d = ((S = this._orbitLayer) == null ? void 0 : S.position(u.id, i)) ?? u, x = ((I = this._orbitLayer) == null ? void 0 : I.position(c.id, i + Dt)) ?? c;
      return Lr(d, x, p, P);
    }
    getOrbitGeometry(u) {
      return this.playerMode || this.activeSystemId !== u || !this._orbitLayer ? null : { aspect: this._orbitLayer.aspect, motion: this._orbitLayer.motion };
    }
    _openLinkedJournal() {
      var p, P;
      const u = this._getSelectedRawSystem();
      if (!(u != null && u.journalId)) return;
      const c = (p = game.journal) == null ? void 0 : p.get(u.journalId);
      if (!c) {
        X(`Journal "${u.journalId}" was not found.`);
        return;
      }
      (P = c.sheet) == null || P.render(!0);
    }
    _getSelectedRawSystem() {
      var c;
      const u = oe(n(this.mapId));
      return this.activeSystemId ? ((c = u.systems.find((p) => p.id === this.activeSystemId)) == null ? void 0 : c.objects.find((p) => p.id === this.selectedObjectId)) ?? null : u.systems.find((p) => p.id === this.selectedSystemId) ?? null;
    }
    async close(u = {}) {
      var c, p, P, i, d;
      return (c = this._inspectorResize) == null || c.abort(), (p = this._orbitLayer) == null || p.dispose(), this._orbitLayer = null, this._viewportStage = null, (P = this._bountyIntelCallout) == null || P.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), this._hideContextMenu(), this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, (i = this._viewportResizeObserver) == null || i.disconnect(), this._viewportResizeObserver = null, (d = e.immersive) == null || d.setPlanetView(this, !1), V(this), super.close(u);
    }
    _disposePlanetRenderer() {
      var u, c;
      this._planetGeneration++, (u = this._planetLocationCallout) == null || u.dispose(), this._planetLocationCallout = null, (c = this._planetRenderer) == null || c.dispose(), this._planetRenderer = null;
    }
    _setPlanetFallback(u, c) {
      const p = u.querySelector(".gmf-planet-fallback");
      p && (p.style.backgroundImage = c.texture ? `url(${JSON.stringify(c.texture)})` : "none", p.style.backgroundColor = c.color);
      const P = u.querySelector("[data-planet-canvas]");
      P && (P.dataset.planetShape = c.shape, P.dataset.planetPreset = c.preset);
      const i = u.querySelector(".gmf-planet-stage");
      i == null || i.style.setProperty("--gmf-planet-color", c.color);
    }
    async _mountPlanetRenderer(u, c) {
      var x, S, I;
      const p = u.querySelector("[data-planet-canvas]");
      if (!p || !c) return;
      this._setPlanetFallback(u, c);
      const P = this._planetGeneration, i = u.querySelector("[data-action='planet-static']"), d = u.querySelectorAll("[data-planet-control]");
      if (i) {
        const D = this.planetStatic ? "Enable 3D" : "Static view";
        i.setAttribute("title", D), i.setAttribute("aria-label", D), i.setAttribute("aria-pressed", String(this.planetStatic));
        const A = i.querySelector("i");
        A && (A.className = this.planetStatic ? "fa-solid fa-cube" : "fa-solid fa-image");
      }
      if (this.planetStatic) {
        d.forEach((D) => D.disabled = !0);
        return;
      }
      try {
        const { createPlanetRenderer: D } = await import("./planet-renderer-Csx0Lpwv.js").then((A) => A.E);
        if (P !== this._planetGeneration || !p.isConnected) return;
        d.forEach((A) => A.disabled = !1), this._planetRenderer = D(p, {
          texture: c.texture,
          color: c.color,
          appearancePreset: c.preset,
          shape: c.shape,
          finish: c.finish,
          detailStrength: c.detailStrength,
          locations: ((x = this._getPlanetObject()) == null ? void 0 : x.planetLocations) ?? [],
          canPlaceLocations: !!((S = game.user) != null && S.isGM && !this.playerMode),
          onLocationDrop: (A, R) => void this._placePlanetLocation(A, R, u),
          onInvalidLocationDrop: () => X("Drop the scene directly onto the visible 3D surface."),
          onMarkerHover: (A) => {
            var W;
            const R = this._getPlanetLocationItem(A.id);
            R && ((W = this._planetLocationCallout) == null || W.show(R));
          },
          onMarkerLeave: () => {
            var A;
            return (A = this._planetLocationCallout) == null ? void 0 : A.scheduleHide();
          },
          onMarkerPosition: (A) => {
            var R;
            return (R = this._planetLocationCallout) == null ? void 0 : R.setAnchor(A);
          },
          onMarkerOpen: (A) => this._openPlanetLocation(A.id),
          onMarkerContextMenu: (I = game.user) != null && I.isGM && !this.playerMode ? (A) => void this._removePlanetLocation(A.id, u) : null,
          isVisible: () => !this.minimized,
          onPaused: (A) => {
            const R = u.querySelector("[data-action='planet-pause']");
            if (R) {
              const W = A ? "Resume rotation" : "Pause rotation";
              R.setAttribute("title", W), R.setAttribute("aria-label", W), R.setAttribute("aria-pressed", String(A));
              const Z = R.querySelector("i");
              Z && (Z.className = A ? "fa-solid fa-play" : "fa-solid fa-pause");
            }
          },
          onStopped: () => {
            d.forEach((A) => A.disabled = !0);
          }
        }), this._planetLocationCallout = Er({ host: p });
      } catch {
        d.forEach((D) => D.disabled = !0);
      }
    }
  }, re(we, "DEFAULT_OPTIONS", {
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
  }), re(we, "PARTS", {
    main: {
      template: `${t}/galaxy-map.hbs`
    }
  }), we;
}
function ra(e) {
  var a;
  const { templateRoot: t, getVisibleMaps: n, openMap: s, clearChooser: r } = e;
  return a = class extends Vt() {
    async _prepareContext(o) {
      return { ...await super._prepareContext(o), maps: n() };
    }
    _attachPartListeners(o, m, g) {
      super._attachPartListeners(o, m, g), Ut(this, m), m.querySelectorAll("[data-player-open-map]").forEach((f) => {
        f.addEventListener("click", () => {
          s(f.dataset.playerOpenMap, { playerMode: !0 }), this.close();
        });
      });
    }
    async close(o = {}) {
      return r(this), super.close(o);
    }
  }, re(a, "DEFAULT_OPTIONS", {
    id: "galaxy-map-player-chooser",
    classes: ["galaxy-map", "galaxy-map-framework", "gmf-manager-window", "gmf-map-chooser-window"],
    window: { title: "Choose Galaxy Map", icon: "fa-solid fa-satellite", resizable: !0 },
    position: { width: 480, height: 420 }
  }), re(a, "PARTS", { main: { template: `${t}/player-map-chooser.hbs` } }), a;
}
function aa(e, t) {
  var a;
  const { setting: n, title: s, icon: r } = yt[t];
  return a = class extends Vt() {
    constructor() {
      super(...arguments);
      re(this, "draft", null);
    }
    async _prepareContext(m) {
      var h;
      const g = await super._prepareContext(m), f = !!((h = game.user) != null && h.isGM && Be());
      return { ...g, canEdit: f, title: s, scale: t, ratings: f ? this.draft ?? an(t) : [] };
    }
    _onRender(m, g) {
      var _;
      super._onRender(m, g);
      const h = this.element.querySelector("[data-faction-ratings]");
      if (!h) return;
      const y = () => Array.from(h.querySelectorAll("[data-rating-label]"), (N) => ({
        id: N.dataset.ratingLabel,
        label: N.value
      }));
      (_ = h.querySelector("[data-add-rating]")) == null || _.addEventListener("click", () => {
        this.draft = [...y(), { id: Ce(t), label: "" }], this.render({ force: !0 });
      }), h.querySelectorAll("[data-remove-rating]").forEach((N) => {
        N.addEventListener("click", () => {
          this.draft = y().filter((G) => G.id !== N.dataset.removeRating), this.render({ force: !0 });
        });
      }), h.addEventListener("submit", async (N) => {
        var F;
        if (N.preventDefault(), !((F = game.user) != null && F.isGM) || !Be()) return;
        const G = h.querySelector("[data-rating-status]"), C = y().map(({ id: B, label: b }) => ({ id: B, label: b.trim() })), $ = C.map((B) => B.label.toLowerCase());
        if ($.includes("") || new Set($).size !== C.length) {
          G.textContent = "Enter a unique name for each rating.";
          return;
        }
        if (t === "prominence" && $.includes("unrated")) {
          G.textContent = "Unrated is reserved for factions without a prominence rating.";
          return;
        }
        const z = h.querySelector("fieldset");
        if (!z.disabled) {
          z.disabled = !0, G.textContent = "Saving…";
          try {
            await game.settings.set(he, n, { ratings: C }), this.draft = null, G.textContent = `${s} ratings saved.`;
          } catch (B) {
            G.textContent = `Could not save ${t} ratings.`, console.error(`Galaxy Map failed to save ${t} ratings`, B);
          } finally {
            z.disabled = !1;
          }
        }
      });
    }
  }, re(a, "DEFAULT_OPTIONS", {
    id: `galaxy-map-${t}-settings`,
    window: { title: `${s} Ratings`, icon: r, resizable: !0 },
    position: { width: 520, height: 480 }
  }), re(a, "PARTS", {
    main: { template: `${e}/faction-rating-settings.hbs`, scrollable: [""] }
  }), a;
}
function oa(e) {
  zi(e), e.querySelectorAll("[data-use-custom-marker]").forEach((_) => {
    const N = (_.closest("form") ?? e).querySelector("[data-custom-marker-field]"), G = (N == null ? void 0 : N.querySelector('[name="markerImage"]')) ?? null, C = (N == null ? void 0 : N.querySelectorAll("button")) ?? [], $ = () => {
      const z = _.checked;
      N == null || N.classList.toggle("is-disabled", !z), G && (G.disabled = !z), C.forEach((F) => {
        F.disabled = !z;
      }), !z && (G != null && G.value) && (G.value = "", G.dispatchEvent(new Event("input", { bubbles: !0 })), G.dispatchEvent(new Event("change", { bubbles: !0 })));
    };
    _.addEventListener("change", $), $();
  });
  const t = e.querySelector("[data-texture-upload-fields]"), n = e.querySelector('[name="planetTexture"]'), s = e.querySelector('[name="planetPreset"]'), r = e.querySelector('[name="planetShape"]'), a = e.querySelector('[name="planetFinish"]'), l = e.querySelector('[name="planetColor"]'), o = e.querySelector("[data-texture-guide]"), m = e.querySelector("[data-texture-guide-section]"), g = e.querySelectorAll("[data-texture-guide-preview]"), f = () => {
    if (!s || !r) return;
    const _ = hi(s.value, r.value);
    s.replaceChildren(...pi(r.value).map((N) => {
      const G = document.createElement("option");
      return G.value = N.value, G.textContent = N.label, G;
    })), s.value = _;
  }, h = () => {
    const _ = (s == null ? void 0 : s.value) === "custom", N = (s == null ? void 0 : s.value) === "none";
    return t && (t.hidden = !_), m && (m.hidden = !_), n && (n.required = _), r && (r.disabled = N), a && (a.disabled = N), l && (l.disabled = (s == null ? void 0 : s.value) !== "color"), _;
  }, y = () => {
    var N;
    if (!o) return;
    const _ = (N = n == null ? void 0 : n.value) == null ? void 0 : N.trim();
    _ ? o.dataset.hasTexture = "true" : delete o.dataset.hasTexture, g.forEach((G) => {
      G.onerror = _ ? () => {
        G.hidden = !0;
      } : null, G.hidden = !_, _ ? G.src = _ : G.removeAttribute("src");
    });
  };
  s == null || s.addEventListener("change", () => {
    !h() && (n != null && n.value) && (n.value = "", n.dispatchEvent(new Event("change", { bubbles: !0 })));
  }), n == null || n.addEventListener("change", y), r == null || r.addEventListener("change", () => {
    o && (o.dataset.shape = r.value), f(), h();
  }), f(), h(), y();
}
function ca(e) {
  const { notifyError: t, notifyInfo: n, requireGM: s, refreshOpenApps: r, closeOpenMap: a, getOpenMapViews: l } = e, o = (v) => foundry.utils.deepClone(v), m = (v) => game.socket.emit(Ae, { action: "refresh", mapId: v });
  function g() {
    return o(game.settings.get(he, Ft) ?? {});
  }
  async function f(v) {
    return s("save galaxy map data") && await game.settings.set(he, Ft, v ?? {}), v;
  }
  function h(v) {
    var T;
    const L = (T = game.settings.get(he, Ft)) == null ? void 0 : T[v];
    return L ? o(L) : null;
  }
  async function y(v, L, { refresh: T = !0 } = {}) {
    return v[L] = oe(v[L]), await f(v), T && r(L), m(L), v[L];
  }
  async function _(v = {}) {
    if (!s("create galaxy maps")) return null;
    const L = g(), T = oe(v);
    return L[T.id] = T, await f(L), r(T.id), o(T);
  }
  async function N(v, L = {}) {
    if (!s("update galaxy maps")) return null;
    const T = g();
    if (!T[v])
      return t(`Map "${v}" was not found.`), null;
    const M = oe(T[v]), k = oe({ ...L, id: v, navigation: L.navigation ?? M.navigation });
    if (jt(M.navigation, k.navigation)) {
      if (L.confirmedGridGeometry !== Ye(M.navigation.grid))
        return t("Confirm the geometry change in Edit Galaxy to reset its sectors."), null;
      k.navigation.sectors = {};
    }
    const O = new Map(M.systems.map((H) => [H.id, H.navigation])), Y = new Set((Array.isArray(L.systems) ? L.systems : []).filter((H) => H == null ? void 0 : H.navigation).map((H) => String(H.id)));
    for (const H of k.systems) {
      const ee = O.get(H.id);
      if (ee && (Y.has(H.id) || (H.navigation = ee), jt(ee, H.navigation)))
        return t("Confirm the geometry change in Edit System to reset its sectors."), null;
    }
    return T[v] = k, await f(T), r(v), o(k);
  }
  function G(v, L) {
    var M;
    const T = Ve({
      ...v,
      ...L.navigation,
      grid: { ...v.grid, ...(M = L.navigation) == null ? void 0 : M.grid },
      sectors: v.sectors
    });
    if (jt(v, T)) {
      if (L.confirmedGridGeometry !== Ye(v.grid))
        return t("The grid geometry changed. Reopen the editor before resetting sectors."), null;
      T.sectors = {};
    }
    return T;
  }
  let C = Promise.resolve();
  function $(v, L, T, M, k) {
    const O = C.then(() => z(v, L, T, M, k));
    return C = O.catch(() => {
    }), O;
  }
  async function z(v, L, T, M, k) {
    var ee;
    if (!s("edit map sectors")) return null;
    const O = g();
    if (!O[v]) return null;
    const Y = oe(O[v]), H = (ee = L ? Y.systems.find((ae) => ae.id === L) : Y) == null ? void 0 : ee.navigation;
    if (!(H != null && H.grid.enabled) || Ye(H.grid) !== T)
      return t("The grid changed. Select the sectors again."), null;
    for (const ae of M) {
      const fe = mn(ae);
      if (!fe || !pt(fe, H.grid)) continue;
      const me = be(fe);
      k ? H.sectors[me] = { ...H.sectors[me], ...k } : delete H.sectors[me];
    }
    return O[v] = Y, y(O, v);
  }
  async function F(v, L = {}) {
    const T = h(v);
    if (!s("update galaxy map metadata") || !T)
      return T || t(`Map "${v}" was not found.`), null;
    const M = G(Ve(T.navigation), L);
    return M ? N(v, {
      ...T,
      navigation: M,
      confirmedGridGeometry: L.confirmedGridGeometry,
      title: L.title,
      subtitle: L.subtitle,
      description: L.description,
      ...Gt({ ...T, ...L }),
      backgroundImage: L.backgroundImage,
      visibility: L.visibility,
      travelApprovalMode: L.travelApprovalMode
    }) : null;
  }
  async function B(v) {
    if (!s("delete galaxy maps")) return !1;
    const L = g();
    return L[v] ? (delete L[v], await f(L), a(v), r(), !0) : !1;
  }
  async function b(v) {
    if (!s("duplicate galaxy maps")) return null;
    const L = h(v);
    if (!L)
      return t(`Map "${v}" was not found.`), null;
    const T = oe({ ...L, id: Ce("map"), title: `${L.title} Copy` }), M = g();
    return M[T.id] = T, await f(M), r(T.id), o(T);
  }
  async function q(v, L = {}) {
    var Te;
    if (!s("save star systems")) return null;
    const T = g();
    if (!T[v])
      return t(`Map "${v}" was not found.`), null;
    const M = oe(T[v]), k = M.systems.find((xe) => xe.id === L.id);
    if (L.factionId && L.factionId !== (k == null ? void 0 : k.factionId) && !M.factions.some((xe) => xe.id === L.factionId))
      return t("Choose a faction on this galaxy map."), null;
    const O = L.objects ?? (k == null ? void 0 : k.objects) ?? [], Y = (k == null ? void 0 : k.primaryObjectId) || ((Te = O[0]) == null ? void 0 : Te.id), H = ["image", "sceneIds", "planetLocations", "journalId", "planetPreset", "planetShape", "planetFinish", "planetTexture", "planetColor"], ee = O.map((xe) => xe.id !== Y ? xe : Bn({
      ...xe,
      ...Object.fromEntries(H.filter((Me) => L[Me] !== void 0).map((Me) => [Me, L[Me]]))
    })), ae = G(Ve(k == null ? void 0 : k.navigation, !k), L);
    if (!ae) return null;
    const fe = Oi({ ...k, ...L, navigation: ae, objects: ee });
    k || Object.assign(fe, At(fe, M.navigation.grid));
    const me = M.systems.findIndex((xe) => xe.id === fe.id);
    return me >= 0 ? M.systems[me] = fe : M.systems.push(fe), T[v] = M, await y(T, v), o(fe);
  }
  async function j(v, L, T = {}) {
    var ae, fe, me;
    if (!s("save locations")) return null;
    const M = g(), k = M[v] ? oe(M[v]) : null, O = k == null ? void 0 : k.systems.find((Te) => Te.id === L);
    if (!k || !O) return null;
    const Y = O.objects.findIndex((Te) => Te.id === T.id), H = O.objects[Y], ee = Bn({ orbits: H == null ? void 0 : H.orbits, orbit: H == null ? void 0 : H.orbit, ...T });
    if (ee.orbit && !fn(O.objects, ee.id, ee.orbit))
      return t("Choose an orbit that exists in this system and does not depend on this location."), null;
    if (H != null && H.orbit || (ae = H == null ? void 0 : H.orbits) != null && ae.length) {
      const Te = ft(), xe = w(v, L), Me = Nt(O.objects).positions(xe.aspect, Te, xe.motion);
      H.orbit && !ee.orbit && Xt(ee, Me.get(ee.id)), H.orbit && ee.orbit && ee.orbit.epoch !== H.orbit.epoch && ee.orbit.centerId === H.orbit.centerId && ee.orbit.orbitId === H.orbit.orbitId && ee.orbit.angle === H.orbit.angle && (ee.orbit.angle = bi(H.orbit, Te, xe.motion));
      for (const ie of O.objects)
        ((fe = ie.orbit) == null ? void 0 : fe.centerId) === ee.id && !((me = ee.orbits) != null && me.some((pe) => pe.id === ie.orbit.orbitId)) && Xt(ie, Me.get(ie.id));
    }
    return !ee.orbit && (!H || H.x !== ee.x || H.y !== ee.y) && !(H != null && H.orbit) && Object.assign(ee, At(ee, O.navigation.grid)), Y >= 0 ? O.objects[Y] = ee : O.objects.push(ee), O.primaryObjectId || (O.primaryObjectId = ee.id), M[v] = k, await y(M, v), o(ee);
  }
  function w(v, L) {
    var T;
    for (const M of l(v)) {
      const k = (T = M.getOrbitGeometry) == null ? void 0 : T.call(M, L);
      if (k) return k;
    }
    return { aspect: gi, motion: !0 };
  }
  function E(v, L, T) {
    const M = L.objects.filter((H) => H.orbit && (H.id === T || H.orbit.centerId === T));
    if (!M.length) return;
    const { aspect: k, motion: O } = w(v, L.id), Y = Nt(L.objects).positions(k, ft(), O);
    for (const H of M) Xt(H, Y.get(H.id));
  }
  const U = (v, L, T) => {
    var M;
    for (const k of l(v)) (M = k.refreshPlanetLocations) == null || M.call(k, L, T);
  };
  async function Q(v, L, T, M = {}) {
    var fe;
    if (!s("place surface locations")) return null;
    const k = g(), O = k[v] ? oe(k[v]) : null, Y = (fe = O == null ? void 0 : O.systems.find((me) => me.id === L)) == null ? void 0 : fe.objects.find((me) => me.id === T);
    if (!O || !Y) return null;
    const H = String(M.sceneId || "");
    if (!Y.sceneIds.includes(H))
      return t("Only scenes linked to this object can be placed on its surface."), null;
    const ee = qi(M), ae = Y.planetLocations.findIndex((me) => me.sceneId === H && me.shape === ee.shape);
    return ae >= 0 && (ee.id = Y.planetLocations[ae].id), ae >= 0 ? Y.planetLocations[ae] = ee : Y.planetLocations.push(ee), k[v] = oe(O), await f(k), U(v, L, T), game.socket.emit(Ae, { action: "planet-locations", mapId: v, systemId: L, objectId: T }), o(ee);
  }
  async function X(v, L, T, M) {
    var ee;
    if (!s("remove surface locations")) return !1;
    const k = g(), O = k[v] ? oe(k[v]) : null, Y = (ee = O == null ? void 0 : O.systems.find((ae) => ae.id === L)) == null ? void 0 : ee.objects.find((ae) => ae.id === T);
    if (!O || !Y) return !1;
    const H = Y.planetLocations.length;
    return Y.planetLocations = Y.planetLocations.filter((ae) => ae.id !== M), Y.planetLocations.length === H ? !1 : (k[v] = oe(O), await f(k), U(v, L, T), game.socket.emit(Ae, { action: "planet-locations", mapId: v, systemId: L, objectId: T }), !0);
  }
  async function se(v, L, T, M) {
    var O, Y;
    if (!s("unlink scenes from locations")) return !1;
    const k = (Y = (O = h(v)) == null ? void 0 : O.systems.find((H) => H.id === L)) == null ? void 0 : Y.objects.find((H) => H.id === T);
    return k != null && k.sceneIds.includes(M) ? !!await j(v, L, { ...k, sceneIds: k.sceneIds.filter((H) => H !== M) }) : !1;
  }
  async function de(v, L, T) {
    var Y;
    if (!s("delete locations")) return !1;
    const M = g(), k = M[v] ? oe(M[v]) : null, O = k == null ? void 0 : k.systems.find((H) => H.id === L);
    return !k || !O ? !1 : (E(v, O, T), O.objects = O.objects.filter((H) => H.id !== T), O.primaryObjectId === T && (O.primaryObjectId = ((Y = O.objects[0]) == null ? void 0 : Y.id) ?? ""), k.currentLocation.objectId === T && (k.currentLocation.objectId = O.primaryObjectId), M[v] = k, await y(M, v), !0);
  }
  async function Se(v, L, T) {
    var ee;
    if (!s("move locations")) return null;
    const M = g(), k = M[v] ? oe(M[v]) : null, O = k == null ? void 0 : k.systems.find((ae) => ae.objects.some((fe) => fe.id === L)), Y = k == null ? void 0 : k.systems.find((ae) => ae.id === T), H = O == null ? void 0 : O.objects.find((ae) => ae.id === L);
    return !k || !O || !Y || !H ? null : (O.id !== Y.id && E(v, O, L), O.objects = O.objects.filter((ae) => ae.id !== L), Y.objects.push(H), O.primaryObjectId === L && (O.primaryObjectId = ((ee = O.objects[0]) == null ? void 0 : ee.id) ?? ""), Y.primaryObjectId || (Y.primaryObjectId = L), k.currentLocation.objectId === L && (k.currentLocation.systemId = Y.id), M[v] = k, await y(M, v), o(H));
  }
  async function ve(v, L, T) {
    if (!s("set the arrival object")) return null;
    const M = g(), k = M[v] ? oe(M[v]) : null, O = k == null ? void 0 : k.systems.find((Y) => Y.id === L);
    return !k || !(O != null && O.objects.some((Y) => Y.id === T)) ? null : (O.primaryObjectId = T, k.currentLocation.systemId === L && !k.currentLocation.objectId && (k.currentLocation.objectId = T), M[v] = k, await y(M, v), o(O));
  }
  async function je(v, L, T, M, k, O) {
    var fe;
    if (!s("place locations")) return null;
    const Y = g(), H = Y[v] ? oe(Y[v]) : null, ee = H == null ? void 0 : H.systems.find((me) => me.id === L), ae = ee == null ? void 0 : ee.objects.find((me) => me.id === T);
    if (!H || !ee || !ae) return null;
    if (O) {
      if (((fe = ae.orbit) == null ? void 0 : fe.centerId) !== O.centerId || ae.orbit.orbitId !== O.orbitId) return null;
      ae.orbit.angle = O.angle, ae.orbit.epoch = ft();
    } else
      ae.x = Ie(Re(M, ae.x), 0, 100), ae.y = Ie(Re(k, ae.y), 0, 100);
    return ae.orbit || Object.assign(ae, At(ae, Ve(ee.navigation).grid)), Y[v] = H, await y(Y, v), o(ae);
  }
  async function V(v, L, T, M) {
    var H;
    if (!s("change object visibility")) return null;
    const k = g(), O = k[v] ? oe(k[v]) : null, Y = (H = O == null ? void 0 : O.systems.find((ee) => ee.id === L)) == null ? void 0 : H.objects.find((ee) => ee.id === T);
    return !O || !Y ? null : (Y.visibility = ki.includes(M) ? M : "inherit", Y.visibility === "players" && ["undiscovered", "locked"].includes(Y.status) && (Y.status = "known"), k[v] = O, await y(k, v), o(Y));
  }
  async function we(v, L) {
    var k;
    if (!s("delete star systems")) return !1;
    const T = g(), M = T[v];
    if (!M) return !1;
    M.systems = M.systems.filter((O) => O.id !== L), M.routes = M.routes.filter((O) => O.fromSystemId !== L && O.toSystemId !== L), M.currentSystemId === L && (M.currentSystemId = ((k = M.systems[0]) == null ? void 0 : k.id) ?? "");
    for (const O of M.factions ?? []) O.headquartersSystemId === L && (O.headquartersSystemId = "");
    return await y(T, v), !0;
  }
  async function Je(v, L, T) {
    if (!s("pause travel")) return null;
    const M = g();
    return M[v] ? (M[v].currentLocation = { systemId: L, objectId: "", encounter: T }, M[v].currentSystemId = L, y(M, v)) : null;
  }
  async function De(v, L) {
    if (!s("set current location")) return null;
    const T = g(), M = T[v] ? oe(T[v]) : null, k = M == null ? void 0 : M.systems.find((O) => O.id === L);
    return !M || !k ? (t(`System "${L}" was not found.`), null) : ((M.currentLocation.encounter || M.currentLocation.systemId !== L) && (M.currentLocation = { systemId: L, objectId: k.primaryObjectId }), M.currentSystemId = L, T[v] = M, await y(T, v), o(k));
  }
  async function u(v, L, T) {
    if (!s("set current location")) return null;
    const M = g(), k = M[v] ? oe(M[v]) : null, O = k == null ? void 0 : k.systems.find((H) => H.id === L), Y = O == null ? void 0 : O.objects.find((H) => H.id === T);
    return !k || !O || !Y ? null : (k.currentSystemId = L, k.currentLocation = { systemId: L, objectId: T }, M[v] = k, await y(M, v), o(Y));
  }
  async function c(v, L = {}, T = "") {
    var ee;
    if (!s("save routes")) return null;
    const M = g(), k = M[v], O = T ? (ee = k == null ? void 0 : k.systems) == null ? void 0 : ee.find((ae) => ae.id === T) : k;
    if (!k || !O)
      return t(T ? `System "${T}" was not found.` : `Map "${v}" was not found.`), null;
    Array.isArray(O.routes) || (O.routes = []);
    const Y = yn(L);
    if (!Y.fromSystemId || !Y.toSystemId || Y.fromSystemId === Y.toSystemId)
      return t("Routes require two different systems."), null;
    const H = O.routes.findIndex((ae) => ae.id === Y.id);
    return H >= 0 ? O.routes[H] = Y : O.routes.push(Y), await y(M, v), o(Y);
  }
  async function p(v, L, T = "") {
    var Y;
    if (!s("delete routes")) return !1;
    const M = g(), k = M[v], O = T ? (Y = k == null ? void 0 : k.systems) == null ? void 0 : Y.find((H) => H.id === T) : k;
    return O ? (O.routes = (O.routes ?? []).filter((H) => H.id !== L), await y(M, v), !0) : !1;
  }
  async function P(v, L = {}) {
    var Y;
    if (!s("save factions")) return null;
    const T = g();
    if (!T[v])
      return t(`Map "${v}" was not found.`), null;
    const M = oe(T[v]), k = M.factions.findIndex((H) => H.id === L.id), O = $i({ ...M.factions[k], ...L });
    return O.parentFactionId && (O.parentFactionId === O.id || !M.factions.some((H) => H.id === O.parentFactionId && H.kind === "major")) ? (t("Choose a major faction on this galaxy map as the parent."), null) : O.headquartersSystemId && O.headquartersSystemId !== ((Y = M.factions[k]) == null ? void 0 : Y.headquartersSystemId) && !M.systems.some((H) => H.id === O.headquartersSystemId) ? (t("Choose a headquarters system on this galaxy map."), null) : (k >= 0 ? M.factions[k] = O : M.factions.push(O), T[v] = M, await y(T, v), o(O));
  }
  async function i(v, L) {
    if (!s("delete factions")) return !1;
    const T = g();
    if (!T[v]) return !1;
    const M = oe(T[v]);
    M.factions = M.factions.filter((k) => k.id !== L);
    for (const k of [M, ...M.systems])
      for (const O of Object.values(k.navigation.sectors))
        O.factionId === L && (O.factionId = "");
    for (const k of M.systems) {
      k.factionId === L && (k.factionId = "");
      for (const O of k.objects ?? []) O.factionId === L && (O.factionId = "");
    }
    return T[v] = M, await y(T, v), !0;
  }
  async function d(v, L, T, M, k = "") {
    var fe, me, Te, xe;
    if (!s(`${M ? "hide" : "reveal"} ${{ faction: "factions", system: "star systems", route: "routes" }[L]}`)) return null;
    const Y = g(), H = Y[v], ee = k ? (fe = H == null ? void 0 : H.systems) == null ? void 0 : fe.find((Me) => Me.id === k) : H, ae = L === "faction" ? (me = H == null ? void 0 : H.factions) == null ? void 0 : me.find((Me) => Me.id === T) : L === "system" ? (Te = H == null ? void 0 : H.systems) == null ? void 0 : Te.find((Me) => Me.id === T) : (xe = ee == null ? void 0 : ee.routes) == null ? void 0 : xe.find((Me) => Me.id === T);
    return !H || !ae ? (t(`${L[0].toUpperCase()}${L.slice(1)} "${T}" was not found.`), null) : (ae.visibility = M ? "gm" : "players", L === "system" && !M && ["undiscovered", "locked"].includes(ae.status) && (ae.status = "known"), await y(Y, v), o(ae));
  }
  async function x(v, L, T = !0) {
    const M = await d(v, "faction", L, T);
    return M && n(`${M.name} ${T ? "hidden from" : "visible to"} players.`), M;
  }
  async function S(v, L, { notify: T = !0 } = {}) {
    const M = await d(v, "system", L, !1);
    return M ? (T && W(v, M.id), n(`${M.name} revealed to players.`), M) : null;
  }
  async function I(v, L, T = !0) {
    const M = await d(v, "system", L, T);
    return M && n(`${M.name} ${T ? "hidden from" : "visible to"} players.`), M;
  }
  async function D(v, L, T = "") {
    const M = await d(v, "route", L, !1, T);
    return M && n("Route revealed to players."), M;
  }
  async function A(v, L, T = !0, M = "") {
    const k = await d(v, "route", L, T, M);
    return k && n(`Route ${T ? "hidden from" : "visible to"} players.`), k;
  }
  async function R(v, L, T, M) {
    var H;
    if (!s("move star systems")) return null;
    const k = g(), O = k[v], Y = (H = O == null ? void 0 : O.systems) == null ? void 0 : H.find((ee) => ee.id === L);
    return Y ? (Y.x = Ie(Re(T, Y.x), 0, 100), Y.y = Ie(Re(M, Y.y), 0, 100), Object.assign(Y, At(Y, Ve(O.navigation).grid)), await y(k, v, { refresh: !1 }), o(Y)) : (t(`System "${L}" was not found.`), null);
  }
  function W(v, L) {
    var M, k;
    if (!s("notify players about discoveries")) return;
    const T = (k = (M = h(v)) == null ? void 0 : M.systems) == null ? void 0 : k.find((O) => O.id === L);
    if (!T) {
      t(`System "${L}" was not found.`);
      return;
    }
    game.socket.emit(Ae, { action: "notify", mapId: v, systemId: L, message: `New System Discovered: ${T.name}` }), n(`Discovery notification sent: ${T.name}.`);
  }
  async function Z(v, { replace: L = !1 } = {}) {
    if (!s("import galaxy maps")) return null;
    const T = g();
    let M = oe(v);
    return T[M.id] && !L && (M = oe({ ...M, id: Ce("map"), title: `${M.title} Import` })), T[M.id] = M, await f(T), r(M.id), n(`Imported ${M.title}.`), o(M);
  }
  function ne(v) {
    if (!s("export galaxy maps")) return;
    const L = h(v);
    if (!L) {
      t(`Map "${v}" was not found.`);
      return;
    }
    dr(`${lr(L.title)}.json`, oe(L));
  }
  const te = () => Object.values(g()).map(oe), J = (v, L) => o(oe(h(v)).systems.find((T) => T.id === String(L)) ?? null);
  function le(v, L) {
    const T = oe(h(v));
    for (const M of T.systems) {
      const k = M.objects.find((O) => O.id === String(L));
      if (k) return { systemId: M.id, object: o(k) };
    }
    return null;
  }
  const ce = (v, L) => {
    const T = oe(h(v)).systems.find((M) => M.id === String(L));
    return [...new Set((T == null ? void 0 : T.objects.flatMap((M) => M.sceneIds)) ?? [])];
  }, ue = (v, L) => {
    var T;
    return [...((T = le(v, L)) == null ? void 0 : T.object.sceneIds) ?? []];
  };
  function Pe(v) {
    return te().flatMap((L) => L.systems.flatMap((T) => T.objects.filter((M) => M.sceneIds.includes(String(v))).map((M) => ({ mapId: L.id, mapTitle: L.title, systemId: T.id, systemName: T.name, object: o(M) }))));
  }
  function ge(v) {
    return te().flatMap((L) => L.systems.filter((T) => T.objects.some((M) => M.sceneIds.includes(String(v)))).map((T) => ({ mapId: L.id, mapTitle: L.title, system: o(T) })));
  }
  return {
    getMapStore: g,
    saveMapStore: f,
    getRawMap: h,
    createMap: _,
    updateMap: N,
    updateMapMetadata: F,
    deleteMap: B,
    duplicateMap: b,
    upsertSystem: q,
    upsertObject: j,
    savePlanetLocation: Q,
    removePlanetLocation: X,
    unlinkPlanetScene: se,
    deleteObject: de,
    moveObject: Se,
    setPrimaryObject: ve,
    saveObjectPosition: je,
    setObjectVisibility: V,
    deleteSystem: we,
    setCurrentSystem: De,
    setCurrentObject: u,
    setEncounter: Je,
    editSectors: $,
    upsertRoute: c,
    deleteRoute: p,
    upsertFaction: P,
    deleteFaction: i,
    hideFactionFromPlayers: x,
    saveSystemPosition: R,
    revealSystemToPlayers: S,
    hideSystemFromPlayers: I,
    revealRouteToPlayers: D,
    hideRouteFromPlayers: A,
    notifySystemDiscovered: W,
    importMapData: Z,
    exportMap: ne,
    getMaps: te,
    getSystem: J,
    getObject: le,
    getSceneIdsForSystem: ce,
    getSceneIdsForObject: ue,
    getObjectsForScene: Pe,
    getSystemsForScene: ge,
    updateOpenPlanetLocations: U
  };
}
function la(e, t) {
  return t.path.slice(1).map((n) => {
    const s = e.sectors[be(n)];
    return [(s == null ? void 0 : s.encounterChance) ?? 0, (s == null ? void 0 : s.pauseOnEncounter) ?? !1, (s == null ? void 0 : s.macroEnabled) ?? !1, (s == null ? void 0 : s.macroUuid) ?? ""];
  });
}
function da(e, t, n) {
  for (let s = n + 1; s < t.path.length; s++) {
    const r = e.sectors[be(t.path[s])];
    if (r != null && r.pauseOnEncounter && r.encounterChance > 0 && Math.random() * 100 < r.encounterChance) return s;
  }
  return 0;
}
function ti(e, t, n, s) {
  if (!n && !s) return t.points;
  const r = (o) => gt(t.path[o], e.grid), a = [n ? r(n) : t.points[0]];
  let l = 0;
  for (const o of t.points.slice(1, -1)) {
    const m = be(Et(o, e.grid));
    for (; l < t.path.length && be(t.path[l]) !== m; ) l++;
    if (s && l >= s) break;
    (!n || l >= n) && a.push(o);
  }
  return a.push(s ? r(s) : t.points.at(-1)), a;
}
async function ua(e, t, n, s, r, a = 0, l = 0) {
  const o = globalThis.fromUuid;
  for (let m = a + 1; m <= (l || t.path.length - 1); m++) {
    const g = t.path[m], f = be(g), h = e.sectors[f];
    if (h && h.macroEnabled && h.macroUuid)
      try {
        const y = await (o == null ? void 0 : o(h.macroUuid));
        if ((y == null ? void 0 : y.documentName) !== "Macro") throw new Error("Missing Macro");
        await y.execute({ galaxyNavigation: {
          ...n,
          q: g.q,
          r: g.r,
          stepIndex: m,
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
      } catch (y) {
        console.warn("Galaxy Map | Sector macro failed", y), r(`The macro for sector ${f} could not run.`);
      }
  }
  t.hex && !l && s(`Journey complete · ${Pt(t)}`);
}
function fa(e) {
  const {
    getRawMap: t,
    setCurrentSystem: n,
    setCurrentObject: s,
    getOpenMapViews: r,
    getAppHtml: a,
    notifyInfo: l,
    notifyError: o,
    getActiveUsers: m,
    getPrimaryGM: g,
    isPrimaryGM: f
  } = e, h = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map(), G = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set();
  function $(i, d, x, S, I) {
    const D = t(i);
    if (!D) return null;
    const A = oe(D);
    if (I) {
      const W = A.currentLocation.encounter;
      if ((W == null ? void 0 : W.requestId) !== I.requestId || W.step !== I.step || A.currentLocation.systemId !== d) return null;
      A.currentSystemId = d || W.origin, A.currentLocation = { systemId: A.currentSystemId, objectId: d ? W.origin : "" };
    }
    const R = Or(A, d, x, S);
    return R ? { ...R, map: A } : null;
  }
  function z(i, d, x) {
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
    const x = i.owner.routes.find((S) => Wi(S, i.from.id, i.to.id) && (!d || S.visibility === "players"));
    return x ? { routeId: x.id } : { strategy: "direct", profileId: "default" };
  }
  function B(i, d, x, S) {
    const I = $(i, d, x, !0);
    if (!I)
      return o("The origin or travel destination is unavailable."), null;
    if (!g())
      return o("A GM must be online to approve player travel."), null;
    const D = S ?? F(I, !0);
    let A = "No route is available to that destination.";
    const R = xt(I.owner, I.from, I.to, D, {
      ...I,
      onUnavailable: (Z) => {
        A = Z;
      }
    });
    if (!R)
      return o(A), null;
    const W = {
      action: "travel-request",
      requestId: Ce("travel"),
      mapId: i,
      ...z(I, d, !0),
      requesterId: game.user.id,
      course: D,
      quote: dt(R)
    };
    return game.socket.emit(Ae, W), l(`Travel request sent: ${W.fromName} to ${W.toName}.`), W;
  }
  function b(i, d, x) {
    return B(i, "", d, x);
  }
  function q(i, d, x, S) {
    return B(i, d, x, S);
  }
  function j(i, d) {
    var A, R;
    if (!d) return;
    N.set(i, d);
    const x = (A = _.get(i)) == null ? void 0 : A.root;
    if (!x) return;
    const S = x.querySelector("[data-travel-progress-count]"), I = x.querySelector("[data-travel-progress-pending]"), D = x.querySelector("[data-travel-progress-bar]");
    S && (S.textContent = `${d.acceptedCount} of ${d.requiredApprovals} approvals`), I && (I.textContent = (R = d.pendingNames) != null && R.length ? `Waiting for: ${d.pendingNames.join(", ")}` : "All votes received"), D && (D.style.width = `${Math.min(100, d.acceptedCount / Math.max(1, d.requiredApprovals) * 100)}%`);
  }
  function w(i) {
    var A, R, W, Z, ne;
    if (!(i != null && i.requestId) || i.requesterId === ((A = game.user) == null ? void 0 : A.id) || !((W = i.voterIds) != null && W.includes((R = game.user) == null ? void 0 : R.id)) || y.has(i.requestId)) return;
    y.add(i.requestId);
    let d = !1, x = !1, S = null;
    const I = (te) => {
      if (d) return;
      d = !0;
      const J = {
        action: "travel-vote",
        requestId: i.requestId,
        mapId: i.mapId,
        userId: game.user.id,
        userName: game.user.name,
        accepted: te
      };
      game.socket.emit(Ae, J), u(J);
    }, D = ((Z = ln.find((te) => te.value === i.approvalMode)) == null ? void 0 : Z.label) ?? "Unanimous agreement";
    S = new Dialog({
      title: "Travel Request",
      content: `<section class="gmf-travel-request">
        <p><strong>${Ee(i.requesterName)}</strong> wants to travel on <strong>${Ee(i.mapTitle)}</strong>.</p>
        <p>${Ee(i.fromName)} &rarr; ${Ee(i.toName)}</p>
        <p class="gmf-travel-request__meta">${Ee((f() ? (ne = h.get(i.requestId)) == null ? void 0 : ne.fullEstimate : null) ?? i.estimate)}
          ${i.systemId && i.hex ? " · Uses saved orbit positions" : ""}
          ${i.hex ? f() ? " · GM calculation" : " · Known sectors" : ""}</p>
        <p class="gmf-travel-request__mode"><i class="fa-solid fa-users"></i> ${Ee(D)}</p>
        <div class="gmf-travel-progress" data-travel-progress aria-live="polite">
          <div class="gmf-travel-progress__bar"><span data-travel-progress-bar></span></div>
          <strong data-travel-progress-count>Waiting for vote status…</strong><span data-travel-progress-pending></span>
        </div></section>`,
      render: (te) => {
        const J = Gi(te), le = _.get(i.requestId);
        le && (le.root = J), j(i.requestId, N.get(i.requestId));
      },
      buttons: {
        accept: { icon: '<i class="fa-solid fa-check"></i>', label: "Accept", callback: () => I(!0) },
        decline: { icon: '<i class="fa-solid fa-xmark"></i>', label: "Decline", callback: () => I(!1) }
      },
      default: "accept",
      close: () => {
        _.delete(i.requestId), x || I(!1);
      }
    }, { classes: ["galaxy-map", "gmf-crud-dialog"], width: 420, height: Math.max(320, Math.min(440, window.innerHeight - 80)) }), _.set(i.requestId, { root: null, resolve: () => {
      x = !0, d = !0, S == null || S.close();
    } }), S.render(!0);
  }
  const E = (i) => {
    var d;
    return !!(i != null && i.coordinatorId && i.coordinatorId === ((d = g()) == null ? void 0 : d.id));
  };
  function U(i) {
    const d = Dn(i);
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
    const d = U(i);
    return j(i.requestId, d), game.socket.emit(Ae, d), d;
  }
  function X(i) {
    var x, S, I;
    if (!(i != null && i.requestId) || !E(i)) return;
    const d = N.get(i.requestId);
    if (j(i.requestId, i), i.requesterId === ((x = game.user) == null ? void 0 : x.id) && (!d || d.acceptedCount !== i.acceptedCount || d.declinedCount !== i.declinedCount)) {
      const D = (S = i.pendingNames) != null && S.length ? ` Waiting for ${i.pendingNames.join(", ")}.` : "";
      (I = ui.notifications) == null || I.info(`Travel vote: ${i.acceptedCount}/${i.requiredApprovals} approvals.${D}`);
    }
  }
  function se(i) {
    return !i || typeof i != "object" || i.routeId !== void 0 && (typeof i.routeId != "string" || i.routeId.length > 200) || i.profileId !== void 0 && (typeof i.profileId != "string" || i.profileId.length > 80) || i.strategy !== void 0 && !["direct", "shortest", "fuel", "fastest"].includes(i.strategy) ? null : { routeId: i.routeId, profileId: i.profileId, strategy: i.strategy, waypoints: i.waypoints };
  }
  function de(i, d, x, S, I, D) {
    const A = $(i, d, x, I, D);
    if (!A || !S.routeId && !A.owner.navigation.grid.enabled) return null;
    const R = xt(A.owner, A.from, A.to, S, A);
    if (!R) return null;
    const W = d ? A.owner.objects : void 0, Z = I && R.hex ? xt(A.owner, A.from, A.to, S, {
      objects: W,
      approvedPath: S.routeId ? void 0 : R.path
    }) : R;
    if (!Z || Z.path.length !== R.path.length || Z.path.some((le, ce) => le.q !== R.path[ce].q || le.r !== R.path[ce].r)) return null;
    const ne = A.owner.navigation, te = JSON.stringify([
      A.from.id,
      A.from.visibility,
      A.to.visibility,
      A.to.primaryObjectId,
      A.map.travelApprovalMode,
      dt(R),
      dt(Z),
      Z.hex ? Ye(ne.grid) : "",
      Z.points,
      la(ne, Z)
    ]), J = JSON.stringify([Ye(ne.grid), Z.path.map(be), Z.points]);
    return D && (D.itinerary !== J || !Z.path[D.step]) ? null : { scope: A, publicQuote: R, actual: Z, navigation: ne, snapshot: te, itinerary: J };
  }
  function Se(i) {
    if (!f() || typeof (i == null ? void 0 : i.requestId) != "string" || !i.requestId || i.requestId.length > 80 || h.has(i.requestId) || G.has(i.requestId)) return null;
    const d = m().find((k) => k.id === i.requesterId && !k.isGM);
    if (!d || typeof i.mapId != "string") return null;
    const x = i.travelScope === "object" ? i.systemId : "";
    if (i.travelScope === "object" && (typeof x != "string" || !x)) return null;
    const S = x ? i.toObjectId : i.toSystemId, I = x ? i.fromObjectId : i.fromSystemId, D = se(i.course), A = D && de(i.mapId, x, S, D, !0), R = C.has(i.mapId) || [...h.values()].some((k) => k.mapId === i.mapId), W = A && A.scope.from.id === I && dt(A.publicQuote) !== i.quote;
    if (R || !A || A.scope.from.id !== I || W)
      return De(
        { requestId: i.requestId, mapId: i.mapId },
        { reason: R ? "Another journey is already pending on this map." : W ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." }
      ), null;
    const { scope: Z, publicQuote: ne, actual: te, snapshot: J } = A, le = Ns(m(), d.id, g(), Z.map.travelApprovalMode), ce = {
      action: "travel-ballot",
      requestId: i.requestId,
      mapId: Z.map.id,
      mapTitle: Z.map.title,
      ...z(Z, x, !0),
      requesterId: d.id,
      requesterName: d.name,
      coordinatorId: game.user.id,
      estimate: Pt(ne),
      fullEstimate: Pt(te),
      hex: te.hex,
      ...le,
      accepted: /* @__PURE__ */ new Set(),
      declined: /* @__PURE__ */ new Set(),
      course: D,
      snapshot: J,
      player: !0,
      timeoutId: globalThis.setTimeout(() => {
        const k = h.get(i.requestId);
        k && De(k, { reason: "Travel request timed out." });
      }, Zs)
    };
    h.set(ce.requestId, ce), Q(ce);
    const { fullEstimate: ue, snapshot: Pe, timeoutId: ge, accepted: v, declined: L, course: T, ...M } = ce;
    return M;
  }
  function ve(i) {
    var A;
    const d = oe(t(i.mapId)), x = i.travelScope === "object", S = x ? d.systems.find((R) => R.id === i.systemId) : null, I = x ? S == null ? void 0 : S.objects.find((R) => R.id === i.fromObjectId) : d.systems.find((R) => R.id === i.fromSystemId), D = x ? S == null ? void 0 : S.objects.find((R) => R.id === i.toObjectId) : d.systems.find((R) => R.id === i.toSystemId);
    if (!(!I || !D) && !((i.stopping || i.resuming) && (!Array.isArray(i.points) || i.points.length < 2 || !i.points.every((R) => Number.isFinite(R == null ? void 0 : R.x) && Number.isFinite(R == null ? void 0 : R.y))))) {
      try {
        (A = e.onAnimation) == null || A.call(e, i);
      } catch (R) {
        console.warn("Galaxy Map | Immersive animation failed", R);
      }
      r(i.mapId).forEach((R) => {
        var Z;
        const W = a(R);
        if (W) {
          if (x) {
            if (R.activeSystemId !== S.id) return;
            R.selectedObjectId = D.id;
          } else {
            if (R.activeSystemId) return;
            R.selectedSystemId = D.id;
          }
          R.selectedRouteId = null, !(R.playerMode && (d.visibility !== "players" || x && S.visibility !== "players" || (x ? [I, D].some((ne) => _t(S, ne) !== "players") : [I, D].some((ne) => ne.visibility !== "players")))) && ((Z = R._animateShipTravel) == null || Z.call(
            R,
            i.resuming ? i.points[0] : I,
            i.stopping ? i.points.at(-1) : D,
            W,
            i.points
          ));
        }
      });
    }
  }
  function je(i) {
    var d;
    h.delete(i.requestId), i.timeoutId && globalThis.clearTimeout(i.timeoutId), y.delete(i.requestId), (d = _.get(i.requestId)) == null || d.resolve(), _.delete(i.requestId), N.delete(i.requestId);
  }
  async function V(i) {
    var D, A, R;
    const d = i.systemId || "", x = d ? i.toObjectId : i.toSystemId, S = () => de(i.mapId, d, x, i.course, i.player, i.resume), I = S();
    if (C.has(i.mapId) || G.has(i.requestId) || !I || I.snapshot !== i.snapshot) {
      De(i, { reason: "That route changed or is no longer available. Choose a route and try again." });
      return;
    }
    C.add(i.mapId), G.add(i.requestId), je(i);
    try {
      const W = ((D = i.resume) == null ? void 0 : D.step) ?? 0, Z = da(I.navigation, I.actual, W), ne = {
        resuming: !!W,
        stopping: !!Z,
        action: "travel-animation",
        requestId: i.requestId,
        mapId: i.mapId,
        ...z(I.scope, d, i.player),
        coordinatorId: game.user.id,
        routeId: i.course.routeId,
        points: ti(I.navigation, I.actual, W, Z)
      }, te = i.player ? I.publicQuote : (A = de(i.mapId, d, x, i.course, !0, i.resume)) == null ? void 0 : A.publicQuote;
      te && te.path.length === I.actual.path.length && te.path.every((ge, v) => be(ge) === be(I.actual.path[v])) && game.socket.emit(Ae, {
        ...ne,
        ...z(I.scope, d, !0),
        points: ti(I.navigation, te, W, Z)
      }), ve(ne), await new Promise((ge) => globalThis.setTimeout(ge, Dt));
      const J = S();
      if (!J || J.snapshot !== i.snapshot || !f()) {
        const ge = J && dt(I.publicQuote) !== dt(J.publicQuote);
        De(i, { reason: ge ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." });
        return;
      }
      const le = ((R = i.resume) == null ? void 0 : R.requestId) ?? i.requestId, ce = J.scope.from.id, ue = J.actual.path[Z];
      if (!(Z ? await e.setEncounter(i.mapId, d, {
        ...ue,
        ...gt(ue, J.navigation.grid),
        origin: ce,
        destination: x,
        step: Z,
        requestId: le,
        course: i.course,
        player: i.player,
        itinerary: J.itinerary
      }) : i.travelScope === "object" ? await s(i.mapId, d, x) : await n(i.mapId, x))) throw new Error("Could not save the party location");
      i.player && game.socket.emit(Ae, { ...ne, points: void 0, action: "travel-approved" }), l(Z ? "Encounter! Travel paused. Choose Continue travel when ready." : `Arrived at ${i.toName}.`), await ua(J.navigation, J.actual, {
        mapId: i.mapId,
        systemId: d,
        requestId: le,
        origin: ce,
        destination: x
      }, l, o, W, Z);
    } catch (W) {
      console.error("Galaxy Map | Travel failed", W), De(i, { reason: "Travel could not be completed." });
    } finally {
      C.delete(i.mapId);
    }
  }
  function we(i) {
    if (!f()) return o("The primary GM can continue travel.");
    if (C.has(i)) return o("The current travel step is still running.");
    const d = oe(t(i) ?? {}), { systemId: x, encounter: S } = d.currentLocation;
    if (!S) return;
    const I = se(S.course), D = I && de(i, x, S.destination, I, S.player, S);
    return D ? V({
      mapId: i,
      requestId: Ce("travel"),
      ...z(D.scope, x, S.player),
      course: I,
      snapshot: D.snapshot,
      player: S.player,
      resume: S
    }) : o("The course changed or is blocked. Restore it or set a new party location.");
  }
  function Je(i, d, x, S) {
    if (!f()) {
      o("The primary GM coordinates travel on this map.");
      return;
    }
    if (C.has(i) || [...h.values()].some((R) => R.mapId === i)) {
      o("Another journey is already pending on this map.");
      return;
    }
    const I = $(i, d, x, !1);
    if (!I) {
      o("The origin or travel destination is unavailable.");
      return;
    }
    const D = S ?? F(I, !1), A = de(i, d, x, D, !1);
    if (!A) {
      o("No available course to that destination.");
      return;
    }
    return V({
      mapId: i,
      requestId: Ce("travel"),
      ...z(I, d, !1),
      course: D,
      snapshot: A.snapshot,
      player: !1
    });
  }
  function De(i, { voterName: d = "", reason: x = "" } = {}) {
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
    i.player !== !1 && game.socket.emit(Ae, I), l(`Travel cancelled: ${S}`);
  }
  function u(i) {
    if (!f() || !(i != null && i.requestId)) return;
    const d = h.get(i.requestId);
    if (!d || !d.voterIds.includes(i.userId) || d.accepted.has(i.userId) || d.declined.has(i.userId)) return;
    i.accepted ? d.accepted.add(i.userId) : d.declined.add(i.userId);
    const x = Dn(d);
    Q(d), x.outcome === "approved" ? V(d) : x.outcome === "declined" && De(d, {
      voterName: i.userName,
      reason: d.approvalMode === "unanimous" ? `${i.userName || "A participant"} declined the unanimous request.` : "The remaining votes cannot reach a majority."
    });
  }
  function c(i) {
    var d;
    i.requestId && y.delete(i.requestId), (d = _.get(i.requestId)) == null || d.resolve(), _.delete(i.requestId), N.delete(i.requestId);
  }
  function p(i) {
    var d, x;
    !E(i) || i.coordinatorId === ((d = game.user) == null ? void 0 : d.id) || (c(i), (x = ui.notifications) == null || x.info(i.stopping ? "Encounter! Travel paused." : `Travel approved: ${i.fromName} to ${i.toName}.`));
  }
  function P(i) {
    var d, x;
    !E(i) || i.coordinatorId === ((d = game.user) == null ? void 0 : d.id) || (c(i), (x = ui.notifications) == null || x.warn(`Travel cancelled: ${i.reason || `${i.voterName || "A participant"} declined.`}`));
  }
  return {
    requestTravelToSystem: b,
    requestTravelToObject: q,
    initiateGMTravel: Je,
    continueTravel: we,
    promptForTravelRequest: w,
    isPrimaryGMMessage: E,
    handleTravelProgress: X,
    trackTravelRequest: Se,
    animateTravelOnOpenMaps: ve,
    handleTravelVote: u,
    handleTravelApproved: p,
    handleTravelDeclined: P
  };
}
function ma(e) {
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
let ye = null, ut = null;
function ni(e) {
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
function Sn(e = "change galaxy maps") {
  var t;
  return (t = game.user) != null && t.isGM ? !0 : (Xe(`Only a GM can ${e}.`), !1);
}
function Qi() {
  return game.users.filter((e) => e.active);
}
function es() {
  return Qi().filter((e) => e.isGM).sort((e, t) => String(e.id).localeCompare(String(t.id)))[0] ?? null;
}
function ts() {
  var e, t;
  return !!((e = game.user) != null && e.isGM && ((t = es()) == null ? void 0 : t.id) === game.user.id);
}
const {
  getMapStore: ii,
  saveMapStore: si,
  getRawMap: bt,
  createMap: ns,
  updateMap: pa,
  updateMapMetadata: is,
  deleteMap: ss,
  duplicateMap: rs,
  upsertSystem: as,
  upsertObject: os,
  savePlanetLocation: cs,
  removePlanetLocation: ls,
  unlinkPlanetScene: ds,
  deleteObject: vn,
  moveObject: ha,
  setPrimaryObject: ga,
  saveObjectPosition: us,
  setObjectVisibility: fs,
  deleteSystem: In,
  setCurrentSystem: wn,
  setCurrentObject: xn,
  setEncounter: ya,
  editSectors: ba,
  upsertRoute: ms,
  deleteRoute: Mn,
  upsertFaction: ps,
  deleteFaction: En,
  hideFactionFromPlayers: hs,
  saveSystemPosition: gs,
  revealSystemToPlayers: ys,
  hideSystemFromPlayers: Ln,
  revealRouteToPlayers: bs,
  hideRouteFromPlayers: Pn,
  importMapData: Ss,
  exportMap: Tn,
  getMaps: kt,
  getSystem: Sa,
  getObject: va,
  getSceneIdsForSystem: Ia,
  getSceneIdsForObject: wa,
  getObjectsForScene: xa,
  getSystemsForScene: Ma,
  updateOpenPlanetLocations: Ea
} = ca({ notifyError: Xe, notifyInfo: ct, requireGM: Sn, refreshOpenApps: Mt, closeOpenMap: Oa, getOpenMapViews: Yt });
function vs(e) {
  var n;
  const t = Is(e);
  return ((n = t == null ? void 0 : t.closest) == null ? void 0 : n.call(t, ".window-app, .application, .app")) ?? t;
}
function La(e) {
  return e.map((t) => {
    var r, a;
    const n = vs(t);
    if (!n) return null;
    const s = Number.parseInt(((a = (r = globalThis.getComputedStyle) == null ? void 0 : r.call(globalThis, n)) == null ? void 0 : a.zIndex) ?? "", 10);
    return { app: t, zIndex: n.style.zIndex || (Number.isFinite(s) ? String(s) : "") };
  }).filter(Boolean);
}
function Kt(e) {
  for (const t of e) {
    const n = vs(t.app);
    !(n != null && n.isConnected) || !t.zIndex || (n.style.zIndex = t.zIndex);
  }
}
async function Mt(e = null) {
  var a;
  qt.refresh(e);
  const t = [...ot.entries()].filter(([l, o]) => (o == null ? void 0 : o.rendered) && (!e || l === e)).map(([, l]) => l);
  ye != null && ye.rendered && (!e || ye.mapId === e) && t.push(ye);
  const n = [He != null && He.rendered ? He : null, ...t].filter(Boolean), s = La(n), r = n.map((l) => Promise.resolve(l.render({ force: !0 })));
  Kt(s), await Promise.allSettled(r), Kt(s), (a = globalThis.requestAnimationFrame) == null || a.call(globalThis, () => Kt(s));
}
function Yt(e) {
  const t = [...ot.values()];
  return ye && t.push(ye), t.filter((n) => (n == null ? void 0 : n.rendered) && n.mapId === e);
}
function Is(e) {
  return e.element ?? null;
}
const {
  requestTravelToSystem: _n,
  requestTravelToObject: kn,
  initiateGMTravel: ws,
  continueTravel: xs,
  promptForTravelRequest: ri,
  isPrimaryGMMessage: Pa,
  handleTravelProgress: Ta,
  trackTravelRequest: _a,
  animateTravelOnOpenMaps: ka,
  handleTravelVote: qa,
  handleTravelApproved: Ca,
  handleTravelDeclined: Aa
} = fa({
  onAnimation: (e) => qt.travel(e),
  getRawMap: bt,
  setCurrentSystem: wn,
  setCurrentObject: xn,
  setEncounter: ya,
  getOpenMapViews: Yt,
  getAppHtml: Is,
  notifyInfo: ct,
  notifyError: Xe,
  getActiveUsers: Qi,
  getPrimaryGM: es,
  isPrimaryGM: ts
});
function Oa(e) {
  const t = ot.get(e);
  t && t.close(), (ye == null ? void 0 : ye.mapId) === e && ye.close();
}
function We(e, t = {}) {
  var o;
  const n = bt(e);
  if (!n)
    return Xe(`Map "${e}" was not found.`), null;
  const s = !((o = game.user) != null && o.isGM) || t.playerMode === !0;
  if (s && n.visibility !== "players" && !t.broadcast)
    return Xe("That galaxy map is not visible to players."), null;
  const r = s ? `player:${e}` : e, a = s && (ye == null ? void 0 : ye.mapId) === e ? ye : ot.get(r);
  if (a != null && a.rendered)
    return a.bringToFront(), a;
  const l = new Da({ mapId: e, playerMode: s });
  return s ? ye = l : ot.set(r, l), l.render({ force: !0 }), l;
}
async function $a(e, t, n = {}) {
  var r;
  if (!e || !t) return !1;
  const s = We(e, {
    playerMode: n.playerMode ?? !((r = game.user) != null && r.isGM),
    broadcast: n.broadcast === !0
  });
  return s != null && s.focusSystem ? s.focusSystem(t, n) : !1;
}
async function Ms(e, t = {}, n = {}) {
  var l, o;
  const s = String(t.systemId || ""), r = String(t.objectId || "");
  if (!e || !s) return !1;
  const a = We(e, { playerMode: n.playerMode ?? !((l = game.user) != null && l.isGM), broadcast: n.broadcast === !0 });
  return a ? r && a.focusLocation ? a.focusLocation(s, r, n) : (o = a.focusSystem) == null ? void 0 : o.call(a, s, n) : !1;
}
function Fa(e, t = "") {
  var s;
  let n = !1;
  for (const r of Yt(e))
    n = ((s = r.clearSystemFocus) == null ? void 0 : s.call(r, t)) || n;
  return n;
}
function qn() {
  return Sn("open the map manager") ? (He || (He = new ja()), He.render({ force: !0 }), He) : null;
}
function Cn() {
  const e = Es();
  return e.length ? e.length === 1 ? We(e[0].id, { playerMode: !0 }) : (ut || (ut = new Na()), ut.render({ force: !0 }), ut) : (ct("No galaxy map is currently visible to players."), null);
}
function Es() {
  return kt().filter((e) => e.visibility === "players").sort((e, t) => e.title.localeCompare(t.title));
}
function Ra() {
  var t;
  const e = kt().sort((n, s) => n.title.localeCompare(s.title));
  return (t = game.user) != null && t.isGM ? e.length === 1 ? We(e[0].id) : qn() : Cn();
}
function Ls(e) {
  if (Sn("broadcast galaxy maps")) {
    if (!bt(e)) {
      Xe(`Map "${e}" was not found.`);
      return;
    }
    game.socket.emit(Ae, { action: "open", mapId: e }), ct("Map broadcast sent to players.");
  }
}
const ja = fr({
  templateRoot: $e,
  getMaps: kt,
  prepareMapForManager: Qr,
  getRawMap: bt,
  importMapData: Ss,
  exportMap: Tn,
  duplicateMap: rs,
  deleteMap: ss,
  createMap: ns,
  deleteSystem: In,
  deleteObject: vn,
  deleteRoute: Mn,
  deleteFaction: En,
  openMap: We,
  showMapToPlayers: Ls,
  hideSystemFromPlayers: Ln,
  hideRouteFromPlayers: Pn,
  hideFactionFromPlayers: hs,
  notifyError: Xe,
  clearManagerApp: (e) => {
    He === e && (He = null);
  }
}), Na = ra({
  templateRoot: $e,
  getVisibleMaps: Es,
  openMap: We,
  clearChooser: (e) => {
    ut === e && (ut = null);
  }
}), qt = $s({
  getRawMap: bt,
  getMaps: kt,
  openMap: We,
  focusLocation: Ms,
  notifyError: Xe,
  initiateGMTravel: ws,
  continueTravel: xs,
  requestTravelToObject: kn,
  requestTravelToSystem: _n,
  closeDetails: async (e) => {
    for (const t of Yt(e)) t.planetSystemId && await t.close();
  }
}), Da = sa({
  immersive: qt,
  templateRoot: $e,
  getRawMap: bt,
  prepareMapForDisplay: Kr,
  upsertSystem: as,
  upsertObject: os,
  upsertRoute: ms,
  editSectors: ba,
  upsertFaction: ps,
  updateMapMetadata: is,
  deleteFaction: En,
  getTextureGuideMarkup: ma,
  activateObjectEditorControls: oa,
  revealSystemToPlayers: ys,
  revealRouteToPlayers: bs,
  hideSystemFromPlayers: Ln,
  setObjectVisibility: fs,
  hideRouteFromPlayers: Pn,
  deleteSystem: In,
  deleteObject: vn,
  deleteRoute: Mn,
  setCurrentSystem: wn,
  setCurrentObject: xn,
  requestTravelToSystem: _n,
  requestTravelToObject: kn,
  initiateGMTravel: ws,
  continueTravel: xs,
  exportMap: Tn,
  notifyInfo: ct,
  notifyError: Xe,
  saveSystemPosition: gs,
  saveObjectPosition: us,
  savePlanetLocation: cs,
  removePlanetLocation: ls,
  unlinkPlanetScene: ds,
  clearMapView: (e) => {
    e.playerMode && ye === e && (ye = null);
    for (const [t, n] of ot.entries())
      n === e && ot.delete(t);
  }
});
function Ga() {
  const e = game.modules.get("holosuite-core"), t = e != null && e.active ? e.api : null;
  return t != null && t.registerApp ? (t.registerApp({
    brandingInApp: !0,
    id: he,
    title: "Galaxy Map",
    icon: "fa-solid fa-route",
    premium: !1,
    description: "Open cinematic campaign maps and navigation charts.",
    open: () => {
      var n;
      return (n = game.user) != null && n.isGM ? qn() : Cn();
    }
  }), !0) : !1;
}
Hooks.once("init", async () => {
  game.settings.register(he, ai, {
    name: "Enable Factions",
    hint: "Show faction controls, ratings, and territories on galaxy maps. Turning this off keeps existing faction data.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    requiresReload: !0,
    onChange: () => Mt()
  });
  for (const e of ["reputation", "prominence"]) {
    const { setting: t, title: n, icon: s, labelsSetting: r, percentagesSetting: a } = yt[e];
    for (const [l, o, m] of [[r, "Labels", !0], [a, "Percentages", !1]])
      game.settings.register(he, l, {
        name: `Show ${n} ${o}`,
        hint: m ? `Show the named rating in the ${n} tab.` : `Show a bar and numeric percentage in the ${n} tab.`,
        scope: "world",
        config: Be(),
        type: Boolean,
        default: m,
        onChange: () => Mt()
      });
    game.settings.register(he, t, {
      scope: "world",
      config: !1,
      type: Object,
      default: { ratings: Di(e) },
      onChange: () => Mt()
    }), Be() && game.settings.registerMenu(he, `faction${n}`, {
      name: `Faction ${n}`,
      label: `Edit ${n} Ratings`,
      hint: `Rename, add, or remove the ${e} ratings available on galaxy maps in this world.`,
      icon: s,
      type: aa($e, e),
      restricted: !0
    });
  }
  game.settings.register(he, Ft, {
    onChange: () => qt.refresh(),
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(he, Rt, {
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(he, Qt, {
    scope: "world",
    config: !1,
    type: Boolean,
    default: !1
  }), Handlebars.registerHelper("gmfEq", (e, t) => e === t), Handlebars.registerHelper("gmfJson", (e) => JSON.stringify(e, null, 2)), Handlebars.registerHelper("gmfPercent", (e) => `${Number(e).toFixed(3)}%`), Handlebars.registerHelper("gmfFallback", (e, t) => e || t), Hooks.on("renderDialog", (e, t) => {
    var r, a;
    const n = Gi(t), s = ((r = n == null ? void 0 : n.closest) == null ? void 0 : r.call(n, ".window-app, .application, .app")) ?? n;
    (a = s == null ? void 0 : s.classList) != null && a.contains("galaxy-map") && cr(e, t);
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
  qt.install(), game.galaxyMap = {
    openMap: We,
    focusSystem: $a,
    focusLocation: Ms,
    clearSystemFocus: Fa,
    openMapManager: qn,
    openGalaxyMapFromSceneControls: Ra,
    openPlayerMapChooser: Cn,
    createMap: ns,
    getMaps: kt,
    getSystem: Sa,
    getObject: va,
    getSceneIdsForSystem: Ia,
    getSystemsForScene: Ma,
    getSceneIdsForObject: wa,
    getObjectsForScene: xa,
    showMapToPlayers: Ls,
    updateMap: pa,
    updateMapMetadata: is,
    deleteMap: ss,
    duplicateMap: rs,
    upsertSystem: as,
    deleteSystem: In,
    upsertObject: os,
    deleteObject: vn,
    moveObject: ha,
    setPrimaryObject: ga,
    upsertRoute: ms,
    deleteRoute: Mn,
    upsertFaction: ps,
    deleteFaction: En,
    saveSystemPosition: gs,
    saveObjectPosition: us,
    savePlanetLocation: cs,
    removePlanetLocation: ls,
    unlinkPlanetScene: ds,
    setCurrentSystem: wn,
    setCurrentObject: xn,
    revealSystemToPlayers: ys,
    revealRouteToPlayers: bs,
    hideSystemFromPlayers: Ln,
    setObjectVisibility: fs,
    hideRouteFromPlayers: Pn,
    hideFactionFromPlayers: hs,
    requestTravelToSystem: _n,
    requestTravelToObject: kn,
    importMapData: Ss,
    exportMap: Tn
  };
  const e = game.modules.get(he);
  if (e && (e.api = game.galaxyMap), Ga(), ts()) {
    const t = ii();
    if (Object.values(t).some((s) => Number((s == null ? void 0 : s.schemaVersion) || 1) < et)) {
      const s = ni(game.settings.get(he, Rt) ?? {});
      Object.keys(s).length || await game.settings.set(he, Rt, t);
      const r = Object.fromEntries(Object.entries(t).map(([a, l]) => [a, oe(l)]));
      await si(r), ct('Your galaxy maps were updated to the new format. Everything from the old single map is now inside a system called "System 1", and a backup of the old data was kept.');
    }
    if (!game.settings.get(he, Qt)) {
      const s = ni(game.settings.get(he, Rt) ?? {}), r = ii();
      let a = 0;
      for (const [l, o] of Object.entries(s)) {
        if (!r[l]) continue;
        const m = oe(r[l]);
        for (const g of (o == null ? void 0 : o.systems) ?? []) {
          const f = Ci(g == null ? void 0 : g.planetLocations);
          if (!f.length) continue;
          const h = m.systems.flatMap((y) => y.objects).find((y) => y.id === g.id || y.id === `${g.id}-object`);
          !h || h.planetLocations.length || (h.planetLocations = f.filter((y) => h.sceneIds.includes(y.sceneId)), a += h.planetLocations.length);
        }
        r[l] = oe(m);
      }
      a && (await si(r), ct(`Restored ${a} surface location${a === 1 ? "" : "s"} that went missing in an earlier update.`)), await game.settings.set(he, Qt, !0);
    }
  }
  game.socket.on(Ae, (t = {}) => {
    var n, s, r, a, l;
    if (t.action === "travel-request") {
      const o = _a(t);
      o && (game.socket.emit(Ae, o), ri(o));
      return;
    }
    if (t.action === "travel-ballot") {
      Pa(t) && t.coordinatorId !== ((n = game.user) == null ? void 0 : n.id) && ri(t);
      return;
    }
    if (t.action === "travel-vote") {
      qa(t);
      return;
    }
    if (t.action === "travel-progress") {
      Ta(t);
      return;
    }
    if (t.action === "travel-approved") {
      Ca(t);
      return;
    }
    if (t.action === "travel-declined") {
      Aa(t);
      return;
    }
    if (t.action === "travel-animation") {
      t.coordinatorId !== ((s = game.user) == null ? void 0 : s.id) && ka(t);
      return;
    }
    if (t.action === "planet-locations") {
      Ea(t.mapId, t.systemId, t.objectId);
      return;
    }
    if (t.action === "refresh") {
      (r = game.user) != null && r.isGM ? Mt(t.mapId) : (ye == null ? void 0 : ye.mapId) === t.mapId && ye.render({ force: !0 });
      return;
    }
    (a = game.user) != null && a.isGM || (t.action === "open" && t.mapId && (ye == null || ye.close(), We(t.mapId, { playerMode: !0, broadcast: !0 })), t.action === "notify" && ((l = ui.notifications) == null || l.info(t.message || "New system discovered."), (ye == null ? void 0 : ye.mapId) === t.mapId && ye.render({ force: !0 })));
  }), console.log(`${he} | Ready. API available at game.galaxyMap.`);
});
export {
  li as D,
  St as G,
  Dt as T,
  Be as a,
  Bi as b,
  Nt as c,
  Ye as d,
  Ba as e,
  Pt as f,
  Ue as g,
  Bt as h,
  be as i,
  Us as j,
  ft as k,
  Kr as l,
  Xr as m,
  ea as n,
  Si as o,
  mn as p,
  ta as q,
  dt as r,
  xt as s,
  Wi as t,
  Or as u,
  mr as v
};
