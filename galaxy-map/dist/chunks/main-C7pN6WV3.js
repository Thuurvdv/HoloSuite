var _s = Object.defineProperty;
var ks = (e, t, n) => t in e ? _s(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var oe = (e, t, n) => ks(e, typeof t != "symbol" ? t + "" : t, n);
const pe = "galaxy-map", Ot = "maps", oi = "enableFactions", qs = "showProminencePercentages", Cs = "reputationRatings", As = "prominenceRatings", $t = "schemaV1Backup", Zt = "surfaceLocationRecoveryV2", ke = `module.${pe}`, Ae = `modules/${pe}/templates`;
function Os(e) {
  return (e == null ? void 0 : e.version) !== 1 || typeof e.mapId != "string" || !e.mapId.trim() ? null : e.scope === "galaxy" ? { version: 1, mapId: e.mapId, scope: "galaxy", systemId: "" } : e.scope === "system" && typeof e.systemId == "string" && e.systemId.trim() ? { version: 1, mapId: e.mapId, scope: "system", systemId: e.systemId } : null;
}
const Ze = (e) => {
  var t;
  return Os((t = e == null ? void 0 : e.getFlag) == null ? void 0 : t.call(e, pe, "immersive"));
};
function $s(e, t, n) {
  let i;
  async function r() {
    const p = e.folders.find((y) => y.type === "Scene" && y.name === "GalaxyMap" && !y.folder);
    return p || (i ?? (i = n({ name: "GalaxyMap", type: "Scene", color: "#87CEFA" }).finally(() => {
      i = void 0;
    })), i);
  }
  const a = /* @__PURE__ */ new Map();
  function d(p, y = "") {
    return e.scenes.find((f) => {
      const h = Ze(f);
      return (h == null ? void 0 : h.mapId) === p && h.systemId === y;
    });
  }
  function c(p, y = "") {
    if (!e.user.isGM || !(p != null && p.id)) throw Error("A GM and an existing map are required.");
    const f = p.systems.find((_) => _.id === y);
    if (y && !f) throw Error("Missing system.");
    const h = JSON.stringify([p.id, y]), b = d(p.id, y);
    if (b) return Promise.resolve(b);
    if (!a.has(h)) {
      const _ = { version: 1, mapId: p.id, scope: f ? "system" : "galaxy", ...f && { systemId: y } };
      a.set(h, r().then((N) => t({
        folder: N.id,
        name: f ? p.title + " / " + f.name + " · 3D" : p.title + " · 3D",
        navigation: !0,
        navName: "Galaxy Map · 3D",
        active: !1,
        grid: { type: 0 },
        backgroundColor: "#03070b",
        thumb: "icons/svg/compass.svg",
        flags: { [pe]: { immersive: _ } }
      })).finally(() => a.delete(h)));
    }
    return a.get(h);
  }
  return { find: d, ensure: c };
}
function Fs(e, t = () => import("./renderer-DIt81bX3.js")) {
  const n = $s({
    get scenes() {
      return game.scenes;
    },
    get folders() {
      return game.folders;
    },
    get user() {
      return game.user;
    }
  }, (A) => CONFIG.Scene.documentClass.create(A), (A) => CONFIG.Folder.documentClass.create(A));
  let i = 0, r, a, d = "", c = !1;
  const p = /* @__PURE__ */ new Set();
  function y() {
    i++, p.clear(), r == null || r.dispose(), r = void 0, a == null || a.remove(), a = void 0, d = "";
  }
  function f(A, $) {
    y();
    const G = {
      canvas: "Enable Foundry canvas to open the immersive scene.",
      startup: "The immersive view could not start. Check Foundry canvas and WebGL 2 support.",
      context: "The immersive view lost its WebGL context. The 2D map is available.",
      render: "The immersive chart could not be drawn. The 2D map is available."
    };
    e.notifyError(G[$]), A && e.getRawMap(A) && e.openMap(A);
  }
  async function h(A) {
    var S, C, R, x;
    y();
    const $ = A == null ? void 0 : A.scene, G = Ze($);
    if (!G) return;
    const F = i;
    d = G.mapId;
    const B = ((S = A.app) == null ? void 0 : S.canvas) ?? ((C = A.app) == null ? void 0 : C.view);
    if (!(B != null && B.parentElement)) return f(d, "canvas");
    try {
      const { mount: E } = await t();
      if (F !== i || !B.isConnected || (await ((R = e.closeDetails) == null ? void 0 : R.call(e, G.mapId)), F !== i || !B.isConnected)) return;
      a = document.createElement("section"), a.className = "gmf-immersive", a.dataset.holosuiteBranding = pe, a.style.zIndex = getComputedStyle(B).zIndex, B.after(a);
      const U = (x = document.getElementById) == null ? void 0 : x.call(document, "sidebar"), Q = () => {
        if (F !== i) return;
        const X = B.getBoundingClientRect(), se = U == null ? void 0 : U.getBoundingClientRect(), ue = se && se.width > 180 && se.left > X.left + 320 && se.height > X.height * 0.5 ? Math.min(X.width, se.left - X.left) : X.width;
        Object.assign(a.style, {
          left: X.left + "px",
          top: X.top + "px",
          width: ue + "px",
          height: X.height + "px"
        });
      };
      Q(), r = E(a, G, {
        ...e,
        fit: Q,
        view: B,
        sidebar: U,
        exit: () => {
          y();
          const X = document.createElement("button");
          X.type = "button", X.className = "gmf-resume", X.textContent = "Resume 3D", X.style.zIndex = getComputedStyle(B).zIndex, X.onclick = async () => {
            var se, ue;
            await ((se = e.closeDetails) == null ? void 0 : se.call(e, G.mapId)), a === X && ((ue = A.scene) == null ? void 0 : ue.id) === $.id && h(A);
          }, B.after(X), a = X;
        },
        fail: (X = "render") => {
          F === i && f(G.mapId, X);
        },
        repair: async (X) => {
          !game.user.isGM || !e.getRawMap(X) || await $.setFlag(pe, "immersive", { version: 1, mapId: X, scope: "galaxy", systemId: "" });
        }
      });
    } catch (E) {
      if (F !== i) return;
      console.error("Galaxy Map | Immersive mount failed", E), f(G.mapId, "startup");
    }
  }
  let b;
  function _(A) {
    const $ = b;
    $ && (b = void 0, requestAnimationFrame(() => {
      const { target: G, loading: F } = $;
      !A.ready || A.loading || A.scene !== F || game.scenes.viewed !== F || game.scenes.active !== G || G === F || G.view().catch((B) => console.warn("Galaxy Map | Scene switch failed", B));
    }));
  }
  function N() {
    var A;
    Hooks.on("canvasReady", ($) => (_($), h($))), Hooks.on("canvasTearDown", y), Hooks.on("updateScene", ($, G) => {
      var F, B, S;
      if (G.active && game.settings.get("core", "noCanvas") && Ze($)) return f(Ze($).mapId, "canvas");
      if (G.active) {
        const C = globalThis.canvas;
        b = C != null && C.loading && (Ze($) || Ze(C.scene)) ? { target: $, loading: C.scene } : void 0, C != null && C.ready && _(C);
      }
      $.id === ((B = (F = globalThis.canvas) == null ? void 0 : F.scene) == null ? void 0 : B.id) && ((S = G.flags) != null && S[pe]) && h(canvas);
    }), window.addEventListener("pagehide", y), (A = globalThis.canvas) != null && A.ready ? h(canvas) : game.settings.get("core", "noCanvas") && Ze(game.scenes.active) && f(Ze(game.scenes.active).mapId, "canvas");
  }
  async function D(A, $, G) {
    var F, B;
    if (!(c || !game.user.isGM)) {
      c = !0;
      try {
        const S = await n.ensure(e.getRawMap(A), $);
        if (!S) return;
        if (game.settings.get("core", "noCanvas")) return e.notifyError("Enable Foundry canvas to open the immersive scene.");
        await G.close(), ((B = (F = globalThis.canvas) == null ? void 0 : F.scene) == null ? void 0 : B.id) === S.id && canvas.ready ? await h(canvas) : await S.view();
      } catch (S) {
        console.error(S), e.notifyError("Could not open the immersive scene. Check scene permissions and canvas settings.");
      } finally {
        c = !1;
      }
    }
  }
  return {
    install: N,
    open: D,
    start: h,
    stop: y,
    find: n.find,
    setPlanetView(A, $) {
      if (!r) return;
      const G = p.size > 0;
      $ ? p.add(A) : p.delete(A), G !== p.size > 0 && r.setPaused(!G);
    },
    refresh: (A) => {
      if (!(!r || A && A !== d))
        try {
          r.refresh();
        } catch ($) {
          console.error("Galaxy Map | Immersive refresh failed", $), f(d, "render");
        }
    },
    travel: (A) => {
      A.mapId === d && (r == null || r.travel(A));
    }
  };
}
function st(e, t, n, i) {
  const r = e === "" || e == null ? NaN : Number(e);
  return Number.isFinite(r) ? Math.min(i, Math.max(n, r)) : t;
}
function ci(e = {}) {
  return {
    elevation: st(e.elevation, 0, -200, 200),
    scale3d: st(e.scale3d, 1, 0.1, 12)
  };
}
function li(e = {}) {
  return {
    ...ci(e),
    inclination: st(e.inclination, 0, -90, 90),
    axialTilt: st(e.axialTilt, 0, -180, 180),
    rotationSpeed: st(e.rotationSpeed, 1.5, -90, 90)
  };
}
function Nt(e = {}, t = !1) {
  const n = (i, r) => t && (e[i] == null || e[i] === "") ? null : r;
  return {
    skyImage: typeof e.skyImage == "string" ? e.skyImage.trim().replace(/^modules\/galaxy-map\/assets\/space-panorama\.png$/, di) : "",
    skyBrightness: n("skyBrightness", st(e.skyBrightness, 70, 0, 200)),
    territoryThickness: n("territoryThickness", st(e.territoryThickness, 9, 1, 100))
  };
}
const di = "modules/galaxy-map/assets/space-panorama.webp";
function Ua(e, t) {
  return {
    panorama: (t == null ? void 0 : t.skyImage) || e.skyImage || di,
    brightness: ((t == null ? void 0 : t.skyBrightness) ?? e.skyBrightness ?? 70) / 100,
    thickness: (t == null ? void 0 : t.territoryThickness) ?? e.territoryThickness ?? 9
  };
}
const St = [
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
], fi = [
  ...St,
  { value: "color", label: "Flat color" },
  { value: "custom", label: "Custom texture" },
  { value: "none", label: "No detail view" }
], Rs = [
  { value: "sphere", label: "Sphere" },
  { value: "cube", label: "Cube" },
  { value: "donut", label: "Donut" },
  { value: "asteroid", label: "Asteroid" },
  { value: "crystal", label: "Crystal" },
  { value: "cylinder", label: "Cylinder" }
], js = [
  { value: "smooth", label: "Smooth" },
  { value: "matte", label: "Matte" },
  { value: "holographic", label: "Holographic" }
];
function Dt(e) {
  return Rs.some((t) => t.value === e) ? String(e) : "sphere";
}
function mi(e) {
  return js.some((t) => t.value === e) ? String(e) : "smooth";
}
function an(e) {
  return e === "auto" ? "ice" : fi.some((t) => t.value === e) ? String(e) : "ice";
}
const pi = /* @__PURE__ */ new Set(["color", "custom", "none"]), Dn = {
  sphere: St.map((e) => e.value).filter((e) => !["prison", "anomaly", "cube", "donut-planet"].includes(e)),
  cube: ["cube"],
  donut: ["donut-planet"],
  asteroid: ["asteroid"],
  crystal: ["anomaly"],
  cylinder: ["prison"]
};
function hi(e) {
  const t = new Set(Dn[Dt(e)] ?? Dn.sphere);
  return fi.filter((n) => t.has(n.value) || pi.has(n.value));
}
function gi(e, t) {
  var r;
  const n = an(e), i = hi(t);
  return i.some((a) => a.value === n) ? n : ((r = i.find((a) => !pi.has(a.value))) == null ? void 0 : r.value) ?? "color";
}
function Ns(e) {
  return e === "black-hole";
}
function Be(e, t = "") {
  if (!e || e.obscured || e.planetPreset === "none") return null;
  const n = an(e.planetPreset), i = St.find((d) => d.value === t) ?? St.find((d) => d.value === n) ?? St[0], r = !t && n === "custom" && !!e.planetTexture, a = !t && n === "color";
  return {
    texture: a ? null : r ? e.planetTexture : `modules/galaxy-map/assets/planets/${i.texture}`,
    label: a ? "Flat color" : r ? "Custom texture" : i.label,
    preset: a ? "color" : r ? "custom" : i.value,
    color: a ? e.planetColor || "#58d8ff" : i.color,
    shape: Dt(e.planetShape),
    finish: mi(e.planetFinish)
  };
}
const on = [
  { value: "gm", label: "GM approval" },
  { value: "majority", label: "Majority vote" },
  { value: "unanimous", label: "Unanimous agreement" }
];
function cn(e) {
  return on.some((t) => t.value === e) ? String(e) : "unanimous";
}
function Ds(e, t, n, i) {
  const r = cn(i), a = [...new Map((e ?? []).filter((h) => h == null ? void 0 : h.id).map((h) => [String(h.id), h])).values()], d = r === "gm" ? n != null && n.id ? [n] : [] : a.filter((h) => String(h.id) !== String(t)), c = d.map((h) => String(h.id)), p = Object.fromEntries(d.map((h) => [String(h.id), String(h.name || "Navigator").slice(0, 80)])), y = c.length + (r === "gm" ? 0 : 1), f = r === "gm" ? 1 : r === "majority" ? Math.floor(y / 2) + 1 : y;
  return { approvalMode: r, voterIds: c, voterNames: p, participantCount: y, requiredApprovals: f };
}
function Gn(e) {
  const t = cn(e == null ? void 0 : e.approvalMode), n = [...new Set(((e == null ? void 0 : e.voterIds) ?? []).map((f) => String(f)))], i = new Set([...(e == null ? void 0 : e.accepted) ?? []].map((f) => String(f))), r = new Set([...(e == null ? void 0 : e.declined) ?? []].map((f) => String(f))), a = t === "gm" ? 0 : 1, d = Math.max(1, Number(e == null ? void 0 : e.requiredApprovals) || (t === "unanimous" ? n.length + 1 : 1)), c = a + n.filter((f) => i.has(f)).length, p = n.filter((f) => r.has(f)).length, y = n.filter((f) => !i.has(f) && !r.has(f));
  return c >= d ? { outcome: "approved", acceptedCount: c, declinedCount: p, required: d, pendingIds: y } : t === "unanimous" && p > 0 ? { outcome: "declined", acceptedCount: c, declinedCount: p, required: d, pendingIds: y } : c + y.length < d ? { outcome: "declined", acceptedCount: c, declinedCount: p, required: d, pendingIds: y } : { outcome: "pending", acceptedCount: c, declinedCount: p, required: d, pendingIds: y };
}
const yi = 16 / 9;
function lt() {
  var t;
  const e = typeof game > "u" || (t = game.time) == null ? void 0 : t.serverTime;
  return Number.isFinite(e) ? e : Date.now();
}
function dt(e, t, n, i) {
  const r = Number(e);
  return Number.isFinite(r) ? Math.min(i, Math.max(n, r)) : t;
}
function ln(e) {
  return (e % 360 + 360) % 360;
}
function Gs(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of Array.isArray(e) ? e : [])
    typeof (n == null ? void 0 : n.id) != "string" || !n.id || t.has(n.id) || t.set(n.id, { id: n.id, radius: dt(n.radius ?? 15, 15, 1, 100) });
  return [...t.values()];
}
function zs(e) {
  if (!(typeof (e == null ? void 0 : e.centerId) != "string" || !e.centerId || typeof e.orbitId != "string" || !e.orbitId))
    return {
      centerId: e.centerId,
      orbitId: e.orbitId,
      angle: ln(dt(e.angle, 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)),
      period: Number(e.period) > 0 ? dt(e.period, 60, 5, 3600) : 0,
      clockwise: e.clockwise !== !1,
      epoch: dt(e.epoch, 0, 0, Number.MAX_SAFE_INTEGER)
    };
}
function dn(e, t, n) {
  const i = new Map(e.map((r) => [r.id, r]));
  return bi(i, t, n);
}
function bi(e, t, n) {
  var d;
  const i = e.get(n.centerId);
  if (!((d = i == null ? void 0 : i.orbits) != null && d.some((c) => c.id === n.orbitId))) return !1;
  const r = /* @__PURE__ */ new Set([t]);
  let a = i;
  for (; a; ) {
    if (r.has(a.id)) return !1;
    r.add(a.id), a = a.orbit ? e.get(a.orbit.centerId) : void 0;
  }
  return !0;
}
function Si(e, t, n = !0) {
  if (!n || !e.period) return e.angle;
  const i = (t - e.epoch) % (e.period * 1e3);
  return ln(e.angle + i / (e.period * 1e3) * 360 * (e.clockwise ? 1 : -1));
}
function vi(e, t) {
  return { x: e / Math.max(1, t), y: e * Math.min(1, t) };
}
function Ii(e, t, n) {
  return ln(Math.atan2(e.y - t.y, (e.x - t.x) * n) * 180 / Math.PI);
}
function Rt(e, t = /* @__PURE__ */ new Set()) {
  const n = new Map(e.map((c) => [c.id, c])), i = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set();
  function d(c) {
    var f;
    if (a.has(c.id) || (a.add(c.id), !c.orbit)) return;
    const p = n.get(c.orbit.centerId), y = (f = p == null ? void 0 : p.orbits) == null ? void 0 : f.find((h) => {
      var b;
      return h.id === ((b = c.orbit) == null ? void 0 : b.orbitId);
    });
    if (p && y && bi(n, c.id, c.orbit) && (d(p), !r.has(p.id) && !t.has(p.id))) {
      t.has(c.id) || i.set(c.id, { orbit: y, attachment: c.orbit });
      return;
    }
    r.add(c.id);
  }
  return e.forEach(d), {
    attachments: i,
    rings: e.flatMap((c) => r.has(c.id) || t.has(c.id) ? [] : (c.orbits ?? []).map((p) => ({ centerId: c.id, ...p }))),
    animated: [...i.values()].some(({ attachment: c }) => c.period > 0),
    positions(c, p, y = !0, f) {
      const h = /* @__PURE__ */ new Map();
      function b(_) {
        const N = h.get(_.id);
        if (N) return N;
        const D = i.get(_.id), A = (f == null ? void 0 : f.id) === _.id ? f.point : _;
        let $ = { x: A.x, y: A.y };
        if (D) {
          const G = b(n.get(D.attachment.centerId)), B = ((f == null ? void 0 : f.id) === _.id ? f.angle ?? Ii(A, G, c) : Si(D.attachment, p, y)) * Math.PI / 180, S = vi(D.orbit.radius, c);
          $ = { x: G.x + S.x * Math.cos(B), y: G.y + S.y * Math.sin(B) };
        }
        return h.set(_.id, $), $;
      }
      return e.forEach(b), h;
    }
  };
}
function Vt(e, t) {
  t && (e.x = dt(t.x, e.x, 0, 100), e.y = dt(t.y, e.y, 0, 100)), delete e.orbit;
}
const yt = 16 / 9, wi = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 }
];
function Oe(e, t, n, i) {
  const r = typeof e == "number" || typeof e == "string" && e.trim() ? Number(e) : NaN;
  return Number.isFinite(r) && r >= n && r <= i ? r : t;
}
function ye(e) {
  return `${e.q},${e.r}`;
}
function un(e) {
  if (!/^-?\d{1,4},-?\d{1,4}$/.test(e)) return null;
  const [t, n] = e.split(",").map(Number);
  return { q: t, r: n };
}
function xi(e, t) {
  const n = e.q - t.q, i = e.r - t.r;
  return Math.max(Math.abs(n), Math.abs(i), Math.abs(n + i));
}
function Kt(e, t) {
  const n = -e - t;
  let i = Math.round(e), r = Math.round(t);
  const a = Math.abs(i - e), d = Math.abs(r - t), c = Math.abs(Math.round(n) - n);
  return a > d && a > c ? i = -r - Math.round(n) : d > c && (r = -i - Math.round(n)), { q: i || 0, r: r || 0 };
}
function Bs(e, t, n) {
  const i = e.orientation === "flat", r = i ? 2 + 1.5 * (t - 1) : Math.sqrt(3) * (t + (n > 1 ? 0.5 : 0)), a = i ? Math.sqrt(3) * (n + (t > 1 ? 0.5 : 0)) : 2 + 1.5 * (n - 1), d = Math.min(100 * e.aspect / r, 100 / a);
  return {
    ...e,
    columns: t,
    rows: n,
    size: d,
    originX: 50 - (r / 2 - (i ? 1 : Math.sqrt(3) / 2)) * d / e.aspect,
    originY: 50 - (a / 2 - (i ? Math.sqrt(3) / 2 : 1)) * d
  };
}
function Hs(e, t, n) {
  return n.orientation === "flat" ? { q: e, r: t - Math.floor(e / 2) } : { q: e - Math.floor(t / 2), r: t };
}
function xt(e, t) {
  const n = (e.x - t.originX) * t.aspect / t.size, i = (e.y - t.originY) / t.size;
  return t.orientation === "flat" ? Kt(2 * n / 3, i / Math.sqrt(3) - n / 3) : Kt(n / Math.sqrt(3) - i / 3, 2 * i / 3);
}
function mt(e, t) {
  const { q: n, r: i } = e, r = t.orientation === "flat";
  return {
    x: t.originX + t.size / t.aspect * (r ? 1.5 * n : Math.sqrt(3) * (n + i / 2)),
    y: t.originY + t.size * (r ? Math.sqrt(3) * (i + n / 2) : 1.5 * i)
  };
}
function Gt(e, t) {
  const n = mt(e, t);
  return Array.from({ length: 6 }, (i, r) => {
    const a = (r + (t.orientation === "point" ? 0.5 : 0)) * Math.PI / 3;
    return { x: n.x + t.size * Math.cos(a) / t.aspect, y: n.y + t.size * Math.sin(a) };
  });
}
function Mt(e) {
  return e.x >= 0 && e.x <= 100 && e.y >= 0 && e.y <= 100;
}
function ut(e, t) {
  const n = mt(e, t);
  if (Mt(n)) return !0;
  const i = t.orientation === "flat", r = Math.abs(n.x - 50) * t.aspect, a = Math.abs(n.y - 50), d = 50 * t.aspect, c = 50, p = Math.sqrt(3) * t.size / 2;
  if (r > d + (i ? t.size : p) || a > c + (i ? p : t.size)) return !1;
  const y = i ? Math.sqrt(3) / 2 : 0.5, f = i ? 0.5 : Math.sqrt(3) / 2;
  return y * r + f * a <= y * d + f * c + p + 1e-8;
}
function Mi(e, t) {
  const n = xi(e, t);
  return n ? Array.from({ length: n + 1 }, (i, r) => Kt(
    (e.q * (n - r) + t.q * r) / n + 1e-7,
    (e.r * (n - r) + t.r * r) / n + 1e-7
  )) : [e];
}
function Us(e) {
  const t = e.slice(0, 1);
  for (let n = 1; n < e.length; n++) t.push(...Mi(e[n - 1], e[n]).slice(1));
  return t;
}
function Vs(e) {
  return wi.map(({ q: t, r: n }) => ({ q: e.q + t, r: e.r + n }));
}
function Ue(e) {
  return [e.orientation, e.size, e.originX, e.originY, e.aspect].join("/");
}
function qt(e, t) {
  if (!t.enabled || !t.snap) return e;
  const n = mt(xt(e, t), t);
  return Mt(n) ? n : e;
}
const Ei = 1e12, Ne = (e, t = 4e3) => typeof e == "string" ? e.trim().slice(0, t) : "", Li = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "", nt = (e, t = 0) => Oe(e, t, 0, Ei), Pi = (e) => Oe(e, 1, 1e-9, Ei);
function ft(e = {}) {
  return {
    name: Ne(e.name, 120),
    color: Li(e.color),
    description: Ne(e.description),
    notes: Ne(e.notes),
    fuelMultiplier: nt(e.fuelMultiplier, 1),
    timeMultiplier: nt(e.timeMultiplier, 1),
    extraFuel: nt(e.extraFuel),
    extraHours: nt(e.extraHours),
    blocked: e.blocked === !0,
    visibility: e.visibility === "gm" ? "gm" : "players",
    factionId: Ne(e.factionId, 120),
    encounterChance: Oe(e.encounterChance, 0, 0, 100),
    pauseOnEncounter: e.pauseOnEncounter === !0,
    macroUuid: Ne(e.macroUuid, 512),
    macroEnabled: e.macroEnabled === !0
  };
}
const Ti = ft(), Ys = Object.keys(Ti);
function zn(e, t) {
  return {
    id: t,
    name: Ne(e == null ? void 0 : e.name, 100) || (t === "default" ? "Default" : t),
    fuelRate: nt(e == null ? void 0 : e.fuelRate, 1),
    fuelLabel: Ne(e == null ? void 0 : e.fuelLabel, 32) || "fuel",
    speed: Pi(e == null ? void 0 : e.speed),
    timeUnit: (e == null ? void 0 : e.timeUnit) === "minutes" || (e == null ? void 0 : e.timeUnit) === "days" ? e.timeUnit : "hours"
  };
}
function He(e, t = !1) {
  const n = e == null ? void 0 : e.grid, i = (n == null ? void 0 : n.enabled) === !0 || (n == null ? void 0 : n.enabled) == null && t;
  let r = {
    enabled: i,
    orientation: (n == null ? void 0 : n.orientation) === "point" ? "point" : "flat",
    size: Oe(n == null ? void 0 : n.size, 5, 1, 50),
    originX: Oe(n == null ? void 0 : n.originX, 0, -100, 100),
    originY: Oe(n == null ? void 0 : n.originY, 0, -100, 100),
    aspect: Oe(n == null ? void 0 : n.aspect, yt, 0.1, 10),
    reference: (n == null ? void 0 : n.reference) === !0 || i,
    color: Li(n == null ? void 0 : n.color) || "#58d8ff",
    opacity: Oe(n == null ? void 0 : n.opacity, 0.25, 0, 1),
    distance: Pi(n == null ? void 0 : n.distance),
    unit: Ne(n == null ? void 0 : n.unit, 32) || "hex",
    snap: (n == null ? void 0 : n.snap) === !0,
    playersShow: (n == null ? void 0 : n.playersShow) === !0
  };
  const a = Oe(n == null ? void 0 : n.columns, 0, 1, 100), d = Oe(n == null ? void 0 : n.rows, 0, 1, 100);
  Number.isInteger(a) && Number.isInteger(d) && a && d && (r = Bs(r, a, d));
  const c = {};
  for (const [y, f] of Object.entries((e == null ? void 0 : e.sectors) ?? {})) {
    const h = un(y);
    if (!h || !f || typeof f != "object" || !ut(h, r)) continue;
    const b = ft(f);
    Ys.some((_) => b[_] !== Ti[_]) && (c[ye(h)] = b);
  }
  const p = /* @__PURE__ */ new Map([["default", zn(null, "default")]]);
  for (const y of Array.isArray(e == null ? void 0 : e.profiles) ? e.profiles.slice(0, 64) : []) {
    const f = Ne(y == null ? void 0 : y.id, 80);
    f && p.set(f, zn(y, f));
  }
  return {
    grid: r,
    sectors: c,
    profiles: [...p.values()],
    mode: (e == null ? void 0 : e.mode) === "hex" || (e == null ? void 0 : e.mode) === "hybrid" ? e.mode : "classic",
    territory: (e == null ? void 0 : e.territory) === "hex" ? "hex" : "automatic"
  };
}
function Ft(e, t) {
  return Object.keys(e.sectors).length > 0 && Ue(e.grid) !== Ue(t.grid);
}
const zt = 32;
function fn(e) {
  return Array.isArray(e) ? e.slice(0, zt).flatMap((t) => {
    const n = Oe(t == null ? void 0 : t.x, NaN, 0, 100), i = Oe(t == null ? void 0 : t.y, NaN, 0, 100);
    return Number.isFinite(n) && Number.isFinite(i) ? [{ x: n, y: i }] : [];
  }) : [];
}
function Qt(e) {
  return {
    calculation: e.calculation === "calculated" || e.calculation === "modified" ? e.calculation : "manual",
    profileId: Ne(e.profileId, 80) || "default",
    fuelMultiplier: nt(e.fuelMultiplier, 1),
    timeMultiplier: nt(e.timeMultiplier, 1),
    waypoints: fn(e.waypoints)
  };
}
function _i(e, t) {
  return t ? Object.fromEntries(Object.entries(e.sectors).filter(([, n]) => n.visibility === "players").map(([n, i]) => [n, { ...i, notes: "", macroEnabled: !1, macroUuid: "", encounterChance: 0, pauseOnEncounter: !1 }])) : e.sectors;
}
const Ke = 4, Xs = ["core", "colony", "frontier", "ruins", "restricted", "unknown"], Ws = ["star", "planet", "moon", "station", "asteroid", "anomaly", "black-hole", "other"], ki = ["undiscovered", "known", "visited", "danger", "locked"], Js = ["safe", "dangerous", "restricted", "smuggler", "unknown"], en = ["gm", "players"], qi = ["inherit", ...en], Zs = [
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
], mn = Zs.map((e) => e.value), pn = mn, Yt = 0.2, Xt = 10, jt = 2400, Ks = 6e4;
function _e(e = "gmf") {
  return `${e}-${foundry.utils.randomID(10)}`;
}
function Lt(e, t = "players") {
  const n = en.includes(t) ? t : "players";
  return en.includes(e) ? e : n;
}
function Qs(e) {
  return qi.includes(e) ? String(e) : "inherit";
}
function er(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "#58d8ff";
}
function tn(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "";
}
function $e(e, t = 0) {
  const n = Number(e);
  return Number.isFinite(n) ? n : t;
}
function tr(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  return [...new Set(t.map((n) => String(n).trim()).filter(Boolean))];
}
function Ie(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function Bn(e, t) {
  return !Array.isArray(e) || e.length < 3 ? [...t] : e.slice(0, 3).map((n, i) => Ie($e(n, t[i]), -2.5, 2.5));
}
function Ci(e = {}) {
  const t = Bn(e.normal, [0, 0, 1]), n = Math.hypot(...t) || 1;
  return {
    id: String(e.id || _e("location")),
    sceneId: String(e.sceneId || "").trim(),
    shape: Dt(e.shape),
    position: Bn(e.position, [0, 0, 1]),
    normal: t.map((i) => i / n),
    surfaceVersion: 1
  };
}
function Ai(e) {
  const t = /* @__PURE__ */ new Set();
  return (Array.isArray(e) ? e : []).slice(0, 64).map(Ci).filter((n) => {
    const i = `${n.sceneId}:${n.shape}`;
    return !n.sceneId || t.has(i) ? !1 : (t.add(i), !0);
  });
}
function Oi(e = {}) {
  return Ws.includes(e.kind) ? e.kind : e.type === "station" || e.iconStyle === "station" ? "station" : e.type === "anomaly" ? "anomaly" : e.iconStyle === "star" ? "star" : e.iconStyle === "black-hole" ? "black-hole" : e.planetShape === "asteroid" ? "asteroid" : ["planet", "terrestrial", "gas-giant", "ice-world", "volcanic", "artificial", "ringed"].includes(e.iconStyle) ? "planet" : "other";
}
function nn(e = {}) {
  const t = tr(e.sceneIds === void 0 ? e.sceneId : e.sceneIds), n = String(e.planetTexture || "").trim(), i = Dt(e.planetShape), r = an(e.planetPreset), a = gi(r, i), d = n && !["none", "color"].includes(a) ? "custom" : a, c = Oi(e), p = Gs(e.orbits), y = zs(e.orbit);
  return {
    id: String(e.id || _e("object")),
    name: String(e.name || "Unnamed Object"),
    kind: c,
    x: Ie($e(e.x, 50), 0, 100),
    y: Ie($e(e.y, 50), 0, 100),
    status: ki.includes(e.status) ? e.status : "known",
    visibility: Qs(e.visibility),
    factionId: String(e.factionId || ""),
    description: String(e.description || ""),
    image: String(e.image || ""),
    sceneIds: t,
    planetLocations: Ai(e.planetLocations).filter((h) => t.includes(h.sceneId)),
    journalId: String(e.journalId || ""),
    notes: String(e.notes || "").trim(),
    ...li(e),
    iconColor: tn(e.iconColor),
    iconSize: Ie($e(e.iconSize, 28), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: mn.includes(e.iconStyle) ? e.iconStyle : c === "star" ? "star" : c === "station" ? "station" : "planet",
    pulse: e.pulse !== !1,
    planetPreset: d,
    planetShape: i,
    planetFinish: mi(e.planetFinish),
    planetTexture: n,
    planetColor: tn(e.planetColor) || "#58d8ff",
    ...p.length ? { orbits: p } : {},
    ...y ? { orbit: y } : {}
  };
}
const Hn = nn;
function $i(e = {}) {
  var p;
  const t = Array.isArray(e.objects) ? e.objects.map(nn) : [], n = t.filter((y) => y.orbit && !dn(t, y.id, y.orbit));
  for (const y of n) delete y.orbit;
  const i = new Set(t.map((y) => y.id)), r = (Array.isArray(e.routes) ? e.routes : []).map(hn).filter((y) => y.fromSystemId !== y.toSystemId && i.has(y.fromSystemId) && i.has(y.toSystemId)), a = t.some((y) => y.id === e.primaryObjectId) ? String(e.primaryObjectId) : ((p = t[0]) == null ? void 0 : p.id) ?? "", d = t.find((y) => y.id === a) ?? nn(e), c = {
    id: String(e.id || _e("system")),
    name: String(e.name || "Unnamed System"),
    x: Ie($e(e.x, 50), 0, 100),
    y: Ie($e(e.y, 50), 0, 100),
    type: Xs.includes(e.type) ? e.type : "unknown",
    factionId: String(e.factionId || ""),
    status: ki.includes(e.status) ? e.status : "known",
    description: String(e.description || ""),
    visibility: Lt(e.visibility, "players"),
    notes: String(e.notes || "").trim(),
    ...ci(e),
    ...Nt(e, !0),
    backgroundImage: String(e.backgroundImage || "").trim(),
    iconColor: tn(e.iconColor),
    iconSize: Ie($e(e.iconSize, 30), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: mn.includes(e.iconStyle) ? e.iconStyle : "star",
    pulse: e.pulse !== !1,
    primaryObjectId: a,
    objects: t,
    routes: r,
    navigation: He(e.navigation)
  };
  for (const [y, f] of Object.entries({
    image: d.image,
    sceneIds: [...d.sceneIds],
    planetLocations: [...d.planetLocations],
    journalId: d.journalId,
    planetPreset: d.planetPreset,
    planetShape: d.planetShape,
    planetFinish: d.planetFinish,
    planetTexture: d.planetTexture,
    planetColor: d.planetColor
  })) Object.defineProperty(c, y, { value: f, enumerable: !1, configurable: !0 });
  return c;
}
function hn(e = {}) {
  return {
    id: String(e.id || _e("route")),
    fromSystemId: String(e.fromSystemId || ""),
    toSystemId: String(e.toSystemId || ""),
    type: Js.includes(e.type) ? e.type : "unknown",
    travelTime: String(e.travelTime || ""),
    fuelCost: $e(e.fuelCost, 0),
    visibility: Lt(e.visibility, "players"),
    notes: String(e.notes || ""),
    ...Qt(e)
  };
}
function vt(e) {
  return typeof e == "number" && Number.isInteger(e) && e >= 0 && e <= 100;
}
function Fi(e = {}) {
  const t = e.kind === "minor" ? "minor" : "major", n = Object.fromEntries(Object.entries(e.systemProminence ?? {}).filter(([, i]) => typeof i == "string" && i && i !== "Unrated"));
  return {
    ...e,
    id: String(e.id || _e("faction")),
    name: String(e.name || "Unaffiliated"),
    color: er(e.color),
    description: String(e.description || ""),
    visibility: Lt(e.visibility, "players"),
    emblem: String(e.emblem || "").trim(),
    tagline: String(e.tagline || "").trim(),
    type: String(e.type || "").trim(),
    headquartersSystemId: String(e.headquartersSystemId || ""),
    gmNotes: String(e.gmNotes || ""),
    kind: t,
    parentFactionId: t === "minor" ? String(e.parentFactionId || "") : "",
    prominence: typeof e.prominence == "string" && e.prominence ? e.prominence : "Unrated",
    systemProminence: n,
    prominencePercent: vt(e.prominencePercent) ? e.prominencePercent : null,
    systemProminencePercent: Object.fromEntries(Object.entries(e.systemProminencePercent ?? {}).filter(([, i]) => vt(i))),
    reputation: typeof e.reputation == "string" && e.reputation ? e.reputation : "Neutral",
    reputationPercent: vt(e.reputationPercent) ? e.reputationPercent : null
  };
}
function gn(e = {}) {
  return `${String(e.id || "galaxy")}-system-1`;
}
function nr(e = {}) {
  const t = String(e.id || e.objectId || _e("object")), n = Oi(e);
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
function Ri(e, t, n = "", i = gn(e), r = []) {
  var d;
  const a = t.some((c) => c.id === n) ? n : ((d = t[0]) == null ? void 0 : d.id) ?? "";
  return {
    id: i,
    name: "System 1",
    x: 50,
    y: 50,
    type: "core",
    factionId: "",
    status: "known",
    description: "",
    visibility: Lt(e.visibility, "players"),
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
function ir(e, t) {
  var d;
  const i = (Array.isArray(e.systems) ? e.systems : []).map(nr), r = String(e.currentSystemId || ((d = i[0]) == null ? void 0 : d.id) || ""), a = Ri(e, i, r, gn(e), Array.isArray(e.routes) ? e.routes : []);
  return {
    ...e,
    schemaVersion: Ke,
    migratedFromSchema: t,
    systems: [a],
    routes: [],
    currentLocation: { systemId: a.id, objectId: a.primaryObjectId },
    currentSystemId: a.id
  };
}
function Un(e) {
  return !!(e != null && e.id && (e == null ? void 0 : e.primaryObjectId) === `${e.id}-object` && Array.isArray(e.objects) && e.objects.some((t) => t.id === e.primaryObjectId));
}
function sr(e) {
  var B, S, C, R;
  const t = Array.isArray(e.systems) ? e.systems : [], n = t.filter(Un), i = t.filter((x) => !Un(x));
  if (!n.length && t.length) return { ...e, schemaVersion: Ke };
  const r = new Set(i.map((x) => String(x.id)));
  let a = gn(e);
  r.has(a) && (a = `${a}-legacy`);
  const d = new Set(n.map((x) => String(x.id))), c = new Map(n.map((x) => [String(x.id), String(x.primaryObjectId)])), p = n.flatMap((x) => (x.objects ?? []).map((E) => {
    const U = E.id === x.primaryObjectId;
    return {
      ...E,
      x: U ? x.x : E.x,
      y: U ? x.y : E.y,
      visibility: E.visibility === "inherit" ? x.visibility : E.visibility,
      factionId: E.factionId || x.factionId || ""
    };
  })), y = String(((B = e.currentLocation) == null ? void 0 : B.systemId) || e.currentSystemId || ""), f = n.find((x) => x.id === y), h = String(((S = e.currentLocation) == null ? void 0 : S.objectId) || (f == null ? void 0 : f.primaryObjectId) || ((C = p[0]) == null ? void 0 : C.id) || ""), b = Array.isArray(e.routes) ? e.routes : [], _ = b.filter((x) => d.has(String(x.fromSystemId)) && d.has(String(x.toSystemId))).map((x) => ({ ...x, fromSystemId: c.get(String(x.fromSystemId)), toSystemId: c.get(String(x.toSystemId)) })), N = Ri(e, p, h, a, _), D = [N, ...i], A = new Set(D.map((x) => String(x.id))), $ = /* @__PURE__ */ new Set(), G = b.filter((x) => !(d.has(String(x.fromSystemId)) && d.has(String(x.toSystemId)))).map((x) => ({
    ...x,
    fromSystemId: d.has(String(x.fromSystemId)) ? a : x.fromSystemId,
    toSystemId: d.has(String(x.toSystemId)) ? a : x.toSystemId
  })).filter((x) => {
    if (x.fromSystemId === x.toSystemId || !A.has(String(x.fromSystemId)) || !A.has(String(x.toSystemId))) return !1;
    const E = [x.fromSystemId, x.toSystemId].sort().join(":");
    return $.has(E) ? !1 : ($.add(E), !0);
  }), F = d.has(y) || !A.has(y) ? a : y;
  return {
    ...e,
    schemaVersion: Ke,
    migratedFromSchema: 2,
    systems: D,
    routes: G,
    currentLocation: { systemId: F, objectId: F === a ? N.primaryObjectId : ((R = e.currentLocation) == null ? void 0 : R.objectId) ?? "" },
    currentSystemId: F
  };
}
function rr(e = {}) {
  const t = Number(e.schemaVersion) || 1;
  if (t > Ke) throw new Error(`Galaxy Map schema ${t} is newer than supported schema ${Ke}.`);
  return t >= 3 ? { ...e, schemaVersion: Ke } : t < 2 ? ir(e, t) : sr(e);
}
function ae(e = {}) {
  var N, D, A, $, G, F, B, S, C;
  const t = rr(e), n = Array.isArray(t.systems) ? t.systems.map($i) : [], i = Array.isArray(t.routes) ? t.routes.map(hn) : [], r = Array.isArray(t.factions) ? t.factions.filter((R) => R && typeof R == "object").map(Fi) : [], a = new Set(r.filter((R) => R.kind === "major").map((R) => R.id)), d = new Set(n.map((R) => R.id));
  for (const R of r)
    (!a.has(R.parentFactionId) || R.parentFactionId === R.id) && (R.parentFactionId = ""), R.systemProminence = Object.fromEntries(Object.entries(R.systemProminence).filter(([x]) => d.has(x))), R.systemProminencePercent = Object.fromEntries(Object.entries(R.systemProminencePercent).filter(([x]) => d.has(x)));
  const c = (N = t.currentLocation) == null ? void 0 : N.encounter, p = c && Number.isInteger(c.step) && c.step > 0 && Number.isInteger(c.q) && Number.isInteger(c.r) && Number.isFinite(c.x) && Number.isFinite(c.y) && c.origin && c.destination && c.requestId && (!t.currentLocation.systemId || d.has(t.currentLocation.systemId)) ? {
    step: c.step,
    q: c.q,
    r: c.r,
    x: c.x,
    y: c.y,
    player: c.player === !0,
    origin: String(c.origin),
    destination: String(c.destination),
    requestId: String(c.requestId),
    itinerary: String(c.itinerary),
    course: {
      routeId: String(((D = c.course) == null ? void 0 : D.routeId) || ""),
      profileId: String(((A = c.course) == null ? void 0 : A.profileId) || "default"),
      strategy: (($ = c.course) == null ? void 0 : $.strategy) || "direct",
      waypoints: fn((G = c.course) == null ? void 0 : G.waypoints)
    }
  } : void 0, y = String(((F = t.currentLocation) == null ? void 0 : F.systemId) || t.currentSystemId || ((B = n[0]) == null ? void 0 : B.id) || ""), f = n.some((R) => R.id === y) ? y : ((S = n[0]) == null ? void 0 : S.id) ?? "", h = n.find((R) => R.id === f), b = String(((C = t.currentLocation) == null ? void 0 : C.objectId) || ""), _ = h != null && h.objects.some((R) => R.id === b) ? b : (h == null ? void 0 : h.primaryObjectId) ?? "";
  return {
    ...Nt(t),
    schemaVersion: Ke,
    id: String(t.id || _e("map")),
    title: String(t.title || "Untitled Galaxy Map"),
    subtitle: String(t.subtitle || ""),
    description: String(t.description || ""),
    backgroundImage: String(t.backgroundImage || ""),
    visibility: Lt(t.visibility, "players"),
    travelApprovalMode: cn(t.travelApprovalMode),
    currentLocation: p ? { systemId: String(t.currentLocation.systemId || ""), objectId: "", encounter: p } : { systemId: f, objectId: _ },
    currentSystemId: p ? String(t.currentLocation.systemId || "") : f,
    systems: n,
    routes: i,
    factions: r,
    navigation: He(t.navigation)
  };
}
function Pt(e, t) {
  return (t == null ? void 0 : t.visibility) === "inherit" ? (e == null ? void 0 : e.visibility) ?? "gm" : (t == null ? void 0 : t.visibility) ?? "gm";
}
const ar = "modules/galaxy-map/assets/frames/galaxy-frame-cyan.svg";
let Vn = null;
const Yn = /* @__PURE__ */ new Map();
let Ct = null;
const At = {
  default: { primary: "#69e8ff", success: "#62ffb6", background: "#03070b" },
  ember: { primary: "#ffb86b", success: "#ffe08a", background: "#0d0604" },
  violet: { primary: "#a9b8ff", success: "#7dffc4", background: "#070713" },
  "space-police": { primary: "#fff15a", success: "#9fffd1", background: "#020202" },
  red: { primary: "#ff304f", success: "#66ffc7", background: "#050103" },
  corporate: { primary: "#147dba", success: "#21875c", background: "#dce3e6" }
};
function Xn(e, t, n) {
  const i = (d) => [1, 3, 5].map((c) => Number.parseInt(d.slice(c, c + 2), 16)), r = i(e), a = i(t);
  return `rgb(${r.map((d, c) => Math.round(d * n + a[c] * (1 - n))).join(", ")})`;
}
function or() {
  var i, r, a, d, c, p;
  const e = document.documentElement, t = ((i = e == null ? void 0 : e.dataset) == null ? void 0 : i.holosuiteDeviceStyle) || ((a = (r = document.body) == null ? void 0 : r.dataset) == null ? void 0 : a.holosuiteDeviceStyle) || "";
  if (At[t]) return At[t];
  const n = ((d = e == null ? void 0 : e.dataset) == null ? void 0 : d.holosuiteTheme) || ((p = (c = document.body) == null ? void 0 : c.dataset) == null ? void 0 : p.holosuiteTheme) || "default";
  return At[n] ?? At.default;
}
async function ji(e) {
  const { primary: t, success: n, background: i } = or(), r = Xn(t, i, 0.58), a = Xn(t, i, 0.34), d = [t, n, r, a, i].join("|");
  e.dataset.gmfFramePalette = d;
  let c = Yn.get(d);
  if (!c)
    try {
      Vn ?? (Vn = fetch(ar).then((f) => {
        if (!f.ok) throw new Error(`Galaxy frame request failed (${f.status})`);
        return f.text();
      }));
      let p = await Vn;
      p = p.replace(/<script\b[\s\S]*?<\/script>/gi, "");
      const y = /* @__PURE__ */ new Map([
        ["#18ebed", t],
        ["#28f3f5", t],
        ["#3be8e4", t],
        ["#64f4f1", n],
        ["#1490ab", r],
        ["#22788b", a],
        ["#042228", i]
      ]);
      for (const [f, h] of y) p = p.replace(new RegExp(f, "gi"), h);
      c = URL.createObjectURL(new Blob([p], { type: "image/svg+xml" })), Yn.set(d, c);
    } catch {
      return;
    }
  e.isConnected && e.dataset.gmfFramePalette === d && e.style.setProperty("--gmf-frame-image", `url("${c}")`);
}
function cr() {
  if (Ct) return;
  Ct = new MutationObserver(() => {
    document.querySelectorAll(".gmf-manager-window, .gmf-map-window, .gmf-crud-dialog").forEach((t) => void ji(t));
  });
  const e = { attributes: !0, attributeFilter: ["data-holosuite-theme", "data-holosuite-device-style"] };
  Ct.observe(document.documentElement, e), document.body && Ct.observe(document.body, e);
}
function Ni(e) {
  return e instanceof HTMLElement ? e : (e == null ? void 0 : e[0]) instanceof HTMLElement ? e[0] : null;
}
function Di(e) {
  var t, n;
  return e ? (t = e.matches) != null && t.call(e, ".window-app, .application, .app") ? e : (n = e.closest) == null ? void 0 : n.call(e, ".window-app, .application, .app") : null;
}
function Bt(e, t) {
  const n = Ni(t), i = Di(n);
  i && (cr(), ji(i));
  const r = Array.from((n == null ? void 0 : n.querySelectorAll("[data-gmf-window-drag]")) ?? []);
  if (!(!n || !i || !r.length)) {
    n.querySelectorAll("[data-action='close-window']").forEach((a) => {
      a.dataset.gmfCloseBound !== "true" && (a.dataset.gmfCloseBound = "true", a.addEventListener("click", () => {
        var d;
        return (d = e.close) == null ? void 0 : d.call(e);
      }));
    });
    for (const a of r)
      a.dataset.gmfDragBound !== "true" && (a.dataset.gmfDragBound = "true", a.addEventListener("pointerdown", (d) => {
        var D, A, $;
        if (d.button !== 0) return;
        const c = d.target;
        if ((D = c == null ? void 0 : c.closest) != null && D.call(c, "button, input, select, textarea, a, [data-action]")) return;
        const p = i.getBoundingClientRect(), y = d.clientX, f = d.clientY, h = p.left, b = p.top;
        (A = e.bringToFront ?? e.bringToTop) == null || A.call(e), ($ = a.setPointerCapture) == null || $.call(a, d.pointerId), a.classList.add("is-dragging");
        const _ = (G) => {
          var R;
          const F = i.getBoundingClientRect().width, B = i.getBoundingClientRect().height, S = Math.max(0, Math.min(window.innerWidth - Math.min(F, 80), h + G.clientX - y)), C = Math.max(0, Math.min(window.innerHeight - Math.min(B, 48), b + G.clientY - f));
          (R = e.setPosition) == null || R.call(e, { left: S, top: C });
        }, N = () => {
          a.classList.remove("is-dragging"), a.removeEventListener("pointermove", _), a.removeEventListener("pointerup", N), a.removeEventListener("pointercancel", N);
        };
        a.addEventListener("pointermove", _), a.addEventListener("pointerup", N), a.addEventListener("pointercancel", N);
      }));
  }
}
function lr(e, t) {
  var y, f;
  const n = Ni(t), i = Di(n), r = (y = i == null ? void 0 : i.querySelector) == null ? void 0 : y.call(i, ":scope > .window-content");
  if (!n || !i || !r || r.querySelector(":scope > .gmf-dialog-header")) return;
  const a = document.createElement("header");
  a.className = "gmf-dialog-header", a.dataset.gmfWindowDrag = "true";
  const d = document.createElement("div");
  d.className = "gmf-dialog-header__identity", d.innerHTML = '<span class="gmf-dialog-header__orb"><i class="fa-solid fa-satellite"></i></span><span><small>GALAXY MAP // CONTROL PANEL</small><strong></strong></span>';
  const c = d.querySelector("strong");
  c && (c.textContent = (e == null ? void 0 : e.title) || ((f = i.querySelector(".window-title")) == null ? void 0 : f.textContent) || "Galaxy Map");
  const p = document.createElement("button");
  p.type = "button", p.className = "gmf-window-close", p.dataset.action = "close-window", p.title = "Close", p.setAttribute("aria-label", "Close window"), p.innerHTML = '<i class="fa-solid fa-xmark"></i>', a.append(d, p), r.prepend(a), Bt(e, i);
}
const it = {
  classes: ["galaxy-map", "gmf-crud-dialog"]
};
function Ht() {
  const { ApplicationV2: e, HandlebarsApplicationMixin: t } = foundry.applications.api;
  return t(e);
}
function De() {
  var e;
  return ((e = game.settings) == null ? void 0 : e.get(pe, oi)) !== !1;
}
const pt = {
  reputation: {
    setting: Cs,
    title: "Reputation",
    icon: "fa-solid fa-users",
    labelsSetting: "showReputationLabels",
    percentagesSetting: "showReputationPercentages",
    defaults: ["Hostile", "Unfriendly", "Neutral", "Friendly", "Allied"]
  },
  prominence: {
    setting: As,
    title: "Prominence",
    icon: "fa-solid fa-layer-group",
    labelsSetting: "showProminenceLabels",
    percentagesSetting: qs,
    defaults: ["Absent", "Limited", "Established", "Influential", "Dominant"]
  }
};
function Wn(e) {
  var i, r;
  const { labelsSetting: t, percentagesSetting: n } = pt[e];
  return {
    showLabels: ((i = game.settings) == null ? void 0 : i.get(pe, t)) !== !1,
    showPercentages: ((r = game.settings) == null ? void 0 : r.get(pe, n)) === !0
  };
}
function Gi(e) {
  return pt[e].defaults.map((t) => ({ id: t, label: t }));
}
function sn(e) {
  var n, i;
  const t = (i = (n = game.settings) == null ? void 0 : n.get(pe, pt[e].setting)) == null ? void 0 : i.ratings;
  return Array.isArray(t) ? t.filter((r) => typeof (r == null ? void 0 : r.id) == "string" && r.id && typeof r.label == "string" && r.label.trim()) : Gi(e);
}
function dr(e) {
  return String(e || "galaxy-map").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "galaxy-map";
}
function ur(e, t) {
  const n = JSON.stringify(t, null, 2), i = globalThis.saveDataToFile;
  if (typeof i == "function") {
    i(n, "application/json", e);
    return;
  }
  const r = new Blob([n], { type: "application/json" }), a = URL.createObjectURL(r), d = document.createElement("a");
  d.href = a, d.download = e, document.body.appendChild(d), d.click(), d.remove(), setTimeout(() => URL.revokeObjectURL(a), 0);
}
function Me(e) {
  const t = document.createElement("div");
  return t.textContent = String(e ?? ""), t.innerHTML;
}
function zi(e) {
  return (e == null ? void 0 : e[0]) ?? e ?? null;
}
function Jn(e) {
  e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function fr(e = globalThis) {
  var r, a, d;
  const t = (d = (a = (r = e.foundry) == null ? void 0 : r.applications) == null ? void 0 : a.apps) == null ? void 0 : d.FilePicker, n = t == null ? void 0 : t.implementation;
  if (typeof n == "function") return n;
  if (typeof t == "function") return t;
  const i = typeof FilePicker == "function" ? FilePicker : e.FilePicker;
  return typeof i == "function" ? i : null;
}
function Bi(e) {
  const t = (n) => n ? e.querySelector(`[name="${n}"]`) : null;
  e.querySelectorAll("[data-browse-target]").forEach((n) => {
    n.addEventListener("click", (i) => {
      i.preventDefault();
      const r = t(n.dataset.browseTarget);
      if (!r) return;
      const a = fr();
      if (!a) {
        console.error("galaxy-map | Foundry FilePicker is unavailable.");
        return;
      }
      new a({
        type: "image",
        current: r.value,
        callback: (d) => {
          r.value = d, Jn(r);
        }
      }).browse();
    });
  }), e.querySelectorAll("[data-clear-target]").forEach((n) => {
    n.addEventListener("click", (i) => {
      i.preventDefault();
      const r = t(n.dataset.clearTarget);
      r && (r.value = "", Jn(r));
    });
  });
}
function mr(e) {
  var S;
  const {
    templateRoot: t,
    getMaps: n,
    prepareMapForManager: i,
    getRawMap: r,
    importMapData: a,
    exportMap: d,
    duplicateMap: c,
    deleteMap: p,
    createMap: y,
    deleteSystem: f,
    deleteObject: h,
    deleteRoute: b,
    deleteFaction: _,
    openMap: N,
    showMapToPlayers: D,
    hideSystemFromPlayers: A,
    hideRouteFromPlayers: $,
    hideFactionFromPlayers: G,
    notifyError: F,
    clearManagerApp: B
  } = e;
  return S = class extends Ht() {
    constructor(x = {}) {
      super(x);
      oe(this, "selectedMapId");
      oe(this, "activeTab");
      oe(this, "expandedSystemId");
      this.selectedMapId = x.selectedMapId ?? null, this.activeTab = ["systems", "routes", "factions"].includes(x.activeTab) ? x.activeTab : "systems", this.expandedSystemId = x.expandedSystemId;
    }
    async _prepareContext(x) {
      var se, ue;
      const E = await super._prepareContext(x), U = !De();
      U && this.activeTab === "factions" && (this.activeTab = "systems");
      const Q = n().sort((be, ve) => be.title.localeCompare(ve.title));
      (!this.selectedMapId || !Q.some((be) => be.id === this.selectedMapId)) && (this.selectedMapId = ((se = Q[0]) == null ? void 0 : se.id) ?? null);
      const X = this.selectedMapId ? i(r(this.selectedMapId)) : null;
      if (X) {
        const be = new Set(X.systems.map((ve) => ve.id));
        this.expandedSystemId && !be.has(this.expandedSystemId) && (this.expandedSystemId = void 0), this.expandedSystemId === void 0 && (this.expandedSystemId = ((ue = X.systems[0]) == null ? void 0 : ue.id) ?? null), X.systems = X.systems.map((ve) => ({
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
    _attachPartListeners(x, E, U) {
      var Q, X, se, ue, be, ve, Fe;
      super._attachPartListeners(x, E, U), Bt(this, E), (Q = E.querySelector("[data-action='create-map']")) == null || Q.addEventListener("click", () => this._onCreateMap()), (X = E.querySelector("[data-action='edit-map-metadata']")) == null || X.addEventListener("click", () => {
        this._openViewportEditor("map");
      }), (se = E.querySelector("[data-action='create-system']")) == null || se.addEventListener("click", () => {
        this._openViewportEditor("system");
      }), (ue = E.querySelector("[data-action='create-route']")) == null || ue.addEventListener("click", () => {
        this._openViewportEditor("route");
      }), (be = E.querySelector("[data-action='create-faction']")) == null || be.addEventListener("click", () => {
        this._openViewportEditor("faction");
      }), E.querySelectorAll("[data-manager-tab]").forEach((Y) => {
        Y.addEventListener("click", () => {
          const xe = Y.dataset.managerTab;
          !["systems", "routes", "factions"].includes(xe) || xe === this.activeTab || (this.activeTab = xe, this.render({ force: !0 }));
        });
      }), E.querySelectorAll("[data-toggle-system]").forEach((Y) => {
        Y.addEventListener("click", () => {
          const xe = Y.dataset.toggleSystem;
          this.expandedSystemId = this.expandedSystemId === xe ? null : xe, this.render({ force: !0 });
        });
      }), E.querySelectorAll("[data-edit-system]").forEach((Y) => {
        Y.addEventListener("click", () => this._openViewportEditor("system", { id: Y.dataset.editSystem }));
      }), E.querySelectorAll("[data-create-object]").forEach((Y) => {
        Y.addEventListener("click", () => this._openViewportEditor("entity", { systemId: Y.dataset.createObject }));
      }), E.querySelectorAll("[data-edit-object]").forEach((Y) => {
        Y.addEventListener("click", () => this._openViewportEditor("entity", { systemId: Y.dataset.objectSystem, id: Y.dataset.editObject }));
      }), E.querySelectorAll("[data-delete-object]").forEach((Y) => {
        Y.addEventListener("click", () => this._confirmDeleteObject(Y.dataset.objectSystem, Y.dataset.deleteObject));
      }), E.querySelectorAll("[data-show-system]").forEach((Y) => {
        Y.addEventListener("click", () => A(this.selectedMapId, Y.dataset.showSystem, !1));
      }), E.querySelectorAll("[data-hide-system]").forEach((Y) => {
        Y.addEventListener("click", () => A(this.selectedMapId, Y.dataset.hideSystem, !0));
      }), E.querySelectorAll("[data-delete-system]").forEach((Y) => {
        Y.addEventListener("click", () => this._confirmDeleteSystem(Y.dataset.deleteSystem));
      }), E.querySelectorAll("[data-edit-route]").forEach((Y) => {
        Y.addEventListener("click", () => this._openViewportEditor("route", { id: Y.dataset.editRoute, systemId: Y.dataset.routeSystem }));
      }), E.querySelectorAll("[data-show-route]").forEach((Y) => {
        Y.addEventListener("click", () => $(this.selectedMapId, Y.dataset.showRoute, !1, Y.dataset.routeSystem));
      }), E.querySelectorAll("[data-hide-route]").forEach((Y) => {
        Y.addEventListener("click", () => $(this.selectedMapId, Y.dataset.hideRoute, !0, Y.dataset.routeSystem));
      }), E.querySelectorAll("[data-delete-route]").forEach((Y) => {
        Y.addEventListener("click", () => this._confirmDeleteRoute(Y.dataset.deleteRoute, Y.dataset.routeSystem));
      }), E.querySelectorAll("[data-edit-faction]").forEach((Y) => {
        Y.addEventListener("click", () => this._openViewportEditor("faction", { id: Y.dataset.editFaction }));
      }), E.querySelectorAll("[data-show-faction]").forEach((Y) => {
        Y.addEventListener("click", () => G(this.selectedMapId, Y.dataset.showFaction, !1));
      }), E.querySelectorAll("[data-hide-faction]").forEach((Y) => {
        Y.addEventListener("click", () => G(this.selectedMapId, Y.dataset.hideFaction, !0));
      }), E.querySelectorAll("[data-delete-faction]").forEach((Y) => {
        Y.addEventListener("click", () => this._confirmDeleteFaction(Y.dataset.deleteFaction));
      }), (ve = E.querySelector("[data-action='export-map']")) == null || ve.addEventListener("click", () => {
        this.selectedMapId && d(this.selectedMapId);
      }), (Fe = E.querySelector("[data-action='import-map']")) == null || Fe.addEventListener("click", () => this._onImportMap()), E.querySelectorAll("[data-select-map]").forEach((Y) => {
        Y.addEventListener("click", () => {
          this.selectedMapId = Y.dataset.selectMap, this.expandedSystemId = void 0, this.render({ force: !0 });
        });
      }), E.querySelectorAll("[data-open-map]").forEach((Y) => {
        Y.addEventListener("click", () => N(Y.dataset.openMap));
      }), E.querySelectorAll("[data-show-map]").forEach((Y) => {
        Y.addEventListener("click", () => D(Y.dataset.showMap));
      }), E.querySelectorAll("[data-duplicate-map]").forEach((Y) => {
        Y.addEventListener("click", async () => {
          const xe = await c(Y.dataset.duplicateMap);
          xe && (this.selectedMapId = xe.id, this.render({ force: !0 }));
        });
      }), E.querySelectorAll("[data-delete-map]").forEach((Y) => {
        Y.addEventListener("click", async () => {
          const xe = Y.dataset.deleteMap, qe = r(xe);
          await Dialog.confirm({
            title: "Delete Galaxy Map",
            content: `<p>Delete <strong>${Me((qe == null ? void 0 : qe.title) ?? xe)}</strong>? This cannot be undone.</p>`
          }, it) && (await p(xe), this.selectedMapId === xe && (this.selectedMapId = null), this.render({ force: !0 }));
        });
      });
    }
    _onImportMap() {
      const x = document.createElement("input");
      x.type = "file", x.accept = ".json,application/json", x.addEventListener("change", async () => {
        var U;
        const E = (U = x.files) == null ? void 0 : U[0];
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
      }, { once: !0 }), x.click();
    }
    async _onCreateMap() {
      const x = await y({
        title: "New Galaxy Map",
        subtitle: "Uncharted theatre",
        description: "A campaign-scale navigation map.",
        visibility: "players",
        factions: De() ? [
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
      x && (this.selectedMapId = x.id, this.render({ force: !0 }));
    }
    _openViewportEditor(x, E = {}) {
      var U, Q;
      this.selectedMapId && ((Q = (U = N(this.selectedMapId)) == null ? void 0 : U.openEditor) == null || Q.call(U, x, E));
    }
    async _confirmDeleteSystem(x) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, it) && await f(this.selectedMapId, x);
    }
    async _confirmDeleteObject(x, E) {
      await Dialog.confirm({
        title: "Delete Location",
        content: "<p>Delete this location and its linked content from the system?</p>"
      }) && await h(this.selectedMapId, x, E);
    }
    async _confirmDeleteRoute(x, E = "") {
      await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, it) && await b(this.selectedMapId, x, E);
    }
    async _confirmDeleteFaction(x) {
      await Dialog.confirm({
        title: "Delete Faction",
        content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>"
      }, it) && await _(this.selectedMapId, x);
    }
    async close(x = {}) {
      return B(this), super.close(x);
    }
  }, oe(S, "DEFAULT_OPTIONS", {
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
  }), oe(S, "PARTS", {
    main: {
      template: `${t}/map-manager.hbs`
    }
  }), S;
}
function pr(e, t) {
  if (!(e != null && e.grid.enabled) || e.territory !== "hex") return !1;
  const n = new Set(t.map((i) => i.id));
  return Object.values(e.sectors).some((i) => n.has(i.factionId));
}
const hr = 22;
function gr(e) {
  const t = [];
  for (const n of e) {
    const i = t.find((r) => r.every((a) => Math.hypot(n[0] - a[0], n[1] - a[1]) <= hr));
    i ? i.push(n) : t.push([n]);
  }
  return t;
}
const Zn = (e, t) => e[0] - t[0] || e[1] - t[1];
function Kn(e) {
  return e.sort(Zn).filter((t, n) => n === 0 || Zn(t, e[n - 1]) !== 0);
}
function yr(e) {
  const t = (i, r, a) => (r[0] - i[0]) * (a[1] - i[1]) - (r[1] - i[1]) * (a[0] - i[0]), n = (i) => {
    const r = [];
    for (const a of i) {
      for (; r.length > 1 && t(r[r.length - 2], r[r.length - 1], a) <= 0; ) r.pop();
      r.push(a);
    }
    return r.slice(0, -1);
  };
  return [...n(e), ...n([...e].reverse())];
}
function Hi(e, t, { cluster: n = !0 } = {}) {
  const i = /* @__PURE__ */ new Map();
  for (const c of e) {
    if (!c.factionId || c.obscured || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
    const p = i.get(c.factionId) ?? [];
    p.push([Math.max(0, Math.min(100, c.x)), Math.max(0, Math.min(100, c.y))]), i.set(c.factionId, p);
  }
  const r = n ? 5 : 7, a = n ? 7 : 9, d = (c) => Math.round(Math.max(1, Math.min(99, c)) * 100) / 100;
  return t.filter((c) => c.kind !== "minor").flatMap(({ id: c, name: p, color: y }) => {
    const f = Kn(i.get(c) ?? []);
    return f.length ? (n ? gr(f) : [f]).map((h) => {
      const b = Kn(h.flatMap(([D, A]) => Array.from({ length: 12 }, ($, G) => {
        const F = G * Math.PI / 6;
        return [d(D + Math.cos(F) * r), d(A + Math.sin(F) * a)];
      }))), _ = yr(b), N = _.reduce(({ left: D, right: A, top: $ }, [G, F]) => ({
        left: Math.min(D, G),
        right: Math.max(A, G),
        top: Math.min($, F)
      }), { left: 100, right: 0, top: 100 });
      return {
        id: c,
        name: p,
        color: y,
        hull: _,
        members: h,
        points: _.map((D) => D.join(",")).join(" "),
        labelX: Math.max(12, Math.min(88, (N.left + N.right) / 2)),
        labelY: Math.max(3, N.top + 1)
      };
    }) : [];
  });
}
function Ui() {
  var e, t, n;
  try {
    const i = (t = (e = game.modules) == null ? void 0 : e.get) == null ? void 0 : t.call(e, "bounty-board");
    if ((i == null ? void 0 : i.active) === !1) return null;
    const r = i.api ?? ((n = game.scifiSuite) == null ? void 0 : n.bountyBoard);
    return typeof (r == null ? void 0 : r.getBountiesForScene) == "function" ? r : null;
  } catch {
    return null;
  }
}
function br(e) {
  const t = Ui();
  if (!t || !Array.isArray(e == null ? void 0 : e.sceneIds)) return [];
  const n = /* @__PURE__ */ new Set(), i = [];
  try {
    for (const r of e.sceneIds)
      for (const a of t.getBountiesForScene(String(r)) ?? []) {
        const d = String((a == null ? void 0 : a.id) ?? "");
        !d || n.has(d) || (n.add(d), i.push({
          id: d,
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
  return i;
}
function Sr(e) {
  try {
    const t = Ui();
    return typeof (t == null ? void 0 : t.openBounty) == "function" && t.openBounty(String(e)) !== !1;
  } catch {
    return !1;
  }
}
const tt = /* @__PURE__ */ new Map(), vr = 40, Ir = 192;
function wr(e) {
  return new Promise((t, n) => {
    const i = new Image();
    i.onload = () => t(i), i.onerror = () => n(new Error("Image unavailable")), i.src = e;
  });
}
async function xr(e) {
  if (!e) return null;
  try {
    const t = await wr(e), n = Math.min(1, Ir / Math.max(t.naturalWidth || t.width, t.naturalHeight || t.height)), i = Math.max(2, Math.round((t.naturalWidth || t.width) * n)), r = Math.max(2, Math.round((t.naturalHeight || t.height) * n)), a = document.createElement("canvas");
    a.width = i, a.height = r;
    const d = a.getContext("2d", { willReadFrequently: !0 });
    if (!d) return null;
    d.drawImage(t, 0, 0, i, r);
    const c = d.getImageData(0, 0, i, r), p = d.createImageData(i, r), y = new Float32Array(i * r);
    for (let h = 0; h < y.length; h++) {
      const b = h * 4;
      y[h] = c.data[b] * 0.299 + c.data[b + 1] * 0.587 + c.data[b + 2] * 0.114;
    }
    const f = (h, b) => y[b * i + h];
    for (let h = 1; h < r - 1; h++)
      for (let b = 1; b < i - 1; b++) {
        const _ = -f(b - 1, h - 1) + f(b + 1, h - 1) - 2 * f(b - 1, h) + 2 * f(b + 1, h) - f(b - 1, h + 1) + f(b + 1, h + 1), N = -f(b - 1, h - 1) - 2 * f(b, h - 1) - f(b + 1, h - 1) + f(b - 1, h + 1) + 2 * f(b, h + 1) + f(b + 1, h + 1), D = Math.hypot(_, N), A = Math.max(0, Math.min(235, (D - 34) * 2.1)), $ = (h * i + b) * 4;
        p.data[$] = 104, p.data[$ + 1] = 241, p.data[$ + 2] = 255, p.data[$ + 3] = A;
      }
    return d.clearRect(0, 0, i, r), d.putImageData(p, 0, 0), a.toDataURL("image/png");
  } catch {
    return null;
  }
}
function Mr(e, t = "") {
  const n = `${t}\0${e}`, i = tt.get(n);
  if (i)
    return tt.delete(n), tt.set(n, i), i;
  for (; tt.size >= vr; ) {
    const a = tt.keys().next().value;
    if (a === void 0) break;
    tt.delete(a);
  }
  const r = xr(e);
  return tt.set(n, r), r;
}
function Er({ root: e, stage: t, resolveItems: n, onOpen: i }) {
  const r = e.querySelector("[data-intel-layer]");
  if (!r) return null;
  const a = new AbortController(), d = a.signal, c = document.createElement("aside");
  c.className = "gmf-intel-callout", c.setAttribute("aria-label", "Bounty intel"), c.hidden = !0, c.innerHTML = `
    <span class="gmf-intel-callout__connector" aria-hidden="true"></span>
    <div class="gmf-intel-callout__stack" data-intel-list role="group" aria-label="Matching bounties"></div>`, r.append(c);
  let p = [], y = null, f = null, h = null, b = 0, _ = 0;
  const N = () => {
    f && clearTimeout(f), f = null;
  }, D = () => {
    b++, h && clearTimeout(h), h = null, f = null, y = null, p = [], _++, c.hidden = !0, c.classList.remove("is-visible", "is-left");
  }, A = (S = 180) => {
    N(), b++, h && clearTimeout(h), h = null, f = setTimeout(D, S);
  }, $ = () => {
    if (!y || c.hidden) return;
    const S = t.getBoundingClientRect(), C = y.getBoundingClientRect();
    c.style.setProperty("--gmf-intel-stack-height", `${Math.max(80, S.height - 72)}px`);
    const R = c.offsetWidth || 224, x = c.offsetHeight || 126, E = C.right - S.left + R + 24 > S.width, U = E ? C.left - S.left - R - 18 : C.right - S.left + 18, Q = Math.max(48, Math.min(S.height - x - 12, C.top - S.top + C.height / 2 - x / 2));
    c.classList.toggle("is-left", E), c.style.left = `${Math.max(8, U)}px`, c.style.top = `${Q}px`;
  }, G = () => {
    const S = c.querySelector("[data-intel-list]");
    if (!S || !p.length) return D();
    S.replaceChildren();
    const C = ++_;
    p.forEach((R, x) => {
      const E = document.createElement("button");
      E.type = "button", E.className = "gmf-intel-callout__body", E.dataset.intelOpen = R.id, E.style.setProperty("--gmf-intel-index", String(x)), E.style.setProperty("--gmf-intel-delay", `${x * 55}ms`), E.innerHTML = `
        <span class="gmf-intel-callout__portrait"><img alt="" hidden /><i class="fa-solid fa-crosshairs"></i></span>
        <span class="gmf-intel-callout__copy"><small></small><strong></strong><span></span></span>`;
      const U = E.querySelector("strong"), Q = E.querySelector("small"), X = E.querySelector(".gmf-intel-callout__copy > span"), se = E.querySelector("img"), ue = E.querySelector("i");
      U && (U.textContent = R.name), Q && (Q.textContent = `BOUNTY // ${(R.statusLabel || "INTEL").toUpperCase()}`), X && (X.textContent = R.reward || ""), E.addEventListener("click", () => i(R.id), { signal: d }), R.image && se && (se.src = R.image, se.classList.add("is-css-fallback"), se.hidden = !1, ue && (ue.hidden = !0), se.onerror = () => {
        C === _ && (se.hidden = !0, ue && (ue.hidden = !1));
      }, Mr(R.image, R.id).then((be) => {
        !be || C !== _ || !E.isConnected || (se.classList.remove("is-css-fallback"), se.src = be);
      })), S.append(E);
    }), $();
  }, F = async (S) => {
    N(), y = S;
    const C = ++b;
    let R = [];
    try {
      R = await n(S.dataset.systemId ?? "");
    } catch {
    }
    if (!(C !== b || y !== S)) {
      if (!R.length) return D();
      p = R, c.hidden = !1, G(), requestAnimationFrame(() => {
        $(), c.classList.add("is-visible");
      });
    }
  }, B = (S) => {
    N(), b++, h && clearTimeout(h), h = setTimeout(() => {
      h = null, F(S);
    }, 90);
  };
  return e.querySelectorAll("[data-system-id]").forEach((S) => {
    S.addEventListener("pointerenter", () => B(S), { signal: d }), S.addEventListener("pointerleave", () => A(), { signal: d }), S.addEventListener("focus", () => B(S), { signal: d }), S.addEventListener("blur", () => A(), { signal: d }), S.addEventListener("pointerdown", () => D(), { signal: d });
  }), c.addEventListener("pointerenter", N, { signal: d }), c.addEventListener("pointerleave", () => A(), { signal: d }), c.addEventListener("click", (S) => S.stopPropagation(), { signal: d }), t.addEventListener("wheel", () => requestAnimationFrame($), { signal: d }), window.addEventListener("resize", $, { signal: d }), {
    dispose() {
      b++, f && clearTimeout(f), h && clearTimeout(h), a.abort(), c.remove();
    }
  };
}
function Lr({ host: e }) {
  const t = document.createElement("aside");
  t.className = "gmf-location-callout", t.hidden = !0, t.innerHTML = `
    <span class="gmf-location-callout__connector" aria-hidden="true"></span>
    <strong data-location-name></strong>`, e.append(t);
  let n = null, i = { x: 0, y: 0, visible: !1 }, r = null;
  const a = () => {
    r && clearTimeout(r), r = null;
  }, d = () => {
    a(), n = null, t.hidden = !0, t.classList.remove("is-visible", "is-left");
  }, c = () => {
    if (!n || t.hidden || !i.visible) return;
    const f = t.offsetWidth || 180, h = t.offsetHeight || 24, b = i.x + f + 76 > e.clientWidth, _ = b ? i.x - f - 64 : i.x + 64, N = Math.max(8, Math.min(e.clientHeight - h - 8, i.y - h / 2));
    t.classList.toggle("is-left", b), t.style.left = `${Math.max(8, _)}px`, t.style.top = `${N}px`;
  }, p = (f) => {
    a(), n = f;
    const h = t.querySelector("[data-location-name]");
    h && (h.textContent = f.missing ? "Missing linked scene" : f.accessible ? f.name : "Restricted location"), t.hidden = !1, c(), requestAnimationFrame(() => {
      c(), t.classList.add("is-visible");
    });
  }, y = (f = 180) => {
    a(), r = setTimeout(d, f);
  };
  return {
    show: p,
    scheduleHide: y,
    hide: d,
    setAnchor(f) {
      if (i = f, !f.visible) return y(40);
      c();
    },
    dispose() {
      d(), t.remove();
    }
  };
}
function Pr(e, t, n, i) {
  const r = n.querySelector("[data-ship-layer]"), a = n.querySelector(".gmf-map-stage");
  if (!r || !a) return Promise.resolve();
  const d = (r.parentElement ?? a).getBoundingClientRect(), c = (t.x - e.x) * d.width / 100, p = (t.y - e.y) * d.height / 100, y = Math.atan2(p, c) * 180 / Math.PI, f = document.createElement("div");
  if (f.className = "gmf-travel-ship", f.innerHTML = '<i class="fa-solid fa-rocket"></i>', f.style.left = `${e.x}%`, f.style.top = `${e.y}%`, f.style.setProperty("--gmf-ship-angle", `${y}deg`), r.replaceChildren(f), i && i.length > 2 && typeof f.animate == "function" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const h = [e, ...i.slice(1, -1), t], b = [];
    let _ = 0;
    for (let N = 1; N < h.length; N++) {
      const D = h[N - 1], A = h[N], $ = (A.x - D.x) * d.width, G = (A.y - D.y) * d.height, F = Math.hypot($, G);
      if (!F) continue;
      const S = `translate(-50%, -50%) rotate(${Math.atan2(G, $) * 180 / Math.PI}deg)`;
      b.push({ left: `${D.x}%`, top: `${D.y}%`, transform: S, offset: _ }), _ += F, b.push({ left: `${A.x}%`, top: `${A.y}%`, transform: S, offset: _ });
    }
    if (_ > 0) {
      for (const D of b) D.offset /= _;
      return f.animate(b, { duration: jt, fill: "forwards", easing: "linear" }).finished.then(() => f.remove(), () => f.remove());
    }
  }
  return new Promise((h) => {
    let b = !1;
    const _ = () => {
      b || (b = !0, f.removeEventListener("transitionend", _), f.classList.add("is-arrived"), globalThis.setTimeout(() => {
        f.remove(), h();
      }, 260));
    };
    f.addEventListener("transitionend", _, { once: !0 }), requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        f.style.left = `${t.x}%`, f.style.top = `${t.y}%`;
      });
    }), globalThis.setTimeout(_, jt);
  });
}
function Tr(e, t, n) {
  const i = e.querySelector(".gmf-orbits"), r = i ? t.rings.map((G) => {
    const F = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    return F.setAttribute("vector-effect", "non-scaling-stroke"), i.append(F), { ...G, ellipse: F };
  }) : [], a = Array.from(e.querySelectorAll(".gmf-system[data-system-id]")), d = Array.from(e.querySelectorAll("[data-route-from][data-route-to]")), c = new Map(d.filter((G) => G.tagName.toLowerCase() === "polyline").map((G) => [G, (G.getAttribute("points") ?? "").trim().split(/\s+/).slice(1, -1).join(" ")])), p = e.querySelector("[data-route-preview]"), y = Array.from(e.querySelectorAll("[data-territory-faction]")), f = Array.from(e.querySelectorAll("[data-territory-label]")), h = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  let b = yi, _ = null, N;
  const D = (G = lt()) => t.positions(b, G, !h.matches, N);
  function A() {
    const G = D();
    for (const F of a) {
      const B = G.get(F.dataset.systemId);
      if (!B) continue;
      const S = `${Number(B.x.toFixed(5))}%`, C = `${Number(B.y.toFixed(5))}%`;
      F.style.left !== S && (F.style.left = S), F.style.top !== C && (F.style.top = C);
    }
    if (p && p.dataset.start && p.dataset.end) {
      const F = G.get(p.dataset.start), B = G.get(p.dataset.end);
      if (F && B) {
        const S = `${F.x},${F.y} ${p.dataset.bends} ${B.x},${B.y}`;
        p.getAttribute("points") !== S && p.setAttribute("points", S);
      }
    }
    for (const F of d) {
      const B = G.get(F.dataset.routeFrom), S = G.get(F.dataset.routeTo);
      if (B && S && c.has(F)) {
        const C = `${B.x},${B.y} ${c.get(F)} ${S.x},${S.y}`;
        F.getAttribute("points") !== C && F.setAttribute("points", C);
      } else B && S && (Je(F, "x1", B.x), Je(F, "y1", B.y), Je(F, "x2", S.x), Je(F, "y2", S.y));
    }
    for (const { centerId: F, radius: B, ellipse: S } of r) {
      const C = G.get(F), R = vi(B, b);
      Je(S, "cx", C.x), Je(S, "cy", C.y), Je(S, "rx", R.x), Je(S, "ry", R.y);
    }
    if (n && y.length) {
      const F = Hi(n.members.map((B) => ({
        ...B,
        ...G.get(B.id)
      })), n.factions, { cluster: !1 });
      for (const B of F) {
        const S = y.find((R) => R.dataset.territoryFaction === B.id);
        S && S.getAttribute("points") !== B.points && S.setAttribute("points", B.points);
        const C = f.find((R) => R.dataset.territoryLabel === B.id);
        C && (C.style.left = `${B.labelX}%`, C.style.top = `${B.labelY}%`);
      }
    }
  }
  function $() {
    _ !== null && cancelAnimationFrame(_), _ = null, e.isConnected && (A(), t.animated && !h.matches && (_ = requestAnimationFrame($)));
  }
  return h.addEventListener("change", $), {
    get aspect() {
      return b;
    },
    get motion() {
      return !h.matches;
    },
    setAspect(G) {
      Number.isFinite(G) && G > 0 && (b = G), $();
    },
    previewDrag(G, F) {
      N = { id: G, point: F }, A();
    },
    finishDrag(G, F) {
      var R;
      const B = (R = t.attachments.get(G)) == null ? void 0 : R.attachment, S = B && D().get(B.centerId);
      if (!B || !S) return;
      const C = Ii(F, S, b);
      return N = { id: G, point: F, angle: C }, { centerId: B.centerId, orbitId: B.orbitId, angle: C };
    },
    cancelDrag() {
      N = void 0, A();
    },
    position(G, F) {
      return t.attachments.has(G) ? D(F).get(G) : void 0;
    },
    dispose() {
      _ !== null && cancelAnimationFrame(_), h.removeEventListener("change", $);
    }
  };
}
function Je(e, t, n) {
  const i = String(n);
  e.getAttribute(t) !== i && e.setAttribute(t, i);
}
function _r(e, t) {
  const n = e.querySelector("[data-orbit-editor]");
  if (!n) return;
  const i = n.querySelector("[data-orbit-rows]"), r = n.querySelector("[data-orbit-row-template]"), a = n.querySelector("[data-orbit-attachment]"), d = n.querySelector("[data-orbit-placement]"), c = n.querySelector("[data-orbit-angle]"), p = n.querySelector("[data-orbit-motion]"), y = n.querySelector("[data-orbit-speed]"), f = n.querySelector("[data-orbit-period]");
  function h(N, D = !1) {
    const A = r.content.firstElementChild.cloneNode(!0), $ = A.querySelector("[data-orbit-radius]");
    A.dataset.orbitId = N.id, $.value = String(N.radius), A.querySelector("[data-remove-orbit]").addEventListener("click", () => A.remove()), i.append(A), D && $.focus();
  }
  for (const N of t.orbits ?? []) h(N);
  n.querySelector("[data-add-orbit]").addEventListener("click", () => {
    h({ id: _e("orbit"), radius: Math.min(100, 15 + i.childElementCount * 10) }, !0);
  });
  const b = t.orbit;
  b && (c.value = String(b.angle), b.period && (p.value = b.clockwise ? "clockwise" : "counterclockwise", f.value = String(b.period)));
  function _() {
    d.hidden = !a.value;
    const N = e.querySelector('[name="elevation"]'), D = e.querySelector('[name="inclination"]');
    N && (N.disabled = !d.hidden), D && (D.disabled = d.hidden), c.disabled = d.hidden, y.hidden = p.value === "fixed", f.disabled = d.hidden || y.hidden;
  }
  return a.addEventListener("change", _), p.addEventListener("change", _), _(), () => {
    const N = Array.from(i.querySelectorAll("[data-orbit-row]"), (C) => ({
      id: C.dataset.orbitId,
      radius: Number(C.querySelector("[data-orbit-radius]").value)
    })), D = t.orbits ?? [], $ = N.length !== D.length || N.some((C, R) => C.id !== D[R].id || C.radius !== D[R].radius) ? { orbits: N } : {};
    if (!a.value) return b ? { ...$, orbit: null } : $;
    const [G, F] = JSON.parse(a.value), B = {
      centerId: G,
      orbitId: F,
      angle: Number(c.value),
      period: y.hidden ? 0 : Number(f.value),
      clockwise: y.hidden ? (b == null ? void 0 : b.clockwise) ?? !0 : p.value === "clockwise"
    };
    return b && Object.entries(B).every(([C, R]) => b[C] === R) ? $ : { ...$, orbit: { ...B, epoch: lt() } };
  };
}
const kr = 8e4, Vi = 3e4;
class qr {
  constructor() {
    oe(this, "items", []);
  }
  push(t) {
    let n = this.items.length;
    for (this.items.push(t); n > 0; ) {
      const i = Math.floor((n - 1) / 2);
      if (this.items[i].cost <= t.cost) break;
      this.items[n] = this.items[i], n = i;
    }
    this.items[n] = t;
  }
  pop() {
    const t = this.items[0], n = this.items.pop();
    if (!this.items.length) return t;
    let i = 0;
    for (; 2 * i + 1 < this.items.length; ) {
      let r = 2 * i + 1;
      if (r + 1 < this.items.length && this.items[r + 1].cost < this.items[r].cost && r++, n.cost <= this.items[r].cost) break;
      this.items[i] = this.items[r], i = r;
    }
    return this.items[i] = n, t;
  }
}
function Cr(e, t, n, i) {
  if (!ut(e, n) || !ut(t, n)) return null;
  const r = ye(e), a = ye(t), d = /* @__PURE__ */ new Map([[r, 0]]), c = /* @__PURE__ */ new Map(), p = new qr();
  p.push({ hex: e, key: r, cost: 0 });
  for (let y = 0; p.items.length && y < kr; y++) {
    const f = p.pop();
    if (f.cost === d.get(f.key)) {
      if (f.key === a) {
        const h = [f.hex];
        let b = c.get(f.key);
        for (; b; )
          h.push(b.hex), b = c.get(b.key);
        return h.reverse();
      }
      for (const h of Vs(f.hex)) {
        if (!ut(h, n)) continue;
        const b = ye(h), _ = f.cost + i(b);
        !Number.isFinite(_) || _ >= (d.get(b) ?? 1 / 0) || (d.set(b, _), c.set(b, f), p.push({ hex: h, key: b, cost: _ }));
      }
    }
  }
  return null;
}
const Yi = { minutes: 1 / 60, hours: 1, days: 24 };
function Xi(e, t) {
  return t && (e == null ? void 0 : e.visibility) !== "players" ? void 0 : e;
}
function Wi(e, t, n) {
  return {
    fuel: e * t.fuelRate * ((n == null ? void 0 : n.fuelMultiplier) ?? 1) + ((n == null ? void 0 : n.extraFuel) ?? 0),
    hours: e / t.speed * Yi[t.timeUnit] * ((n == null ? void 0 : n.timeMultiplier) ?? 1) + ((n == null ? void 0 : n.extraHours) ?? 0)
  };
}
function Ar(e, t, n, i, { player: r, onUnavailable: a } = {}) {
  let d = 0, c = 0;
  if (!e.length || e.length > Vi + 1) return null;
  for (let f = 0; f < e.length; f++) {
    if (!ut(e[f], t.grid)) return null;
    if (!f) continue;
    if (xi(e[f - 1], e[f]) !== 1) return null;
    const h = Xi(t.sectors[ye(e[f])], r);
    if (h != null && h.blocked)
      return a == null || a("This course crosses a blocked sector."), null;
    const b = Wi(t.grid.distance, n, h);
    d += b.fuel, c += b.hours;
  }
  (i == null ? void 0 : i.calculation) === "modified" && (d *= i.fuelMultiplier, c *= i.timeMultiplier);
  const p = e.length - 1, y = p * t.grid.distance;
  return [d, c, y].every((f) => Number.isFinite(f) && f >= 0) ? { fuel: d, hours: c, steps: p, distance: y } : null;
}
function Et(e) {
  const t = (r) => new Intl.NumberFormat(void 0, { maximumSignificantDigits: 7 }).format(r), n = e.hex ? `${t(e.steps)} ${e.steps === 1 ? "sector" : "sectors"} · ` : "", i = e.hours === null ? e.travelTime || "Unknown time" : `${t(e.hours / Yi[e.timeUnit])} ${e.timeUnit}`;
  return `${n}${t(e.fuel)} ${e.fuelLabel} · ${i}`;
}
function Ji(e, t, n) {
  return e.fromSystemId === t && e.toSystemId === n || e.toSystemId === t && e.fromSystemId === n;
}
function Or(e, t) {
  return t ? Rt(t).positions(e.navigation.grid.aspect, 0, !1) : /* @__PURE__ */ new Map();
}
function rn(e, t, n, i = !1) {
  return [{ x: t.x, y: t.y }, ...i ? [...e.waypoints].reverse() : e.waypoints, { x: n.x, y: n.y }];
}
function It(e, t, n, i, r = {}) {
  var R;
  function a(x) {
    var E;
    return (E = r.onUnavailable) == null || E.call(r, x), null;
  }
  if (!t || !n || t.id === n.id) return null;
  const d = e.navigation, c = d.grid, p = i.routeId ? e.routes.find((x) => x.id === i.routeId && Ji(x, t.id, n.id) && (!r.player || x.visibility === "players")) : void 0;
  if (i.routeId && !p || !p && (!c.enabled || d.mode === "classic"))
    return a("No saved route is available for this journey.");
  const y = (p == null ? void 0 : p.calculation) === "manual";
  if (!c.enabled && !y) return a("Enable grid features to calculate travel costs.");
  const f = d.profiles.find((x) => x.id === ((p == null ? void 0 : p.profileId) ?? i.profileId ?? "default"));
  if (!f && !y) return a("The selected ship profile is missing.");
  const h = f ?? d.profiles[0], b = {
    manual: y,
    hex: c.enabled,
    fuelLabel: y ? "fuel" : h.fuelLabel,
    timeUnit: h.timeUnit,
    distanceUnit: c.unit,
    routeType: (p == null ? void 0 : p.type) ?? "Hex course",
    travelTime: y ? p.travelTime : ""
  };
  if (!c.enabled)
    return {
      ...b,
      path: [],
      points: rn(p, t, n, p.fromSystemId !== t.id),
      steps: 0,
      distance: 0,
      fuel: p.fuelCost,
      hours: null
    };
  const _ = Or(e, r.objects), N = _.get(t.id) ?? { x: t.x, y: t.y }, D = _.get(n.id) ?? { x: n.x, y: n.y }, A = i.waypoints ?? [];
  if (!Array.isArray(A) || A.length > zt || A.some((x) => !x || !Number.isFinite(x.x) || !Number.isFinite(x.y) || !Mt(x))) return null;
  const $ = p ? rn(p, N, D, p.fromSystemId !== t.id) : [N, ...A.map(({ x, y: E }) => ({ x, y: E })), D], G = $.map((x) => xt({ x: Math.max(0, Math.min(100, x.x)), y: Math.max(0, Math.min(100, x.y)) }, c)), F = !!p || !i.strategy || i.strategy === "direct", B = ((R = r.approvedPath) == null ? void 0 : R.slice()) ?? [];
  if (!r.approvedPath)
    if (F) B.push(...Us(G));
    else {
      if (!["shortest", "fuel", "fastest"].includes(i.strategy)) return null;
      B.push(G[0]);
      const x = (E) => {
        const U = Xi(d.sectors[E], r.player);
        if (U != null && U.blocked) return 1 / 0;
        const Q = Wi(c.distance, h, U);
        return i.strategy === "fuel" ? Q.fuel : i.strategy === "fastest" ? Q.hours : 1;
      };
      for (let E = 1; E < G.length; E++) {
        const U = Cr(G[E - 1], G[E], c, x);
        if (!U || B.length + U.length - 1 > Vi + 1) return null;
        B.push(...U.slice(1));
      }
    }
  if (!B.length || ye(B[0]) !== ye(G[0]) || ye(B.at(-1)) !== ye(G.at(-1))) return null;
  const S = Ar(B, d, h, p, r);
  if (!S) return null;
  const C = [N];
  if (F) C.push(...$.slice(1));
  else {
    let x = 0;
    for (let E = 1; E < G.length; E++) {
      for (; x < B.length && ye(B[x]) !== ye(G[E]); )
        x++, x < B.length && ye(B[x]) !== ye(G[E]) && C.push(mt(B[x], c));
      if (x === B.length) return null;
      C.push($[E]);
    }
  }
  return {
    ...b,
    ...S,
    path: B,
    points: C,
    fuel: y ? p.fuelCost : S.fuel,
    hours: y ? null : S.hours
  };
}
function $r(e, t, n, i) {
  var h;
  if ((h = e.currentLocation) != null && h.encounter) return null;
  const r = t ? e.systems.find((b) => b.id === t) : null;
  if (t && (!r || e.currentLocation.systemId !== t)) return null;
  const a = r ?? e, d = (r == null ? void 0 : r.objects) ?? e.systems, c = d.find((b) => b.id === (r ? e.currentLocation.objectId : e.currentSystemId)), p = d.find((b) => b.id === n);
  if (!c || !p || c.id === p.id) return null;
  const y = (b) => (r ? Pt(r, b) : b.visibility) === "players";
  if (i && (e.visibility !== "players" || r && r.visibility !== "players" || !y(c) || !y(p))) return null;
  const f = r ? d.filter((b) => !i || y(b)) : void 0;
  return { owner: a, from: c, to: p, objects: f, player: i };
}
function ot(e) {
  return JSON.stringify([
    e.path.map(ye),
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
function Qe(e, t = "") {
  return e.map(([n, i]) => `<option value="${Me(n)}"${n === t ? " selected" : ""}>${Me(i)}</option>`).join("");
}
function Fr(e, t = "default") {
  return Qe(e.map((n) => [n.id, n.name]), t);
}
function Pe(e, t, n, i = "text", r = "") {
  return `<label>${t}<input type="${i}" name="${e}" value="${Me(n)}" ${r}></label>`;
}
function Wt(e, t, n) {
  return `<label><input type="checkbox" name="${e}"${n ? " checked" : ""}> ${t}</label>`;
}
function Rr(e) {
  return e ? new Promise((t) => {
    const n = new Image(), i = globalThis.setTimeout(() => r(yt), 3e3);
    function r(a) {
      globalThis.clearTimeout(i), n.onload = n.onerror = null, t(a);
    }
    n.onload = () => r(n.naturalWidth / n.naturalHeight || yt), n.onerror = () => r(yt), n.src = e;
  }) : Promise.resolve(yt);
}
function jr(e, t, n) {
  var _, N, D;
  const i = e.querySelector("[data-navigation-settings]");
  if (!i) return;
  const r = He(t.navigation), { grid: a } = r, d = a.enabled || n && ((N = (_ = t.navigation) == null ? void 0 : _.grid) == null ? void 0 : N.enabled) == null;
  i.innerHTML = `<details class="gmf-navigation-settings">
    <summary>Navigation</summary>
    ${Wt("hex-enabled", "Enable grid features", d)}
    <fieldset class="gmf-grid-options" aria-label="Grid settings" data-grid-options>
    <div class="gmf-panel-create__grid">
      ${Pe("hex-columns", "Columns", a.columns ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
      ${Pe("hex-rows", "Rows", a.rows ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
    </div>
    <p class="gmf-empty-copy">Set both numbers to centre the grid. Hexes outside it appear fainter.</p>
    <div class="gmf-panel-create__grid">
      <label>Orientation<select name="hex-orientation">${Qe([["flat", "Flat-top"], ["point", "Point-top"]], a.orientation)}</select></label>
    </div>
    <details><summary>Fine-tune grid placement</summary>
    <p class="gmf-empty-copy">Clear Columns and Rows to set the size and position by hand.</p>
    <div class="gmf-panel-create__grid">
      ${Pe("hex-size", "Hex radius (% of map height)", Math.max(1, a.size), "number", 'min="1" max="50" step="any" required')}
      ${Pe("hex-originX", "Start from left (%)", a.originX, "number", 'min="-100" max="100" step="any" required')}
      ${Pe("hex-originY", "Start from top (%)", a.originY, "number", 'min="-100" max="100" step="any" required')}
      ${Pe("hex-aspect", "Map proportions (width ÷ height)", a.reference ? a.aspect : "", "number", 'min="0.1" max="10" step="any" placeholder="Use background"')}
    </div></details>
    <div class="gmf-panel-create__grid">
      ${Pe("hex-color", "Grid colour", a.color, "color")}
      ${Pe("hex-opacity", "Line opacity (0–1)", a.opacity, "number", 'min="0" max="1" step="any" required')}
      ${Pe("hex-distance", "Distance per hex", a.distance, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
      ${Pe("hex-unit", "Distance unit", a.unit, "text", 'maxlength="32" required')}
      <label>Faction territories<select name="hex-territory">${Qe([["automatic", "Automatic"], ["hex", "Painted sectors"]], r.territory)}</select></label>
    </div>
    ${Wt("hex-playersShow", "Players can show or hide the grid", a.playersShow)}
    ${Wt("hex-snap", "Centre markers on hexes", a.snap)}
    <details><summary>Ship speeds and fuel</summary>
      <div data-hex-profiles></div>
      <button type="button" data-hex-profile-add>Add ship profile</button>
    </details>
    </fieldset>
  </details>`;
  const c = (A) => i.querySelector(`[name="hex-${A}"]`);
  function p() {
    const A = !!(c("columns").value || c("rows").value);
    c("columns").required = c("rows").required = A;
    for (const $ of ["size", "originX", "originY"]) c($).disabled = A;
  }
  const y = i.querySelector("[data-grid-options]");
  function f() {
    y.hidden = y.disabled = !c("enabled").checked;
  }
  c("enabled").addEventListener("change", f), f(), c("columns").addEventListener("input", p), c("rows").addEventListener("input", p), p();
  const h = i.querySelector("[data-hex-profiles]");
  function b(A) {
    var G;
    const $ = document.createElement("fieldset");
    $.dataset.profileId = A.id, $.className = "gmf-nav-profile", $.innerHTML = `<legend>${A.id === "default" ? "Default profile" : "Ship profile"}</legend>
      <div class="gmf-panel-create__grid">
        ${Pe("profile-name", "Name", A.name, "text", 'maxlength="100" required')}
        ${Pe("profile-fuelRate", "Fuel per distance unit", A.fuelRate, "number", 'min="0" max="1000000000000" step="any" required')}
        ${Pe("profile-fuelLabel", "Fuel label", A.fuelLabel, "text", 'maxlength="32" required')}
        ${Pe("profile-speed", "Distance per minute, hour or day", A.speed, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
        <label>Time unit<select name="profile-timeUnit">${Qe([["minutes", "Minutes"], ["hours", "Hours"], ["days", "Days"]], A.timeUnit)}</select></label>
      </div>${A.id === "default" ? "" : '<button type="button" data-profile-remove>Remove profile</button>'}`, (G = $.querySelector("[data-profile-remove]")) == null || G.addEventListener("click", () => $.remove()), h.append($);
  }
  return r.profiles.forEach(b), (D = i.querySelector("[data-hex-profile-add]")) == null || D.addEventListener("click", () => {
    h.childElementCount >= 64 || b({ id: crypto.randomUUID(), name: "Ship", speed: 1, fuelRate: 1, fuelLabel: "fuel", timeUnit: "hours" });
  }), async (A) => {
    const $ = (x) => A[`hex-${x}`], G = $("enabled") === "on";
    function F(x, E) {
      for (const U of Object.keys(A)) (U.startsWith("hex-") || U.startsWith("profile-")) && delete A[U];
      return Object.assign(A, { navigation: x, confirmedGridGeometry: E }), !0;
    }
    if (!G) return F({ ...r, grid: { ...a, enabled: !1 } });
    const B = $("aspect") || await Rr(A.backgroundImage), S = Array.from(h.querySelectorAll("[data-profile-id]"), (x) => ({
      id: x.dataset.profileId,
      ...Object.fromEntries(Array.from(
        x.querySelectorAll("[name]"),
        (E) => [E.name.slice(8), E.value]
      ))
    })), C = He({
      mode: r.mode,
      territory: $("territory"),
      profiles: S,
      grid: {
        columns: $("columns"),
        rows: $("rows"),
        enabled: G,
        aspect: B,
        reference: !!$("aspect") || G,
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
    $("columns") || Object.assign(C.grid, { columns: null, rows: null });
    let R;
    if (Ft(r, C)) {
      if (!await Dialog.confirm({
        title: "Clear edited sectors?",
        content: "<p>Changing the grid will clear all sector edits, including faction control. Your waypoints will stay in place.</p>"
      })) return !1;
      R = Ue(a);
    }
    return F(C, R);
  };
}
function bt(e) {
  const t = e.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  if (t.length > zt) return null;
  const n = t.map((r) => r.split(","));
  if (n.some((r) => r.length !== 2)) return null;
  const i = fn(n.map(([r, a]) => ({ x: r, y: a })));
  return i.length === t.length ? i : null;
}
function Nr(e, t, n, i, r = 8) {
  let a, d = r ** 2;
  for (let c = 0; c < e.length - 1; c++) {
    const p = e[c], y = e[c + 1], f = (y.x - p.x) * n / 100, h = (y.y - p.y) * i / 100, b = f * f + h * h;
    if (!b) continue;
    const _ = (t.x - p.x) * n / 100, N = (t.y - p.y) * i / 100, D = Math.max(0, Math.min(1, (_ * f + N * h) / b)), A = (_ - D * f) ** 2 + (N - D * h) ** 2;
    A >= d || (d = A, a = { index: c, x: p.x + D * (y.x - p.x), y: p.y + D * (y.y - p.y) });
  }
  return a;
}
function Dr(e, t, n, i, r, a) {
  const d = e.querySelector("[data-route-navigation]");
  if (!d || !n) return;
  const c = Qt(t), p = n.navigation.profiles, y = !p.some((C) => C.id === c.profileId);
  d.innerHTML = `<details class="gmf-navigation-settings" open>
    <summary>Waypoints and travel costs</summary>
    <p class="gmf-empty-copy">Click the gold route line to insert a stop. Drag a numbered stop to move it or right-click to remove it.</p>
    <label>Waypoints<textarea class="gmf-waypoint-coordinates" name="routeWaypoints" rows="3" wrap="off" placeholder="25,40&#10;60,75">${c.waypoints.map((C) => `${C.x},${C.y}`).join(`
`)}</textarea></label>
    <p class="gmf-empty-copy">One X,Y pair per line. 25,40 means 25% from the left and 40% from the top of the map.</p>
    <div class="gmf-panel-create__grid">
      <label>Travel costs<select name="calculation">${Qe([["manual", "Set by GM"], ["calculated", "Use ship rates"], ["modified", "Adjust ship rates"]], c.calculation)}</select></label>
      <label>Ship<select name="profileId">${y ? Qe([[c.profileId, "Missing profile"]], c.profileId) : ""}${Fr(p, c.profileId)}</select></label>
      ${Pe("fuelMultiplier", "Fuel ×", c.fuelMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
      ${Pe("timeMultiplier", "Time ×", c.timeMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
    </div>
    <output data-route-estimate></output>
  </details>`;
  const f = d.querySelector("[data-route-estimate]"), h = a.querySelector("[data-route-preview]"), b = a.querySelector(".gmf-map-viewport"), _ = d.querySelector("textarea");
  let N;
  function D(C = N, R = !1) {
    N = C;
    const E = _.value.split(`
`).flatMap((ue, be) => ue.trim() ? [be] : []), U = C === void 0 ? void 0 : E[C];
    if (U === void 0) {
      _.removeAttribute("data-highlight-stop");
      return;
    }
    const Q = getComputedStyle(_), X = parseFloat(Q.lineHeight), se = parseFloat(Q.paddingTop) + U * X;
    R && (se < _.scrollTop ? _.scrollTop = se : se + X > _.scrollTop + _.clientHeight && (_.scrollTop = se + X - _.clientHeight)), _.style.setProperty("--gmf-stop-top", `${se - _.scrollTop}px`), _.style.setProperty("--gmf-stop-bottom", `${se + X - _.scrollTop}px`), _.setAttribute("data-highlight-stop", String(C + 1));
  }
  _.addEventListener("scroll", () => D());
  function A() {
    N = void 0, D();
  }
  const $ = [];
  function G(C) {
    _.value = C.map((R) => R.x + "," + R.y).join(`
`), _.dispatchEvent(new Event("input", { bubbles: !0 }));
  }
  function F(C) {
    if (b) {
      for (; $.length > C.length; ) $.pop().remove();
      N !== void 0 && N >= C.length && A(), C.forEach((R, x) => {
        if (!$[x]) {
          const E = document.createElement("button");
          E.type = "button", E.className = "gmf-waypoint", E.textContent = String(x + 1), E.onpointerenter = () => D(x, !0), E.onpointerleave = A, E.onfocus = () => D(x, !0), E.onblur = A, E.title = `Stop ${x + 1} · Drag to move, right-click to remove`;
          const U = () => {
            const Q = bt(_.value);
            Q && (A(), Q.splice(x, 1), G(Q));
          };
          E.oncontextmenu = (Q) => {
            Q.preventDefault(), Q.stopPropagation(), U();
          }, E.onkeydown = (Q) => {
            Q.key === "Delete" && (Q.preventDefault(), U());
          }, E.onpointerdown = (Q) => {
            if (Q.stopPropagation(), Q.button !== 0 || !Q.isPrimary) return;
            Q.preventDefault();
            const X = bt(_.value);
            if (!X) return;
            const se = X[x], ue = b.getBoundingClientRect(), be = (ve) => Number(Math.max(0, Math.min(100, ve)).toFixed(3));
            E.setPointerCapture(Q.pointerId), E.onpointermove = (ve) => {
              ve.pointerId === Q.pointerId && (X[x] = {
                x: be(se.x + 100 * (ve.clientX - Q.clientX) / ue.width),
                y: be(se.y + 100 * (ve.clientY - Q.clientY) / ue.height)
              }, G(X));
            }, E.onlostpointercapture = () => {
              E.onpointermove = null;
            }, E.onpointercancel = () => {
              X[x] = se, G(X);
            };
          }, E.style.setProperty("--gmf-inverse-zoom", String(1 / (Number(b.dataset.gmfZoom) || 1))), b.append(E), $.push(E);
        }
        $[x].style.left = R.x + "%", $[x].style.top = R.y + "%";
      });
    }
  }
  function B(C) {
    if (!b || C.target.closest(".gmf-waypoint")) return;
    const R = b.getBoundingClientRect(), x = { x: 100 * (C.clientX - R.left) / R.width, y: 100 * (C.clientY - R.top) / R.height };
    if (x.x < 0 || x.x > 100 || x.y < 0 || x.y > 100) return;
    const E = h ? Array.from(h.points) : [];
    return Nr(E, x, R.width, R.height);
  }
  b == null || b.addEventListener("pointerdown", (C) => {
    C.button !== 0 || !C.isPrimary || !B(C) || (C.preventDefault(), C.stopImmediatePropagation());
  }, !0), b == null || b.addEventListener("click", (C) => {
    const R = B(C);
    if (C.button !== 0 || !R) return;
    C.stopImmediatePropagation();
    const x = bt(_.value);
    if (!x || x.length >= zt) {
      f.textContent = "Check your coordinates. A route can have up to 32 stops.";
      return;
    }
    const { x: E, y: U } = R;
    x.splice(R.index, 0, { x: Number(E.toFixed(3)), y: Number(U.toFixed(3)) }), G(x);
  }, !0), b == null || b.addEventListener("dblclick", (C) => {
    B(C) && C.stopImmediatePropagation();
  }, !0);
  function S() {
    const C = Object.fromEntries(new FormData(e));
    h && (h.removeAttribute("points"), delete h.dataset.start);
    for (const se of ["profileId", "fuelMultiplier", "timeMultiplier"]) {
      const ue = d.querySelector(`[name="${se}"]`).closest("label");
      ue.hidden = se === "profileId" ? C.calculation === "manual" : C.calculation !== "modified";
    }
    const R = bt(String(C.routeWaypoints ?? ""));
    if (F(R ?? []), D(), !R) {
      f.textContent = "Enter up to 32 waypoint pairs between 0 and 100.";
      return;
    }
    const x = {
      ...Qt({ ...C, waypoints: R }),
      id: "editing-route",
      fromSystemId: C.fromSystemId,
      toSystemId: C.toSystemId,
      visibility: "gm",
      type: C.type,
      fuelCost: Number(C.fuelCost),
      travelTime: C.travelTime
    }, E = i.find((se) => se.id === x.fromSystemId), U = i.find((se) => se.id === x.toSystemId);
    h && E && U && E !== U && (h.dataset.start = E.id, h.dataset.end = U.id, h.dataset.bends = R.map((se) => se.x + "," + se.y).join(" "), h.setAttribute("points", `${E.x},${E.y} ${h.dataset.bends} ${U.x},${U.y}`));
    let Q = "Travel is unavailable for this course.";
    const X = It({ ...n, routes: [x] }, E, U, { routeId: x.id }, {
      objects: r ? i : void 0,
      onUnavailable: (se) => {
        Q = se;
      }
    });
    f.textContent = X ? `${Et(X)}${r && X.hex ? " · Estimates use saved orbit positions" : ""}` : !E || !U || E === U ? "Choose two different locations." : Q;
  }
  e.addEventListener("input", S), S();
}
const Gr = (e) => e.map(({ x: t, y: n }) => `${t},${n}`).join(" ");
let zr = 0;
function Zi(e) {
  const t = new Map(e), n = [];
  for (const i of t.keys()) {
    const r = [i];
    let a = i;
    for (; t.has(a); ) {
      const d = t.get(a);
      if (t.delete(a), a = d, a === i) break;
      r.push(a);
    }
    n.push("M" + r.join("L") + "Z");
  }
  return n.join("");
}
function Br(e) {
  const { columns: t, rows: n, orientation: i } = e;
  if (!t || !n) return "M0 0H100V100H0Z";
  const r = i === "flat", a = [], d = (c, p) => {
    const y = Hs(c, p, e), f = Gt(y, e).map(({ x: h, y: b }) => h.toFixed(7) + " " + b.toFixed(7));
    for (let h = 0; h < 6; h++) {
      const b = wi[((r ? 6 : 5) - h) % 6], _ = y.q + b.q, N = y.r + b.r, D = r ? _ : _ + Math.floor(N / 2), A = r ? N + Math.floor(_ / 2) : N;
      (D < 0 || D >= t || A < 0 || A >= n) && a.push([f[h], f[(h + 1) % 6]]);
    }
  };
  for (let c = 0; c < t; c++)
    d(c, 0), n > 1 && d(c, n - 1);
  for (let c = 1; c < n - 1; c++)
    d(0, c), t > 1 && d(t - 1, c);
  return Zi(a);
}
function Hr(e, t, n, i, r, a, d) {
  const c = e.querySelector("[data-grid-extent]");
  !c || !i || !r || (c.setAttribute("x", String(-a * 100 / i)), c.setAttribute("y", String(-d * 100 / r)), c.setAttribute("width", String(t * 100 / i)), c.setAttribute("height", String(n * 100 / r)));
}
function Ur(e) {
  const t = `gmf-hex-pattern-${++zr}`, n = e.orientation === "flat", i = e.size * (n ? 3 : Math.sqrt(3)) / e.aspect, r = e.size * (n ? Math.sqrt(3) : 3), a = { ...e, originX: 0, originY: 0 }, d = /* @__PURE__ */ new Map();
  for (let c = -2; c <= 3; c++)
    for (let p = -2; p <= 3; p++) {
      const y = Gt({ q: c, r: p }, a).map((f) => `${f.x.toFixed(7)},${f.y.toFixed(7)}`);
      y.forEach((f, h) => {
        const b = y[(h + 1) % 6];
        d.set([f, b].sort().join("/"), `M${f} L${b}`);
      });
    }
  return `<defs><pattern id="${t}" patternTransform="translate(${e.originX} ${e.originY})" width="${i}" height="${r}" patternUnits="userSpaceOnUse">
    <path d="${[...d.values()].join(" ")}" fill="none" stroke="${e.color}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
  </pattern></defs><g opacity="${e.opacity}" fill="url(#${t})">
    <rect data-grid-extent width="100" height="100" opacity=".75"/>
    <path d="${Br(e)}"/>
  </g>`;
}
function Vr(e, t) {
  const { grid: n } = e.navigation, i = new Map(e.factions.map((p) => [p.id, p])), r = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), d = [];
  for (const [p, y] of Object.entries(t)) {
    const f = e.showTerritories && e.navigation.territory === "hex" ? i.get(y.factionId) : null;
    if (!f && !y.color && !y.blocked && !e.tool) continue;
    const b = Gt(un(p), n).map((_) => Math.round(_.x * 1e7) / 1e7 + "," + Math.round(_.y * 1e7) / 1e7);
    if (f) {
      let _ = r.get(f.id);
      _ || r.set(f.id, _ = { faction: f, edges: /* @__PURE__ */ new Map() });
      for (let N = 0; N < b.length; N++) {
        const D = b[N], A = b[(N + 1) % 6], $ = D < A ? D + "/" + A : A + "/" + D;
        _.edges.has($) ? _.edges.delete($) : _.edges.set($, [D, A]);
      }
    }
    if (y.color) {
      let _ = a.get(y.color);
      _ || a.set(y.color, _ = []), _.push("M" + b.join("L") + "Z");
    }
    if (y.blocked || e.tool === "sector") {
      const _ = y.blocked ? "#ff7575" : "#a0c9d6";
      d.push(`<polygon points="${b.join(" ")}" fill="none"
        stroke="${_}" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
    }
  }
  const c = [];
  for (const { faction: p, edges: y } of r.values()) {
    const f = e.highlightedFactionId && e.highlightedFactionId !== p.id, h = Me(p.color), b = Zi(y.values());
    c.push(`<path d="${b}" fill="${h}" opacity="${f ? 0.06 : 0.24}"/>`), d.push(`<path d="${b}" fill="none" stroke="${h}" opacity="${f ? 0.2 : 0.85}"
      stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
  }
  for (const [p, y] of a) c.push(`<path d="${y.join("")}" fill="${p}" fill-opacity="0.24"/>`);
  return c.join("") + d.join("");
}
const Ki = [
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
function Yr(e, t) {
  const n = game.macros.contents.map((r) => [r.uuid, r.folder ? r.folder.name + " / " + r.name : r.name]);
  n.sort((r, a) => r[1].localeCompare(a[1]));
  const i = !!t && !n.some(([r]) => r === t);
  return `<select data-document-picker="Macro" data-sector-value="${e}">
    ${Qe([["", "None"], ...n, ["custom", "Other document…"]], i ? "custom" : t)}
    </select><input data-document-uuid="${e}" aria-label="Macro UUID" type="text"
      placeholder="Paste or drop a Macro UUID" value="${i ? Me(t) : ""}" ${i ? "required" : "hidden disabled"}>`;
}
function Qn(e, t) {
  const n = ft();
  return Ki.map(([i, r, a]) => {
    const d = e[i], c = `data-sector-value="${i}"`, p = a === "visibility" ? [["players", "Players"], ["gm", "GM only"]] : a === "faction" ? [["", "None"], ...t.map((f) => [f.id, f.name])] : a === "blocked" ? [["false", "Allowed"], ["true", "Blocked"]] : a === "macro" || a === "toggle" ? [["false", "Off"], ["true", "Enabled"]] : void 0, y = a === "Macro" ? Yr(i, String(d)) : a === "color" ? `<span class="gmf-sector-colour">
          <input type="color" data-colour-picker value="${d || "#58d8ff"}" aria-label="Pick sector colour">
          <input type="text" ${c} value="${Me(d)}" placeholder="None" pattern="#[a-fA-F0-9]{6}" aria-label="Colour hex code">
          <button type="button" data-clear-colour title="Clear colour" aria-label="Clear colour"><i class="fa-solid fa-xmark"></i></button>
        </span>` : p ? `<select ${c}>${Qe(p, String(d))}</select>` : a === "textarea" ? `<textarea ${c} rows="2">${Me(d)}</textarea>` : `<input ${c} type="${a ?? "text"}" value="${Me(d)}"
        ${a === "number" ? `min="0" max="${i === "encounterChance" ? 100 : 1e12}" step="any"` : ""}>`;
    return `<div class="gmf-sector-field"><label title="Include this property"><input type="checkbox" data-sector-include="${i}"${d !== n[i] ? " checked" : ""} aria-label="Apply ${r}"></label>
      <label>${r}${y}</label></div>`;
  }).join("");
}
function Xr(e, t) {
  var G;
  const n = e.querySelector(".gmf-hex-layer"), i = e.querySelector(".gmf-map-stage"), r = e.querySelector(".gmf-map-viewport");
  if (!n || !i || !r) return;
  const { navigation: a, tool: d } = t, { grid: c } = a, p = _i(a, t.player);
  n.innerHTML = `${t.showGrid ? Ur(c) : ""}${Vr(t, p)}<g data-hex-highlight></g>`;
  const y = n.querySelector("[data-hex-highlight]"), f = e.querySelector("[data-hex-panel]"), h = e.querySelector("[data-hex-hover]"), b = /* @__PURE__ */ new Map();
  let _ = "", N = null;
  function D(F) {
    const B = r.getBoundingClientRect();
    return { x: (F.clientX - B.left) / B.width * 100, y: (F.clientY - B.top) / B.height * 100 };
  }
  function A() {
    y.innerHTML = [...b.values()].map((F) => `<polygon class="gmf-hex-selected" points="${Gr(Gt(F, c))}"/>`).join("");
  }
  if (f && d === "sector") {
    f.innerHTML = `<h3>Edit sectors</h3><p>Click or drag to select hexes. Shift adds to the selection. Uncheck a setting to clear it. For groups, only checked settings change. Drag with the middle mouse button to pan.</p>
      <output data-hex-result>Choose a hex.</output><form class="gmf-panel-create" data-sector-form>
        <div data-sector-fields>${Qn(ft(), t.factions)}</div>
        <button type="submit" disabled>Apply changes</button>
        <button type="button" data-hex-reset disabled>Reset selected sectors</button>
      </form>`;
    const F = f.querySelector("form"), B = () => F.querySelector('[data-sector-value="color"]'), S = (x) => {
      B().value = x, B().dispatchEvent(new Event("input", { bubbles: !0 }));
    };
    F.addEventListener("click", (x) => {
      x.target.closest("[data-clear-colour]") && S("");
    }), F.addEventListener("change", (x) => {
      const E = x.target;
      if (!E.dataset.documentPicker) return;
      const U = E.nextElementSibling;
      U.hidden = U.disabled = E.value !== "custom", U.required = !U.disabled, U.disabled || U.focus(), F.querySelector(`[data-sector-include="${E.dataset.sectorValue}"]`).checked = !0;
    }), F.addEventListener("dragover", (x) => {
      var E;
      (E = x.target.closest(".gmf-sector-field")) != null && E.querySelector("[data-document-picker]") && x.preventDefault();
    }), F.addEventListener("drop", (x) => {
      var Q, X;
      const E = (Q = x.target.closest(".gmf-sector-field")) == null ? void 0 : Q.querySelector("[data-document-picker]");
      if (!E) return;
      x.preventDefault(), x.stopPropagation();
      let U;
      try {
        U = JSON.parse(((X = x.dataTransfer) == null ? void 0 : X.getData("text/plain")) || "");
      } catch {
        return;
      }
      (U == null ? void 0 : U.type) !== E.dataset.documentPicker || typeof U.uuid != "string" || !U.uuid || (E.value = Array.from(E.options).some((se) => se.value === U.uuid) ? U.uuid : "custom", E.nextElementSibling.value = U.uuid, E.dispatchEvent(new Event("change", { bubbles: !0 })));
    }), F.addEventListener("input", (x) => {
      const E = x.target;
      if (E.hasAttribute("data-colour-picker")) return S(E.value);
      const U = E.dataset.sectorValue || E.dataset.documentUuid;
      U === "color" && (F.querySelector("[data-colour-picker]").value = /^#[a-f0-9]{6}$/i.test(E.value) ? E.value : "#58d8ff"), U && (F.querySelector(`[data-sector-include="${U}"]`).checked = !0);
    });
    let C = !1;
    const R = async (x) => {
      if (!(C || !b.size)) {
        C = !0;
        try {
          await t.edit([...b.keys()], x);
        } catch (E) {
          console.error("Galaxy Map | Sector save failed", E), f.querySelector("[data-hex-result]").textContent = "The sector changes could not be saved.";
        } finally {
          C = !1;
        }
      }
    };
    F.addEventListener("submit", (x) => {
      x.preventDefault();
      const E = {}, U = ft(), Q = b.size === 1 ? a.sectors[b.keys().next().value] : null;
      for (const [X, , se] of Ki) {
        if (!F.querySelector(`[data-sector-include="${X}"]`).checked) {
          Q && Q[X] !== U[X] && (E[X] = U[X]);
          continue;
        }
        const ue = F.querySelector(`[data-sector-value="${X}"]`), be = ue.dataset.documentPicker && ue.value === "custom" ? ue.nextElementSibling.value.trim() : ue.value;
        E[X] = se === "blocked" || se === "macro" || se === "toggle" ? be === "true" : be;
      }
      Object.keys(E).length && R(E);
    }), (G = F.querySelector("[data-hex-reset]")) == null || G.addEventListener("click", () => void R(null));
  }
  if (i.addEventListener("pointermove", (F) => {
    const B = D(F);
    if (!Mt(B)) {
      h && (h.textContent = ""), _ = "";
      return;
    }
    const S = xt(B, c), C = ye(S), R = p[C];
    if (h && C !== _ && (t.showGrid || d || R != null && R.name || R != null && R.description || R != null && R.blocked) ? h.textContent = [R == null ? void 0 : R.name, R == null ? void 0 : R.description, (R == null ? void 0 : R.blocked) && "Blocked"].filter(Boolean).join(" · ") : h && C !== _ && (h.textContent = ""), _ = C, !(!N || N.id !== F.pointerId || C === ye(N.last))) {
      for (const x of Mi(N.last, S)) b.set(ye(x), x);
      N.last = S, A();
    }
  }), i.addEventListener("pointerleave", () => {
    h && (h.textContent = ""), _ = "";
  }), !d) return;
  i.addEventListener("click", (F) => {
    F.button !== 0 || F.target.closest("[data-gmf-context-menu]") || F.stopImmediatePropagation();
  }, !0), i.addEventListener("pointerdown", (F) => {
    if (F.button !== 0 || !F.isPrimary || F.target.closest("[data-gmf-context-menu]")) return;
    const B = D(F);
    if (!Mt(B)) return;
    F.preventDefault(), F.stopImmediatePropagation();
    const S = xt(B, c);
    N = { id: F.pointerId, before: new Map(b), last: S }, F.shiftKey || b.clear(), F.shiftKey && b.has(ye(S)) ? b.delete(ye(S)) : b.set(ye(S), S), i.setPointerCapture(F.pointerId), A();
  }, !0);
  function $(F) {
    if (!N || N.id !== F.pointerId) return;
    if (F.type !== "pointerup") {
      b.clear();
      for (const [S, C] of N.before) b.set(S, C);
    }
    N = null, A();
    const B = f.querySelector("[data-sector-fields]");
    if (F.type === "pointerup") {
      const [S] = b.keys(), C = b.size === 1 ? a.sectors[S] : void 0;
      B.innerHTML = Qn(C ?? ft(), t.factions);
    }
    f.querySelector("[data-hex-result]").textContent = `${b.size} selected`, f.querySelectorAll("form button[type=submit], [data-hex-reset]").forEach((S) => {
      S.disabled = !b.size;
    });
  }
  i.addEventListener("pointerup", $), i.addEventListener("pointercancel", $), i.addEventListener("lostpointercapture", $);
}
function ei(e, t) {
  return { ...e, sectors: _i(e, t) };
}
function Wr(e, t, n, i, r) {
  const { grid: a } = t.navigation;
  for (const d of e) {
    if (d.waypoints.length) {
      const y = rn(d, d.from, d.to);
      d.navigationPoints = y.map((f) => `${f.x},${f.y}`).join(" ");
    }
    if (d.id !== r || !a.enabled && d.calculation === "manual") continue;
    let c = "Travel is unavailable for this course.";
    const p = It(t, d.from, d.to, { routeId: d.id }, {
      player: i,
      objects: n,
      onUnavailable: (y) => {
        c = y;
      }
    });
    d.navigationEstimate = p ? [Et(p), n && p.hex && "Estimates use saved orbit positions"].filter(Boolean).join(" · ") : c;
  }
}
function Jr(e) {
  return e.visibility === "players";
}
function Zr(e, t) {
  return t && e.status === "undiscovered";
}
function ti(e, t, n, i) {
  const r = n ? void 0 : t.get(e.factionId);
  return {
    factionId: (r == null ? void 0 : r.id) ?? "",
    factionName: (r == null ? void 0 : r.name) ?? (n || i ? "" : "Unaffiliated"),
    factionColor: !n && e.iconColor || (r == null ? void 0 : r.color) || "#58d8ff"
  };
}
function Kr(e, t) {
  return t === "planet" ? { station: "station", anomaly: "diamond", ruins: "diamond", unknown: "diamond" }[e] ?? t : t;
}
function Qr(e, { playerMode: t = !1, selectedSystemId: n = null, selectedRouteId: i = null, factionsDisabled: r = !1 } = {}) {
  var G, F, B;
  t = t || !((G = game.user) != null && G.isGM);
  const a = ae(e), d = t ? a.systems.filter(Jr) : a.systems, c = new Set(d.map((S) => S.id)), p = r ? [] : a.factions.filter((S) => !t || S.visibility === "players"), y = new Map(p.filter((S) => S.kind === "major").map((S) => [S.id, S])), f = d.map((S) => {
    const C = Zr(S, t), R = C ? "unknown" : S.type, x = C ? "diamond" : Kr(R, S.iconStyle), E = C ? "" : S.markerImage;
    return {
      ...S,
      navigation: ei(S.navigation, t),
      image: S.image,
      sceneIds: [...S.sceneIds],
      journalId: S.journalId,
      planetPreset: S.planetPreset,
      planetShape: S.planetShape,
      planetTexture: S.planetTexture,
      planetColor: S.planetColor,
      iconStyle: x,
      displayMarkerImage: E,
      hasCustomMarker: !!E,
      displayName: C ? "???" : S.name,
      displayDescription: C ? "Unresolved sensor contact. Details are not available." : S.description,
      displayType: R,
      displayStatus: C ? "undiscovered" : S.status,
      ...ti(S, y, C, r),
      objects: S.objects.filter((U) => !t || Pt(S, U) === "players").map((U) => ({
        ...U,
        ...ti(U, y, C || t && U.status === "undiscovered", r)
      })),
      obscured: C,
      isCurrent: S.id === a.currentSystemId,
      isSelected: S.id === n,
      gmOnly: S.visibility === "gm",
      animatedCelestial: !E && pn.includes(x),
      hasAlert: ["danger", "locked"].includes(C ? "undiscovered" : S.status),
      alertLabel: S.status === "danger" ? "Hazard advisory" : S.status === "locked" ? "Restricted access" : "",
      hasJournal: !!(!C && S.journalId),
      hasScenes: !!(!C && S.sceneIds.length),
      showImage: !!(!C && S.image),
      canInspectSystem: !!Be({ ...S, obscured: C })
    };
  }), h = f.filter((S) => !S.obscured), b = p.map((S) => {
    const C = h.find((Y) => Y.id === S.headquartersSystemId), { id: R, name: x, color: E, emblem: U, tagline: Q, type: X, description: se, visibility: ue, kind: be, prominence: ve, reputation: Fe } = S;
    return {
      id: R,
      name: x,
      color: E,
      emblem: U,
      tagline: Q,
      type: X,
      description: se,
      visibility: ue,
      kind: be,
      prominence: ve,
      reputation: Fe,
      prominencePercent: S.prominencePercent,
      reputationPercent: S.reputationPercent,
      systemProminencePercent: Object.fromEntries(h.filter((Y) => Object.hasOwn(S.systemProminencePercent, Y.id)).map((Y) => [Y.id, S.systemProminencePercent[Y.id]])),
      parentFactionId: y.has(S.parentFactionId) ? S.parentFactionId : "",
      systemProminence: Object.fromEntries(h.filter((Y) => Object.hasOwn(S.systemProminence, Y.id)).map((Y) => [Y.id, S.systemProminence[Y.id]])),
      gmNotes: t ? void 0 : S.gmNotes,
      headquarters: C ? { id: C.id, name: C.displayName } : null,
      controlledSystems: h.filter((Y) => Y.factionId === R).map((Y) => ({ id: Y.id, name: Y.displayName }))
    };
  }), _ = a.routes.filter((S) => !t || S.visibility === "players").filter((S) => c.has(S.fromSystemId) && c.has(S.toSystemId)).map((S) => {
    const C = f.find((x) => x.id === S.fromSystemId), R = f.find((x) => x.id === S.toSystemId);
    return {
      ...S,
      from: C,
      to: R,
      fromName: (C == null ? void 0 : C.displayName) ?? S.fromSystemId,
      toName: (R == null ? void 0 : R.displayName) ?? S.toSystemId,
      isSelected: S.id === i,
      connectsCurrent: S.fromSystemId === a.currentSystemId || S.toSystemId === a.currentSystemId,
      gmOnly: S.visibility === "gm"
    };
  }), N = _.find((S) => S.id === i) ?? null, D = N ? null : f.find((S) => S.id === n) ?? null;
  D && (D.isSelected = !0);
  const A = f.find((S) => S.id === a.currentSystemId) ?? (a.currentLocation.encounter ? null : f[0]) ?? null, $ = !a.currentLocation.encounter && D && A && D.id !== A.id ? _.find((S) => S.fromSystemId === A.id && S.toSystemId === D.id || S.toSystemId === A.id && S.fromSystemId === D.id) : null;
  return D && (D.canTravel = !!$, D.travelRouteId = ($ == null ? void 0 : $.id) ?? "", D.isCurrent = D.id === (A == null ? void 0 : A.id), D.isDestination = !!($ && !D.isCurrent)), _.forEach((S) => {
    S.isActive = S.isSelected || S.id === ($ == null ? void 0 : $.id);
  }), {
    ...a,
    currentLocation: t && a.currentLocation.encounter ? { systemId: a.currentLocation.systemId, objectId: "", encounter: {
      x: a.currentLocation.encounter.x,
      y: a.currentLocation.encounter.y
    } } : a.currentLocation,
    navigation: ei(a.navigation, t),
    systems: f,
    routes: _,
    factions: b,
    selectedSystem: D,
    selectedRoute: N,
    currentSystem: A,
    selectedType: N ? "route" : D ? "system" : null,
    playerMode: t,
    isGM: ((F = game.user) == null ? void 0 : F.isGM) ?? !1,
    canEdit: ((B = game.user) == null ? void 0 : B.isGM) && !t
  };
}
function ea(e) {
  var r;
  if (!e) return null;
  const t = ae(e), n = new Map(t.systems.map((a) => [a.id, a])), i = new Map(t.factions.map((a) => [a.id, a]));
  return {
    ...t,
    travelApprovalModeLabel: ((r = on.find((a) => a.value === t.travelApprovalMode)) == null ? void 0 : r.label) ?? "Unanimous agreement",
    factions: t.factions.map((a) => ({
      ...a,
      systemCount: t.systems.filter((d) => d.factionId === a.id).length
    })),
    systems: t.systems.map((a) => {
      var d;
      return {
        ...a,
        factionName: ((d = i.get(a.factionId)) == null ? void 0 : d.name) ?? "Unaffiliated"
      };
    }),
    routes: [
      ...t.routes.map((a) => {
        var d, c;
        return {
          ...a,
          systemId: "",
          scopeLabel: "Galaxy route",
          fromName: ((d = n.get(a.fromSystemId)) == null ? void 0 : d.name) ?? a.fromSystemId,
          toName: ((c = n.get(a.toSystemId)) == null ? void 0 : c.name) ?? a.toSystemId
        };
      }),
      ...t.systems.flatMap((a) => {
        const d = new Map(a.objects.map((c) => [c.id, c]));
        return a.routes.map((c) => {
          var p, y;
          return {
            ...c,
            systemId: a.id,
            scopeLabel: `Inside ${a.name}`,
            fromName: ((p = d.get(c.fromSystemId)) == null ? void 0 : p.name) ?? c.fromSystemId,
            toName: ((y = d.get(c.toSystemId)) == null ? void 0 : y.name) ?? c.toSystemId
          };
        });
      })
    ]
  };
}
function ta(e, t, n, i = "") {
  return e ? e.objects.map((r) => {
    var c;
    const a = n && (e.obscured || r.status === "undiscovered"), d = a ? "" : r.markerImage;
    return {
      ...r,
      systemId: e.id,
      displayName: a ? "???" : r.name,
      displayDescription: a ? "Unresolved sensor contact. Details are not available." : r.description,
      displayType: a ? "unknown" : r.kind,
      displayStatus: a ? "undiscovered" : r.status,
      displayMarkerImage: d,
      hasCustomMarker: !!d,
      obscured: a,
      gmOnly: Pt(e, r) === "gm",
      isSelected: r.id === i,
      isCurrent: ((c = t == null ? void 0 : t.currentLocation) == null ? void 0 : c.objectId) === r.id,
      animatedCelestial: !d && pn.includes(r.iconStyle),
      hasJournal: !!(!a && r.journalId),
      hasScenes: !!(!a && r.sceneIds.length),
      showImage: !!(!a && r.image),
      canInspectSystem: !!Be({ ...r, obscured: a })
    };
  }) : [];
}
function na(e, t, n, i = "") {
  const r = new Set(t.map((a) => a.id));
  return e ? (e.routes ?? []).filter((a) => (!n || a.visibility === "players") && r.has(a.fromSystemId) && r.has(a.toSystemId)).map((a) => {
    const d = t.find((p) => p.id === a.fromSystemId), c = t.find((p) => p.id === a.toSystemId);
    return {
      ...a,
      from: d,
      to: c,
      fromName: (d == null ? void 0 : d.displayName) ?? a.fromSystemId,
      toName: (c == null ? void 0 : c.displayName) ?? a.toSystemId,
      isSelected: a.id === i,
      isActive: a.id === i,
      gmOnly: a.visibility === "gm"
    };
  }) : [];
}
const ia = ["hex-grid", "orbits", "territories", "routes"];
function sa(e) {
  var n, i;
  return (((i = (n = foundry.applications) == null ? void 0 : n.ux) == null ? void 0 : i.TextEditor) ?? globalThis.TextEditor).getDragEventData(e) ?? {};
}
async function Qi(e) {
  var a, d, c, p, y, f, h, b;
  const t = sa(e), n = globalThis.fromUuid, i = t.uuid && n ? await n(t.uuid) : null;
  if (["Scene", "JournalEntry"].includes(i == null ? void 0 : i.documentName)) return i;
  const r = String(t.sceneId || t.journalId || t.id || "");
  return r ? t.type === "Scene" ? ((d = (a = game.scenes) == null ? void 0 : a.get) == null ? void 0 : d.call(a, r)) ?? null : ["JournalEntry", "Journal"].includes(t.type) ? ((p = (c = game.journal) == null ? void 0 : c.get) == null ? void 0 : p.call(c, r)) ?? null : ((f = (y = game.scenes) == null ? void 0 : y.get) == null ? void 0 : f.call(y, r)) ?? ((b = (h = game.journal) == null ? void 0 : h.get) == null ? void 0 : b.call(h, r)) ?? null : null;
}
async function ra(e) {
  const t = await Qi(e);
  return (t == null ? void 0 : t.documentName) === "Scene" ? t : null;
}
function aa(e) {
  var qe;
  const {
    templateRoot: t,
    getRawMap: n,
    prepareMapForDisplay: i,
    upsertSystem: r,
    upsertObject: a,
    upsertRoute: d,
    editSectors: c,
    upsertFaction: p,
    updateMapMetadata: y,
    deleteFaction: f,
    getTextureGuideMarkup: h,
    activateObjectEditorControls: b,
    revealSystemToPlayers: _,
    revealRouteToPlayers: N,
    hideSystemFromPlayers: D,
    setObjectVisibility: A,
    hideRouteFromPlayers: $,
    deleteSystem: G,
    deleteObject: F,
    deleteRoute: B,
    setCurrentSystem: S,
    setCurrentObject: C,
    requestTravelToSystem: R,
    requestTravelToObject: x,
    exportMap: E,
    initiateGMTravel: U,
    notifyInfo: Q,
    notifyError: X,
    saveSystemPosition: se,
    saveObjectPosition: ue,
    savePlanetLocation: be,
    removePlanetLocation: ve,
    unlinkPlanetScene: Fe,
    clearMapView: Y
  } = e, xe = /* @__PURE__ */ new Map();
  return qe = class extends Ht() {
    constructor(u = {}) {
      var g, M;
      const l = u.mapId, m = !((g = game.user) != null && g.isGM) || u.playerMode === !0, s = (M = globalThis.window) == null ? void 0 : M.innerWidth, o = s >= 1e3 ? Math.min(1120, s - 340) : 1120;
      super({
        ...u,
        position: { width: o, height: Math.round(o * 760 / 1120), ...u.position },
        id: `galaxy-map-view-${m ? "player" : "gm"}-${l}`
      });
      oe(this, "mapId");
      oe(this, "playerMode");
      oe(this, "selectedSystemId");
      oe(this, "selectedRouteId");
      oe(this, "activeSystemId");
      oe(this, "selectedObjectId");
      oe(this, "zoom");
      oe(this, "_panInsetX", 0);
      oe(this, "_panInsetY", 0);
      oe(this, "panX");
      oe(this, "panY");
      oe(this, "_drag");
      oe(this, "_contextTarget");
      oe(this, "_boundContextClose");
      oe(this, "externalFocus");
      oe(this, "_externalFocusTimeout");
      oe(this, "_pendingFocusZoom");
      oe(this, "selectedFactionId", "");
      oe(this, "hexTool", "");
      oe(this, "hexScope", null);
      oe(this, "hardContrast", !1);
      oe(this, "planetSystemId", null);
      oe(this, "planetStatic", !1);
      oe(this, "_planetStaticViewKey", null);
      oe(this, "_planetRenderer", null);
      oe(this, "_planetGeneration", 0);
      oe(this, "_planetReturnFocus", !1);
      oe(this, "_bountyIntelCallout", null);
      oe(this, "_planetLocationCallout", null);
      oe(this, "creationPanel", null);
      oe(this, "factionRegistry", !1);
      oe(this, "factionPanelOpen", !1);
      oe(this, "factionPanelTab", "prominence");
      oe(this, "_selectionTimer", null);
      oe(this, "_worldWidth", 0);
      oe(this, "_worldHeight", 0);
      oe(this, "_orbitLayer", null);
      oe(this, "_viewportResizeObserver", null);
      oe(this, "_viewportStage", null);
      oe(this, "_baseWindowHeight", null);
      oe(this, "_inspectorResize");
      this.mapId = l, this.playerMode = m, this.selectedSystemId = u.selectedSystemId ?? null, this.selectedRouteId = u.selectedRouteId ?? null, this.activeSystemId = u.activeSystemId ?? null, this.selectedObjectId = u.selectedObjectId ?? null, this.zoom = 1, this.panX = 0, this.panY = 0, this._drag = null, this._contextTarget = null, this._boundContextClose = null, this.externalFocus = null, this._externalFocusTimeout = null, this._pendingFocusZoom = null;
    }
    get title() {
      const u = n(this.mapId), l = this.playerMode ? "Player View" : "GM View";
      return u ? `${u.title} - ${l}` : `Galaxy Map - ${l}`;
    }
    _layerVisibilityKey(u, l) {
      var s, o;
      return `galaxy-map.${u === "hex-grid" ? "grid" : u}Visibility:${JSON.stringify([(s = game.world) == null ? void 0 : s.id, (o = game.user) == null ? void 0 : o.id, this.mapId, l])}`;
    }
    _layerVisible(u, l) {
      const m = this._layerVisibilityKey(u, l), s = xe.get(m);
      if (s !== void 0) return s;
      try {
        const o = globalThis.localStorage.getItem(m);
        if (o === "true" || o === "false") return o === "true";
      } catch {
      }
      return u !== "territories" || !!l;
    }
    _setLayerVisibility(u, l, m) {
      const s = this._layerVisibilityKey(u, l);
      try {
        globalThis.localStorage.setItem(s, String(m)), xe.delete(s);
      } catch {
        xe.set(s, m);
      }
    }
    async _prepareContext(u) {
      var Le, Ce, ze, je, Xe, We, qn, Cn, An, On, $n, Fn, Rn, jn, Nn;
      const l = await super._prepareContext(u), m = !De();
      m && (this.factionPanelOpen = !1, this.factionRegistry = !1, this.selectedFactionId = "", ((Le = this.creationPanel) == null ? void 0 : Le.kind) === "faction" && (this.creationPanel = null));
      const s = n(this.mapId), o = s ? i(s, {
        factionsDisabled: m,
        playerMode: this.playerMode,
        selectedSystemId: this.selectedSystemId,
        selectedRouteId: this.selectedRouteId
      }) : null, g = o == null ? void 0 : o.factions.find((Z) => Z.id === this.selectedFactionId), M = g ? {
        ...g,
        parentName: (Ce = o == null ? void 0 : o.factions.find((Z) => Z.id === g.parentFactionId)) == null ? void 0 : Ce.name
      } : null;
      M || (this.selectedFactionId = ""), o != null && o.systems && (o.systems = o.systems.map((Z) => ({
        ...Z,
        displayType: "system",
        animatedCelestial: !1,
        hasCustomMarker: !!Z.displayMarkerImage
      })), o.selectedSystem && (o.selectedSystem = o.systems.find((Z) => Z.id === o.selectedSystem.id) ?? null)), o != null && o.systems && this.externalFocus && (o.systems = o.systems.map((Z) => Z.id === this.externalFocus.systemId ? { ...Z, isExternalFocus: !0, externalFocus: this.externalFocus } : Z), ((ze = o.selectedSystem) == null ? void 0 : ze.id) === this.externalFocus.systemId && (o.selectedSystem = o.systems.find((Z) => Z.id === this.externalFocus.systemId))), !this.activeSystemId && this.selectedSystemId && !(o != null && o.selectedSystem) && (this.selectedSystemId = null);
      const v = (o == null ? void 0 : o.systems) ?? [], P = v.find((Z) => Z.id === this.activeSystemId) ?? null;
      P && (o.backgroundImage = P.obscured ? "" : P.backgroundImage || "");
      const O = ta(P, o, this.playerMode, this.selectedObjectId);
      P && this.selectedObjectId && !O.some((Z) => Z.id === this.selectedObjectId) && (this.selectedObjectId = null);
      const q = O.find((Z) => Z.id === this.selectedObjectId) ?? null, H = na(P, O, this.playerMode, this.selectedRouteId), W = H.find((Z) => Z.id === this.selectedRouteId) ?? null, te = O.find((Z) => Z.isCurrent) ?? null, ie = q && te && q.id !== te.id ? H.find((Z) => Z.fromSystemId === te.id && Z.toSystemId === q.id || Z.toSystemId === te.id && Z.fromSystemId === q.id) : null;
      q && (q.canTravel = !!ie, q.isDestination = !!(ie && !q.isCurrent), q.travelRouteId = (ie == null ? void 0 : ie.id) ?? ""), H.forEach((Z) => {
        Z.isActive = Z.isSelected || Z.id === (ie == null ? void 0 : ie.id);
      }), P && (o.systems = O, o.routes = H, o.selectedSystem = W ? null : q, o.selectedRoute = W, o.currentSystem = te);
      const ee = (je = P ?? o) == null ? void 0 : je.navigation, J = (P == null ? void 0 : P.id) ?? "";
      this.hexScope !== J && (this.hexScope = J, this.hexTool = "");
      const ce = O.find((Z) => Z.id === this.planetSystemId) ?? (P ? null : o == null ? void 0 : o.systems.find((Z) => Z.id === this.planetSystemId)), de = !this.playerMode || (s == null ? void 0 : s.visibility) === "players" ? Be(ce) : null;
      de || (this.planetSystemId = null);
      const fe = P && !de && O.some((Z) => {
        var Te;
        return (Te = Z.orbits) == null ? void 0 : Te.length;
      }) ? Rt(
        O,
        new Set(O.filter((Z) => Z.obscured).map((Z) => Z.id))
      ) : null, we = ce && de ? `${ce.id}:${de.preset}` : null;
      we !== this._planetStaticViewKey && (this._planetStaticViewKey = we, this.planetStatic = !!(we && Ns(de == null ? void 0 : de.preset)));
      const I = ce && de ? this._preparePlanetLocations(ce, de.shape) : [], w = ce ?? q, k = !!((Xe = game.user) != null && Xe.isGM && !this.playerMode && P && w), L = ((w == null ? void 0 : w.sceneIds) ?? []).map((Z) => {
        var Te, et;
        return (et = (Te = game.scenes) == null ? void 0 : Te.get) == null ? void 0 : et.call(Te, Z);
      }).filter((Z) => {
        var Te, et;
        return Z && (((Te = game.user) == null ? void 0 : Te.isGM) || ((et = Z.testUserPermission) == null ? void 0 : et.call(Z, game.user, "OBSERVER")));
      }).map((Z) => ({ id: Z.id, uuid: Z.uuid, name: Z.name || "Linked Scene" })), T = w != null && w.journalId ? (qn = (We = game.journal) == null ? void 0 : We.get) == null ? void 0 : qn.call(We, w.journalId) : null, j = T && ((Cn = game.user) != null && Cn.isGM || (An = T.testUserPermission) != null && An.call(T, game.user, "OBSERVER")) ? { id: T.id, uuid: T.uuid, name: T.name || "Linked Journal" } : null, V = this.creationPanel ? {
        ...this.creationPanel,
        ...this.creationPanel.data,
        kind: this.creationPanel.kind,
        entityKind: (On = this.creationPanel.data) == null ? void 0 : On.kind,
        factionScale: ($n = this.creationPanel.data) == null ? void 0 : $n.kind,
        isSystem: this.creationPanel.kind === "system",
        isEntity: this.creationPanel.kind === "entity",
        isRoute: this.creationPanel.kind === "route",
        isFaction: this.creationPanel.kind === "faction",
        isMap: this.creationPanel.kind === "map",
        hasSpatialSettings: ["map", "system", "entity"].includes(this.creationPanel.kind),
        mapTitle: (Fn = this.creationPanel.data) == null ? void 0 : Fn.title,
        title: this.creationPanel.kind === "map" ? "Edit Galaxy" : `${this.creationPanel.editId ? "Edit" : "Create"} ${{ system: "System", entity: "Location", route: "Route", faction: "Faction" }[this.creationPanel.kind]}`,
        submitLabel: this.creationPanel.editId ? "Save changes" : "Create",
        systemOptions: (P ? O : (o == null ? void 0 : o.systems) ?? []).map((Z) => ({ id: Z.id, name: Z.displayName || Z.name })),
        orbitOptions: this.creationPanel.kind === "entity" ? O.flatMap((Z) => (Z.orbits ?? []).flatMap((Te, et) => {
          const Ts = { centerId: Z.id, orbitId: Te.id };
          if (!dn(O, this.creationPanel.editId, Ts)) return [];
          const kt = this.creationPanel.data.orbit;
          return [{
            value: JSON.stringify([Z.id, Te.id]),
            label: `${Z.name} · Orbit ${et + 1} (${Te.radius}%)`,
            selected: (kt == null ? void 0 : kt.centerId) === Z.id && kt.orbitId === Te.id
          }];
        })) : [],
        missingFaction: !!(this.creationPanel.data.factionId && !(o != null && o.factions.some((Z) => Z.id === this.creationPanel.data.factionId))),
        missingHeadquarters: !!(this.creationPanel.data.headquartersSystemId && !v.some((Z) => Z.id === this.creationPanel.data.headquartersSystemId)),
        headquartersOptions: this.creationPanel.kind === "faction" ? v.map((Z) => ({ id: Z.id, name: Z.name })) : [],
        factionOptions: ((o == null ? void 0 : o.factions) ?? []).filter((Z) => Z.kind === "major").map((Z) => ({ id: Z.id, name: Z.name })),
        parentFactionOptions: ((o == null ? void 0 : o.factions) ?? []).filter((Z) => Z.kind === "major" && Z.id !== this.creationPanel.editId)
      } : null, z = !!(ee != null && ee.grid.enabled && !de && (!this.playerMode || !(P != null && P.obscured)));
      z || (this.hexTool = "");
      const ne = z && (!this.playerMode || ee.grid.playersShow), re = ne && this._layerVisible("hex-grid", J), me = V || this.factionPanelOpen || this.factionRegistry ? "" : this.hexTool;
      o && Wr(
        o.routes,
        P ?? o,
        P ? O : void 0,
        this.playerMode,
        (Rn = o.selectedRoute) == null ? void 0 : Rn.id
      );
      const he = this.factionPanelOpen && !de && !V && !this.factionRegistry, Ee = !m && this._layerVisible("territories", J), K = pr(ee, (o == null ? void 0 : o.factions) ?? []), le = !de && !V && !this.factionRegistry && (M == null ? void 0 : M.kind) === "major" ? M.id : void 0, Se = he && !M && o ? this._prepareFactionPanel(o, P) : null;
      return {
        ...l,
        immersiveLabel: o != null && o.canEdit && ((jn = e.immersive) != null && jn.find(this.mapId, P == null ? void 0 : P.id)) ? "Open Immersive Scene" : "Create Immersive Scene",
        map: o,
        factionsDisabled: m,
        factionDossier: M,
        showFactionPanel: he,
        factionPanel: Se,
        highlightedFactionId: le,
        systemView: !!(P && !de),
        activeSystem: P,
        selectedObject: q,
        planetView: !!de,
        planetSystem: ce,
        planetAppearance: de,
        planetLocations: I,
        hasPlanetLocations: I.length > 0,
        canPlacePlanetLocations: k,
        linkedPlanetScenes: L,
        linkedPlanetJournal: j,
        creationPanel: V,
        factionRegistry: this.factionRegistry,
        appearanceGuideMarkup: V != null && V.isEntity ? h(V.planetShape || "sphere") : "",
        encounter: ((Nn = o == null ? void 0 : o.currentLocation) == null ? void 0 : Nn.systemId) === J ? o.currentLocation.encounter : null,
        hexEnabled: z,
        hexTool: me,
        canShowGrid: ne,
        showGrid: re,
        hexAspect: z ? ee.grid.aspect : null,
        hexLayerSettings: z ? {
          navigation: ee,
          systemId: J,
          player: this.playerMode,
          tool: me,
          showGrid: re,
          showTerritories: Ee && K,
          highlightedFactionId: le,
          factions: o.factions
        } : null,
        showInspector: !!(me || Se || V || this.factionRegistry || M || de || o != null && o.selectedSystem || o != null && o.selectedRoute),
        territories: Ee && o && !de && !K ? Hi(o.systems, o.factions, { cluster: !P }) : [],
        showTerritories: Ee,
        showRoutes: this._layerVisible("routes", J),
        orbitLayout: fe,
        hasOrbits: !!(fe != null && fe.rings.length),
        showOrbits: this._layerVisible("orbits", J),
        hardContrast: this.hardContrast,
        mapId: this.mapId,
        playerMode: this.playerMode,
        zoomPercent: Math.round(this.zoom * 100),
        panX: this.panX,
        panY: this.panY,
        zoom: this.zoom,
        missingMap: !s
      };
    }
    _prepareFactionPanel(u, l) {
      var H;
      const m = this.factionPanelTab === "reputation", s = m ? "reputation" : "prominence", { showLabels: o, showPercentages: g } = Wn(s), M = sn(s);
      m || M.unshift({ id: "Unrated", label: "Unrated" });
      const v = /* @__PURE__ */ new Map();
      for (const W of u.factions) {
        const te = v.get(W.parentFactionId) ?? [];
        te.push(W), v.set(W.parentFactionId, te);
      }
      const P = (l == null ? void 0 : l.id) ?? "", O = !!((H = game.user) != null && H.isGM && (m || !(l != null && l.obscured))), q = (v.get("") ?? []).flatMap((W) => [W, ...v.get(W.id) ?? []]).map((W) => {
        var J;
        const te = m ? W.reputation : P ? W.systemProminence[P] ?? "Unrated" : W.prominence, ie = ((J = M.find((ce) => ce.id === te)) == null ? void 0 : J.label) ?? "Unrated", ee = m ? W.reputationPercent : P ? W.systemProminencePercent[P] : W.prominencePercent;
        return { ...W, ratingId: te, value: ie, percentage: ee, hasPercentage: vt(ee) };
      });
      return {
        reputation: m,
        scale: s,
        title: pt[s].title,
        showLabels: o,
        showPercentages: g,
        choices: M,
        systemId: P,
        scope: (l == null ? void 0 : l.displayName) ?? u.title,
        canEdit: O,
        canManage: u.canEdit,
        showRatingControls: O && (o || u.canEdit),
        rows: q
      };
    }
    async _saveFactionPercentage(u, l, m, s) {
      var O;
      const o = s ? "reputation" : "prominence";
      if (!((O = game.user) != null && O.isGM) || !De() || !Wn(o).showPercentages) return;
      if (m !== null && !vt(m)) {
        X(`Enter a whole ${o} percentage from 0 to 100.`);
        return;
      }
      const g = n(this.mapId);
      if (!g) return;
      const M = ae(g), v = M.factions.find((q) => q.id === u);
      if (!v || !s && l && !M.systems.some((q) => q.id === l)) {
        X("The faction or system is no longer on this map.");
        return;
      }
      let P = s ? { reputationPercent: m } : { prominencePercent: m };
      !s && l && (P = { systemProminencePercent: m === null ? Object.fromEntries(Object.entries(v.systemProminencePercent).filter(([H]) => H !== l)) : { ...v.systemProminencePercent, [l]: m } });
      try {
        await p(this.mapId, { id: u, ...P });
      } catch (q) {
        console.error(`Galaxy Map failed to save faction ${o} percentage`, q), X(`Could not save the ${o} percentage.`);
      }
    }
    async _saveFactionStanding(u, l, m, s) {
      var P;
      if (!((P = game.user) != null && P.isGM) || !De()) return !1;
      const o = s ? "reputation" : "prominence";
      if ((s || l !== "Unrated") && !sn(o).some((O) => O.id === l))
        return X(`That ${o} rating is no longer available.`), !1;
      const g = n(this.mapId);
      if (!g) return !1;
      const M = ae(g).factions.find((O) => O.id === u);
      if (!M)
        return X("That faction is no longer on this map."), !1;
      const v = s ? { reputation: l } : m ? { systemProminence: { ...M.systemProminence, [m]: l } } : { prominence: l };
      try {
        return !!await p(this.mapId, { id: u, ...v });
      } catch (O) {
        console.error("Galaxy Map failed to save faction standing", O), X("Could not save the faction change.");
      }
      return !1;
    }
    _onRender(u, l) {
      var s, o, g, M, v, P, O;
      (s = this._orbitLayer) == null || s.dispose(), this._orbitLayer = null, (o = this._bountyIntelCallout) == null || o.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), super._onRender(u, l);
      const m = this.element;
      if (m) {
        this._attachPartListeners("main", m, l), (g = m.querySelector("[data-action=immersive]")) == null || g.addEventListener("click", () => e.immersive.open(this.mapId, this.activeSystemId || "", this)), (M = this._inspectorResize) == null || M.abort(), this._inspectorResize = new AbortController(), (v = window.addEventListener) == null || v.call(window, "resize", () => this._positionInspector(), { signal: this._inspectorResize.signal }), this._positionInspector(!0), this._observeViewport(m);
        const q = m.querySelector(".gmf-map-viewport");
        if (q && u.hasOrbits && (this._orbitLayer = Tr(q, u.orbitLayout, {
          members: u.map.systems,
          factions: u.map.factions
        })), u.hexLayerSettings) {
          const H = u.hexLayerSettings;
          Xr(m, {
            ...H,
            edit: (W, te) => c(this.mapId, H.systemId, Ue(H.navigation.grid), W, te)
          });
        }
        if (this._applyViewportTransform(m), this._mountBountyIntelCallout(m), this.externalFocus && this._pendingFocusZoom !== null) {
          const H = ae(n(this.mapId)).systems.find((W) => W.id === this.externalFocus.systemId);
          H && this._centerOnSystem(H, m, this._pendingFocusZoom), this._pendingFocusZoom = null;
        }
        (P = e.immersive) == null || P.setPlanetView(this, !!u.planetView), u.planetView ? this._mountPlanetRenderer(m, u.planetAppearance) : this._planetReturnFocus && ((O = m.querySelector("[data-action='inspect-system']")) == null || O.focus(), this._planetReturnFocus = !1);
      }
    }
    _attachPartListeners(u, l, m) {
      var O, q, H, W, te, ie, ee, J, ce, de, fe, we, I, w, k, L, T, j, V, z, ne, re, me, he, Ee;
      const s = (O = l.matches) != null && O.call(l, ".gmf-map-stage") ? l : (q = l.querySelector) == null ? void 0 : q.call(l, ".gmf-map-stage, .gmf-planet-stage");
      if ((s == null ? void 0 : s.dataset.gmfMapBound) === "true") return;
      s && (s.dataset.gmfMapBound = "true");
      const o = (H = s == null ? void 0 : s.matches) != null && H.call(s, ".gmf-map-stage") ? s : null;
      super._attachPartListeners(u, l, m), Bt(this, l), this._attachPlanetListeners(l), this._attachCreationPanel(l);
      const g = l.querySelector(".gmf-object-appearance-panel");
      g && (b(g), this._attachAppearancePreview(l));
      for (const K of ia)
        (W = l.querySelector(`[data-action='toggle-${K}']`)) == null || W.addEventListener("click", (le) => {
          const Se = le.currentTarget;
          this._setLayerVisibility(K, this.activeSystemId ?? "", Se.getAttribute("aria-pressed") !== "true"), this.render({ force: !0 });
        });
      (te = l.querySelector("[data-action='toggle-faction-panel']")) == null || te.addEventListener("click", () => {
        this.factionPanelOpen = !this.factionPanelOpen, this.factionRegistry = !1, this.selectedFactionId = "", this.render({ force: !0 });
      }), l.querySelectorAll("[data-faction-panel-tab]").forEach((K) => {
        K.addEventListener("click", () => {
          this.factionPanelTab = K.dataset.factionPanelTab ?? "prominence", this.render({ force: !0 });
        });
      });
      const M = l.querySelectorAll("[data-faction-rating]"), v = l.querySelectorAll(
        "[data-faction-rating], [data-faction-percentage] button[type='submit']"
      );
      M.forEach((K) => {
        K.addEventListener("click", async () => {
          const le = K.closest("[data-faction-standing]"), Se = K.dataset.factionRating;
          if (!le || !Se || K.disabled) return;
          if (K.getAttribute("aria-pressed") === "true") {
            le.open = !1;
            return;
          }
          const { factionStanding: Le = "", prominenceSystemId: Ce = "", reputation: ze } = le.dataset;
          v.forEach((je) => {
            je.disabled = !0;
          });
          try {
            await this._saveFactionStanding(Le, Se, Ce, ze === "true") && (le.open = !1);
          } finally {
            v.forEach((je) => {
              je.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-faction-percentage]").forEach((K) => {
        const le = K.querySelector('input[type="number"]'), Se = K.querySelector('button[type="submit"]');
        !le || !Se || K.addEventListener("submit", async (Le) => {
          if (Le.preventDefault(), Se.disabled || !K.reportValidity()) return;
          const Ce = le.value === "" ? null : le.valueAsNumber, { factionPercentage: ze = "", prominenceSystemId: je = "", reputation: Xe } = K.dataset;
          v.forEach((We) => {
            We.disabled = !0;
          });
          try {
            await this._saveFactionPercentage(ze, je, Ce, Xe === "true");
          } finally {
            v.forEach((We) => {
              We.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-inspect-faction]").forEach((K) => {
        K.addEventListener("click", () => {
          this._selectionTimer && clearTimeout(this._selectionTimer), this.selectedFactionId = K.dataset.inspectFaction ?? "", this.render({ force: !0 });
        });
      }), (ie = l.querySelector("[data-action='clear-faction']")) == null || ie.addEventListener("click", () => {
        this.selectedFactionId = "", this.render({ force: !0 });
      }), (ee = l.querySelector("[data-action='add-route']")) == null || ee.addEventListener("click", () => {
        const K = this.activeSystemId ? this.selectedObjectId : this.selectedSystemId;
        K && this._openCreationPanel("route", { fromSystemId: K });
      }), (J = l.querySelector("[data-action='edit-orbits']")) == null || J.addEventListener("click", () => {
        var K;
        !this.playerMode && ((K = game.user) != null && K.isGM) && this.selectedObjectId && this._openEditPanel("entity", this.selectedObjectId, !0);
      }), (ce = l.querySelector("[data-action='continue-travel']")) == null || ce.addEventListener("click", () => e.continueTravel(this.mapId)), l.querySelectorAll("[data-hex-tool]").forEach((K) => {
        K.addEventListener("click", () => {
          var Se;
          const le = K.dataset.hexTool;
          le === "sector" && (this.playerMode || !((Se = game.user) != null && Se.isGM)) || (this.hexTool = this.hexTool === le ? "" : le, this.creationPanel = null, this.factionPanelOpen = !1, this.factionRegistry = !1, this.render({ force: !0 }));
        });
      }), (de = l.querySelector("[data-action='edit-current-layer']")) == null || de.addEventListener("click", () => {
        var K;
        !((K = game.user) != null && K.isGM) || this.playerMode || (this.activeSystemId ? this._openEditPanel("system", this.activeSystemId) : this._openCreationPanel("map", ae(n(this.mapId)), this.mapId));
      }), (fe = l.querySelector("[data-action='toggle-hard-contrast']")) == null || fe.addEventListener("click", (K) => {
        var Se;
        this.hardContrast = !this.hardContrast;
        const le = (Se = l.matches) != null && Se.call(l, ".gmf-galaxy") ? l : l.querySelector(".gmf-galaxy");
        le == null || le.classList.toggle("is-hard-contrast", this.hardContrast), K.currentTarget.setAttribute("aria-pressed", String(this.hardContrast));
      }), l.querySelectorAll(".gmf-system[data-system-id]").forEach((K) => {
        var le, Se;
        K.addEventListener("click", (Le) => {
          if (K.dataset.dragged === "true") {
            K.dataset.dragged = "false";
            return;
          }
          Le.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = globalThis.setTimeout(() => {
            this.selectedFactionId = "", this.activeSystemId ? this.selectedObjectId = K.dataset.systemId : this.selectedSystemId = K.dataset.systemId, this.selectedRouteId = null, this.render({ force: !0 });
          }, 180);
        }), K.addEventListener("dblclick", (Le) => {
          var ze;
          Le.preventDefault(), Le.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
          const Ce = K.dataset.systemId;
          if (this.selectedFactionId = "", this.selectedRouteId = null, this.creationPanel = null, this.activeSystemId) {
            this.selectedObjectId = Ce;
            const je = (ze = ae(n(this.mapId)).systems.find((Xe) => Xe.id === this.activeSystemId)) == null ? void 0 : ze.objects.find((Xe) => Xe.id === Ce);
            Be(je) && (this.planetSystemId = Ce);
          } else
            this.selectedSystemId = Ce, this.activeSystemId = Ce, this.selectedObjectId = null;
          this.render({ force: !0 });
        }), !this.playerMode && ((le = game.user) != null && le.isGM) && ((Se = K.querySelector("[data-resize-marker]")) == null || Se.addEventListener("pointerdown", (Le) => this._startMarkerResize(Le, K)), K.addEventListener("pointerdown", (Le) => this._startSystemDrag(Le, l, K)));
      }), this._mountBountyIntelCallout(l), l.querySelectorAll("[data-route-id]").forEach((K) => {
        K.addEventListener("click", (le) => {
          var Se;
          if (le.stopPropagation(), this.selectedFactionId = "", this.selectedRouteId = K.dataset.routeId, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, !this.playerMode && ((Se = game.user) != null && Se.isGM)) {
            this._openEditPanel("route", K.dataset.routeId);
            return;
          }
          this.render({ force: !0 });
        });
      }), o == null || o.addEventListener("wheel", (K) => this._onWheelZoom(K, l), { passive: !1 }), o == null || o.addEventListener("pointerdown", (K) => this._startPan(K, l)), o == null || o.addEventListener("contextmenu", (K) => this._openContextMenu(K, l), { capture: !0 }), l.querySelectorAll("[data-context-action]").forEach((K) => {
        K.addEventListener("click", (le) => this._handleContextAction(le, l));
      }), (we = l.querySelector("[data-action='open-journal']")) == null || we.addEventListener("click", () => this._openLinkedJournal()), (I = l.querySelector("[data-action='edit-system']")) == null || I.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._openEditPanel("entity", this.selectedObjectId) : this.selectedSystemId && this._openEditPanel("system", this.selectedSystemId);
      }), (w = l.querySelector("[data-action='open-system']")) == null || w.addEventListener("click", () => {
        this.selectedSystemId && (this.activeSystemId = this.selectedSystemId, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 }));
      }), (k = l.querySelector("[data-action='navigate-up']")) == null || k.addEventListener("click", () => {
        if (this.creationPanel = null, this.planetSystemId)
          this._disposePlanetRenderer(), this.planetSystemId = null, this._planetReturnFocus = !0;
        else if (this.activeSystemId)
          this.activeSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null;
        else return;
        this.render({ force: !0 });
      }), (L = l.querySelector("[data-action='reveal-system']")) == null || L.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? A(this.mapId, this.activeSystemId, this.selectedObjectId, "players") : this.selectedSystemId && _(this.mapId, this.selectedSystemId);
      }), (T = l.querySelector("[data-action='hide-system']")) == null || T.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? A(this.mapId, this.activeSystemId, this.selectedObjectId, "gm") : this.selectedSystemId && D(this.mapId, this.selectedSystemId, !0);
      }), (j = l.querySelector("[data-action='delete-system']")) == null || j.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._confirmDeleteObject(this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && this._confirmDeleteSystem(this.selectedSystemId);
      }), (V = l.querySelector("[data-action='set-current-system']")) == null || V.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? C(this.mapId, this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && S(this.mapId, this.selectedSystemId);
      }), (z = l.querySelector("[data-action='travel-to-system']")) == null || z.addEventListener("click", () => {
        this.selectedSystemId && (this.playerMode ? R(this.mapId, this.selectedSystemId) : this._travelToSystem(this.selectedSystemId, l));
      }), (ne = l.querySelector("[data-action='travel-to-object']")) == null || ne.addEventListener("click", () => {
        !this.activeSystemId || !this.selectedObjectId || (this.playerMode ? x(this.mapId, this.activeSystemId, this.selectedObjectId) : this._travelToObject(this.activeSystemId, this.selectedObjectId, l));
      }), (re = l.querySelector("[data-action='edit-route']")) == null || re.addEventListener("click", () => {
        this.selectedRouteId && this._openEditPanel("route", this.selectedRouteId);
      }), (me = l.querySelector("[data-action='reveal-route']")) == null || me.addEventListener("click", () => {
        this.selectedRouteId && N(this.mapId, this.selectedRouteId, this.activeSystemId ?? "");
      }), (he = l.querySelector("[data-action='hide-route']")) == null || he.addEventListener("click", () => {
        this.selectedRouteId && $(this.mapId, this.selectedRouteId, !0, this.activeSystemId ?? "");
      }), (Ee = l.querySelector("[data-action='delete-route']")) == null || Ee.addEventListener("click", () => {
        this.selectedRouteId && this._confirmDeleteRoute(this.selectedRouteId);
      });
    }
    _applyViewportTransform(u, l = !0, m) {
      var W, te, ie, ee;
      const s = u.querySelector(".gmf-map-stage");
      if (!s || s !== this._viewportStage || !s.isConnected || !((W = this.element) != null && W.contains(s))) return;
      const o = u.querySelector(".gmf-map-viewport");
      if (!o) return;
      const g = m ?? s.getBoundingClientRect();
      if (!m || !this._worldWidth || !this._worldHeight) {
        const J = o.querySelector(".gmf-map-background");
        J && (this.zoom = Math.max(1, this.zoom));
        const ce = J != null && J.naturalWidth && (J != null && J.naturalHeight) ? J.naturalWidth / J.naturalHeight : null;
        ce ? this._adjustWindowToBackground(s, ce) : J || this._adjustWindowToBackground(s, null);
        const de = Number((te = o.dataset) == null ? void 0 : te.hexAspect) || ce, fe = g.width / Math.max(1, g.height);
        de && de > fe ? (this._worldWidth = g.width, this._worldHeight = g.width / de) : de ? (this._worldHeight = g.height, this._worldWidth = g.height * de) : (this._worldWidth = g.width, this._worldHeight = g.height), o.style.width = `${this._worldWidth}px`, o.style.height = `${this._worldHeight}px`, (ie = this._orbitLayer) == null || ie.setAspect(this._worldWidth / this._worldHeight), J && J.dataset.gmfWorldImageBound !== "true" && (J.dataset.gmfWorldImageBound = "true", J.addEventListener("load", () => this._applyViewportTransform(u), { once: !0 }));
      }
      const M = this._worldWidth * this.zoom, v = this._worldHeight * this.zoom, P = Math.max(0, (g.width - M) / 2), O = Math.max(0, (g.height - v) / 2), q = Math.min(96, g.width * 0.22, g.height * 0.22), H = (J, ce, de, fe = 0) => {
        const we = l ? de - fe : 0;
        return Ie(J + we, Math.min(ce, 0) + de - q, de + q);
      };
      if (this.panX = H(this.panX, g.width - M, P, this._panInsetX), this.panY = H(this.panY, g.height - v, O, this._panInsetY), this._panInsetX = P, this._panInsetY = O, Hr(o, g.width, g.height, M, v, this.panX, this.panY), o.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`, o.dataset && o.dataset.gmfZoom !== String(this.zoom)) {
        o.dataset.gmfZoom = String(this.zoom);
        const J = String(1 / this.zoom);
        o.querySelectorAll(".gmf-waypoint, .gmf-encounter").forEach((ce) => {
          ce.style.setProperty("--gmf-inverse-zoom", J);
        });
      }
      (ee = u.querySelector("[data-zoom-label]")) == null || ee.replaceChildren(`${Math.round(this.zoom * 100)}%`);
    }
    setPosition(u = {}) {
      var m;
      const l = (m = super.setPosition) == null ? void 0 : m.call(this, u);
      return this._positionInspector(), l;
    }
    _positionInspector(u = !1) {
      const l = this.element, m = l == null ? void 0 : l.querySelector(".gmf-galaxy");
      if (!l || !(m != null && m.querySelector(".gmf-galaxy__content--inspector > .gmf-system-panel"))) return;
      const { left: s, right: o, width: g } = l.getBoundingClientRect(), v = (parseFloat(getComputedStyle(m).getPropertyValue("--gmf-inspector-width")) || 300) + 18, P = document.documentElement.clientWidth;
      o + v <= P ? m.dataset.inspectorSide = "right" : s >= v ? m.dataset.inspectorSide = "left" : u && g + v + 6 <= P ? this.setPosition({ left: Math.max(6, P - g - v) }) : m.dataset.inspectorSide = "below";
    }
    _adjustWindowToBackground(u, l) {
      const m = u.closest(".window-app, .application, .app");
      if (!m || !this.setPosition) return;
      const s = m.getBoundingClientRect();
      if (!l) {
        this._baseWindowHeight && Math.abs(s.height - this._baseWindowHeight) > 2 && this.setPosition({ height: Math.min(this._baseWindowHeight, window.innerHeight - 24) }), this._baseWindowHeight = null;
        return;
      }
      this._baseWindowHeight ?? (this._baseWindowHeight = s.height);
      const o = u.getBoundingClientRect(), g = Ie(o.width / l, 240, window.innerHeight - 96);
      if (Math.abs(o.height - g) <= 2) return;
      const M = Ie(s.height + g - o.height, 320, window.innerHeight - 24);
      this.setPosition({ height: Math.round(M) });
    }
    _observeViewport(u) {
      var m;
      (m = this._viewportResizeObserver) == null || m.disconnect();
      const l = u.querySelector(".gmf-map-stage");
      this._viewportStage = l, l && (this._viewportResizeObserver = new ResizeObserver(() => this._applyViewportTransform(u)), this._viewportResizeObserver.observe(l));
    }
    _setZoom(u, l) {
      const m = l.querySelector(".gmf-map-background") ? 1 : Yt;
      this.zoom = Ie(u, m, Xt), this._applyViewportTransform(l);
    }
    _mountBountyIntelCallout(u) {
      var s;
      if (this._bountyIntelCallout || u.querySelector(".gmf-intel-callout")) return;
      const l = (s = u.matches) != null && s.call(u, ".gmf-map-stage") ? u : u.querySelector(".gmf-map-stage"), m = u;
      !l || !m.querySelector("[data-intel-layer]") || (this._bountyIntelCallout = Er({
        root: m,
        stage: l,
        resolveItems: (o) => {
          var v;
          const g = ae(n(this.mapId)), M = this.activeSystemId ? (v = g.systems.find((P) => P.id === this.activeSystemId)) == null ? void 0 : v.objects.find((P) => P.id === o) : g.systems.find((P) => P.id === o);
          return M ? br(M) : [];
        },
        onOpen: (o) => Sr(o)
      }));
    }
    _attachPlanetListeners(u) {
      var l, m, s, o, g, M;
      (l = u.querySelector("[data-action='inspect-system']")) == null || l.addEventListener("click", () => {
        var P, O;
        const v = n(this.mapId);
        if (!(this.playerMode && (v == null ? void 0 : v.visibility) !== "players")) {
          if (this.activeSystemId) {
            const H = (P = ae(v).systems.find((W) => W.id === this.activeSystemId)) == null ? void 0 : P.objects.find((W) => W.id === this.selectedObjectId);
            if (!Be(H)) return;
            this.planetSystemId = this.selectedObjectId;
          } else {
            this.activeSystemId = this.selectedSystemId;
            const q = ae(v);
            this.selectedObjectId = ((O = q.systems.find((H) => H.id === this.activeSystemId)) == null ? void 0 : O.primaryObjectId) ?? null, this.planetSystemId = this.selectedObjectId;
          }
          this.render({ force: !0 });
        }
      }), (m = u.querySelector("[data-action='planet-pause']")) == null || m.addEventListener("click", () => {
        var v;
        return (v = this._planetRenderer) == null ? void 0 : v.setPaused(!this._planetRenderer.paused);
      }), (s = u.querySelector("[data-action='planet-zoom-in']")) == null || s.addEventListener("click", () => {
        var v;
        return (v = this._planetRenderer) == null ? void 0 : v.zoom(-0.25);
      }), (o = u.querySelector("[data-action='planet-zoom-out']")) == null || o.addEventListener("click", () => {
        var v;
        return (v = this._planetRenderer) == null ? void 0 : v.zoom(0.25);
      }), (g = u.querySelector("[data-action='planet-reset']")) == null || g.addEventListener("click", () => {
        var v;
        return (v = this._planetRenderer) == null ? void 0 : v.reset();
      }), (M = u.querySelector("[data-action='planet-static']")) == null || M.addEventListener("click", () => {
        this.planetStatic = !this.planetStatic, this.render({ force: !0 });
      }), this._attachPlanetLocationList(u), this._attachLinkedContentDrop(u);
    }
    _getPlanetObject() {
      var l;
      return ((l = ae(n(this.mapId)).systems.find((m) => m.id === this.activeSystemId)) == null ? void 0 : l.objects.find((m) => m.id === this.planetSystemId)) ?? null;
    }
    _preparePlanetLocations(u, l) {
      return ((u == null ? void 0 : u.planetLocations) ?? []).filter((m) => m.shape === l).map((m) => {
        var g, M, v, P, O, q;
        const s = (M = (g = game.scenes) == null ? void 0 : g.get) == null ? void 0 : M.call(g, m.sceneId), o = !!(s && ((v = game.user) != null && v.isGM || (P = s.testUserPermission) != null && P.call(s, game.user, "OBSERVER")));
        return {
          ...m,
          name: s ? o || (O = game.user) != null && O.isGM ? s.name || "Linked Scene" : "Restricted location" : "Missing linked scene",
          accessible: o,
          missing: !s,
          canRemove: !!((q = game.user) != null && q.isGM && !this.playerMode)
        };
      });
    }
    _getPlanetLocationItem(u) {
      var m;
      const l = this._getPlanetObject();
      return this._preparePlanetLocations(l, (m = Be(l)) == null ? void 0 : m.shape).find((s) => s.id === u) ?? null;
    }
    _attachPlanetLocationList(u) {
      var s;
      const l = this.element ?? u;
      u.querySelectorAll("[data-planet-scene-drag]").forEach((o) => o.addEventListener("dragstart", (g) => {
        g.dataTransfer && (g.dataTransfer.setData("text/plain", JSON.stringify({ type: "Scene", id: o.dataset.planetSceneDrag, uuid: o.dataset.planetSceneUuid })), g.dataTransfer.effectAllowed = "link");
      })), u.querySelectorAll("[data-unlink-planet-scene]").forEach((o) => o.addEventListener("click", async (g) => {
        var O, q, H;
        g.preventDefault(), g.stopPropagation();
        const M = o.dataset.unlinkPlanetScene ?? "", v = this.planetSystemId || this.selectedObjectId;
        if (!M || !this.activeSystemId || !v) return;
        const P = ((H = (q = (O = game.scenes) == null ? void 0 : O.get) == null ? void 0 : q.call(O, M)) == null ? void 0 : H.name) || "Scene";
        await Fe(this.mapId, this.activeSystemId, v, M) && Q(`${P} unlinked from this location.`);
      })), u.querySelectorAll("[data-open-linked-scene]").forEach((o) => o.addEventListener("click", () => {
        var M, v, P;
        const g = (v = (M = game.scenes) == null ? void 0 : M.get) == null ? void 0 : v.call(M, o.dataset.openLinkedScene ?? "");
        g != null && g.view ? g.view() : (P = g == null ? void 0 : g.sheet) == null || P.render(!0);
      })), u.querySelectorAll("[data-open-planet-location]").forEach((o) => o.addEventListener("click", () => this._openPlanetLocation(o.dataset.openPlanetLocation ?? ""))), u.querySelectorAll("[data-remove-planet-location]").forEach((o) => o.addEventListener("click", () => this._removePlanetLocation(o.dataset.removePlanetLocation ?? "", u))), u.querySelectorAll("[data-planet-location-drag]").forEach((o) => {
        o.addEventListener("dragstart", (g) => {
          var v;
          if (!g.dataTransfer) return;
          const M = o.dataset.planetLocationDrag ?? "";
          g.dataTransfer.setData("application/x-gmf-surface-location", M), g.dataTransfer.setData("text/plain", JSON.stringify({ type: "GalaxySurfaceLocation", locationId: M })), g.dataTransfer.effectAllowed = "move", (v = l.querySelector("[data-planet-location-trash]")) == null || v.classList.add("is-armed");
        }), o.addEventListener("dragend", () => {
          var g;
          return (g = l.querySelector("[data-planet-location-trash]")) == null ? void 0 : g.classList.remove("is-armed", "is-dragover");
        });
      });
      const m = l.querySelector("[data-planet-location-trash]");
      (m == null ? void 0 : m.dataset.gmfTrashBound) !== "true" && (m && (m.dataset.gmfTrashBound = "true"), m == null || m.addEventListener("dragover", (o) => {
        var g;
        (g = o.dataTransfer) != null && g.types.includes("application/x-gmf-surface-location") && (o.preventDefault(), o.dataTransfer.dropEffect = "move", m.classList.add("is-dragover"));
      }), m == null || m.addEventListener("dragleave", () => m.classList.remove("is-dragover")), m == null || m.addEventListener("drop", (o) => {
        var M;
        o.preventDefault();
        const g = ((M = o.dataTransfer) == null ? void 0 : M.getData("application/x-gmf-surface-location")) ?? "";
        m.classList.remove("is-armed", "is-dragover"), g && this._removePlanetLocation(g, u);
      })), (s = u.querySelector("[data-clear-planet-locations]")) == null || s.addEventListener("click", () => this._clearPlanetLocations(u));
    }
    _attachLinkedContentDrop(u) {
      var m, s;
      const l = u.querySelector("[data-linked-content-drop]");
      !l || !((m = game.user) != null && m.isGM) || this.playerMode || (l.addEventListener("dragover", (o) => {
        o.preventDefault(), o.dataTransfer && (o.dataTransfer.dropEffect = "link"), l.classList.add("is-document-dragover");
      }), l.addEventListener("dragleave", (o) => {
        l.contains(o.relatedTarget) || l.classList.remove("is-document-dragover");
      }), l.addEventListener("drop", async (o) => {
        var P;
        o.preventDefault(), o.stopPropagation(), l.classList.remove("is-document-dragover");
        const g = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !g) return;
        const M = await Qi(o), v = (P = ae(n(this.mapId)).systems.find((O) => O.id === this.activeSystemId)) == null ? void 0 : P.objects.find((O) => O.id === g);
        if (!M || !v) {
          X("Drop a Foundry Scene or Journal here.");
          return;
        }
        if (M.documentName === "Scene") {
          const O = [.../* @__PURE__ */ new Set([...v.sceneIds ?? [], M.id])];
          await a(this.mapId, this.activeSystemId, { ...v, sceneIds: O }), Q(`${M.name || "Scene"} linked to ${v.name}.`);
        } else if (M.documentName === "JournalEntry")
          await a(this.mapId, this.activeSystemId, { ...v, journalId: M.id }), Q(`${M.name || "Journal"} linked to ${v.name}.`);
        else {
          X("Drop a Foundry Scene or Journal here.");
          return;
        }
      }), (s = u.querySelector("[data-unlink-linked-journal]")) == null || s.addEventListener("click", async (o) => {
        var v;
        o.preventDefault(), o.stopPropagation();
        const g = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !g) return;
        const M = (v = ae(n(this.mapId)).systems.find((P) => P.id === this.activeSystemId)) == null ? void 0 : v.objects.find((P) => P.id === g);
        M && await a(this.mapId, this.activeSystemId, { ...M, journalId: "" });
      }));
    }
    _openPlanetLocation(u) {
      var s, o, g;
      const l = this._getPlanetLocationItem(u), m = l ? (o = (s = game.scenes) == null ? void 0 : s.get) == null ? void 0 : o.call(s, l.sceneId) : null;
      if (!l || !m || !l.accessible) {
        X(l != null && l.missing ? "That location is unavailable." : "You do not have permission to view that scene.");
        return;
      }
      m.view ? m.view() : (g = m.sheet) == null || g.render(!0);
    }
    async _removePlanetLocation(u, l) {
      var s;
      if (!((s = game.user) != null && s.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const m = this._getPlanetLocationItem(u);
      !m || !await ve(this.mapId, this.activeSystemId, this.planetSystemId, u) || (this._syncPlanetLocations(l), Q(`${m.name} removed from the surface.`));
    }
    async _clearPlanetLocations(u) {
      var s, o;
      if (!((s = game.user) != null && s.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const l = this._getPlanetObject(), m = this._preparePlanetLocations(l, (o = Be(l)) == null ? void 0 : o.shape);
      for (const g of m) await ve(this.mapId, this.activeSystemId, this.planetSystemId, g.id);
      this._syncPlanetLocations(u), m.length && Q(`Cleared ${m.length} surface location${m.length === 1 ? "" : "s"}.`);
    }
    async _placePlanetLocation(u, l, m) {
      var M;
      if (!((M = game.user) != null && M.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const s = await ra(u);
      if (!s) {
        X("Drop a Foundry Scene onto the 3D surface.");
        return;
      }
      const o = this._getPlanetObject();
      if (!(o != null && o.sceneIds.includes(s.id))) {
        X(`Link ${s.name || "this scene"} to the object before placing it on the surface.`);
        return;
      }
      await be(this.mapId, this.activeSystemId, this.planetSystemId, { ...l, sceneId: s.id }) && (this._syncPlanetLocations(m), Q(`${s.name || "Scene"} placed on the ${l.shape}. Drag it again to move it.`));
    }
    _syncPlanetLocations(u) {
      var g, M, v;
      const l = this.element ?? u, m = this._getPlanetObject(), s = this._preparePlanetLocations(m, (g = Be(m)) == null ? void 0 : g.shape);
      (M = this._planetRenderer) == null || M.setLocations((m == null ? void 0 : m.planetLocations) ?? []);
      const o = l.querySelector("[data-planet-location-list]");
      o && (o.innerHTML = s.length ? s.map((P) => `
        <div class="gmf-planet-location-row ${P.accessible ? "" : "is-restricted"}" ${P.canRemove ? `draggable="true" data-planet-location-drag="${Me(P.id)}" title="Drag to the trash bin to remove"` : ""}>
          <button type="button" data-open-planet-location="${Me(P.id)}" ${P.accessible ? "" : "disabled"}><i class="fa-solid ${P.accessible ? "fa-location-dot" : "fa-lock"}"></i><span>${Me(P.name)}</span></button>
          ${P.canRemove ? `<button type="button" data-remove-planet-location="${Me(P.id)}" title="Remove location" aria-label="Remove ${Me(P.name)}"><i class="fa-solid fa-trash"></i></button>` : ""}
        </div>`).join("") : '<p class="gmf-planet-locations__empty">No surface locations placed.</p>', this._attachPlanetLocationList(o), (v = l.querySelector("[data-planet-location-removal]")) == null || v.toggleAttribute("hidden", s.length === 0));
    }
    refreshPlanetLocations(u, l) {
      this.activeSystemId !== u || this.planetSystemId !== l || this.element && this._syncPlanetLocations(this.element);
    }
    async focusSystem(u, l = {}) {
      var q;
      const m = ae(n(this.mapId));
      if (!m.systems.find((H) => H.id === u)) return !1;
      const o = i(m, {
        playerMode: this.playerMode,
        selectedSystemId: u,
        selectedRouteId: null
      });
      if (!((q = o == null ? void 0 : o.systems) != null && q.some((H) => H.id === u))) return !1;
      const g = String(l.focusId || u).slice(0, 80), M = ["distress", "warning", "objective", "custom"].includes(l.kind) ? l.kind : "custom", v = /^#[0-9a-f]{6}$/i.test(l.color ?? "") ? l.color : M === "distress" ? "#ff5c7a" : "#58d8ff", P = Ie(Number(l.duration) || 0, 0, 6e5), O = Ie(Number(l.zoom) || 1.45, Yt, Xt);
      return this.externalFocus = {
        id: g,
        systemId: u,
        kind: M,
        color: v,
        label: String(l.label || (M === "distress" ? "Distress signal" : "Signal located")).slice(0, 120)
      }, this.selectedFactionId = "", this.selectedSystemId = u, this.planetSystemId = null, this.selectedRouteId = null, this._pendingFocusZoom = O, this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, await this.render({ force: !0 }), this.bringToFront(), P > 0 && (this._externalFocusTimeout = globalThis.setTimeout(() => {
        var H;
        ((H = this.externalFocus) == null ? void 0 : H.id) === g && this.clearSystemFocus(g);
      }, P)), !0;
    }
    async focusLocation(u, l = "", m = {}) {
      const o = ae(n(this.mapId)).systems.find((M) => M.id === u), g = (o == null ? void 0 : o.objects.find((M) => M.id === l)) ?? (o == null ? void 0 : o.objects.find((M) => M.id === o.primaryObjectId));
      return !o || !g || this.playerMode && (o.visibility !== "players" || Pt(o, g) !== "players") ? !1 : (this.selectedFactionId = "", this.activeSystemId = o.id, this.selectedSystemId = o.id, this.selectedObjectId = g.id, this.selectedRouteId = null, this.planetSystemId = m.detail === !0 && Be(g) ? g.id : null, await this.render({ force: !0 }), this.bringToFront(), !0);
    }
    clearSystemFocus(u = "") {
      return !this.externalFocus || u && this.externalFocus.id !== u ? !1 : (this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, this._pendingFocusZoom = null, this.externalFocus = null, this.rendered && this.render({ force: !0 }), !0);
    }
    _centerOnSystem(u, l, m) {
      const s = l.querySelector(".gmf-map-stage");
      if (!s) return;
      const o = s.getBoundingClientRect();
      this.zoom = m, this.panX = o.width / 2 - Number(u.x) / 100 * this._worldWidth * m, this.panY = o.height / 2 - Number(u.y) / 100 * this._worldHeight * m, this._applyViewportTransform(l, !1);
    }
    _onWheelZoom(u, l) {
      u.preventDefault();
      const m = l.querySelector(".gmf-map-stage");
      if (!m) return;
      const s = m.getBoundingClientRect(), o = this.zoom, g = l.querySelector(".gmf-map-background") ? 1 : Yt, M = Ie(o * Math.exp(-u.deltaY * 15e-4), g, Xt), v = u.clientX - s.left, P = u.clientY - s.top, O = (v - this.panX) / o, q = (P - this.panY) / o;
      this.zoom = M, this.panX = v - O * M, this.panY = P - q * M, this._applyViewportTransform(l, !1, s);
    }
    _startPan(u, l) {
      var W;
      const m = ((W = this.creationPanel) == null ? void 0 : W.kind) === "route", s = (this.hexTool || m) && u.button === 1;
      if (u.button !== 0 && !s || !s && u.target.closest("[data-system-id], [data-route-id], button, input")) return;
      u.preventDefault();
      const o = u.clientX, g = u.clientY, M = this.panX, v = this.panY, P = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      let O = !1;
      const q = (te) => {
        O = O || Math.abs(te.clientX - o) > 3 || Math.abs(te.clientY - g) > 3, this.panX = M + te.clientX - o, this.panY = v + te.clientY - g, this._applyViewportTransform(l, !0, P);
      }, H = () => {
        window.removeEventListener("pointermove", q), window.removeEventListener("pointerup", H), window.removeEventListener("pointercancel", H), !(this.hexTool || m) && (O || (this.selectedFactionId = "", this.selectedRouteId = null, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, this.render({ force: !0 })));
      };
      window.addEventListener("pointermove", q), window.addEventListener("pointerup", H, { once: !0 }), window.addEventListener("pointercancel", H, { once: !0 });
    }
    _startSystemDrag(u, l, m) {
      var J;
      if (u.button !== 0) return;
      u.preventDefault(), u.stopPropagation(), (J = m.setPointerCapture) == null || J.call(m, u.pointerId);
      const s = u.clientX, o = u.clientY, g = this._orbitLayer, M = m.dataset.systemId, v = this.activeSystemId;
      let P = this._pointerToMapPercent(u, l), O = !1, q = null;
      const H = Array.from(l.querySelectorAll(`[data-route-from="${m.dataset.systemId}"]`)), W = Array.from(l.querySelectorAll(`[data-route-to="${m.dataset.systemId}"]`)), te = () => {
        g ? g.previewDrag(M, P) : (m.style.left = `${P.x}%`, m.style.top = `${P.y}%`, this._updateConnectedRoutes(H, W, P.x, P.y));
      }, ie = (ce) => {
        const de = Math.abs(ce.clientX - s), fe = Math.abs(ce.clientY - o);
        !O && de <= 4 && fe <= 4 || (O = !0, m.classList.add("is-dragging"), P = this._pointerToMapPercent(ce, l), m.dataset.dragged = "true", !q && (q = requestAnimationFrame(() => {
          q = null, te();
        })));
      }, ee = async (ce) => {
        if (q && cancelAnimationFrame(q), m.classList.remove("is-dragging"), window.removeEventListener("pointermove", ie), window.removeEventListener("pointerup", ee), window.removeEventListener("pointercancel", ee), (ce == null ? void 0 : ce.type) === "pointercancel") {
          m.dataset.dragged = "false", g ? g.cancelDrag() : O && this.render({ force: !0 });
          return;
        }
        if (!(m.isConnected === !1 || v !== this.activeSystemId) && O) {
          te();
          const de = g == null ? void 0 : g.finishDrag(M, P);
          if (v)
            try {
              await ue(this.mapId, v, M, P.x, P.y, de) || this.render({ force: !0 });
            } catch {
              g == null || g.cancelDrag(), X("Could not save the location position."), this.render({ force: !0 });
            }
          else await se(this.mapId, m.dataset.systemId, P.x, P.y);
        }
      };
      window.addEventListener("pointermove", ie), window.addEventListener("pointerup", ee, { once: !0 }), window.addEventListener("pointercancel", ee, { once: !0 });
    }
    _startMarkerResize(u, l) {
      var q;
      if (u.button !== 0) return;
      u.preventDefault(), u.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
      const m = Ie(Number(l.dataset.iconSize) || 28, 18, 56), s = l.getBoundingClientRect(), o = s.left + s.width / 2, g = s.top + s.height / 2, M = Math.hypot(u.clientX - o, u.clientY - g);
      let v = m;
      l.dataset.dragged = "true", l.classList.add("is-resizing"), (q = l.setPointerCapture) == null || q.call(l, u.pointerId);
      const P = (H) => {
        const W = Math.hypot(H.clientX - o, H.clientY - g);
        v = Ie(Math.round(m + (W - M) / Math.max(this.zoom, 0.01)), 18, 56), l.dataset.iconSize = String(v), l.style.setProperty("--gmf-system-size", `${v}px`);
      }, O = async () => {
        if (l.classList.remove("is-resizing"), window.removeEventListener("pointermove", P), window.removeEventListener("pointerup", O), window.removeEventListener("pointercancel", O), globalThis.setTimeout(() => {
          l.dataset.dragged = "false";
        }, 0), v !== m)
          if (this.activeSystemId) {
            const H = ae(n(this.mapId)).systems.find((te) => te.id === this.activeSystemId), W = H == null ? void 0 : H.objects.find((te) => te.id === l.dataset.systemId);
            W && await a(this.mapId, this.activeSystemId, { ...W, iconSize: v });
          } else
            await r(this.mapId, { id: l.dataset.systemId, iconSize: v });
      };
      window.addEventListener("pointermove", P), window.addEventListener("pointerup", O, { once: !0 }), window.addEventListener("pointercancel", O, { once: !0 });
    }
    _pointerToMapPercent(u, l) {
      const s = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      return {
        x: Ie((u.clientX - s.left - this.panX) / this.zoom / this._worldWidth * 100, 0, 100),
        y: Ie((u.clientY - s.top - this.panY) / this.zoom / this._worldHeight * 100, 0, 100)
      };
    }
    _updateConnectedRoutes(u, l, m, s) {
      const o = (g, M) => {
        const v = g.getAttribute("points");
        if (v) {
          const P = v.trim().split(/\s+/);
          P[M === 1 ? 0 : P.length - 1] = `${m},${s}`, g.setAttribute("points", P.join(" "));
        } else
          g.setAttribute("x" + M, String(m)), g.setAttribute("y" + M, String(s));
      };
      u.forEach((g) => o(g, 1)), l.forEach((g) => o(g, 2));
    }
    _openContextMenu(u, l) {
      var ie;
      if (!((ie = game.user) != null && ie.isGM) || this.playerMode || u.target.closest(".gmf-context-menu, .gmf-waypoint")) return;
      u.preventDefault(), u.stopPropagation();
      const m = u.target.closest("[data-route-id]"), s = u.target.closest("[data-system-id]"), o = this._pointerToMapPercent(u, l);
      this._contextTarget = m ? { type: "route", id: m.dataset.routeId, position: o } : s ? { type: "system", id: s.dataset.systemId, position: o } : { type: "stage", id: null, position: o };
      const g = l.querySelector("[data-gmf-context-menu]");
      if (!g) return;
      g.querySelectorAll("[data-context-show]").forEach((ee) => {
        ee.hidden = ee.dataset.contextShow !== this._contextTarget.type;
      }), g.hidden = !1;
      const M = g.offsetWidth || 184, v = g.offsetHeight || 260, O = l.querySelector(".gmf-map-stage").getBoundingClientRect(), q = u.clientX - O.left, H = u.clientY - O.top, W = Math.max(4, O.width - M - 4), te = Math.max(4, O.height - v - 4);
      g.style.left = `${Ie(q, 4, W)}px`, g.style.top = `${Ie(H, 4, te)}px`, this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = () => this._hideContextMenu(l), globalThis.setTimeout(() => document.addEventListener("click", this._boundContextClose, { once: !0 }), 0);
    }
    _hideContextMenu(u = null) {
      const l = u ?? this.element ?? null, m = l == null ? void 0 : l.querySelector("[data-gmf-context-menu]");
      m && (m.hidden = !0), this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = null;
    }
    async _handleContextAction(u, l) {
      u.preventDefault(), u.stopPropagation();
      const m = u.currentTarget.dataset.contextAction, s = this._contextTarget;
      this._hideContextMenu(l), s && (m === "add-system" ? this._openCreationPanel("system", { x: s.position.x, y: s.position.y }) : m === "add-entity" ? this.activeSystemId && this._openCreationPanel("entity", { x: s.position.x, y: s.position.y }) : m === "manage-factions" ? (this.creationPanel = null, this.factionRegistry = !0, this.render({ force: !0 })) : m === "add-faction" ? this._openCreationPanel("faction") : m === "edit-map-details" ? this._openCreationPanel("map", ae(n(this.mapId)), this.mapId) : m === "export-map" ? E(this.mapId) : m === "edit-system" ? this._openEditPanel("system", s.id) : m === "edit-entity" ? this.activeSystemId && this._openEditPanel("entity", s.id) : m === "add-route-from-marker" ? this._openCreationPanel("route", { fromSystemId: s.id }) : m === "reveal-system" ? await _(this.mapId, s.id) : m === "hide-system" ? await D(this.mapId, s.id, !0) : m === "delete-system" ? await this._confirmDeleteSystem(s.id) : m === "reveal-entity" ? this.activeSystemId && await A(this.mapId, this.activeSystemId, s.id, "players") : m === "hide-entity" ? this.activeSystemId && await A(this.mapId, this.activeSystemId, s.id, "gm") : m === "delete-entity" ? this.activeSystemId && await this._confirmDeleteObject(this.activeSystemId, s.id) : m === "edit-route" ? this._openEditPanel("route", s.id) : m === "reveal-route" ? await N(this.mapId, s.id, this.activeSystemId ?? "") : m === "hide-route" ? await $(this.mapId, s.id, !0, this.activeSystemId ?? "") : m === "delete-route" && await this._confirmDeleteRoute(s.id));
    }
    async _confirmDeleteSystem(u) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, it) && await G(this.mapId, u);
    }
    async _confirmDeleteObject(u, l) {
      await Dialog.confirm({ title: "Delete Location", content: "<p>Delete this location and its linked content?</p>" }) && (await F(this.mapId, u, l), this.selectedObjectId = null);
    }
    _openCreationPanel(u, l = {}, m = null) {
      var v, P, O, q;
      if (!((v = game.user) != null && v.isGM) || this.playerMode) return;
      const s = ae(n(this.mapId)), o = this.activeSystemId ? ((P = s.systems.find((H) => H.id === this.activeSystemId)) == null ? void 0 : P.objects) ?? [] : s.systems;
      if (u === "route" && o.length < 2) {
        X(this.activeSystemId ? "Create at least two locations before adding a route." : "Create at least two systems before adding a route.");
        return;
      }
      const g = l.fromSystemId || ((O = o[0]) == null ? void 0 : O.id) || "", M = u === "map" ? { title: "Galaxy Map", subtitle: "", description: "", backgroundImage: "", visibility: "players", travelApprovalMode: "unanimous" } : u === "system" ? { name: "New System", status: "known", visibility: "gm", description: "", markerImage: "", backgroundImage: "" } : u === "entity" ? {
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
          ...M,
          ...li(),
          ...Nt({}, u === "system"),
          ...l,
          x: Number.isFinite(Number(l.x)) ? Number(l.x) : 50,
          y: Number.isFinite(Number(l.y)) ? Number(l.y) : 50,
          fromSystemId: g,
          toSystemId: l.toSystemId || ((q = o.find((H) => H.id !== g)) == null ? void 0 : q.id) || ""
        }
      }, this.factionRegistry = !1, u === "faction" && this.selectedFactionId === m) {
        this.render({ force: !0 });
        return;
      }
      this.selectedFactionId = "", this.selectedSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 });
    }
    _openEditPanel(u, l, m = !1) {
      var g, M;
      const s = ae(n(this.mapId)), o = u === "system" ? s.systems.find((v) => v.id === l) : u === "entity" ? (g = s.systems.find((v) => v.id === this.activeSystemId)) == null ? void 0 : g.objects.find((v) => v.id === l) : u === "route" ? this.activeSystemId ? (M = s.systems.find((v) => v.id === this.activeSystemId)) == null ? void 0 : M.routes.find((v) => v.id === l) : s.routes.find((v) => v.id === l) : s.factions.find((v) => v.id === l);
      o && this._openCreationPanel(u, m ? { ...o, showOrbitEditor: m } : o, l);
    }
    openEditor(u, l = {}) {
      var m;
      return !((m = game.user) != null && m.isGM) || this.playerMode || u === "faction" && !De() ? !1 : (this._disposePlanetRenderer(), this.planetSystemId = null, u === "entity" ? (this.activeSystemId = l.systemId || this.activeSystemId, this.selectedSystemId = this.activeSystemId) : u === "route" ? this.activeSystemId = l.systemId || null : ["map", "system", "faction"].includes(u) && (this.activeSystemId = null), u === "map" ? this._openCreationPanel("map", ae(n(this.mapId)), this.mapId) : l.id ? this._openEditPanel(u, l.id) : this._openCreationPanel(u, l.defaults || {}), !0);
    }
    _attachCreationPanel(u) {
      var M, v, P, O, q, H, W, te;
      (M = u.querySelector("[data-action='delete-edited-route']")) == null || M.addEventListener("click", () => {
        var ee;
        const ie = this.creationPanel;
        (ee = game.user) != null && ee.isGM && !this.playerMode && (ie == null ? void 0 : ie.kind) === "route" && ie.editId && this._confirmDeleteRoute(ie.editId, ie);
      }), (v = u.querySelector("[data-action='cancel-panel-create']")) == null || v.addEventListener("click", () => {
        this.creationPanel = null, this.render({ force: !0 });
      }), (P = u.querySelector("[data-action='close-faction-registry']")) == null || P.addEventListener("click", () => {
        this.factionRegistry = !1, this.render({ force: !0 });
      }), (O = u.querySelector("[data-action='add-inline-faction']")) == null || O.addEventListener("click", () => this._openCreationPanel("faction")), u.querySelectorAll("[data-edit-inline-faction]").forEach((ie) => {
        ie.addEventListener("click", () => this._openEditPanel("faction", ie.dataset.editInlineFaction || ""));
      }), u.querySelectorAll("[data-delete-inline-faction]").forEach((ie) => {
        ie.addEventListener("click", async () => {
          await Dialog.confirm({ title: "Delete Faction", content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>" }, it) && (await f(this.mapId, ie.dataset.deleteInlineFaction), this.factionRegistry = !0, this.render({ force: !0 }));
        });
      });
      const l = u.querySelector("[data-panel-create-form]");
      if (!l) return;
      const m = l.querySelector('select[name="kind"]'), s = l.querySelector('select[name="parentFactionId"]');
      m && s && m.addEventListener("change", () => {
        s.disabled = m.value !== "minor";
      }), Bi(l);
      const o = _r(l, ((q = this.creationPanel) == null ? void 0 : q.data) ?? {}), g = jr(
        l,
        ((H = this.creationPanel) == null ? void 0 : H.data) ?? {},
        l.dataset.createKind === "system" && !((W = this.creationPanel) != null && W.editId)
      );
      if (l.dataset.createKind === "route") {
        const ie = ae(n(this.mapId)), ee = this.activeSystemId ? ie.systems.find((J) => J.id === this.activeSystemId) : ie;
        Dr(l, ((te = this.creationPanel) == null ? void 0 : te.data) ?? {}, ee, (ee == null ? void 0 : ee.objects) ?? ie.systems, !!this.activeSystemId, u);
      }
      l.addEventListener("submit", async (ie) => {
        ie.preventDefault();
        const ee = l.dataset.createKind || "", J = Object.fromEntries(new FormData(l).entries());
        u.querySelectorAll('[form="gmf-panel-editor-form"][name]').forEach((w) => {
          w instanceof HTMLInputElement && ["checkbox", "radio"].includes(w.type) && !w.checked || (J[w.name] = w.value);
        }), ee === "entity" && (Object.assign(J, o == null ? void 0 : o()), J.markerImage = J.useCustomMarker === "true" ? J.markerImage ?? "" : "", delete J.useCustomMarker);
        const ce = Number(J.x), de = Number(J.y), fe = this.creationPanel, we = (fe == null ? void 0 : fe.data) ?? {};
        if (fe != null && fe.editId && (J.id = fe.editId), g && !await g(J) || !l.isConnected) return;
        if (ee === "route") {
          const w = bt(J.routeWaypoints ?? "");
          if (!w) {
            X("Enter up to 32 waypoint pairs between 0 and 100.");
            return;
          }
          J.waypoints = w, delete J.routeWaypoints;
        }
        this.creationPanel = null;
        let I = null;
        if (ee === "map") I = await y(this.mapId, { ...we, ...J });
        else if (ee === "system")
          delete J.x, delete J.y, I = await r(this.mapId, fe != null && fe.editId ? J : { ...J, x: ce, y: de });
        else if (ee === "entity" && this.activeSystemId) {
          const { orbit: w, orbits: k, ...L } = we;
          if (I = await a(this.mapId, this.activeSystemId, { ...L, ...J, x: ce, y: de }), !I) {
            this.creationPanel = fe;
            return;
          }
        } else if (ee === "route") {
          if (!J.fromSystemId || !J.toSystemId || J.fromSystemId === J.toSystemId) {
            X(`Choose two different ${this.activeSystemId ? "locations" : "systems"} for the route.`), this._openCreationPanel("route", { ...we, ...J }, (fe == null ? void 0 : fe.editId) ?? null);
            return;
          }
          I = await d(this.mapId, { ...we, ...J }, this.activeSystemId ?? "");
        } else ee === "faction" && (delete J.x, delete J.y, I = await p(this.mapId, J), this.factionRegistry = !!(I && !this.selectedFactionId && !this.factionPanelOpen));
        !I && ["map", "system", "faction", "route"].includes(ee) && (this.creationPanel = { ...fe, data: { ...we, ...J } }), I != null && I.id && (ee === "system" && (this.selectedSystemId = I.id), ee === "entity" && (this.selectedObjectId = I.id), ee === "route" && (this.selectedRouteId = I.id)), this.render({ force: !0 });
      }), globalThis.setTimeout(() => {
        var ie;
        return (ie = l.querySelector("[autofocus]")) == null ? void 0 : ie.focus();
      }, 0);
    }
    _attachAppearancePreview(u) {
      const l = u.querySelector("[data-panel-marker-preview-system]"), m = u.querySelector("[data-panel-marker-preview-icon]"), s = u.querySelector("[data-panel-marker-preview-label]");
      if (!l) return;
      let o = 0;
      const g = ["name", "kind", "status", "iconStyle", "iconColor", "markerImage"].map((v) => u.querySelector(`[name="${v}"]`)), M = async () => {
        const v = (te, ie) => {
          var ee;
          return ((ee = u.querySelector(`[name="${te}"]`)) == null ? void 0 : ee.value) || ie;
        }, P = v("kind", "planet"), O = v("status", "known"), q = v("iconStyle", P), H = v("markerImage", "").trim();
        l.className = `gmf-system gmf-system--${P} gmf-icon--${q} gmf-status--${O}${H ? " has-custom-marker" : ""}`, l.style.setProperty("--gmf-faction-color", v("iconColor", "#58d8ff")), l.style.setProperty("--gmf-system-size", "42px"), s && (s.textContent = v("name", "New Location"));
        const W = ++o;
        if (m && H) {
          const te = document.createElement("img");
          te.className = "gmf-custom-marker__image", te.src = H, te.alt = "", te.draggable = !1, m.replaceChildren(te);
        } else if (m && pn.includes(q)) {
          const te = await globalThis.renderTemplate(`${t}/celestial-icon.hbs`, { system: { iconStyle: q } });
          W === o && (m.innerHTML = te);
        } else m && (m.innerHTML = '<span class="gmf-system__core"></span>');
      };
      g.forEach((v) => {
        v == null || v.addEventListener("input", M), v == null || v.addEventListener("change", M);
      }), M();
    }
    async _confirmDeleteRoute(u, l) {
      const m = this.activeSystemId ?? "";
      if (!await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, it)) return;
      await B(this.mapId, u, m) && l && this.creationPanel === l && (this.creationPanel = null, this.render({ force: !0 }));
    }
    _submitHexTravel(u, l, m) {
      return this.playerMode ? u ? x(this.mapId, u, l, m) : R(this.mapId, l, m) : U(this.mapId, u, l, m);
    }
    async _travelToSystem(u, l) {
      return this._submitHexTravel("", u);
    }
    async _travelToObject(u, l, m) {
      return this._submitHexTravel(u, l);
    }
    _animateShipTravel(u, l, m, s) {
      var v, P;
      const o = lt(), g = ((v = this._orbitLayer) == null ? void 0 : v.position(u.id, o)) ?? u, M = ((P = this._orbitLayer) == null ? void 0 : P.position(l.id, o + jt)) ?? l;
      return Pr(g, M, m, s);
    }
    getOrbitGeometry(u) {
      return this.playerMode || this.activeSystemId !== u || !this._orbitLayer ? null : { aspect: this._orbitLayer.aspect, motion: this._orbitLayer.motion };
    }
    _openLinkedJournal() {
      var m, s;
      const u = this._getSelectedRawSystem();
      if (!(u != null && u.journalId)) return;
      const l = (m = game.journal) == null ? void 0 : m.get(u.journalId);
      if (!l) {
        X(`Journal "${u.journalId}" was not found.`);
        return;
      }
      (s = l.sheet) == null || s.render(!0);
    }
    _getSelectedRawSystem() {
      var l;
      const u = ae(n(this.mapId));
      return this.activeSystemId ? ((l = u.systems.find((m) => m.id === this.activeSystemId)) == null ? void 0 : l.objects.find((m) => m.id === this.selectedObjectId)) ?? null : u.systems.find((m) => m.id === this.selectedSystemId) ?? null;
    }
    async close(u = {}) {
      var l, m, s, o, g;
      return (l = this._inspectorResize) == null || l.abort(), (m = this._orbitLayer) == null || m.dispose(), this._orbitLayer = null, this._viewportStage = null, (s = this._bountyIntelCallout) == null || s.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), this._hideContextMenu(), this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, (o = this._viewportResizeObserver) == null || o.disconnect(), this._viewportResizeObserver = null, (g = e.immersive) == null || g.setPlanetView(this, !1), Y(this), super.close(u);
    }
    _disposePlanetRenderer() {
      var u, l;
      this._planetGeneration++, (u = this._planetLocationCallout) == null || u.dispose(), this._planetLocationCallout = null, (l = this._planetRenderer) == null || l.dispose(), this._planetRenderer = null;
    }
    _setPlanetFallback(u, l) {
      const m = u.querySelector(".gmf-planet-fallback");
      m && (m.style.backgroundImage = l.texture ? `url(${JSON.stringify(l.texture)})` : "none", m.style.backgroundColor = l.color);
      const s = u.querySelector("[data-planet-canvas]");
      s && (s.dataset.planetShape = l.shape, s.dataset.planetPreset = l.preset);
      const o = u.querySelector(".gmf-planet-stage");
      o == null || o.style.setProperty("--gmf-planet-color", l.color);
    }
    async _mountPlanetRenderer(u, l) {
      var M, v, P;
      const m = u.querySelector("[data-planet-canvas]");
      if (!m || !l) return;
      this._setPlanetFallback(u, l);
      const s = this._planetGeneration, o = u.querySelector("[data-action='planet-static']"), g = u.querySelectorAll("[data-planet-control]");
      if (o) {
        const O = this.planetStatic ? "Enable 3D" : "Static view";
        o.setAttribute("title", O), o.setAttribute("aria-label", O), o.setAttribute("aria-pressed", String(this.planetStatic));
        const q = o.querySelector("i");
        q && (q.className = this.planetStatic ? "fa-solid fa-cube" : "fa-solid fa-image");
      }
      if (this.planetStatic) {
        g.forEach((O) => O.disabled = !0);
        return;
      }
      try {
        const { createPlanetRenderer: O } = await import("./planet-renderer-Csx0Lpwv.js").then((q) => q.E);
        if (s !== this._planetGeneration || !m.isConnected) return;
        g.forEach((q) => q.disabled = !1), this._planetRenderer = O(m, {
          texture: l.texture,
          color: l.color,
          appearancePreset: l.preset,
          shape: l.shape,
          finish: l.finish,
          detailStrength: l.detailStrength,
          locations: ((M = this._getPlanetObject()) == null ? void 0 : M.planetLocations) ?? [],
          canPlaceLocations: !!((v = game.user) != null && v.isGM && !this.playerMode),
          onLocationDrop: (q, H) => void this._placePlanetLocation(q, H, u),
          onInvalidLocationDrop: () => X("Drop the scene directly onto the visible 3D surface."),
          onMarkerHover: (q) => {
            var W;
            const H = this._getPlanetLocationItem(q.id);
            H && ((W = this._planetLocationCallout) == null || W.show(H));
          },
          onMarkerLeave: () => {
            var q;
            return (q = this._planetLocationCallout) == null ? void 0 : q.scheduleHide();
          },
          onMarkerPosition: (q) => {
            var H;
            return (H = this._planetLocationCallout) == null ? void 0 : H.setAnchor(q);
          },
          onMarkerOpen: (q) => this._openPlanetLocation(q.id),
          onMarkerContextMenu: (P = game.user) != null && P.isGM && !this.playerMode ? (q) => void this._removePlanetLocation(q.id, u) : null,
          isVisible: () => !this.minimized,
          onPaused: (q) => {
            const H = u.querySelector("[data-action='planet-pause']");
            if (H) {
              const W = q ? "Resume rotation" : "Pause rotation";
              H.setAttribute("title", W), H.setAttribute("aria-label", W), H.setAttribute("aria-pressed", String(q));
              const te = H.querySelector("i");
              te && (te.className = q ? "fa-solid fa-play" : "fa-solid fa-pause");
            }
          },
          onStopped: () => {
            g.forEach((q) => q.disabled = !0);
          }
        }), this._planetLocationCallout = Lr({ host: m });
      } catch {
        g.forEach((O) => O.disabled = !0);
      }
    }
  }, oe(qe, "DEFAULT_OPTIONS", {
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
  }), oe(qe, "PARTS", {
    main: {
      template: `${t}/galaxy-map.hbs`
    }
  }), qe;
}
function oa(e) {
  var a;
  const { templateRoot: t, getVisibleMaps: n, openMap: i, clearChooser: r } = e;
  return a = class extends Ht() {
    async _prepareContext(c) {
      return { ...await super._prepareContext(c), maps: n() };
    }
    _attachPartListeners(c, p, y) {
      super._attachPartListeners(c, p, y), Bt(this, p), p.querySelectorAll("[data-player-open-map]").forEach((f) => {
        f.addEventListener("click", () => {
          i(f.dataset.playerOpenMap, { playerMode: !0 }), this.close();
        });
      });
    }
    async close(c = {}) {
      return r(this), super.close(c);
    }
  }, oe(a, "DEFAULT_OPTIONS", {
    id: "galaxy-map-player-chooser",
    classes: ["galaxy-map", "galaxy-map-framework", "gmf-manager-window", "gmf-map-chooser-window"],
    window: { title: "Choose Galaxy Map", icon: "fa-solid fa-satellite", resizable: !0 },
    position: { width: 480, height: 420 }
  }), oe(a, "PARTS", { main: { template: `${t}/player-map-chooser.hbs` } }), a;
}
function ca(e, t) {
  var a;
  const { setting: n, title: i, icon: r } = pt[t];
  return a = class extends Ht() {
    constructor() {
      super(...arguments);
      oe(this, "draft", null);
    }
    async _prepareContext(p) {
      var h;
      const y = await super._prepareContext(p), f = !!((h = game.user) != null && h.isGM && De());
      return { ...y, canEdit: f, title: i, scale: t, ratings: f ? this.draft ?? sn(t) : [] };
    }
    _onRender(p, y) {
      var _;
      super._onRender(p, y);
      const h = this.element.querySelector("[data-faction-ratings]");
      if (!h) return;
      const b = () => Array.from(h.querySelectorAll("[data-rating-label]"), (N) => ({
        id: N.dataset.ratingLabel,
        label: N.value
      }));
      (_ = h.querySelector("[data-add-rating]")) == null || _.addEventListener("click", () => {
        this.draft = [...b(), { id: _e(t), label: "" }], this.render({ force: !0 });
      }), h.querySelectorAll("[data-remove-rating]").forEach((N) => {
        N.addEventListener("click", () => {
          this.draft = b().filter((D) => D.id !== N.dataset.removeRating), this.render({ force: !0 });
        });
      }), h.addEventListener("submit", async (N) => {
        var F;
        if (N.preventDefault(), !((F = game.user) != null && F.isGM) || !De()) return;
        const D = h.querySelector("[data-rating-status]"), A = b().map(({ id: B, label: S }) => ({ id: B, label: S.trim() })), $ = A.map((B) => B.label.toLowerCase());
        if ($.includes("") || new Set($).size !== A.length) {
          D.textContent = "Enter a unique name for each rating.";
          return;
        }
        if (t === "prominence" && $.includes("unrated")) {
          D.textContent = "Unrated is reserved for factions without a prominence rating.";
          return;
        }
        const G = h.querySelector("fieldset");
        if (!G.disabled) {
          G.disabled = !0, D.textContent = "Saving…";
          try {
            await game.settings.set(pe, n, { ratings: A }), this.draft = null, D.textContent = `${i} ratings saved.`;
          } catch (B) {
            D.textContent = `Could not save ${t} ratings.`, console.error(`Galaxy Map failed to save ${t} ratings`, B);
          } finally {
            G.disabled = !1;
          }
        }
      });
    }
  }, oe(a, "DEFAULT_OPTIONS", {
    id: `galaxy-map-${t}-settings`,
    window: { title: `${i} Ratings`, icon: r, resizable: !0 },
    position: { width: 520, height: 480 }
  }), oe(a, "PARTS", {
    main: { template: `${e}/faction-rating-settings.hbs`, scrollable: [""] }
  }), a;
}
function la(e) {
  Bi(e), e.querySelectorAll("[data-use-custom-marker]").forEach((_) => {
    const N = (_.closest("form") ?? e).querySelector("[data-custom-marker-field]"), D = (N == null ? void 0 : N.querySelector('[name="markerImage"]')) ?? null, A = (N == null ? void 0 : N.querySelectorAll("button")) ?? [], $ = () => {
      const G = _.checked;
      N == null || N.classList.toggle("is-disabled", !G), D && (D.disabled = !G), A.forEach((F) => {
        F.disabled = !G;
      }), !G && (D != null && D.value) && (D.value = "", D.dispatchEvent(new Event("input", { bubbles: !0 })), D.dispatchEvent(new Event("change", { bubbles: !0 })));
    };
    _.addEventListener("change", $), $();
  });
  const t = e.querySelector("[data-texture-upload-fields]"), n = e.querySelector('[name="planetTexture"]'), i = e.querySelector('[name="planetPreset"]'), r = e.querySelector('[name="planetShape"]'), a = e.querySelector('[name="planetFinish"]'), d = e.querySelector('[name="planetColor"]'), c = e.querySelector("[data-texture-guide]"), p = e.querySelector("[data-texture-guide-section]"), y = e.querySelectorAll("[data-texture-guide-preview]"), f = () => {
    if (!i || !r) return;
    const _ = gi(i.value, r.value);
    i.replaceChildren(...hi(r.value).map((N) => {
      const D = document.createElement("option");
      return D.value = N.value, D.textContent = N.label, D;
    })), i.value = _;
  }, h = () => {
    const _ = (i == null ? void 0 : i.value) === "custom", N = (i == null ? void 0 : i.value) === "none";
    return t && (t.hidden = !_), p && (p.hidden = !_), n && (n.required = _), r && (r.disabled = N), a && (a.disabled = N), d && (d.disabled = (i == null ? void 0 : i.value) !== "color"), _;
  }, b = () => {
    var N;
    if (!c) return;
    const _ = (N = n == null ? void 0 : n.value) == null ? void 0 : N.trim();
    _ ? c.dataset.hasTexture = "true" : delete c.dataset.hasTexture, y.forEach((D) => {
      D.onerror = _ ? () => {
        D.hidden = !0;
      } : null, D.hidden = !_, _ ? D.src = _ : D.removeAttribute("src");
    });
  };
  i == null || i.addEventListener("change", () => {
    !h() && (n != null && n.value) && (n.value = "", n.dispatchEvent(new Event("change", { bubbles: !0 })));
  }), n == null || n.addEventListener("change", b), r == null || r.addEventListener("change", () => {
    c && (c.dataset.shape = r.value), f(), h();
  }), f(), h(), b();
}
function da(e) {
  const { notifyError: t, notifyInfo: n, requireGM: i, refreshOpenApps: r, closeOpenMap: a, getOpenMapViews: d } = e, c = (I) => foundry.utils.deepClone(I), p = (I) => game.socket.emit(ke, { action: "refresh", mapId: I });
  function y() {
    return c(game.settings.get(pe, Ot) ?? {});
  }
  async function f(I) {
    return i("save galaxy map data") && await game.settings.set(pe, Ot, I ?? {}), I;
  }
  function h(I) {
    var k;
    const w = (k = game.settings.get(pe, Ot)) == null ? void 0 : k[I];
    return w ? c(w) : null;
  }
  async function b(I, w, { refresh: k = !0 } = {}) {
    return I[w] = ae(I[w]), await f(I), k && r(w), p(w), I[w];
  }
  async function _(I = {}) {
    if (!i("create galaxy maps")) return null;
    const w = y(), k = ae(I);
    return w[k.id] = k, await f(w), r(k.id), c(k);
  }
  async function N(I, w = {}) {
    if (!i("update galaxy maps")) return null;
    const k = y();
    if (!k[I])
      return t(`Map "${I}" was not found.`), null;
    const L = ae(k[I]), T = ae({ ...w, id: I, navigation: w.navigation ?? L.navigation });
    if (Ft(L.navigation, T.navigation)) {
      if (w.confirmedGridGeometry !== Ue(L.navigation.grid))
        return t("Confirm the geometry change in Edit Galaxy to reset its sectors."), null;
      T.navigation.sectors = {};
    }
    const j = new Map(L.systems.map((z) => [z.id, z.navigation])), V = new Set((Array.isArray(w.systems) ? w.systems : []).filter((z) => z == null ? void 0 : z.navigation).map((z) => String(z.id)));
    for (const z of T.systems) {
      const ne = j.get(z.id);
      if (ne && (V.has(z.id) || (z.navigation = ne), Ft(ne, z.navigation)))
        return t("Confirm the geometry change in Edit System to reset its sectors."), null;
    }
    return k[I] = T, await f(k), r(I), c(T);
  }
  function D(I, w) {
    var L;
    const k = He({
      ...I,
      ...w.navigation,
      grid: { ...I.grid, ...(L = w.navigation) == null ? void 0 : L.grid },
      sectors: I.sectors
    });
    if (Ft(I, k)) {
      if (w.confirmedGridGeometry !== Ue(I.grid))
        return t("The grid geometry changed. Reopen the editor before resetting sectors."), null;
      k.sectors = {};
    }
    return k;
  }
  let A = Promise.resolve();
  function $(I, w, k, L, T) {
    const j = A.then(() => G(I, w, k, L, T));
    return A = j.catch(() => {
    }), j;
  }
  async function G(I, w, k, L, T) {
    var ne;
    if (!i("edit map sectors")) return null;
    const j = y();
    if (!j[I]) return null;
    const V = ae(j[I]), z = (ne = w ? V.systems.find((re) => re.id === w) : V) == null ? void 0 : ne.navigation;
    if (!(z != null && z.grid.enabled) || Ue(z.grid) !== k)
      return t("The grid changed. Select the sectors again."), null;
    for (const re of L) {
      const me = un(re);
      if (!me || !ut(me, z.grid)) continue;
      const he = ye(me);
      T ? z.sectors[he] = { ...z.sectors[he], ...T } : delete z.sectors[he];
    }
    return j[I] = V, b(j, I);
  }
  async function F(I, w = {}) {
    const k = h(I);
    if (!i("update galaxy map metadata") || !k)
      return k || t(`Map "${I}" was not found.`), null;
    const L = D(He(k.navigation), w);
    return L ? N(I, {
      ...k,
      navigation: L,
      confirmedGridGeometry: w.confirmedGridGeometry,
      title: w.title,
      subtitle: w.subtitle,
      description: w.description,
      ...Nt({ ...k, ...w }),
      backgroundImage: w.backgroundImage,
      visibility: w.visibility,
      travelApprovalMode: w.travelApprovalMode
    }) : null;
  }
  async function B(I) {
    if (!i("delete galaxy maps")) return !1;
    const w = y();
    return w[I] ? (delete w[I], await f(w), a(I), r(), !0) : !1;
  }
  async function S(I) {
    if (!i("duplicate galaxy maps")) return null;
    const w = h(I);
    if (!w)
      return t(`Map "${I}" was not found.`), null;
    const k = ae({ ...w, id: _e("map"), title: `${w.title} Copy` }), L = y();
    return L[k.id] = k, await f(L), r(k.id), c(k);
  }
  async function C(I, w = {}) {
    var Ee;
    if (!i("save star systems")) return null;
    const k = y();
    if (!k[I])
      return t(`Map "${I}" was not found.`), null;
    const L = ae(k[I]), T = L.systems.find((K) => K.id === w.id);
    if (w.factionId && w.factionId !== (T == null ? void 0 : T.factionId) && !L.factions.some((K) => K.id === w.factionId))
      return t("Choose a faction on this galaxy map."), null;
    const j = w.objects ?? (T == null ? void 0 : T.objects) ?? [], V = (T == null ? void 0 : T.primaryObjectId) || ((Ee = j[0]) == null ? void 0 : Ee.id), z = ["image", "sceneIds", "planetLocations", "journalId", "planetPreset", "planetShape", "planetFinish", "planetTexture", "planetColor"], ne = j.map((K) => K.id !== V ? K : Hn({
      ...K,
      ...Object.fromEntries(z.filter((le) => w[le] !== void 0).map((le) => [le, w[le]]))
    })), re = D(He(T == null ? void 0 : T.navigation, !T), w);
    if (!re) return null;
    const me = $i({ ...T, ...w, navigation: re, objects: ne });
    T || Object.assign(me, qt(me, L.navigation.grid));
    const he = L.systems.findIndex((K) => K.id === me.id);
    return he >= 0 ? L.systems[he] = me : L.systems.push(me), k[I] = L, await b(k, I), c(me);
  }
  async function R(I, w, k = {}) {
    var re, me, he;
    if (!i("save locations")) return null;
    const L = y(), T = L[I] ? ae(L[I]) : null, j = T == null ? void 0 : T.systems.find((Ee) => Ee.id === w);
    if (!T || !j) return null;
    const V = j.objects.findIndex((Ee) => Ee.id === k.id), z = j.objects[V], ne = Hn({ orbits: z == null ? void 0 : z.orbits, orbit: z == null ? void 0 : z.orbit, ...k });
    if (ne.orbit && !dn(j.objects, ne.id, ne.orbit))
      return t("Choose an orbit that exists in this system and does not depend on this location."), null;
    if (z != null && z.orbit || (re = z == null ? void 0 : z.orbits) != null && re.length) {
      const Ee = lt(), K = x(I, w), le = Rt(j.objects).positions(K.aspect, Ee, K.motion);
      z.orbit && !ne.orbit && Vt(ne, le.get(ne.id)), z.orbit && ne.orbit && ne.orbit.epoch !== z.orbit.epoch && ne.orbit.centerId === z.orbit.centerId && ne.orbit.orbitId === z.orbit.orbitId && ne.orbit.angle === z.orbit.angle && (ne.orbit.angle = Si(z.orbit, Ee, K.motion));
      for (const Se of j.objects)
        ((me = Se.orbit) == null ? void 0 : me.centerId) === ne.id && !((he = ne.orbits) != null && he.some((Le) => Le.id === Se.orbit.orbitId)) && Vt(Se, le.get(Se.id));
    }
    return !ne.orbit && (!z || z.x !== ne.x || z.y !== ne.y) && !(z != null && z.orbit) && Object.assign(ne, qt(ne, j.navigation.grid)), V >= 0 ? j.objects[V] = ne : j.objects.push(ne), j.primaryObjectId || (j.primaryObjectId = ne.id), L[I] = T, await b(L, I), c(ne);
  }
  function x(I, w) {
    var k;
    for (const L of d(I)) {
      const T = (k = L.getOrbitGeometry) == null ? void 0 : k.call(L, w);
      if (T) return T;
    }
    return { aspect: yi, motion: !0 };
  }
  function E(I, w, k) {
    const L = w.objects.filter((z) => z.orbit && (z.id === k || z.orbit.centerId === k));
    if (!L.length) return;
    const { aspect: T, motion: j } = x(I, w.id), V = Rt(w.objects).positions(T, lt(), j);
    for (const z of L) Vt(z, V.get(z.id));
  }
  const U = (I, w, k) => {
    var L;
    for (const T of d(I)) (L = T.refreshPlanetLocations) == null || L.call(T, w, k);
  };
  async function Q(I, w, k, L = {}) {
    var me;
    if (!i("place surface locations")) return null;
    const T = y(), j = T[I] ? ae(T[I]) : null, V = (me = j == null ? void 0 : j.systems.find((he) => he.id === w)) == null ? void 0 : me.objects.find((he) => he.id === k);
    if (!j || !V) return null;
    const z = String(L.sceneId || "");
    if (!V.sceneIds.includes(z))
      return t("Only scenes linked to this object can be placed on its surface."), null;
    const ne = Ci(L), re = V.planetLocations.findIndex((he) => he.sceneId === z && he.shape === ne.shape);
    return re >= 0 && (ne.id = V.planetLocations[re].id), re >= 0 ? V.planetLocations[re] = ne : V.planetLocations.push(ne), T[I] = ae(j), await f(T), U(I, w, k), game.socket.emit(ke, { action: "planet-locations", mapId: I, systemId: w, objectId: k }), c(ne);
  }
  async function X(I, w, k, L) {
    var ne;
    if (!i("remove surface locations")) return !1;
    const T = y(), j = T[I] ? ae(T[I]) : null, V = (ne = j == null ? void 0 : j.systems.find((re) => re.id === w)) == null ? void 0 : ne.objects.find((re) => re.id === k);
    if (!j || !V) return !1;
    const z = V.planetLocations.length;
    return V.planetLocations = V.planetLocations.filter((re) => re.id !== L), V.planetLocations.length === z ? !1 : (T[I] = ae(j), await f(T), U(I, w, k), game.socket.emit(ke, { action: "planet-locations", mapId: I, systemId: w, objectId: k }), !0);
  }
  async function se(I, w, k, L) {
    var j, V;
    if (!i("unlink scenes from locations")) return !1;
    const T = (V = (j = h(I)) == null ? void 0 : j.systems.find((z) => z.id === w)) == null ? void 0 : V.objects.find((z) => z.id === k);
    return T != null && T.sceneIds.includes(L) ? !!await R(I, w, { ...T, sceneIds: T.sceneIds.filter((z) => z !== L) }) : !1;
  }
  async function ue(I, w, k) {
    var V;
    if (!i("delete locations")) return !1;
    const L = y(), T = L[I] ? ae(L[I]) : null, j = T == null ? void 0 : T.systems.find((z) => z.id === w);
    return !T || !j ? !1 : (E(I, j, k), j.objects = j.objects.filter((z) => z.id !== k), j.primaryObjectId === k && (j.primaryObjectId = ((V = j.objects[0]) == null ? void 0 : V.id) ?? ""), T.currentLocation.objectId === k && (T.currentLocation.objectId = j.primaryObjectId), L[I] = T, await b(L, I), !0);
  }
  async function be(I, w, k) {
    var ne;
    if (!i("move locations")) return null;
    const L = y(), T = L[I] ? ae(L[I]) : null, j = T == null ? void 0 : T.systems.find((re) => re.objects.some((me) => me.id === w)), V = T == null ? void 0 : T.systems.find((re) => re.id === k), z = j == null ? void 0 : j.objects.find((re) => re.id === w);
    return !T || !j || !V || !z ? null : (j.id !== V.id && E(I, j, w), j.objects = j.objects.filter((re) => re.id !== w), V.objects.push(z), j.primaryObjectId === w && (j.primaryObjectId = ((ne = j.objects[0]) == null ? void 0 : ne.id) ?? ""), V.primaryObjectId || (V.primaryObjectId = w), T.currentLocation.objectId === w && (T.currentLocation.systemId = V.id), L[I] = T, await b(L, I), c(z));
  }
  async function ve(I, w, k) {
    if (!i("set the arrival object")) return null;
    const L = y(), T = L[I] ? ae(L[I]) : null, j = T == null ? void 0 : T.systems.find((V) => V.id === w);
    return !T || !(j != null && j.objects.some((V) => V.id === k)) ? null : (j.primaryObjectId = k, T.currentLocation.systemId === w && !T.currentLocation.objectId && (T.currentLocation.objectId = k), L[I] = T, await b(L, I), c(j));
  }
  async function Fe(I, w, k, L, T, j) {
    var me;
    if (!i("place locations")) return null;
    const V = y(), z = V[I] ? ae(V[I]) : null, ne = z == null ? void 0 : z.systems.find((he) => he.id === w), re = ne == null ? void 0 : ne.objects.find((he) => he.id === k);
    if (!z || !ne || !re) return null;
    if (j) {
      if (((me = re.orbit) == null ? void 0 : me.centerId) !== j.centerId || re.orbit.orbitId !== j.orbitId) return null;
      re.orbit.angle = j.angle, re.orbit.epoch = lt();
    } else
      re.x = Ie($e(L, re.x), 0, 100), re.y = Ie($e(T, re.y), 0, 100);
    return re.orbit || Object.assign(re, qt(re, He(ne.navigation).grid)), V[I] = z, await b(V, I), c(re);
  }
  async function Y(I, w, k, L) {
    var z;
    if (!i("change object visibility")) return null;
    const T = y(), j = T[I] ? ae(T[I]) : null, V = (z = j == null ? void 0 : j.systems.find((ne) => ne.id === w)) == null ? void 0 : z.objects.find((ne) => ne.id === k);
    return !j || !V ? null : (V.visibility = qi.includes(L) ? L : "inherit", V.visibility === "players" && ["undiscovered", "locked"].includes(V.status) && (V.status = "known"), T[I] = j, await b(T, I), c(V));
  }
  async function xe(I, w) {
    var T;
    if (!i("delete star systems")) return !1;
    const k = y(), L = k[I];
    if (!L) return !1;
    L.systems = L.systems.filter((j) => j.id !== w), L.routes = L.routes.filter((j) => j.fromSystemId !== w && j.toSystemId !== w), L.currentSystemId === w && (L.currentSystemId = ((T = L.systems[0]) == null ? void 0 : T.id) ?? "");
    for (const j of L.factions ?? []) j.headquartersSystemId === w && (j.headquartersSystemId = "");
    return await b(k, I), !0;
  }
  async function qe(I, w, k) {
    if (!i("pause travel")) return null;
    const L = y();
    return L[I] ? (L[I].currentLocation = { systemId: w, objectId: "", encounter: k }, L[I].currentSystemId = w, b(L, I)) : null;
  }
  async function Re(I, w) {
    if (!i("set current location")) return null;
    const k = y(), L = k[I] ? ae(k[I]) : null, T = L == null ? void 0 : L.systems.find((j) => j.id === w);
    return !L || !T ? (t(`System "${w}" was not found.`), null) : ((L.currentLocation.encounter || L.currentLocation.systemId !== w) && (L.currentLocation = { systemId: w, objectId: T.primaryObjectId }), L.currentSystemId = w, k[I] = L, await b(k, I), c(T));
  }
  async function gt(I, w, k) {
    if (!i("set current location")) return null;
    const L = y(), T = L[I] ? ae(L[I]) : null, j = T == null ? void 0 : T.systems.find((z) => z.id === w), V = j == null ? void 0 : j.objects.find((z) => z.id === k);
    return !T || !j || !V ? null : (T.currentSystemId = w, T.currentLocation = { systemId: w, objectId: k }, L[I] = T, await b(L, I), c(V));
  }
  async function u(I, w = {}, k = "") {
    var ne;
    if (!i("save routes")) return null;
    const L = y(), T = L[I], j = k ? (ne = T == null ? void 0 : T.systems) == null ? void 0 : ne.find((re) => re.id === k) : T;
    if (!T || !j)
      return t(k ? `System "${k}" was not found.` : `Map "${I}" was not found.`), null;
    Array.isArray(j.routes) || (j.routes = []);
    const V = hn(w);
    if (!V.fromSystemId || !V.toSystemId || V.fromSystemId === V.toSystemId)
      return t("Routes require two different systems."), null;
    const z = j.routes.findIndex((re) => re.id === V.id);
    return z >= 0 ? j.routes[z] = V : j.routes.push(V), await b(L, I), c(V);
  }
  async function l(I, w, k = "") {
    var V;
    if (!i("delete routes")) return !1;
    const L = y(), T = L[I], j = k ? (V = T == null ? void 0 : T.systems) == null ? void 0 : V.find((z) => z.id === k) : T;
    return j ? (j.routes = (j.routes ?? []).filter((z) => z.id !== w), await b(L, I), !0) : !1;
  }
  async function m(I, w = {}) {
    var V;
    if (!i("save factions")) return null;
    const k = y();
    if (!k[I])
      return t(`Map "${I}" was not found.`), null;
    const L = ae(k[I]), T = L.factions.findIndex((z) => z.id === w.id), j = Fi({ ...L.factions[T], ...w });
    return j.parentFactionId && (j.parentFactionId === j.id || !L.factions.some((z) => z.id === j.parentFactionId && z.kind === "major")) ? (t("Choose a major faction on this galaxy map as the parent."), null) : j.headquartersSystemId && j.headquartersSystemId !== ((V = L.factions[T]) == null ? void 0 : V.headquartersSystemId) && !L.systems.some((z) => z.id === j.headquartersSystemId) ? (t("Choose a headquarters system on this galaxy map."), null) : (T >= 0 ? L.factions[T] = j : L.factions.push(j), k[I] = L, await b(k, I), c(j));
  }
  async function s(I, w) {
    if (!i("delete factions")) return !1;
    const k = y();
    if (!k[I]) return !1;
    const L = ae(k[I]);
    L.factions = L.factions.filter((T) => T.id !== w);
    for (const T of [L, ...L.systems])
      for (const j of Object.values(T.navigation.sectors))
        j.factionId === w && (j.factionId = "");
    for (const T of L.systems) {
      T.factionId === w && (T.factionId = "");
      for (const j of T.objects ?? []) j.factionId === w && (j.factionId = "");
    }
    return k[I] = L, await b(k, I), !0;
  }
  async function o(I, w, k, L, T = "") {
    var me, he, Ee, K;
    if (!i(`${L ? "hide" : "reveal"} ${{ faction: "factions", system: "star systems", route: "routes" }[w]}`)) return null;
    const V = y(), z = V[I], ne = T ? (me = z == null ? void 0 : z.systems) == null ? void 0 : me.find((le) => le.id === T) : z, re = w === "faction" ? (he = z == null ? void 0 : z.factions) == null ? void 0 : he.find((le) => le.id === k) : w === "system" ? (Ee = z == null ? void 0 : z.systems) == null ? void 0 : Ee.find((le) => le.id === k) : (K = ne == null ? void 0 : ne.routes) == null ? void 0 : K.find((le) => le.id === k);
    return !z || !re ? (t(`${w[0].toUpperCase()}${w.slice(1)} "${k}" was not found.`), null) : (re.visibility = L ? "gm" : "players", w === "system" && !L && ["undiscovered", "locked"].includes(re.status) && (re.status = "known"), await b(V, I), c(re));
  }
  async function g(I, w, k = !0) {
    const L = await o(I, "faction", w, k);
    return L && n(`${L.name} ${k ? "hidden from" : "visible to"} players.`), L;
  }
  async function M(I, w, { notify: k = !0 } = {}) {
    const L = await o(I, "system", w, !1);
    return L ? (k && H(I, L.id), n(`${L.name} revealed to players.`), L) : null;
  }
  async function v(I, w, k = !0) {
    const L = await o(I, "system", w, k);
    return L && n(`${L.name} ${k ? "hidden from" : "visible to"} players.`), L;
  }
  async function P(I, w, k = "") {
    const L = await o(I, "route", w, !1, k);
    return L && n("Route revealed to players."), L;
  }
  async function O(I, w, k = !0, L = "") {
    const T = await o(I, "route", w, k, L);
    return T && n(`Route ${k ? "hidden from" : "visible to"} players.`), T;
  }
  async function q(I, w, k, L) {
    var z;
    if (!i("move star systems")) return null;
    const T = y(), j = T[I], V = (z = j == null ? void 0 : j.systems) == null ? void 0 : z.find((ne) => ne.id === w);
    return V ? (V.x = Ie($e(k, V.x), 0, 100), V.y = Ie($e(L, V.y), 0, 100), Object.assign(V, qt(V, He(j.navigation).grid)), await b(T, I, { refresh: !1 }), c(V)) : (t(`System "${w}" was not found.`), null);
  }
  function H(I, w) {
    var L, T;
    if (!i("notify players about discoveries")) return;
    const k = (T = (L = h(I)) == null ? void 0 : L.systems) == null ? void 0 : T.find((j) => j.id === w);
    if (!k) {
      t(`System "${w}" was not found.`);
      return;
    }
    game.socket.emit(ke, { action: "notify", mapId: I, systemId: w, message: `New System Discovered: ${k.name}` }), n(`Discovery notification sent: ${k.name}.`);
  }
  async function W(I, { replace: w = !1 } = {}) {
    if (!i("import galaxy maps")) return null;
    const k = y();
    let L = ae(I);
    return k[L.id] && !w && (L = ae({ ...L, id: _e("map"), title: `${L.title} Import` })), k[L.id] = L, await f(k), r(L.id), n(`Imported ${L.title}.`), c(L);
  }
  function te(I) {
    if (!i("export galaxy maps")) return;
    const w = h(I);
    if (!w) {
      t(`Map "${I}" was not found.`);
      return;
    }
    ur(`${dr(w.title)}.json`, ae(w));
  }
  const ie = () => Object.values(y()).map(ae), ee = (I, w) => c(ae(h(I)).systems.find((k) => k.id === String(w)) ?? null);
  function J(I, w) {
    const k = ae(h(I));
    for (const L of k.systems) {
      const T = L.objects.find((j) => j.id === String(w));
      if (T) return { systemId: L.id, object: c(T) };
    }
    return null;
  }
  const ce = (I, w) => {
    const k = ae(h(I)).systems.find((L) => L.id === String(w));
    return [...new Set((k == null ? void 0 : k.objects.flatMap((L) => L.sceneIds)) ?? [])];
  }, de = (I, w) => {
    var k;
    return [...((k = J(I, w)) == null ? void 0 : k.object.sceneIds) ?? []];
  };
  function fe(I) {
    return ie().flatMap((w) => w.systems.flatMap((k) => k.objects.filter((L) => L.sceneIds.includes(String(I))).map((L) => ({ mapId: w.id, mapTitle: w.title, systemId: k.id, systemName: k.name, object: c(L) }))));
  }
  function we(I) {
    return ie().flatMap((w) => w.systems.filter((k) => k.objects.some((L) => L.sceneIds.includes(String(I)))).map((k) => ({ mapId: w.id, mapTitle: w.title, system: c(k) })));
  }
  return {
    getMapStore: y,
    saveMapStore: f,
    getRawMap: h,
    createMap: _,
    updateMap: N,
    updateMapMetadata: F,
    deleteMap: B,
    duplicateMap: S,
    upsertSystem: C,
    upsertObject: R,
    savePlanetLocation: Q,
    removePlanetLocation: X,
    unlinkPlanetScene: se,
    deleteObject: ue,
    moveObject: be,
    setPrimaryObject: ve,
    saveObjectPosition: Fe,
    setObjectVisibility: Y,
    deleteSystem: xe,
    setCurrentSystem: Re,
    setCurrentObject: gt,
    setEncounter: qe,
    editSectors: $,
    upsertRoute: u,
    deleteRoute: l,
    upsertFaction: m,
    deleteFaction: s,
    hideFactionFromPlayers: g,
    saveSystemPosition: q,
    revealSystemToPlayers: M,
    hideSystemFromPlayers: v,
    revealRouteToPlayers: P,
    hideRouteFromPlayers: O,
    notifySystemDiscovered: H,
    importMapData: W,
    exportMap: te,
    getMaps: ie,
    getSystem: ee,
    getObject: J,
    getSceneIdsForSystem: ce,
    getSceneIdsForObject: de,
    getObjectsForScene: fe,
    getSystemsForScene: we,
    updateOpenPlanetLocations: U
  };
}
function ua(e, t) {
  return t.path.slice(1).map((n) => {
    const i = e.sectors[ye(n)];
    return [(i == null ? void 0 : i.encounterChance) ?? 0, (i == null ? void 0 : i.pauseOnEncounter) ?? !1, (i == null ? void 0 : i.macroEnabled) ?? !1, (i == null ? void 0 : i.macroUuid) ?? ""];
  });
}
function fa(e, t, n) {
  for (let i = n + 1; i < t.path.length; i++) {
    const r = e.sectors[ye(t.path[i])];
    if (r != null && r.pauseOnEncounter && r.encounterChance > 0 && Math.random() * 100 < r.encounterChance) return i;
  }
  return 0;
}
function ni(e, t, n, i) {
  if (!n && !i) return t.points;
  const r = (c) => mt(t.path[c], e.grid), a = [n ? r(n) : t.points[0]];
  let d = 0;
  for (const c of t.points.slice(1, -1)) {
    const p = ye(xt(c, e.grid));
    for (; d < t.path.length && ye(t.path[d]) !== p; ) d++;
    if (i && d >= i) break;
    (!n || d >= n) && a.push(c);
  }
  return a.push(i ? r(i) : t.points.at(-1)), a;
}
async function ma(e, t, n, i, r, a = 0, d = 0) {
  const c = globalThis.fromUuid;
  for (let p = a + 1; p <= (d || t.path.length - 1); p++) {
    const y = t.path[p], f = ye(y), h = e.sectors[f];
    if (h && h.macroEnabled && h.macroUuid)
      try {
        const b = await (c == null ? void 0 : c(h.macroUuid));
        if ((b == null ? void 0 : b.documentName) !== "Macro") throw new Error("Missing Macro");
        await b.execute({ galaxyNavigation: {
          ...n,
          q: y.q,
          r: y.r,
          stepIndex: p,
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
      } catch (b) {
        console.warn("Galaxy Map | Sector macro failed", b), r(`The macro for sector ${f} could not run.`);
      }
  }
  t.hex && !d && i(`Journey complete · ${Et(t)}`);
}
function pa(e) {
  const {
    getRawMap: t,
    setCurrentSystem: n,
    setCurrentObject: i,
    getOpenMapViews: r,
    getAppHtml: a,
    notifyInfo: d,
    notifyError: c,
    getActiveUsers: p,
    getPrimaryGM: y,
    isPrimaryGM: f
  } = e, h = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Set(), A = /* @__PURE__ */ new Set();
  function $(s, o, g, M, v) {
    const P = t(s);
    if (!P) return null;
    const O = ae(P);
    if (v) {
      const H = O.currentLocation.encounter;
      if ((H == null ? void 0 : H.requestId) !== v.requestId || H.step !== v.step || O.currentLocation.systemId !== o) return null;
      O.currentSystemId = o || H.origin, O.currentLocation = { systemId: O.currentSystemId, objectId: o ? H.origin : "" };
    }
    const q = $r(O, o, g, M);
    return q ? { ...q, map: O } : null;
  }
  function G(s, o, g) {
    const M = (v) => g && v.status === "undiscovered" ? "???" : v.name;
    return {
      travelScope: o ? "object" : "system",
      systemId: o,
      fromSystemId: o || s.from.id,
      toSystemId: o || s.to.id,
      fromObjectId: o ? s.from.id : "",
      toObjectId: o ? s.to.id : "",
      fromName: M(s.from),
      toName: M(s.to)
    };
  }
  function F(s, o) {
    const g = s.owner.routes.find((M) => Ji(M, s.from.id, s.to.id) && (!o || M.visibility === "players"));
    return g ? { routeId: g.id } : { strategy: "direct", profileId: "default" };
  }
  function B(s, o, g, M) {
    const v = $(s, o, g, !0);
    if (!v)
      return c("The origin or travel destination is unavailable."), null;
    if (!y())
      return c("A GM must be online to approve player travel."), null;
    const P = M ?? F(v, !0);
    let O = "No route is available to that destination.";
    const q = It(v.owner, v.from, v.to, P, {
      ...v,
      onUnavailable: (W) => {
        O = W;
      }
    });
    if (!q)
      return c(O), null;
    const H = {
      action: "travel-request",
      requestId: _e("travel"),
      mapId: s,
      ...G(v, o, !0),
      requesterId: game.user.id,
      course: P,
      quote: ot(q)
    };
    return game.socket.emit(ke, H), d(`Travel request sent: ${H.fromName} to ${H.toName}.`), H;
  }
  function S(s, o, g) {
    return B(s, "", o, g);
  }
  function C(s, o, g, M) {
    return B(s, o, g, M);
  }
  function R(s, o) {
    var O, q;
    if (!o) return;
    N.set(s, o);
    const g = (O = _.get(s)) == null ? void 0 : O.root;
    if (!g) return;
    const M = g.querySelector("[data-travel-progress-count]"), v = g.querySelector("[data-travel-progress-pending]"), P = g.querySelector("[data-travel-progress-bar]");
    M && (M.textContent = `${o.acceptedCount} of ${o.requiredApprovals} approvals`), v && (v.textContent = (q = o.pendingNames) != null && q.length ? `Waiting for: ${o.pendingNames.join(", ")}` : "All votes received"), P && (P.style.width = `${Math.min(100, o.acceptedCount / Math.max(1, o.requiredApprovals) * 100)}%`);
  }
  function x(s) {
    var O, q, H, W, te;
    if (!(s != null && s.requestId) || s.requesterId === ((O = game.user) == null ? void 0 : O.id) || !((H = s.voterIds) != null && H.includes((q = game.user) == null ? void 0 : q.id)) || b.has(s.requestId)) return;
    b.add(s.requestId);
    let o = !1, g = !1, M = null;
    const v = (ie) => {
      if (o) return;
      o = !0;
      const ee = {
        action: "travel-vote",
        requestId: s.requestId,
        mapId: s.mapId,
        userId: game.user.id,
        userName: game.user.name,
        accepted: ie
      };
      game.socket.emit(ke, ee), gt(ee);
    }, P = ((W = on.find((ie) => ie.value === s.approvalMode)) == null ? void 0 : W.label) ?? "Unanimous agreement";
    M = new Dialog({
      title: "Travel Request",
      content: `<section class="gmf-travel-request">
        <p><strong>${Me(s.requesterName)}</strong> wants to travel on <strong>${Me(s.mapTitle)}</strong>.</p>
        <p>${Me(s.fromName)} &rarr; ${Me(s.toName)}</p>
        <p class="gmf-travel-request__meta">${Me((f() ? (te = h.get(s.requestId)) == null ? void 0 : te.fullEstimate : null) ?? s.estimate)}
          ${s.systemId && s.hex ? " · Uses saved orbit positions" : ""}
          ${s.hex ? f() ? " · GM calculation" : " · Known sectors" : ""}</p>
        <p class="gmf-travel-request__mode"><i class="fa-solid fa-users"></i> ${Me(P)}</p>
        <div class="gmf-travel-progress" data-travel-progress aria-live="polite">
          <div class="gmf-travel-progress__bar"><span data-travel-progress-bar></span></div>
          <strong data-travel-progress-count>Waiting for vote status…</strong><span data-travel-progress-pending></span>
        </div></section>`,
      render: (ie) => {
        const ee = zi(ie), J = _.get(s.requestId);
        J && (J.root = ee), R(s.requestId, N.get(s.requestId));
      },
      buttons: {
        accept: { icon: '<i class="fa-solid fa-check"></i>', label: "Accept", callback: () => v(!0) },
        decline: { icon: '<i class="fa-solid fa-xmark"></i>', label: "Decline", callback: () => v(!1) }
      },
      default: "accept",
      close: () => {
        _.delete(s.requestId), g || v(!1);
      }
    }, { classes: ["galaxy-map", "gmf-crud-dialog"], width: 420, height: Math.max(320, Math.min(440, window.innerHeight - 80)) }), _.set(s.requestId, { root: null, resolve: () => {
      g = !0, o = !0, M == null || M.close();
    } }), M.render(!0);
  }
  const E = (s) => {
    var o;
    return !!(s != null && s.coordinatorId && s.coordinatorId === ((o = y()) == null ? void 0 : o.id));
  };
  function U(s) {
    const o = Gn(s);
    return {
      action: "travel-progress",
      requestId: s.requestId,
      mapId: s.mapId,
      requesterId: s.requesterId,
      approvalMode: s.approvalMode,
      acceptedCount: o.acceptedCount,
      declinedCount: o.declinedCount,
      requiredApprovals: o.required,
      participantCount: s.participantCount,
      pendingNames: o.pendingIds.map((g) => {
        var M;
        return ((M = s.voterNames) == null ? void 0 : M[g]) || "Navigator";
      }),
      coordinatorId: game.user.id
    };
  }
  function Q(s) {
    const o = U(s);
    return R(s.requestId, o), game.socket.emit(ke, o), o;
  }
  function X(s) {
    var g, M, v;
    if (!(s != null && s.requestId) || !E(s)) return;
    const o = N.get(s.requestId);
    if (R(s.requestId, s), s.requesterId === ((g = game.user) == null ? void 0 : g.id) && (!o || o.acceptedCount !== s.acceptedCount || o.declinedCount !== s.declinedCount)) {
      const P = (M = s.pendingNames) != null && M.length ? ` Waiting for ${s.pendingNames.join(", ")}.` : "";
      (v = ui.notifications) == null || v.info(`Travel vote: ${s.acceptedCount}/${s.requiredApprovals} approvals.${P}`);
    }
  }
  function se(s) {
    return !s || typeof s != "object" || s.routeId !== void 0 && (typeof s.routeId != "string" || s.routeId.length > 200) || s.profileId !== void 0 && (typeof s.profileId != "string" || s.profileId.length > 80) || s.strategy !== void 0 && !["direct", "shortest", "fuel", "fastest"].includes(s.strategy) ? null : { routeId: s.routeId, profileId: s.profileId, strategy: s.strategy, waypoints: s.waypoints };
  }
  function ue(s, o, g, M, v, P) {
    const O = $(s, o, g, v, P);
    if (!O || !M.routeId && !O.owner.navigation.grid.enabled) return null;
    const q = It(O.owner, O.from, O.to, M, O);
    if (!q) return null;
    const H = o ? O.owner.objects : void 0, W = v && q.hex ? It(O.owner, O.from, O.to, M, {
      objects: H,
      approvedPath: M.routeId ? void 0 : q.path
    }) : q;
    if (!W || W.path.length !== q.path.length || W.path.some((J, ce) => J.q !== q.path[ce].q || J.r !== q.path[ce].r)) return null;
    const te = O.owner.navigation, ie = JSON.stringify([
      O.from.id,
      O.from.visibility,
      O.to.visibility,
      O.to.primaryObjectId,
      O.map.travelApprovalMode,
      ot(q),
      ot(W),
      W.hex ? Ue(te.grid) : "",
      W.points,
      ua(te, W)
    ]), ee = JSON.stringify([Ue(te.grid), W.path.map(ye), W.points]);
    return P && (P.itinerary !== ee || !W.path[P.step]) ? null : { scope: O, publicQuote: q, actual: W, navigation: te, snapshot: ie, itinerary: ee };
  }
  function be(s) {
    if (!f() || typeof (s == null ? void 0 : s.requestId) != "string" || !s.requestId || s.requestId.length > 80 || h.has(s.requestId) || D.has(s.requestId)) return null;
    const o = p().find((T) => T.id === s.requesterId && !T.isGM);
    if (!o || typeof s.mapId != "string") return null;
    const g = s.travelScope === "object" ? s.systemId : "";
    if (s.travelScope === "object" && (typeof g != "string" || !g)) return null;
    const M = g ? s.toObjectId : s.toSystemId, v = g ? s.fromObjectId : s.fromSystemId, P = se(s.course), O = P && ue(s.mapId, g, M, P, !0), q = A.has(s.mapId) || [...h.values()].some((T) => T.mapId === s.mapId), H = O && O.scope.from.id === v && ot(O.publicQuote) !== s.quote;
    if (q || !O || O.scope.from.id !== v || H)
      return Re(
        { requestId: s.requestId, mapId: s.mapId },
        { reason: q ? "Another journey is already pending on this map." : H ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." }
      ), null;
    const { scope: W, publicQuote: te, actual: ie, snapshot: ee } = O, J = Ds(p(), o.id, y(), W.map.travelApprovalMode), ce = {
      action: "travel-ballot",
      requestId: s.requestId,
      mapId: W.map.id,
      mapTitle: W.map.title,
      ...G(W, g, !0),
      requesterId: o.id,
      requesterName: o.name,
      coordinatorId: game.user.id,
      estimate: Et(te),
      fullEstimate: Et(ie),
      hex: ie.hex,
      ...J,
      accepted: /* @__PURE__ */ new Set(),
      declined: /* @__PURE__ */ new Set(),
      course: P,
      snapshot: ee,
      player: !0,
      timeoutId: globalThis.setTimeout(() => {
        const T = h.get(s.requestId);
        T && Re(T, { reason: "Travel request timed out." });
      }, Ks)
    };
    h.set(ce.requestId, ce), Q(ce);
    const { fullEstimate: de, snapshot: fe, timeoutId: we, accepted: I, declined: w, course: k, ...L } = ce;
    return L;
  }
  function ve(s) {
    var O;
    const o = ae(t(s.mapId)), g = s.travelScope === "object", M = g ? o.systems.find((q) => q.id === s.systemId) : null, v = g ? M == null ? void 0 : M.objects.find((q) => q.id === s.fromObjectId) : o.systems.find((q) => q.id === s.fromSystemId), P = g ? M == null ? void 0 : M.objects.find((q) => q.id === s.toObjectId) : o.systems.find((q) => q.id === s.toSystemId);
    if (!(!v || !P) && !((s.stopping || s.resuming) && (!Array.isArray(s.points) || s.points.length < 2 || !s.points.every((q) => Number.isFinite(q == null ? void 0 : q.x) && Number.isFinite(q == null ? void 0 : q.y))))) {
      try {
        (O = e.onAnimation) == null || O.call(e, s);
      } catch (q) {
        console.warn("Galaxy Map | Immersive animation failed", q);
      }
      r(s.mapId).forEach((q) => {
        var W;
        const H = a(q);
        if (H) {
          if (g) {
            if (q.activeSystemId !== M.id) return;
            q.selectedObjectId = P.id;
          } else {
            if (q.activeSystemId) return;
            q.selectedSystemId = P.id;
          }
          q.selectedRouteId = null, !(q.playerMode && (o.visibility !== "players" || g && M.visibility !== "players" || (g ? [v, P].some((te) => Pt(M, te) !== "players") : [v, P].some((te) => te.visibility !== "players")))) && ((W = q._animateShipTravel) == null || W.call(
            q,
            s.resuming ? s.points[0] : v,
            s.stopping ? s.points.at(-1) : P,
            H,
            s.points
          ));
        }
      });
    }
  }
  function Fe(s) {
    var o;
    h.delete(s.requestId), s.timeoutId && globalThis.clearTimeout(s.timeoutId), b.delete(s.requestId), (o = _.get(s.requestId)) == null || o.resolve(), _.delete(s.requestId), N.delete(s.requestId);
  }
  async function Y(s) {
    var P, O, q;
    const o = s.systemId || "", g = o ? s.toObjectId : s.toSystemId, M = () => ue(s.mapId, o, g, s.course, s.player, s.resume), v = M();
    if (A.has(s.mapId) || D.has(s.requestId) || !v || v.snapshot !== s.snapshot) {
      Re(s, { reason: "That route changed or is no longer available. Choose a route and try again." });
      return;
    }
    A.add(s.mapId), D.add(s.requestId), Fe(s);
    try {
      const H = ((P = s.resume) == null ? void 0 : P.step) ?? 0, W = fa(v.navigation, v.actual, H), te = {
        resuming: !!H,
        stopping: !!W,
        action: "travel-animation",
        requestId: s.requestId,
        mapId: s.mapId,
        ...G(v.scope, o, s.player),
        coordinatorId: game.user.id,
        routeId: s.course.routeId,
        points: ni(v.navigation, v.actual, H, W)
      }, ie = s.player ? v.publicQuote : (O = ue(s.mapId, o, g, s.course, !0, s.resume)) == null ? void 0 : O.publicQuote;
      ie && ie.path.length === v.actual.path.length && ie.path.every((we, I) => ye(we) === ye(v.actual.path[I])) && game.socket.emit(ke, {
        ...te,
        ...G(v.scope, o, !0),
        points: ni(v.navigation, ie, H, W)
      }), ve(te), await new Promise((we) => globalThis.setTimeout(we, jt));
      const ee = M();
      if (!ee || ee.snapshot !== s.snapshot || !f()) {
        const we = ee && ot(v.publicQuote) !== ot(ee.publicQuote);
        Re(s, { reason: we ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." });
        return;
      }
      const J = ((q = s.resume) == null ? void 0 : q.requestId) ?? s.requestId, ce = ee.scope.from.id, de = ee.actual.path[W];
      if (!(W ? await e.setEncounter(s.mapId, o, {
        ...de,
        ...mt(de, ee.navigation.grid),
        origin: ce,
        destination: g,
        step: W,
        requestId: J,
        course: s.course,
        player: s.player,
        itinerary: ee.itinerary
      }) : s.travelScope === "object" ? await i(s.mapId, o, g) : await n(s.mapId, g))) throw new Error("Could not save the party location");
      s.player && game.socket.emit(ke, { ...te, points: void 0, action: "travel-approved" }), d(W ? "Encounter! Travel paused. Choose Continue travel when ready." : `Arrived at ${s.toName}.`), await ma(ee.navigation, ee.actual, {
        mapId: s.mapId,
        systemId: o,
        requestId: J,
        origin: ce,
        destination: g
      }, d, c, H, W);
    } catch (H) {
      console.error("Galaxy Map | Travel failed", H), Re(s, { reason: "Travel could not be completed." });
    } finally {
      A.delete(s.mapId);
    }
  }
  function xe(s) {
    if (!f()) return c("The primary GM can continue travel.");
    if (A.has(s)) return c("The current travel step is still running.");
    const o = ae(t(s) ?? {}), { systemId: g, encounter: M } = o.currentLocation;
    if (!M) return;
    const v = se(M.course), P = v && ue(s, g, M.destination, v, M.player, M);
    return P ? Y({
      mapId: s,
      requestId: _e("travel"),
      ...G(P.scope, g, M.player),
      course: v,
      snapshot: P.snapshot,
      player: M.player,
      resume: M
    }) : c("The course changed or is blocked. Restore it or set a new party location.");
  }
  function qe(s, o, g, M) {
    if (!f()) {
      c("The primary GM coordinates travel on this map.");
      return;
    }
    if (A.has(s) || [...h.values()].some((q) => q.mapId === s)) {
      c("Another journey is already pending on this map.");
      return;
    }
    const v = $(s, o, g, !1);
    if (!v) {
      c("The origin or travel destination is unavailable.");
      return;
    }
    const P = M ?? F(v, !1), O = ue(s, o, g, P, !1);
    if (!O) {
      c("No available course to that destination.");
      return;
    }
    return Y({
      mapId: s,
      requestId: _e("travel"),
      ...G(v, o, !1),
      course: P,
      snapshot: O.snapshot,
      player: !1
    });
  }
  function Re(s, { voterName: o = "", reason: g = "" } = {}) {
    Fe(s);
    const M = g || `${o || "A participant"} declined the request.`, v = {
      action: "travel-declined",
      requestId: s.requestId,
      mapId: s.mapId,
      fromName: s.fromName,
      toName: s.toName,
      voterName: o,
      reason: M,
      coordinatorId: game.user.id
    };
    s.player !== !1 && game.socket.emit(ke, v), d(`Travel cancelled: ${M}`);
  }
  function gt(s) {
    if (!f() || !(s != null && s.requestId)) return;
    const o = h.get(s.requestId);
    if (!o || !o.voterIds.includes(s.userId) || o.accepted.has(s.userId) || o.declined.has(s.userId)) return;
    s.accepted ? o.accepted.add(s.userId) : o.declined.add(s.userId);
    const g = Gn(o);
    Q(o), g.outcome === "approved" ? Y(o) : g.outcome === "declined" && Re(o, {
      voterName: s.userName,
      reason: o.approvalMode === "unanimous" ? `${s.userName || "A participant"} declined the unanimous request.` : "The remaining votes cannot reach a majority."
    });
  }
  function u(s) {
    var o;
    s.requestId && b.delete(s.requestId), (o = _.get(s.requestId)) == null || o.resolve(), _.delete(s.requestId), N.delete(s.requestId);
  }
  function l(s) {
    var o, g;
    !E(s) || s.coordinatorId === ((o = game.user) == null ? void 0 : o.id) || (u(s), (g = ui.notifications) == null || g.info(s.stopping ? "Encounter! Travel paused." : `Travel approved: ${s.fromName} to ${s.toName}.`));
  }
  function m(s) {
    var o, g;
    !E(s) || s.coordinatorId === ((o = game.user) == null ? void 0 : o.id) || (u(s), (g = ui.notifications) == null || g.warn(`Travel cancelled: ${s.reason || `${s.voterName || "A participant"} declined.`}`));
  }
  return {
    requestTravelToSystem: S,
    requestTravelToObject: C,
    initiateGMTravel: qe,
    continueTravel: xe,
    promptForTravelRequest: x,
    isPrimaryGMMessage: E,
    handleTravelProgress: X,
    trackTravelRequest: be,
    animateTravelOnOpenMaps: ve,
    handleTravelVote: gt,
    handleTravelApproved: l,
    handleTravelDeclined: m
  };
}
function ha(e) {
  return `
    <div class="gmf-texture-guide" data-texture-guide data-shape="${Me(e)}">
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
let Ge = null;
const rt = /* @__PURE__ */ new Map();
let ge = null, ct = null;
function ii(e) {
  return foundry.utils.deepClone(e);
}
function Ve(e) {
  var t;
  (t = ui.notifications) == null || t.error(`[Galaxy Map] ${e}`);
}
function at(e) {
  var t;
  (t = ui.notifications) == null || t.info(`[Galaxy Map] ${e}`);
}
function yn(e = "change galaxy maps") {
  var t;
  return (t = game.user) != null && t.isGM ? !0 : (Ve(`Only a GM can ${e}.`), !1);
}
function es() {
  return game.users.filter((e) => e.active);
}
function ts() {
  return es().filter((e) => e.isGM).sort((e, t) => String(e.id).localeCompare(String(t.id)))[0] ?? null;
}
function ns() {
  var e, t;
  return !!((e = game.user) != null && e.isGM && ((t = ts()) == null ? void 0 : t.id) === game.user.id);
}
const {
  getMapStore: si,
  saveMapStore: ri,
  getRawMap: ht,
  createMap: is,
  updateMap: ga,
  updateMapMetadata: ss,
  deleteMap: rs,
  duplicateMap: as,
  upsertSystem: os,
  upsertObject: cs,
  savePlanetLocation: ls,
  removePlanetLocation: ds,
  unlinkPlanetScene: us,
  deleteObject: bn,
  moveObject: ya,
  setPrimaryObject: ba,
  saveObjectPosition: fs,
  setObjectVisibility: ms,
  deleteSystem: Sn,
  setCurrentSystem: vn,
  setCurrentObject: In,
  setEncounter: Sa,
  editSectors: va,
  upsertRoute: ps,
  deleteRoute: wn,
  upsertFaction: hs,
  deleteFaction: xn,
  hideFactionFromPlayers: gs,
  saveSystemPosition: ys,
  revealSystemToPlayers: bs,
  hideSystemFromPlayers: Mn,
  revealRouteToPlayers: Ss,
  hideRouteFromPlayers: En,
  importMapData: vs,
  exportMap: Ln,
  getMaps: Tt,
  getSystem: Ia,
  getObject: wa,
  getSceneIdsForSystem: xa,
  getSceneIdsForObject: Ma,
  getObjectsForScene: Ea,
  getSystemsForScene: La,
  updateOpenPlanetLocations: Pa
} = da({ notifyError: Ve, notifyInfo: at, requireGM: yn, refreshOpenApps: wt, closeOpenMap: Fa, getOpenMapViews: Ut });
function Is(e) {
  var n;
  const t = ws(e);
  return ((n = t == null ? void 0 : t.closest) == null ? void 0 : n.call(t, ".window-app, .application, .app")) ?? t;
}
function Ta(e) {
  return e.map((t) => {
    var r, a;
    const n = Is(t);
    if (!n) return null;
    const i = Number.parseInt(((a = (r = globalThis.getComputedStyle) == null ? void 0 : r.call(globalThis, n)) == null ? void 0 : a.zIndex) ?? "", 10);
    return { app: t, zIndex: n.style.zIndex || (Number.isFinite(i) ? String(i) : "") };
  }).filter(Boolean);
}
function Jt(e) {
  for (const t of e) {
    const n = Is(t.app);
    !(n != null && n.isConnected) || !t.zIndex || (n.style.zIndex = t.zIndex);
  }
}
async function wt(e = null) {
  var a;
  _t.refresh(e);
  const t = [...rt.entries()].filter(([d, c]) => (c == null ? void 0 : c.rendered) && (!e || d === e)).map(([, d]) => d);
  ge != null && ge.rendered && (!e || ge.mapId === e) && t.push(ge);
  const n = [Ge != null && Ge.rendered ? Ge : null, ...t].filter(Boolean), i = Ta(n), r = n.map((d) => Promise.resolve(d.render({ force: !0 })));
  Jt(i), await Promise.allSettled(r), Jt(i), (a = globalThis.requestAnimationFrame) == null || a.call(globalThis, () => Jt(i));
}
function Ut(e) {
  const t = [...rt.values()];
  return ge && t.push(ge), t.filter((n) => (n == null ? void 0 : n.rendered) && n.mapId === e);
}
function ws(e) {
  return e.element ?? null;
}
const {
  requestTravelToSystem: Pn,
  requestTravelToObject: Tn,
  initiateGMTravel: xs,
  continueTravel: Ms,
  promptForTravelRequest: ai,
  isPrimaryGMMessage: _a,
  handleTravelProgress: ka,
  trackTravelRequest: qa,
  animateTravelOnOpenMaps: Ca,
  handleTravelVote: Aa,
  handleTravelApproved: Oa,
  handleTravelDeclined: $a
} = pa({
  onAnimation: (e) => _t.travel(e),
  getRawMap: ht,
  setCurrentSystem: vn,
  setCurrentObject: In,
  setEncounter: Sa,
  getOpenMapViews: Ut,
  getAppHtml: ws,
  notifyInfo: at,
  notifyError: Ve,
  getActiveUsers: es,
  getPrimaryGM: ts,
  isPrimaryGM: ns
});
function Fa(e) {
  const t = rt.get(e);
  t && t.close(), (ge == null ? void 0 : ge.mapId) === e && ge.close();
}
function Ye(e, t = {}) {
  var c;
  const n = ht(e);
  if (!n)
    return Ve(`Map "${e}" was not found.`), null;
  const i = !((c = game.user) != null && c.isGM) || t.playerMode === !0;
  if (i && n.visibility !== "players" && !t.broadcast)
    return Ve("That galaxy map is not visible to players."), null;
  const r = i ? `player:${e}` : e, a = i && (ge == null ? void 0 : ge.mapId) === e ? ge : rt.get(r);
  if (a != null && a.rendered)
    return a.bringToFront(), a;
  const d = new za({ mapId: e, playerMode: i });
  return i ? ge = d : rt.set(r, d), d.render({ force: !0 }), d;
}
async function Ra(e, t, n = {}) {
  var r;
  if (!e || !t) return !1;
  const i = Ye(e, {
    playerMode: n.playerMode ?? !((r = game.user) != null && r.isGM),
    broadcast: n.broadcast === !0
  });
  return i != null && i.focusSystem ? i.focusSystem(t, n) : !1;
}
async function Es(e, t = {}, n = {}) {
  var d, c;
  const i = String(t.systemId || ""), r = String(t.objectId || "");
  if (!e || !i) return !1;
  const a = Ye(e, { playerMode: n.playerMode ?? !((d = game.user) != null && d.isGM), broadcast: n.broadcast === !0 });
  return a ? r && a.focusLocation ? a.focusLocation(i, r, n) : (c = a.focusSystem) == null ? void 0 : c.call(a, i, n) : !1;
}
function ja(e, t = "") {
  var i;
  let n = !1;
  for (const r of Ut(e))
    n = ((i = r.clearSystemFocus) == null ? void 0 : i.call(r, t)) || n;
  return n;
}
function _n() {
  return yn("open the map manager") ? (Ge || (Ge = new Da()), Ge.render({ force: !0 }), Ge) : null;
}
function kn() {
  const e = Ls();
  return e.length ? e.length === 1 ? Ye(e[0].id, { playerMode: !0 }) : (ct || (ct = new Ga()), ct.render({ force: !0 }), ct) : (at("No galaxy map is currently visible to players."), null);
}
function Ls() {
  return Tt().filter((e) => e.visibility === "players").sort((e, t) => e.title.localeCompare(t.title));
}
function Na() {
  var t;
  const e = Tt().sort((n, i) => n.title.localeCompare(i.title));
  return (t = game.user) != null && t.isGM ? e.length === 1 ? Ye(e[0].id) : _n() : kn();
}
function Ps(e) {
  if (yn("broadcast galaxy maps")) {
    if (!ht(e)) {
      Ve(`Map "${e}" was not found.`);
      return;
    }
    game.socket.emit(ke, { action: "open", mapId: e }), at("Map broadcast sent to players.");
  }
}
const Da = mr({
  templateRoot: Ae,
  getMaps: Tt,
  prepareMapForManager: ea,
  getRawMap: ht,
  importMapData: vs,
  exportMap: Ln,
  duplicateMap: as,
  deleteMap: rs,
  createMap: is,
  deleteSystem: Sn,
  deleteObject: bn,
  deleteRoute: wn,
  deleteFaction: xn,
  openMap: Ye,
  showMapToPlayers: Ps,
  hideSystemFromPlayers: Mn,
  hideRouteFromPlayers: En,
  hideFactionFromPlayers: gs,
  notifyError: Ve,
  clearManagerApp: (e) => {
    Ge === e && (Ge = null);
  }
}), Ga = oa({
  templateRoot: Ae,
  getVisibleMaps: Ls,
  openMap: Ye,
  clearChooser: (e) => {
    ct === e && (ct = null);
  }
}), _t = Fs({
  getRawMap: ht,
  getMaps: Tt,
  openMap: Ye,
  focusLocation: Es,
  notifyError: Ve,
  initiateGMTravel: xs,
  continueTravel: Ms,
  requestTravelToObject: Tn,
  requestTravelToSystem: Pn,
  closeDetails: async (e) => {
    for (const t of Ut(e)) t.planetSystemId && await t.close();
  }
}), za = aa({
  immersive: _t,
  templateRoot: Ae,
  getRawMap: ht,
  prepareMapForDisplay: Qr,
  upsertSystem: os,
  upsertObject: cs,
  upsertRoute: ps,
  editSectors: va,
  upsertFaction: hs,
  updateMapMetadata: ss,
  deleteFaction: xn,
  getTextureGuideMarkup: ha,
  activateObjectEditorControls: la,
  revealSystemToPlayers: bs,
  revealRouteToPlayers: Ss,
  hideSystemFromPlayers: Mn,
  setObjectVisibility: ms,
  hideRouteFromPlayers: En,
  deleteSystem: Sn,
  deleteObject: bn,
  deleteRoute: wn,
  setCurrentSystem: vn,
  setCurrentObject: In,
  requestTravelToSystem: Pn,
  requestTravelToObject: Tn,
  initiateGMTravel: xs,
  continueTravel: Ms,
  exportMap: Ln,
  notifyInfo: at,
  notifyError: Ve,
  saveSystemPosition: ys,
  saveObjectPosition: fs,
  savePlanetLocation: ls,
  removePlanetLocation: ds,
  unlinkPlanetScene: us,
  clearMapView: (e) => {
    e.playerMode && ge === e && (ge = null);
    for (const [t, n] of rt.entries())
      n === e && rt.delete(t);
  }
});
function Ba() {
  const e = game.modules.get("holosuite-core"), t = e != null && e.active ? e.api : null;
  return t != null && t.registerApp ? (t.registerApp({
    brandingInApp: !0,
    id: pe,
    title: "Galaxy Map",
    icon: "fa-solid fa-route",
    premium: !1,
    description: "Open cinematic campaign maps and navigation charts.",
    open: () => {
      var n;
      return (n = game.user) != null && n.isGM ? _n() : kn();
    }
  }), !0) : !1;
}
Hooks.once("init", async () => {
  game.settings.register(pe, oi, {
    name: "Enable Factions",
    hint: "Show faction controls, ratings, and territories on galaxy maps. Turning this off keeps existing faction data.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    requiresReload: !0,
    onChange: () => wt()
  });
  for (const e of ["reputation", "prominence"]) {
    const { setting: t, title: n, icon: i, labelsSetting: r, percentagesSetting: a } = pt[e];
    for (const [d, c, p] of [[r, "Labels", !0], [a, "Percentages", !1]])
      game.settings.register(pe, d, {
        name: `Show ${n} ${c}`,
        hint: p ? `Show the named rating in the ${n} tab.` : `Show a bar and numeric percentage in the ${n} tab.`,
        scope: "world",
        config: De(),
        type: Boolean,
        default: p,
        onChange: () => wt()
      });
    game.settings.register(pe, t, {
      scope: "world",
      config: !1,
      type: Object,
      default: { ratings: Gi(e) },
      onChange: () => wt()
    }), De() && game.settings.registerMenu(pe, `faction${n}`, {
      name: `Faction ${n}`,
      label: `Edit ${n} Ratings`,
      hint: `Rename, add, or remove the ${e} ratings available on galaxy maps in this world.`,
      icon: i,
      type: ca(Ae, e),
      restricted: !0
    });
  }
  game.settings.register(pe, Ot, {
    onChange: () => _t.refresh(),
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(pe, $t, {
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(pe, Zt, {
    scope: "world",
    config: !1,
    type: Boolean,
    default: !1
  }), Handlebars.registerHelper("gmfEq", (e, t) => e === t), Handlebars.registerHelper("gmfJson", (e) => JSON.stringify(e, null, 2)), Handlebars.registerHelper("gmfPercent", (e) => `${Number(e).toFixed(3)}%`), Handlebars.registerHelper("gmfFallback", (e, t) => e || t), Hooks.on("renderDialog", (e, t) => {
    var r, a;
    const n = zi(t), i = ((r = n == null ? void 0 : n.closest) == null ? void 0 : r.call(n, ".window-app, .application, .app")) ?? n;
    (a = i == null ? void 0 : i.classList) != null && a.contains("galaxy-map") && lr(e, t);
  }), await loadTemplates([
    `${Ae}/map-manager.hbs`,
    `${Ae}/galaxy-map.hbs`,
    `${Ae}/map-context-menu.hbs`,
    `${Ae}/celestial-icon.hbs`,
    `${Ae}/object-appearance-panel.hbs`,
    `${Ae}/system-details.hbs`,
    `${Ae}/faction-panel.hbs`,
    `${Ae}/player-map-chooser.hbs`
  ]);
});
Hooks.once("ready", async () => {
  _t.install(), game.galaxyMap = {
    openMap: Ye,
    focusSystem: Ra,
    focusLocation: Es,
    clearSystemFocus: ja,
    openMapManager: _n,
    openGalaxyMapFromSceneControls: Na,
    openPlayerMapChooser: kn,
    createMap: is,
    getMaps: Tt,
    getSystem: Ia,
    getObject: wa,
    getSceneIdsForSystem: xa,
    getSystemsForScene: La,
    getSceneIdsForObject: Ma,
    getObjectsForScene: Ea,
    showMapToPlayers: Ps,
    updateMap: ga,
    updateMapMetadata: ss,
    deleteMap: rs,
    duplicateMap: as,
    upsertSystem: os,
    deleteSystem: Sn,
    upsertObject: cs,
    deleteObject: bn,
    moveObject: ya,
    setPrimaryObject: ba,
    upsertRoute: ps,
    deleteRoute: wn,
    upsertFaction: hs,
    deleteFaction: xn,
    saveSystemPosition: ys,
    saveObjectPosition: fs,
    savePlanetLocation: ls,
    removePlanetLocation: ds,
    unlinkPlanetScene: us,
    setCurrentSystem: vn,
    setCurrentObject: In,
    revealSystemToPlayers: bs,
    revealRouteToPlayers: Ss,
    hideSystemFromPlayers: Mn,
    setObjectVisibility: ms,
    hideRouteFromPlayers: En,
    hideFactionFromPlayers: gs,
    requestTravelToSystem: Pn,
    requestTravelToObject: Tn,
    importMapData: vs,
    exportMap: Ln
  };
  const e = game.modules.get(pe);
  if (e && (e.api = game.galaxyMap), Ba(), ns()) {
    const t = si();
    if (Object.values(t).some((i) => Number((i == null ? void 0 : i.schemaVersion) || 1) < Ke)) {
      const i = ii(game.settings.get(pe, $t) ?? {});
      Object.keys(i).length || await game.settings.set(pe, $t, t);
      const r = Object.fromEntries(Object.entries(t).map(([a, d]) => [a, ae(d)]));
      await ri(r), at('Your galaxy maps were updated to the new format. Everything from the old single map is now inside a system called "System 1", and a backup of the old data was kept.');
    }
    if (!game.settings.get(pe, Zt)) {
      const i = ii(game.settings.get(pe, $t) ?? {}), r = si();
      let a = 0;
      for (const [d, c] of Object.entries(i)) {
        if (!r[d]) continue;
        const p = ae(r[d]);
        for (const y of (c == null ? void 0 : c.systems) ?? []) {
          const f = Ai(y == null ? void 0 : y.planetLocations);
          if (!f.length) continue;
          const h = p.systems.flatMap((b) => b.objects).find((b) => b.id === y.id || b.id === `${y.id}-object`);
          !h || h.planetLocations.length || (h.planetLocations = f.filter((b) => h.sceneIds.includes(b.sceneId)), a += h.planetLocations.length);
        }
        r[d] = ae(p);
      }
      a && (await ri(r), at(`Restored ${a} surface location${a === 1 ? "" : "s"} that went missing in an earlier update.`)), await game.settings.set(pe, Zt, !0);
    }
  }
  game.socket.on(ke, (t = {}) => {
    var n, i, r, a, d;
    if (t.action === "travel-request") {
      const c = qa(t);
      c && (game.socket.emit(ke, c), ai(c));
      return;
    }
    if (t.action === "travel-ballot") {
      _a(t) && t.coordinatorId !== ((n = game.user) == null ? void 0 : n.id) && ai(t);
      return;
    }
    if (t.action === "travel-vote") {
      Aa(t);
      return;
    }
    if (t.action === "travel-progress") {
      ka(t);
      return;
    }
    if (t.action === "travel-approved") {
      Oa(t);
      return;
    }
    if (t.action === "travel-declined") {
      $a(t);
      return;
    }
    if (t.action === "travel-animation") {
      t.coordinatorId !== ((i = game.user) == null ? void 0 : i.id) && Ca(t);
      return;
    }
    if (t.action === "planet-locations") {
      Pa(t.mapId, t.systemId, t.objectId);
      return;
    }
    if (t.action === "refresh") {
      (r = game.user) != null && r.isGM ? wt(t.mapId) : (ge == null ? void 0 : ge.mapId) === t.mapId && ge.render({ force: !0 });
      return;
    }
    (a = game.user) != null && a.isGM || (t.action === "open" && t.mapId && (ge == null || ge.close(), Ye(t.mapId, { playerMode: !0, broadcast: !0 })), t.action === "notify" && ((d = ui.notifications) == null || d.info(t.message || "New system discovered."), (ge == null ? void 0 : ge.mapId) === t.mapId && ge.render({ force: !0 })));
  }), console.log(`${pe} | Ready. API available at game.galaxyMap.`);
});
export {
  di as D,
  yt as G,
  jt as T,
  De as a,
  Hi as b,
  Rt as c,
  Ue as d,
  Ua as e,
  Et as f,
  Be as g,
  Gt as h,
  ye as i,
  Vs as j,
  lt as k,
  Qr as l,
  Wr as m,
  ta as n,
  vi as o,
  un as p,
  na as q,
  ot as r,
  It as s,
  Ji as t,
  $r as u,
  pr as v
};
