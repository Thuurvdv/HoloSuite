var Ys = Object.defineProperty;
var Xs = (e, t, n) => t in e ? Ys(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var oe = (e, t, n) => Xs(e, typeof t != "symbol" ? t + "" : t, n);
const he = "galaxy-map", Gt = "maps", Ei = "enableFactions", Ws = "showProminencePercentages", Js = "reputationRatings", Zs = "prominenceRatings", zt = "schemaV1Backup", un = "surfaceLocationRecoveryV2", Oe = `module.${he}`, Re = `modules/${he}/templates`, Pi = "playNavigationSounds", Xt = "navigationSounds", Tt = [
  { key: "select", label: "Select a map item", file: "select.mp3" },
  { key: "enterSystem", label: "Enter a system", file: "enter-system.mp3" },
  { key: "returnGalaxy", label: "Return to the galaxy", file: "return-galaxy.mp3" },
  { key: "plotRoute", label: "Plot a route", file: "plot-route.mp3" },
  { key: "depart", label: "Depart", file: "depart.mp3" },
  { key: "arrive", label: "Arrive", file: "arrive.mp3" },
  { key: "encounter", label: "Encounter interrupts travel", file: "encounter.mp3" },
  { key: "revealSystem", label: "Reveal a system", file: "reveal-system.mp3" },
  { key: "planetDetails", label: "Open planet details", file: "planet-details.mp3" }
];
function Ks() {
  game.settings.register(he, Xt, {
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(he, Pi, {
    name: "Play Map Navigation Sounds",
    hint: "Play Galaxy Map selection and navigation sounds on this client.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !0
  });
}
function Wt(e) {
  const t = {};
  if (!e || typeof e != "object") return t;
  for (const { key: n } of Tt) {
    const i = e[n];
    i === null ? t[n] = null : typeof i == "string" && i.trim() && (t[n] = i.trim());
  }
  return t;
}
function Li() {
  var e;
  return Wt((e = game.settings.get(he, Xt)) == null ? void 0 : e.cues);
}
async function Ti(e) {
  var t;
  return (t = game.user) != null && t.isGM ? (await game.settings.set(he, Xt, { cues: Wt(e) }), !0) : !1;
}
async function Qs(e) {
  var i;
  if ((i = game.settings.get(he, Xt)) != null && i.cues) return;
  const t = e.map((s) => Wt(s.sounds)), n = {};
  for (const { key: s } of Tt) {
    const r = new Set(t.map((c) => c[s]).filter((c) => c !== void 0));
    r.size === 1 && (n[s] = r.values().next().value);
  }
  await Ti(n);
}
async function Be(e) {
  var r;
  const t = Li()[e];
  if (t === null || game.settings.get(he, Pi) === !1) return;
  const n = Tt.find((c) => c.key === e).file, i = typeof t == "string" && t.trim() || `modules/${he}/assets/audio/${n}`, s = (typeof foundry < "u" ? (r = foundry.audio) == null ? void 0 : r.AudioHelper : void 0) ?? (typeof AudioHelper < "u" ? AudioHelper : void 0);
  try {
    await (s == null ? void 0 : s.play({ src: i, volume: 0.45, autoplay: !0, loop: !1 }, !1));
  } catch (c) {
    console.warn("Galaxy Map | Navigation sound could not play", c);
  }
}
function er(e) {
  return (e == null ? void 0 : e.version) !== 1 || typeof e.mapId != "string" || !e.mapId.trim() ? null : e.scope === "galaxy" ? { version: 1, mapId: e.mapId, scope: "galaxy", systemId: "" } : e.scope === "system" && typeof e.systemId == "string" && e.systemId.trim() ? { version: 1, mapId: e.mapId, scope: "system", systemId: e.systemId } : null;
}
const it = (e) => {
  var t;
  return er((t = e == null ? void 0 : e.getFlag) == null ? void 0 : t.call(e, he, "immersive"));
};
function tr(e, t, n) {
  let i;
  async function s() {
    const d = e.folders.find((p) => p.type === "Scene" && p.name === "GalaxyMap" && !p.folder);
    return d || (i ?? (i = n({ name: "GalaxyMap", type: "Scene", color: "#87CEFA" }).finally(() => {
      i = void 0;
    })), i);
  }
  const r = /* @__PURE__ */ new Map();
  function c(d, p = "") {
    return e.scenes.find((m) => {
      const h = it(m);
      return (h == null ? void 0 : h.mapId) === d && h.systemId === p;
    });
  }
  function o(d, p = "") {
    if (!e.user.isGM || !(d != null && d.id)) throw Error("A GM and an existing map are required.");
    const m = d.systems.find((C) => C.id === p);
    if (p && !m) throw Error("Missing system.");
    const h = JSON.stringify([d.id, p]), v = c(d.id, p);
    if (v) return Promise.resolve(v);
    if (!r.has(h)) {
      const C = { version: 1, mapId: d.id, scope: m ? "system" : "galaxy", ...m && { systemId: p } };
      r.set(h, s().then((D) => t({
        folder: D.id,
        name: m ? d.title + " / " + m.name + " · 3D" : d.title + " · 3D",
        navigation: !0,
        navName: "Galaxy Map · 3D",
        active: !1,
        grid: { type: 0 },
        backgroundColor: "#03070b",
        thumb: "icons/svg/compass.svg",
        flags: { [he]: { immersive: C } }
      })).finally(() => r.delete(h)));
    }
    return r.get(h);
  }
  return { find: c, ensure: o };
}
function nr(e, t = () => import("./renderer-BfObBViO.js")) {
  const n = tr({
    get scenes() {
      return game.scenes;
    },
    get folders() {
      return game.folders;
    },
    get user() {
      return game.user;
    }
  }, (F) => CONFIG.Scene.documentClass.create(F), (F) => CONFIG.Folder.documentClass.create(F));
  let i = 0, s, r, c = "", o = !1;
  const d = /* @__PURE__ */ new Set();
  function p() {
    i++, d.clear(), s == null || s.dispose(), s = void 0, r == null || r.remove(), r = void 0, c = "";
  }
  function m(F, A) {
    p();
    const X = {
      canvas: "Enable Foundry canvas to open the immersive scene.",
      startup: "The immersive view could not start. Check Foundry canvas and WebGL 2 support.",
      context: "The immersive view lost its WebGL context. The 2D map is available.",
      render: "The immersive chart could not be drawn. The 2D map is available."
    };
    e.notifyError(X[A]), F && e.getRawMap(F) && e.openMap(F);
  }
  async function h(F) {
    var w, B, k, S;
    p();
    const A = F == null ? void 0 : F.scene, X = it(A);
    if (!X) return;
    const N = i;
    c = X.mapId;
    const H = ((w = F.app) == null ? void 0 : w.canvas) ?? ((B = F.app) == null ? void 0 : B.view);
    if (!(H != null && H.parentElement)) return m(c, "canvas");
    try {
      const { mount: b } = await t();
      if (N !== i || !H.isConnected || (await ((k = e.closeDetails) == null ? void 0 : k.call(e, X.mapId)), N !== i || !H.isConnected)) return;
      r = document.createElement("section"), r.className = "gmf-immersive", r.dataset.holosuiteBranding = he, r.style.zIndex = getComputedStyle(H).zIndex, H.after(r);
      const _ = (S = document.getElementById) == null ? void 0 : S.call(document, "sidebar"), V = () => {
        if (N !== i) return;
        const j = H.getBoundingClientRect(), se = _ == null ? void 0 : _.getBoundingClientRect(), re = se && se.width > 180 && se.left > j.left + 320 && se.height > j.height * 0.5 ? Math.min(j.width, se.left - j.left) : j.width;
        Object.assign(r.style, {
          left: j.left + "px",
          top: j.top + "px",
          width: re + "px",
          height: j.height + "px"
        });
      };
      V(), s = b(r, X, {
        ...e,
        fit: V,
        view: H,
        sidebar: _,
        exit: () => {
          p();
          const j = document.createElement("button");
          j.type = "button", j.className = "gmf-resume", j.textContent = "Resume 3D", j.style.zIndex = getComputedStyle(H).zIndex, j.onclick = async () => {
            var se, re;
            await ((se = e.closeDetails) == null ? void 0 : se.call(e, X.mapId)), r === j && ((re = F.scene) == null ? void 0 : re.id) === A.id && h(F);
          }, H.after(j), r = j;
        },
        fail: (j = "render") => {
          N === i && m(X.mapId, j);
        },
        repair: async (j) => {
          !game.user.isGM || !e.getRawMap(j) || await A.setFlag(he, "immersive", { version: 1, mapId: j, scope: "galaxy", systemId: "" });
        }
      });
    } catch (b) {
      if (N !== i) return;
      console.error("Galaxy Map | Immersive mount failed", b), m(X.mapId, "startup");
    }
  }
  let v;
  function C(F) {
    const A = v;
    A && (v = void 0, requestAnimationFrame(() => {
      const { target: X, loading: N } = A;
      !F.ready || F.loading || F.scene !== N || game.scenes.viewed !== N || game.scenes.active !== X || X === N || X.view().catch((H) => console.warn("Galaxy Map | Scene switch failed", H));
    }));
  }
  function D() {
    var F;
    Hooks.on("canvasReady", (A) => (C(A), h(A))), Hooks.on("canvasTearDown", p), Hooks.on("updateScene", (A, X) => {
      var N, H, w;
      if (X.active && game.settings.get("core", "noCanvas") && it(A)) return m(it(A).mapId, "canvas");
      if (X.active) {
        const B = globalThis.canvas;
        v = B != null && B.loading && (it(A) || it(B.scene)) ? { target: A, loading: B.scene } : void 0, B != null && B.ready && C(B);
      }
      A.id === ((H = (N = globalThis.canvas) == null ? void 0 : N.scene) == null ? void 0 : H.id) && ((w = X.flags) != null && w[he]) && h(canvas);
    }), window.addEventListener("pagehide", p), (F = globalThis.canvas) != null && F.ready ? h(canvas) : game.settings.get("core", "noCanvas") && it(game.scenes.active) && m(it(game.scenes.active).mapId, "canvas");
  }
  async function z(F, A, X) {
    var N, H;
    if (!(o || !game.user.isGM)) {
      o = !0;
      try {
        const w = await n.ensure(e.getRawMap(F), A);
        if (!w) return;
        if (game.settings.get("core", "noCanvas")) return e.notifyError("Enable Foundry canvas to open the immersive scene.");
        await X.close(), ((H = (N = globalThis.canvas) == null ? void 0 : N.scene) == null ? void 0 : H.id) === w.id && canvas.ready ? await h(canvas) : await w.view();
      } catch (w) {
        console.error(w), e.notifyError("Could not open the immersive scene. Check scene permissions and canvas settings.");
      } finally {
        o = !1;
      }
    }
  }
  return {
    install: D,
    open: z,
    start: h,
    stop: p,
    find: n.find,
    setPlanetView(F, A) {
      if (!s) return;
      const X = d.size > 0;
      A ? d.add(F) : d.delete(F), X !== d.size > 0 && s.setPaused(!X);
    },
    refresh: (F) => {
      if (!(!s || F && F !== c))
        try {
          s.refresh();
        } catch (A) {
          console.error("Galaxy Map | Immersive refresh failed", A), m(c, "render");
        }
    },
    travel: (F) => {
      F.mapId === c && (s == null || s.travel(F));
    },
    isViewing: (F, A) => F === c && (s == null ? void 0 : s.isViewing(A))
  };
}
function ut(e, t, n, i) {
  const s = e === "" || e == null ? NaN : Number(e);
  return Number.isFinite(s) ? Math.min(i, Math.max(n, s)) : t;
}
function ki(e = {}) {
  return {
    elevation: ut(e.elevation, 0, -200, 200),
    scale3d: ut(e.scale3d, 1, 0.1, 12)
  };
}
function _i(e = {}) {
  return {
    ...ki(e),
    inclination: ut(e.inclination, 0, -90, 90),
    axialTilt: ut(e.axialTilt, 0, -180, 180),
    rotationSpeed: ut(e.rotationSpeed, 1.5, -90, 90)
  };
}
function Jt(e = {}, t = !1) {
  const n = (i, s) => t && (e[i] == null || e[i] === "") ? null : s;
  return {
    skyImage: typeof e.skyImage == "string" ? e.skyImage.trim().replace(/^modules\/galaxy-map\/assets\/space-panorama\.png$/, qi) : "",
    skyBrightness: n("skyBrightness", ut(e.skyBrightness, 70, 0, 200)),
    territoryThickness: n("territoryThickness", ut(e.territoryThickness, 9, 1, 100))
  };
}
const qi = "modules/galaxy-map/assets/space-panorama.webp";
function bo(e, t) {
  return {
    panorama: (t == null ? void 0 : t.skyImage) || e.skyImage || qi,
    brightness: ((t == null ? void 0 : t.skyBrightness) ?? e.skyBrightness ?? 70) / 100,
    thickness: (t == null ? void 0 : t.territoryThickness) ?? e.territoryThickness ?? 9
  };
}
const Mt = [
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
], Ci = [
  ...Mt,
  { value: "color", label: "Flat color" },
  { value: "custom", label: "Custom texture" },
  { value: "none", label: "No detail view" }
], ir = [
  { value: "sphere", label: "Sphere" },
  { value: "cube", label: "Cube" },
  { value: "donut", label: "Donut" },
  { value: "asteroid", label: "Asteroid" },
  { value: "crystal", label: "Crystal" },
  { value: "cylinder", label: "Cylinder" }
], sr = [
  { value: "smooth", label: "Smooth" },
  { value: "matte", label: "Matte" },
  { value: "holographic", label: "Holographic" }
];
function Zt(e) {
  return ir.some((t) => t.value === e) ? String(e) : "sphere";
}
function Ai(e) {
  return sr.some((t) => t.value === e) ? String(e) : "smooth";
}
function wn(e) {
  return e === "auto" ? "ice" : Ci.some((t) => t.value === e) ? String(e) : "ice";
}
const Oi = /* @__PURE__ */ new Set(["color", "custom", "none"]), ii = {
  sphere: Mt.map((e) => e.value).filter((e) => !["prison", "anomaly", "cube", "donut-planet"].includes(e)),
  cube: ["cube"],
  donut: ["donut-planet"],
  asteroid: ["asteroid"],
  crystal: ["anomaly"],
  cylinder: ["prison"]
};
function $i(e) {
  const t = new Set(ii[Zt(e)] ?? ii.sphere);
  return Ci.filter((n) => t.has(n.value) || Oi.has(n.value));
}
function Fi(e, t) {
  var s;
  const n = wn(e), i = $i(t);
  return i.some((r) => r.value === n) ? n : ((s = i.find((r) => !Oi.has(r.value))) == null ? void 0 : s.value) ?? "color";
}
function rr(e) {
  return e === "black-hole";
}
function We(e, t = "") {
  if (!e || e.obscured || e.planetPreset === "none") return null;
  const n = wn(e.planetPreset), i = Mt.find((c) => c.value === t) ?? Mt.find((c) => c.value === n) ?? Mt[0], s = !t && n === "custom" && !!e.planetTexture, r = !t && n === "color";
  return {
    texture: r ? null : s ? e.planetTexture : `modules/galaxy-map/assets/planets/${i.texture}`,
    label: r ? "Flat color" : s ? "Custom texture" : i.label,
    preset: r ? "color" : s ? "custom" : i.value,
    color: r ? e.planetColor || "#58d8ff" : i.color,
    shape: Zt(e.planetShape),
    finish: Ai(e.planetFinish)
  };
}
const xn = [
  { value: "gm", label: "GM approval" },
  { value: "majority", label: "Majority vote" },
  { value: "unanimous", label: "Unanimous agreement" }
];
function Mn(e) {
  return xn.some((t) => t.value === e) ? String(e) : "unanimous";
}
function ar(e, t, n, i) {
  const s = Mn(i), r = [...new Map((e ?? []).filter((h) => h == null ? void 0 : h.id).map((h) => [String(h.id), h])).values()], c = s === "gm" ? n != null && n.id ? [n] : [] : r.filter((h) => String(h.id) !== String(t)), o = c.map((h) => String(h.id)), d = Object.fromEntries(c.map((h) => [String(h.id), String(h.name || "Navigator").slice(0, 80)])), p = o.length + (s === "gm" ? 0 : 1), m = s === "gm" ? 1 : s === "majority" ? Math.floor(p / 2) + 1 : p;
  return { approvalMode: s, voterIds: o, voterNames: d, participantCount: p, requiredApprovals: m };
}
function si(e) {
  const t = Mn(e == null ? void 0 : e.approvalMode), n = [...new Set(((e == null ? void 0 : e.voterIds) ?? []).map((m) => String(m)))], i = new Set([...(e == null ? void 0 : e.accepted) ?? []].map((m) => String(m))), s = new Set([...(e == null ? void 0 : e.declined) ?? []].map((m) => String(m))), r = t === "gm" ? 0 : 1, c = Math.max(1, Number(e == null ? void 0 : e.requiredApprovals) || (t === "unanimous" ? n.length + 1 : 1)), o = r + n.filter((m) => i.has(m)).length, d = n.filter((m) => s.has(m)).length, p = n.filter((m) => !i.has(m) && !s.has(m));
  return o >= c ? { outcome: "approved", acceptedCount: o, declinedCount: d, required: c, pendingIds: p } : t === "unanimous" && d > 0 ? { outcome: "declined", acceptedCount: o, declinedCount: d, required: c, pendingIds: p } : o + p.length < c ? { outcome: "declined", acceptedCount: o, declinedCount: d, required: c, pendingIds: p } : { outcome: "pending", acceptedCount: o, declinedCount: d, required: c, pendingIds: p };
}
const Ri = 16 / 9;
function Ue() {
  var t;
  const e = typeof game > "u" || (t = game.time) == null ? void 0 : t.serverTime;
  return Number.isFinite(e) ? e : Date.now();
}
function ji(e = Ue) {
  let t, n = 0;
  return {
    get paused() {
      return t !== void 0;
    },
    time(i = e()) {
      return (t ?? i) - n;
    },
    toggle() {
      const i = e();
      t === void 0 ? t = i : (n += i - t, t = void 0);
    }
  };
}
function Ge(e, t, n, i) {
  const s = Number(e);
  return Number.isFinite(s) ? Math.min(i, Math.max(n, s)) : t;
}
function Kt(e) {
  return (e % 360 + 360) % 360;
}
function or(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of Array.isArray(e) ? e : []) {
    if (typeof (n == null ? void 0 : n.id) != "string" || !n.id || t.has(n.id)) continue;
    const i = { id: n.id, radius: Ge(n.radius ?? 15, 15, 1, 100) }, s = n.belt;
    if ((s == null ? void 0 : s.kind) === "asteroids" || (s == null ? void 0 : s.kind) === "debris") {
      const r = Ge(s.rotationSpeed, 0, -360, 360), c = Number(s.period ?? (r ? 360 / Math.abs(r) : 0));
      i.belt = {
        kind: s.kind,
        width: Ge(s.width ?? 4, 4, 0.5, 25),
        density: Math.round(Ge(s.density ?? 96, 96, 12, 240)),
        period: Number.isFinite(c) && c > 0 ? Math.max(1, c) : 0,
        clockwise: s.clockwise === void 0 ? r >= 0 : s.clockwise !== !1,
        angle: Kt(Ge(s.angle, 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)),
        epoch: Ge(s.epoch, 0, 0, Number.MAX_SAFE_INTEGER)
      };
    }
    t.set(n.id, i);
  }
  return [...t.values()];
}
function cr(e) {
  if (!(typeof (e == null ? void 0 : e.centerId) != "string" || !e.centerId || typeof e.orbitId != "string" || !e.orbitId))
    return {
      centerId: e.centerId,
      orbitId: e.orbitId,
      angle: Kt(Ge(e.angle, 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)),
      period: Number(e.period) > 0 ? Ge(e.period, 60, 5, 3600) : 0,
      clockwise: e.clockwise !== !1,
      epoch: Ge(e.epoch, 0, 0, Number.MAX_SAFE_INTEGER)
    };
}
function En(e, t, n) {
  const i = new Map(e.map((s) => [s.id, s]));
  return Ni(i, t, n);
}
function Ni(e, t, n) {
  var c;
  const i = e.get(n.centerId);
  if (!((c = i == null ? void 0 : i.orbits) != null && c.some((o) => o.id === n.orbitId))) return !1;
  const s = /* @__PURE__ */ new Set([t]);
  let r = i;
  for (; r; ) {
    if (s.has(r.id)) return !1;
    s.add(r.id), r = r.orbit ? e.get(r.orbit.centerId) : void 0;
  }
  return !0;
}
function Qt(e, t, n = !0) {
  if (!n || !e.period) return e.angle;
  const i = (t - e.epoch) % (e.period * 1e3);
  return Kt(e.angle + i / (e.period * 1e3) * 360 * (e.clockwise ? 1 : -1));
}
function fn(e, t) {
  return { x: e / Math.max(1, t), y: e * Math.min(1, t) };
}
function Di(e, t, n) {
  return Kt(Math.atan2(e.y - t.y, (e.x - t.x) * n) * 180 / Math.PI);
}
function Ht(e, t = /* @__PURE__ */ new Set()) {
  const n = new Map(e.map((d) => [d.id, d])), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
  function c(d) {
    var h;
    if (r.has(d.id) || (r.add(d.id), !d.orbit)) return;
    const p = n.get(d.orbit.centerId), m = (h = p == null ? void 0 : p.orbits) == null ? void 0 : h.find((v) => {
      var C;
      return v.id === ((C = d.orbit) == null ? void 0 : C.orbitId);
    });
    if (p && m && Ni(n, d.id, d.orbit) && (c(p), !s.has(p.id) && !t.has(p.id))) {
      t.has(d.id) || i.set(d.id, { orbit: m, attachment: d.orbit });
      return;
    }
    s.add(d.id);
  }
  e.forEach(c);
  const o = e.flatMap((d) => s.has(d.id) || t.has(d.id) ? [] : (d.orbits ?? []).map((p) => ({ centerId: d.id, ...p })));
  return {
    attachments: i,
    rings: o,
    spinningBelts: o.some((d) => {
      var p;
      return !!((p = d.belt) != null && p.period);
    }),
    animated: [...i.values()].some(({ attachment: d }) => d.period > 0),
    positions(d, p, m = !0, h) {
      const v = /* @__PURE__ */ new Map();
      function C(D) {
        const z = v.get(D.id);
        if (z) return z;
        const F = i.get(D.id), A = (h == null ? void 0 : h.id) === D.id ? h.point : D;
        let X = { x: A.x, y: A.y };
        if (F) {
          const N = C(n.get(F.attachment.centerId)), w = ((h == null ? void 0 : h.id) === D.id ? h.angle ?? Di(A, N, d) : Qt(F.attachment, p, m)) * Math.PI / 180, B = fn(F.orbit.radius, d);
          X = { x: N.x + B.x * Math.cos(w), y: N.y + B.y * Math.sin(w) };
        }
        return v.set(D.id, X), X;
      }
      return e.forEach(C), v;
    }
  };
}
function rn(e, t) {
  t && (e.x = Ge(t.x, e.x, 0, 100), e.y = Ge(t.y, e.y, 0, 100)), delete e.orbit;
}
const wt = 16 / 9, Gi = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 }
];
function je(e, t, n, i) {
  const s = typeof e == "number" || typeof e == "string" && e.trim() ? Number(e) : NaN;
  return Number.isFinite(s) && s >= n && s <= i ? s : t;
}
function Ie(e) {
  return `${e.q},${e.r}`;
}
function Pn(e) {
  if (!/^-?\d{1,4},-?\d{1,4}$/.test(e)) return null;
  const [t, n] = e.split(",").map(Number);
  return { q: t, r: n };
}
function zi(e, t) {
  const n = e.q - t.q, i = e.r - t.r;
  return Math.max(Math.abs(n), Math.abs(i), Math.abs(n + i));
}
function mn(e, t) {
  const n = -e - t;
  let i = Math.round(e), s = Math.round(t);
  const r = Math.abs(i - e), c = Math.abs(s - t), o = Math.abs(Math.round(n) - n);
  return r > c && r > o ? i = -s - Math.round(n) : c > o && (s = -i - Math.round(n)), { q: i || 0, r: s || 0 };
}
function lr(e, t, n) {
  const i = e.orientation === "flat", s = i ? 2 + 1.5 * (t - 1) : Math.sqrt(3) * (t + (n > 1 ? 0.5 : 0)), r = i ? Math.sqrt(3) * (n + (t > 1 ? 0.5 : 0)) : 2 + 1.5 * (n - 1), c = Math.min(100 * e.aspect / s, 100 / r);
  return {
    ...e,
    columns: t,
    rows: n,
    size: c,
    originX: 50 - (s / 2 - (i ? 1 : Math.sqrt(3) / 2)) * c / e.aspect,
    originY: 50 - (r / 2 - (i ? Math.sqrt(3) / 2 : 1)) * c
  };
}
function dr(e, t, n) {
  return n.orientation === "flat" ? { q: e, r: t - Math.floor(e / 2) } : { q: e - Math.floor(t / 2), r: t };
}
function kt(e, t) {
  const n = (e.x - t.originX) * t.aspect / t.size, i = (e.y - t.originY) / t.size;
  return t.orientation === "flat" ? mn(2 * n / 3, i / Math.sqrt(3) - n / 3) : mn(n / Math.sqrt(3) - i / 3, 2 * i / 3);
}
function St(e, t) {
  const { q: n, r: i } = e, s = t.orientation === "flat";
  return {
    x: t.originX + t.size / t.aspect * (s ? 1.5 * n : Math.sqrt(3) * (n + i / 2)),
    y: t.originY + t.size * (s ? Math.sqrt(3) * (i + n / 2) : 1.5 * i)
  };
}
function en(e, t) {
  const n = St(e, t);
  return Array.from({ length: 6 }, (i, s) => {
    const r = (s + (t.orientation === "point" ? 0.5 : 0)) * Math.PI / 3;
    return { x: n.x + t.size * Math.cos(r) / t.aspect, y: n.y + t.size * Math.sin(r) };
  });
}
function _t(e) {
  return e.x >= 0 && e.x <= 100 && e.y >= 0 && e.y <= 100;
}
function yt(e, t) {
  const n = St(e, t);
  if (_t(n)) return !0;
  const i = t.orientation === "flat", s = Math.abs(n.x - 50) * t.aspect, r = Math.abs(n.y - 50), c = 50 * t.aspect, o = 50, d = Math.sqrt(3) * t.size / 2;
  if (s > c + (i ? t.size : d) || r > o + (i ? d : t.size)) return !1;
  const p = i ? Math.sqrt(3) / 2 : 0.5, m = i ? 0.5 : Math.sqrt(3) / 2;
  return p * s + m * r <= p * c + m * o + d + 1e-8;
}
function Bi(e, t) {
  const n = zi(e, t);
  return n ? Array.from({ length: n + 1 }, (i, s) => mn(
    (e.q * (n - s) + t.q * s) / n + 1e-7,
    (e.r * (n - s) + t.r * s) / n + 1e-7
  )) : [e];
}
function ur(e) {
  const t = e.slice(0, 1);
  for (let n = 1; n < e.length; n++) t.push(...Bi(e[n - 1], e[n]).slice(1));
  return t;
}
function fr(e) {
  return Gi.map(({ q: t, r: n }) => ({ q: e.q + t, r: e.r + n }));
}
function Ze(e) {
  return [e.orientation, e.size, e.originX, e.originY, e.aspect].join("/");
}
function Rt(e, t) {
  if (!t.enabled || !t.snap) return e;
  const n = St(kt(e, t), t);
  return _t(n) ? n : e;
}
const Hi = 1e12, He = (e, t = 4e3) => typeof e == "string" ? e.trim().slice(0, t) : "", Ui = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "", ct = (e, t = 0) => je(e, t, 0, Hi), Vi = (e) => je(e, 1, 1e-9, Hi);
function bt(e = {}) {
  return {
    name: He(e.name, 120),
    color: Ui(e.color),
    description: He(e.description),
    notes: He(e.notes),
    fuelMultiplier: ct(e.fuelMultiplier, 1),
    timeMultiplier: ct(e.timeMultiplier, 1),
    extraFuel: ct(e.extraFuel),
    extraHours: ct(e.extraHours),
    blocked: e.blocked === !0,
    visibility: e.visibility === "gm" ? "gm" : "players",
    factionId: He(e.factionId, 120),
    encounterChance: je(e.encounterChance, 0, 0, 100),
    pauseOnEncounter: e.pauseOnEncounter === !0,
    macroUuid: He(e.macroUuid, 512),
    macroEnabled: e.macroEnabled === !0
  };
}
const Yi = bt(), mr = Object.keys(Yi);
function ri(e, t) {
  return {
    id: t,
    name: He(e == null ? void 0 : e.name, 100) || (t === "default" ? "Default" : t),
    fuelRate: ct(e == null ? void 0 : e.fuelRate, 1),
    fuelLabel: He(e == null ? void 0 : e.fuelLabel, 32) || "fuel",
    speed: Vi(e == null ? void 0 : e.speed),
    timeUnit: (e == null ? void 0 : e.timeUnit) === "minutes" || (e == null ? void 0 : e.timeUnit) === "days" ? e.timeUnit : "hours"
  };
}
function Je(e, t = !1) {
  const n = e == null ? void 0 : e.grid, i = (n == null ? void 0 : n.enabled) === !0 || (n == null ? void 0 : n.enabled) == null && t;
  let s = {
    enabled: i,
    orientation: (n == null ? void 0 : n.orientation) === "point" ? "point" : "flat",
    size: je(n == null ? void 0 : n.size, 5, 1, 50),
    originX: je(n == null ? void 0 : n.originX, 0, -100, 100),
    originY: je(n == null ? void 0 : n.originY, 0, -100, 100),
    aspect: je(n == null ? void 0 : n.aspect, wt, 0.1, 10),
    reference: (n == null ? void 0 : n.reference) === !0 || i,
    color: Ui(n == null ? void 0 : n.color) || "#58d8ff",
    opacity: je(n == null ? void 0 : n.opacity, 0.25, 0, 1),
    distance: Vi(n == null ? void 0 : n.distance),
    unit: He(n == null ? void 0 : n.unit, 32) || "hex",
    snap: (n == null ? void 0 : n.snap) === !0,
    playersShow: (n == null ? void 0 : n.playersShow) === !0
  };
  const r = je(n == null ? void 0 : n.columns, 0, 1, 100), c = je(n == null ? void 0 : n.rows, 0, 1, 100);
  Number.isInteger(r) && Number.isInteger(c) && r && c && (s = lr(s, r, c));
  const o = {};
  for (const [p, m] of Object.entries((e == null ? void 0 : e.sectors) ?? {})) {
    const h = Pn(p);
    if (!h || !m || typeof m != "object" || !yt(h, s)) continue;
    const v = bt(m);
    mr.some((C) => v[C] !== Yi[C]) && (o[Ie(h)] = v);
  }
  const d = /* @__PURE__ */ new Map([["default", ri(null, "default")]]);
  for (const p of Array.isArray(e == null ? void 0 : e.profiles) ? e.profiles.slice(0, 64) : []) {
    const m = He(p == null ? void 0 : p.id, 80);
    m && d.set(m, ri(p, m));
  }
  return {
    grid: s,
    sectors: o,
    profiles: [...d.values()],
    mode: (e == null ? void 0 : e.mode) === "hex" || (e == null ? void 0 : e.mode) === "hybrid" ? e.mode : "classic",
    territory: (e == null ? void 0 : e.territory) === "hex" ? "hex" : "automatic"
  };
}
function Bt(e, t) {
  return Object.keys(e.sectors).length > 0 && Ze(e.grid) !== Ze(t.grid);
}
const tn = 32;
function Ln(e) {
  return Array.isArray(e) ? e.slice(0, tn).flatMap((t) => {
    const n = je(t == null ? void 0 : t.x, NaN, 0, 100), i = je(t == null ? void 0 : t.y, NaN, 0, 100);
    return Number.isFinite(n) && Number.isFinite(i) ? [{ x: n, y: i }] : [];
  }) : [];
}
function pn(e) {
  return {
    calculation: e.calculation === "calculated" || e.calculation === "modified" ? e.calculation : "manual",
    profileId: He(e.profileId, 80) || "default",
    fuelMultiplier: ct(e.fuelMultiplier, 1),
    timeMultiplier: ct(e.timeMultiplier, 1),
    waypoints: Ln(e.waypoints)
  };
}
function Xi(e, t) {
  return t ? Object.fromEntries(Object.entries(e.sectors).filter(([, n]) => n.visibility === "players").map(([n, i]) => [n, { ...i, notes: "", macroEnabled: !1, macroUuid: "", encounterChance: 0, pauseOnEncounter: !1 }])) : e.sectors;
}
const st = 4, pr = ["core", "colony", "frontier", "ruins", "restricted", "unknown"], hr = ["star", "planet", "moon", "station", "asteroid", "anomaly", "black-hole", "other"], Wi = ["undiscovered", "known", "visited", "danger", "locked"], gr = ["safe", "dangerous", "restricted", "smuggler", "unknown"], hn = ["gm", "players"], Ji = ["inherit", ...hn], yr = [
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
], Tn = yr.map((e) => e.value), kn = Tn, an = 0.2, on = 10, Ut = 2400, br = 6e4;
function $e(e = "gmf") {
  return `${e}-${foundry.utils.randomID(10)}`;
}
function At(e, t = "players") {
  const n = hn.includes(t) ? t : "players";
  return hn.includes(e) ? e : n;
}
function vr(e) {
  return Ji.includes(e) ? String(e) : "inherit";
}
function Sr(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "#58d8ff";
}
function gn(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "";
}
function Ne(e, t = 0) {
  const n = Number(e);
  return Number.isFinite(n) ? n : t;
}
function Ir(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  return [...new Set(t.map((n) => String(n).trim()).filter(Boolean))];
}
function Ee(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function ai(e, t) {
  return !Array.isArray(e) || e.length < 3 ? [...t] : e.slice(0, 3).map((n, i) => Ee(Ne(n, t[i]), -2.5, 2.5));
}
function Zi(e = {}) {
  const t = ai(e.normal, [0, 0, 1]), n = Math.hypot(...t) || 1;
  return {
    id: String(e.id || $e("location")),
    sceneId: String(e.sceneId || "").trim(),
    shape: Zt(e.shape),
    position: ai(e.position, [0, 0, 1]),
    normal: t.map((i) => i / n),
    surfaceVersion: 1
  };
}
function Ki(e) {
  const t = /* @__PURE__ */ new Set();
  return (Array.isArray(e) ? e : []).slice(0, 64).map(Zi).filter((n) => {
    const i = `${n.sceneId}:${n.shape}`;
    return !n.sceneId || t.has(i) ? !1 : (t.add(i), !0);
  });
}
function Qi(e = {}) {
  return hr.includes(e.kind) ? e.kind : e.type === "station" || e.iconStyle === "station" ? "station" : e.type === "anomaly" ? "anomaly" : e.iconStyle === "star" ? "star" : e.iconStyle === "black-hole" ? "black-hole" : e.planetShape === "asteroid" ? "asteroid" : ["planet", "terrestrial", "gas-giant", "ice-world", "volcanic", "artificial", "ringed"].includes(e.iconStyle) ? "planet" : "other";
}
function yn(e = {}) {
  const t = Ir(e.sceneIds === void 0 ? e.sceneId : e.sceneIds), n = String(e.planetTexture || "").trim(), i = Zt(e.planetShape), s = wn(e.planetPreset), r = Fi(s, i), c = n && !["none", "color"].includes(r) ? "custom" : r, o = Qi(e), d = or(e.orbits), p = cr(e.orbit);
  return {
    id: String(e.id || $e("object")),
    name: String(e.name || "Unnamed Object"),
    kind: o,
    x: Ee(Ne(e.x, 50), 0, 100),
    y: Ee(Ne(e.y, 50), 0, 100),
    status: Wi.includes(e.status) ? e.status : "known",
    visibility: vr(e.visibility),
    factionId: String(e.factionId || ""),
    description: String(e.description || ""),
    image: String(e.image || ""),
    sceneIds: t,
    planetLocations: Ki(e.planetLocations).filter((h) => t.includes(h.sceneId)),
    journalId: String(e.journalId || ""),
    notes: String(e.notes || "").trim(),
    ..._i(e),
    iconColor: gn(e.iconColor),
    iconSize: Ee(Ne(e.iconSize, 28), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: Tn.includes(e.iconStyle) ? e.iconStyle : o === "star" ? "star" : o === "station" ? "station" : "planet",
    pulse: e.pulse !== !1,
    planetPreset: c,
    planetShape: i,
    planetFinish: Ai(e.planetFinish),
    planetTexture: n,
    planetColor: gn(e.planetColor) || "#58d8ff",
    ...d.length ? { orbits: d } : {},
    ...p ? { orbit: p } : {}
  };
}
const oi = yn;
function es(e = {}) {
  var d;
  const t = Array.isArray(e.objects) ? e.objects.map(yn) : [], n = t.filter((p) => p.orbit && !En(t, p.id, p.orbit));
  for (const p of n) delete p.orbit;
  const i = new Set(t.map((p) => p.id)), s = (Array.isArray(e.routes) ? e.routes : []).map(_n).filter((p) => p.fromSystemId !== p.toSystemId && i.has(p.fromSystemId) && i.has(p.toSystemId)), r = t.some((p) => p.id === e.primaryObjectId) ? String(e.primaryObjectId) : ((d = t[0]) == null ? void 0 : d.id) ?? "", c = t.find((p) => p.id === r) ?? yn(e), o = {
    id: String(e.id || $e("system")),
    name: String(e.name || "Unnamed System"),
    x: Ee(Ne(e.x, 50), 0, 100),
    y: Ee(Ne(e.y, 50), 0, 100),
    type: pr.includes(e.type) ? e.type : "unknown",
    factionId: String(e.factionId || ""),
    status: Wi.includes(e.status) ? e.status : "known",
    description: String(e.description || ""),
    visibility: At(e.visibility, "players"),
    notes: String(e.notes || "").trim(),
    ...ki(e),
    ...Jt(e, !0),
    backgroundImage: String(e.backgroundImage || "").trim(),
    iconColor: gn(e.iconColor),
    iconSize: Ee(Ne(e.iconSize, 30), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: Tn.includes(e.iconStyle) ? e.iconStyle : "star",
    pulse: e.pulse !== !1,
    primaryObjectId: r,
    objects: t,
    routes: s,
    navigation: Je(e.navigation)
  };
  for (const [p, m] of Object.entries({
    image: c.image,
    sceneIds: [...c.sceneIds],
    planetLocations: [...c.planetLocations],
    journalId: c.journalId,
    planetPreset: c.planetPreset,
    planetShape: c.planetShape,
    planetFinish: c.planetFinish,
    planetTexture: c.planetTexture,
    planetColor: c.planetColor
  })) Object.defineProperty(o, p, { value: m, enumerable: !1, configurable: !0 });
  return o;
}
function _n(e = {}) {
  return {
    id: String(e.id || $e("route")),
    fromSystemId: String(e.fromSystemId || ""),
    toSystemId: String(e.toSystemId || ""),
    ...typeof e.name == "string" && e.name.trim() ? { name: e.name.trim().slice(0, 100) } : {},
    type: gr.includes(e.type) ? e.type : "unknown",
    travelTime: String(e.travelTime || ""),
    fuelCost: Ne(e.fuelCost, 0),
    visibility: At(e.visibility, "players"),
    notes: String(e.notes || ""),
    ...pn(e)
  };
}
function Et(e) {
  return typeof e == "number" && Number.isInteger(e) && e >= 0 && e <= 100;
}
function ts(e = {}) {
  const t = e.kind === "minor" ? "minor" : "major", n = Object.fromEntries(Object.entries(e.systemProminence ?? {}).filter(([, i]) => typeof i == "string" && i && i !== "Unrated"));
  return {
    ...e,
    id: String(e.id || $e("faction")),
    name: String(e.name || "Unaffiliated"),
    color: Sr(e.color),
    description: String(e.description || ""),
    visibility: At(e.visibility, "players"),
    emblem: String(e.emblem || "").trim(),
    tagline: String(e.tagline || "").trim(),
    type: String(e.type || "").trim(),
    headquartersSystemId: String(e.headquartersSystemId || ""),
    gmNotes: String(e.gmNotes || ""),
    kind: t,
    parentFactionId: t === "minor" ? String(e.parentFactionId || "") : "",
    prominence: typeof e.prominence == "string" && e.prominence ? e.prominence : "Unrated",
    systemProminence: n,
    prominencePercent: Et(e.prominencePercent) ? e.prominencePercent : null,
    systemProminencePercent: Object.fromEntries(Object.entries(e.systemProminencePercent ?? {}).filter(([, i]) => Et(i))),
    reputation: typeof e.reputation == "string" && e.reputation ? e.reputation : "Neutral",
    reputationPercent: Et(e.reputationPercent) ? e.reputationPercent : null
  };
}
function qn(e = {}) {
  return `${String(e.id || "galaxy")}-system-1`;
}
function wr(e = {}) {
  const t = String(e.id || e.objectId || $e("object")), n = Qi(e);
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
function ns(e, t, n = "", i = qn(e), s = []) {
  var c;
  const r = t.some((o) => o.id === n) ? n : ((c = t[0]) == null ? void 0 : c.id) ?? "";
  return {
    id: i,
    name: "System 1",
    x: 50,
    y: 50,
    type: "core",
    factionId: "",
    status: "known",
    description: "",
    visibility: At(e.visibility, "players"),
    notes: "",
    iconColor: "",
    iconSize: 30,
    iconStyle: "star",
    pulse: !0,
    primaryObjectId: r,
    objects: t,
    routes: s
  };
}
function xr(e, t) {
  var c;
  const i = (Array.isArray(e.systems) ? e.systems : []).map(wr), s = String(e.currentSystemId || ((c = i[0]) == null ? void 0 : c.id) || ""), r = ns(e, i, s, qn(e), Array.isArray(e.routes) ? e.routes : []);
  return {
    ...e,
    schemaVersion: st,
    migratedFromSchema: t,
    systems: [r],
    routes: [],
    currentLocation: { systemId: r.id, objectId: r.primaryObjectId },
    currentSystemId: r.id
  };
}
function ci(e) {
  return !!(e != null && e.id && (e == null ? void 0 : e.primaryObjectId) === `${e.id}-object` && Array.isArray(e.objects) && e.objects.some((t) => t.id === e.primaryObjectId));
}
function Mr(e) {
  var H, w, B, k;
  const t = Array.isArray(e.systems) ? e.systems : [], n = t.filter(ci), i = t.filter((S) => !ci(S));
  if (!n.length && t.length) return { ...e, schemaVersion: st };
  const s = new Set(i.map((S) => String(S.id)));
  let r = qn(e);
  s.has(r) && (r = `${r}-legacy`);
  const c = new Set(n.map((S) => String(S.id))), o = new Map(n.map((S) => [String(S.id), String(S.primaryObjectId)])), d = n.flatMap((S) => (S.objects ?? []).map((b) => {
    const _ = b.id === S.primaryObjectId;
    return {
      ...b,
      x: _ ? S.x : b.x,
      y: _ ? S.y : b.y,
      visibility: b.visibility === "inherit" ? S.visibility : b.visibility,
      factionId: b.factionId || S.factionId || ""
    };
  })), p = String(((H = e.currentLocation) == null ? void 0 : H.systemId) || e.currentSystemId || ""), m = n.find((S) => S.id === p), h = String(((w = e.currentLocation) == null ? void 0 : w.objectId) || (m == null ? void 0 : m.primaryObjectId) || ((B = d[0]) == null ? void 0 : B.id) || ""), v = Array.isArray(e.routes) ? e.routes : [], C = v.filter((S) => c.has(String(S.fromSystemId)) && c.has(String(S.toSystemId))).map((S) => ({ ...S, fromSystemId: o.get(String(S.fromSystemId)), toSystemId: o.get(String(S.toSystemId)) })), D = ns(e, d, h, r, C), z = [D, ...i], F = new Set(z.map((S) => String(S.id))), A = /* @__PURE__ */ new Set(), X = v.filter((S) => !(c.has(String(S.fromSystemId)) && c.has(String(S.toSystemId)))).map((S) => ({
    ...S,
    fromSystemId: c.has(String(S.fromSystemId)) ? r : S.fromSystemId,
    toSystemId: c.has(String(S.toSystemId)) ? r : S.toSystemId
  })).filter((S) => {
    if (S.fromSystemId === S.toSystemId || !F.has(String(S.fromSystemId)) || !F.has(String(S.toSystemId))) return !1;
    const b = [S.fromSystemId, S.toSystemId].sort().join(":");
    return A.has(b) ? !1 : (A.add(b), !0);
  }), N = c.has(p) || !F.has(p) ? r : p;
  return {
    ...e,
    schemaVersion: st,
    migratedFromSchema: 2,
    systems: z,
    routes: X,
    currentLocation: { systemId: N, objectId: N === r ? D.primaryObjectId : ((k = e.currentLocation) == null ? void 0 : k.objectId) ?? "" },
    currentSystemId: N
  };
}
function Er(e = {}) {
  const t = Number(e.schemaVersion) || 1;
  if (t > st) throw new Error(`Galaxy Map schema ${t} is newer than supported schema ${st}.`);
  return t >= 3 ? { ...e, schemaVersion: st } : t < 2 ? xr(e, t) : Mr(e);
}
function le(e = {}) {
  var D, z, F, A, X, N, H, w, B;
  const t = Er(e), n = Array.isArray(t.systems) ? t.systems.map(es) : [], i = Array.isArray(t.routes) ? t.routes.map(_n) : [], s = Array.isArray(t.factions) ? t.factions.filter((k) => k && typeof k == "object").map(ts) : [], r = new Set(s.filter((k) => k.kind === "major").map((k) => k.id)), c = new Set(n.map((k) => k.id));
  for (const k of s)
    (!r.has(k.parentFactionId) || k.parentFactionId === k.id) && (k.parentFactionId = ""), k.systemProminence = Object.fromEntries(Object.entries(k.systemProminence).filter(([S]) => c.has(S))), k.systemProminencePercent = Object.fromEntries(Object.entries(k.systemProminencePercent).filter(([S]) => c.has(S)));
  const o = (D = t.currentLocation) == null ? void 0 : D.encounter, d = o && Number.isInteger(o.step) && o.step > 0 && Number.isInteger(o.q) && Number.isInteger(o.r) && Number.isFinite(o.x) && Number.isFinite(o.y) && o.origin && o.destination && o.requestId && (!t.currentLocation.systemId || c.has(t.currentLocation.systemId)) ? {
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
      routeId: String(((z = o.course) == null ? void 0 : z.routeId) || ""),
      profileId: String(((F = o.course) == null ? void 0 : F.profileId) || "default"),
      strategy: ((A = o.course) == null ? void 0 : A.strategy) || "direct",
      waypoints: Ln((X = o.course) == null ? void 0 : X.waypoints)
    }
  } : void 0, p = String(((N = t.currentLocation) == null ? void 0 : N.systemId) || t.currentSystemId || ((H = n[0]) == null ? void 0 : H.id) || ""), m = n.some((k) => k.id === p) ? p : ((w = n[0]) == null ? void 0 : w.id) ?? "", h = n.find((k) => k.id === m), v = String(((B = t.currentLocation) == null ? void 0 : B.objectId) || ""), C = h != null && h.objects.some((k) => k.id === v) ? v : (h == null ? void 0 : h.primaryObjectId) ?? "";
  return {
    ...Jt(t),
    schemaVersion: st,
    id: String(t.id || $e("map")),
    title: String(t.title || "Untitled Galaxy Map"),
    subtitle: String(t.subtitle || ""),
    description: String(t.description || ""),
    backgroundImage: String(t.backgroundImage || ""),
    visibility: At(t.visibility, "players"),
    travelApprovalMode: Mn(t.travelApprovalMode),
    currentLocation: d ? { systemId: String(t.currentLocation.systemId || ""), objectId: "", encounter: d } : { systemId: m, objectId: C },
    currentSystemId: d ? String(t.currentLocation.systemId || "") : m,
    systems: n,
    routes: i,
    factions: s,
    navigation: Je(t.navigation),
    sounds: Wt(t.sounds)
  };
}
function Ot(e, t) {
  return (t == null ? void 0 : t.visibility) === "inherit" ? (e == null ? void 0 : e.visibility) ?? "gm" : (t == null ? void 0 : t.visibility) ?? "gm";
}
const Pr = "modules/galaxy-map/assets/frames/galaxy-frame-cyan.svg";
let li = null;
const di = /* @__PURE__ */ new Map();
let jt = null;
const Nt = {
  default: { primary: "#69e8ff", success: "#62ffb6", background: "#03070b" },
  ember: { primary: "#ffb86b", success: "#ffe08a", background: "#0d0604" },
  violet: { primary: "#a9b8ff", success: "#7dffc4", background: "#070713" },
  "space-police": { primary: "#fff15a", success: "#9fffd1", background: "#020202" },
  red: { primary: "#ff304f", success: "#66ffc7", background: "#050103" },
  corporate: { primary: "#147dba", success: "#21875c", background: "#dce3e6" }
};
function fi(e, t, n) {
  const i = (c) => [1, 3, 5].map((o) => Number.parseInt(c.slice(o, o + 2), 16)), s = i(e), r = i(t);
  return `rgb(${s.map((c, o) => Math.round(c * n + r[o] * (1 - n))).join(", ")})`;
}
function Lr() {
  var i, s, r, c, o, d;
  const e = document.documentElement, t = ((i = e == null ? void 0 : e.dataset) == null ? void 0 : i.holosuiteDeviceStyle) || ((r = (s = document.body) == null ? void 0 : s.dataset) == null ? void 0 : r.holosuiteDeviceStyle) || "";
  if (Nt[t]) return Nt[t];
  const n = ((c = e == null ? void 0 : e.dataset) == null ? void 0 : c.holosuiteTheme) || ((d = (o = document.body) == null ? void 0 : o.dataset) == null ? void 0 : d.holosuiteTheme) || "default";
  return Nt[n] ?? Nt.default;
}
async function is(e) {
  const { primary: t, success: n, background: i } = Lr(), s = fi(t, i, 0.58), r = fi(t, i, 0.34), c = [t, n, s, r, i].join("|");
  e.dataset.gmfFramePalette = c;
  let o = di.get(c);
  if (!o)
    try {
      li ?? (li = fetch(Pr).then((m) => {
        if (!m.ok) throw new Error(`Galaxy frame request failed (${m.status})`);
        return m.text();
      }));
      let d = await li;
      d = d.replace(/<script\b[\s\S]*?<\/script>/gi, "");
      const p = /* @__PURE__ */ new Map([
        ["#18ebed", t],
        ["#28f3f5", t],
        ["#3be8e4", t],
        ["#64f4f1", n],
        ["#1490ab", s],
        ["#22788b", r],
        ["#042228", i]
      ]);
      for (const [m, h] of p) d = d.replace(new RegExp(m, "gi"), h);
      o = URL.createObjectURL(new Blob([d], { type: "image/svg+xml" })), di.set(c, o);
    } catch {
      return;
    }
  e.isConnected && e.dataset.gmfFramePalette === c && e.style.setProperty("--gmf-frame-image", `url("${o}")`);
}
function Tr() {
  if (jt) return;
  jt = new MutationObserver(() => {
    document.querySelectorAll(".gmf-manager-window, .gmf-map-window, .gmf-crud-dialog").forEach((t) => void is(t));
  });
  const e = { attributes: !0, attributeFilter: ["data-holosuite-theme", "data-holosuite-device-style"] };
  jt.observe(document.documentElement, e), document.body && jt.observe(document.body, e);
}
function ss(e) {
  return e instanceof HTMLElement ? e : (e == null ? void 0 : e[0]) instanceof HTMLElement ? e[0] : null;
}
function rs(e) {
  var t, n;
  return e ? (t = e.matches) != null && t.call(e, ".window-app, .application, .app") ? e : (n = e.closest) == null ? void 0 : n.call(e, ".window-app, .application, .app") : null;
}
function nn(e, t) {
  const n = ss(t), i = rs(n);
  i && (Tr(), is(i));
  const s = Array.from((n == null ? void 0 : n.querySelectorAll("[data-gmf-window-drag]")) ?? []);
  if (!(!n || !i || !s.length)) {
    n.querySelectorAll("[data-action='close-window']").forEach((r) => {
      r.dataset.gmfCloseBound !== "true" && (r.dataset.gmfCloseBound = "true", r.addEventListener("click", () => {
        var c;
        return (c = e.close) == null ? void 0 : c.call(e);
      }));
    });
    for (const r of s)
      r.dataset.gmfDragBound !== "true" && (r.dataset.gmfDragBound = "true", r.addEventListener("pointerdown", (c) => {
        var z, F, A;
        if (c.button !== 0) return;
        const o = c.target;
        if ((z = o == null ? void 0 : o.closest) != null && z.call(o, "button, input, select, textarea, a, [data-action]")) return;
        const d = i.getBoundingClientRect(), p = c.clientX, m = c.clientY, h = d.left, v = d.top;
        (F = e.bringToFront ?? e.bringToTop) == null || F.call(e), (A = r.setPointerCapture) == null || A.call(r, c.pointerId), r.classList.add("is-dragging");
        const C = (X) => {
          var k;
          const N = i.getBoundingClientRect().width, H = i.getBoundingClientRect().height, w = Math.max(0, Math.min(window.innerWidth - Math.min(N, 80), h + X.clientX - p)), B = Math.max(0, Math.min(window.innerHeight - Math.min(H, 48), v + X.clientY - m));
          (k = e.setPosition) == null || k.call(e, { left: w, top: B });
        }, D = () => {
          r.classList.remove("is-dragging"), r.removeEventListener("pointermove", C), r.removeEventListener("pointerup", D), r.removeEventListener("pointercancel", D);
        };
        r.addEventListener("pointermove", C), r.addEventListener("pointerup", D), r.addEventListener("pointercancel", D);
      }));
  }
}
function kr(e, t) {
  var p, m;
  const n = ss(t), i = rs(n), s = (p = i == null ? void 0 : i.querySelector) == null ? void 0 : p.call(i, ":scope > .window-content");
  if (!n || !i || !s || s.querySelector(":scope > .gmf-dialog-header")) return;
  const r = document.createElement("header");
  r.className = "gmf-dialog-header", r.dataset.gmfWindowDrag = "true";
  const c = document.createElement("div");
  c.className = "gmf-dialog-header__identity", c.innerHTML = '<span class="gmf-dialog-header__orb"><i class="fa-solid fa-satellite"></i></span><span><small>GALAXY MAP // CONTROL PANEL</small><strong></strong></span>';
  const o = c.querySelector("strong");
  o && (o.textContent = (e == null ? void 0 : e.title) || ((m = i.querySelector(".window-title")) == null ? void 0 : m.textContent) || "Galaxy Map");
  const d = document.createElement("button");
  d.type = "button", d.className = "gmf-window-close", d.dataset.action = "close-window", d.title = "Close", d.setAttribute("aria-label", "Close window"), d.innerHTML = '<i class="fa-solid fa-xmark"></i>', r.append(c, d), s.prepend(r), nn(e, i);
}
const lt = {
  classes: ["galaxy-map", "gmf-crud-dialog"]
};
function sn() {
  const { ApplicationV2: e, HandlebarsApplicationMixin: t } = foundry.applications.api;
  return t(e);
}
function Ve() {
  var e;
  return ((e = game.settings) == null ? void 0 : e.get(he, Ei)) !== !1;
}
const It = {
  reputation: {
    setting: Js,
    title: "Reputation",
    icon: "fa-solid fa-users",
    labelsSetting: "showReputationLabels",
    percentagesSetting: "showReputationPercentages",
    defaults: ["Hostile", "Unfriendly", "Neutral", "Friendly", "Allied"]
  },
  prominence: {
    setting: Zs,
    title: "Prominence",
    icon: "fa-solid fa-layer-group",
    labelsSetting: "showProminenceLabels",
    percentagesSetting: Ws,
    defaults: ["Absent", "Limited", "Established", "Influential", "Dominant"]
  }
};
function mi(e) {
  var i, s;
  const { labelsSetting: t, percentagesSetting: n } = It[e];
  return {
    showLabels: ((i = game.settings) == null ? void 0 : i.get(he, t)) !== !1,
    showPercentages: ((s = game.settings) == null ? void 0 : s.get(he, n)) === !0
  };
}
function as(e) {
  return It[e].defaults.map((t) => ({ id: t, label: t }));
}
function bn(e) {
  var n, i;
  const t = (i = (n = game.settings) == null ? void 0 : n.get(he, It[e].setting)) == null ? void 0 : i.ratings;
  return Array.isArray(t) ? t.filter((s) => typeof (s == null ? void 0 : s.id) == "string" && s.id && typeof s.label == "string" && s.label.trim()) : as(e);
}
function _r(e) {
  return String(e || "galaxy-map").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "galaxy-map";
}
function qr(e, t) {
  const n = JSON.stringify(t, null, 2), i = globalThis.saveDataToFile;
  if (typeof i == "function") {
    i(n, "application/json", e);
    return;
  }
  const s = new Blob([n], { type: "application/json" }), r = URL.createObjectURL(s), c = document.createElement("a");
  c.href = r, c.download = e, document.body.appendChild(c), c.click(), c.remove(), setTimeout(() => URL.revokeObjectURL(r), 0);
}
function Le(e) {
  const t = document.createElement("div");
  return t.textContent = String(e ?? ""), t.innerHTML;
}
function os(e) {
  return (e == null ? void 0 : e[0]) ?? e ?? null;
}
function pi(e) {
  e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function Cr(e = globalThis) {
  var s, r, c;
  const t = (c = (r = (s = e.foundry) == null ? void 0 : s.applications) == null ? void 0 : r.apps) == null ? void 0 : c.FilePicker, n = t == null ? void 0 : t.implementation;
  if (typeof n == "function") return n;
  if (typeof t == "function") return t;
  const i = typeof FilePicker == "function" ? FilePicker : e.FilePicker;
  return typeof i == "function" ? i : null;
}
function Cn(e) {
  const t = (n) => n ? e.querySelector(`[name="${n}"]`) : null;
  e.querySelectorAll("[data-browse-target]").forEach((n) => {
    n.addEventListener("click", (i) => {
      i.preventDefault();
      const s = t(n.dataset.browseTarget);
      if (!s) return;
      const r = Cr();
      if (!r) {
        console.error("galaxy-map | Foundry FilePicker is unavailable.");
        return;
      }
      new r({
        type: n.dataset.browseType === "audio" ? "audio" : "image",
        current: s.value,
        callback: (c) => {
          s.value = c, pi(s);
        }
      }).browse();
    });
  }), e.querySelectorAll("[data-clear-target]").forEach((n) => {
    n.addEventListener("click", (i) => {
      i.preventDefault();
      const s = t(n.dataset.clearTarget);
      s && (s.value = "", pi(s));
    });
  });
}
function Ar(e) {
  var w;
  const {
    templateRoot: t,
    getMaps: n,
    prepareMapForManager: i,
    getRawMap: s,
    importMapData: r,
    exportMap: c,
    duplicateMap: o,
    deleteMap: d,
    createMap: p,
    deleteSystem: m,
    deleteObject: h,
    deleteRoute: v,
    deleteFaction: C,
    openMap: D,
    showMapToPlayers: z,
    hideSystemFromPlayers: F,
    hideRouteFromPlayers: A,
    hideFactionFromPlayers: X,
    notifyError: N,
    clearManagerApp: H
  } = e;
  return w = class extends sn() {
    constructor(S = {}) {
      super(S);
      oe(this, "selectedMapId");
      oe(this, "activeTab");
      oe(this, "expandedSystemId");
      oe(this, "soundSettingsOpen", !1);
      this.selectedMapId = S.selectedMapId ?? null, this.activeTab = ["systems", "routes", "factions"].includes(S.activeTab) ? S.activeTab : "systems", this.expandedSystemId = S.expandedSystemId;
    }
    async _prepareContext(S) {
      var re, fe;
      const b = await super._prepareContext(S), _ = !Ve();
      _ && this.activeTab === "factions" && (this.activeTab = "systems");
      const V = n().sort((me, ge) => me.title.localeCompare(ge.title));
      (!this.selectedMapId || !V.some((me) => me.id === this.selectedMapId)) && (this.selectedMapId = ((re = V[0]) == null ? void 0 : re.id) ?? null);
      const j = this.selectedMapId ? i(s(this.selectedMapId)) : null;
      if (j) {
        const me = new Set(j.systems.map((ge) => ge.id));
        this.expandedSystemId && !me.has(this.expandedSystemId) && (this.expandedSystemId = void 0), this.expandedSystemId === void 0 && (this.expandedSystemId = ((fe = j.systems[0]) == null ? void 0 : fe.id) ?? null), j.systems = j.systems.map((ge) => ({
          ...ge,
          isExpanded: ge.id === this.expandedSystemId
        }));
      }
      const se = Li();
      return {
        ...b,
        soundSettingsOpen: this.soundSettingsOpen,
        soundFields: Tt.map(({ key: me, label: ge }) => ({ key: me, label: ge, path: se[me], muted: se[me] === null })),
        maps: V,
        selectedMap: j,
        selectedMapId: this.selectedMapId,
        activeTab: this.activeTab,
        factionsDisabled: _,
        showSystems: this.activeTab === "systems",
        showRoutes: this.activeTab === "routes",
        showFactions: this.activeTab === "factions",
        hasMaps: V.length > 0
      };
    }
    _attachPartListeners(S, b, _) {
      var se, re, fe, me, ge, we, Fe;
      super._attachPartListeners(S, b, _), nn(this, b);
      const V = b.querySelector("[data-world-sounds]"), j = V == null ? void 0 : V.querySelector("form");
      V && j && (V.addEventListener("toggle", () => {
        this.soundSettingsOpen = V.open;
      }), Cn(j), j.addEventListener("submit", async (K) => {
        K.preventDefault();
        const Me = new FormData(j), De = j.querySelector('button[type="submit"]'), f = j.querySelector("[role=status]");
        De.disabled = !0, f.textContent = "";
        try {
          await Ti(Object.fromEntries(Tt.map(({ key: y }) => [y, Me.has(`mute-${y}`) ? null : Me.get(`sound-${y}`)]))) && (f.textContent = "Saved for all galaxies.");
        } catch (l) {
          N("Could not save navigation sounds."), console.error("Galaxy Map | Could not save navigation sounds", l);
        } finally {
          De.disabled = !1;
        }
      })), (se = b.querySelector("[data-action='create-map']")) == null || se.addEventListener("click", () => this._onCreateMap()), (re = b.querySelector("[data-action='edit-map-metadata']")) == null || re.addEventListener("click", () => {
        this._openViewportEditor("map");
      }), (fe = b.querySelector("[data-action='create-system']")) == null || fe.addEventListener("click", () => {
        this._openViewportEditor("system");
      }), (me = b.querySelector("[data-action='create-route']")) == null || me.addEventListener("click", () => {
        this._openViewportEditor("route");
      }), (ge = b.querySelector("[data-action='create-faction']")) == null || ge.addEventListener("click", () => {
        this._openViewportEditor("faction");
      }), b.querySelectorAll("[data-manager-tab]").forEach((K) => {
        K.addEventListener("click", () => {
          const Me = K.dataset.managerTab;
          !["systems", "routes", "factions"].includes(Me) || Me === this.activeTab || (this.activeTab = Me, this.render({ force: !0 }));
        });
      }), b.querySelectorAll("[data-toggle-system]").forEach((K) => {
        K.addEventListener("click", () => {
          const Me = K.dataset.toggleSystem;
          this.expandedSystemId = this.expandedSystemId === Me ? null : Me, this.render({ force: !0 });
        });
      }), b.querySelectorAll("[data-edit-system]").forEach((K) => {
        K.addEventListener("click", () => this._openViewportEditor("system", { id: K.dataset.editSystem }));
      }), b.querySelectorAll("[data-create-object]").forEach((K) => {
        K.addEventListener("click", () => this._openViewportEditor("entity", { systemId: K.dataset.createObject }));
      }), b.querySelectorAll("[data-edit-object]").forEach((K) => {
        K.addEventListener("click", () => this._openViewportEditor("entity", { systemId: K.dataset.objectSystem, id: K.dataset.editObject }));
      }), b.querySelectorAll("[data-delete-object]").forEach((K) => {
        K.addEventListener("click", () => this._confirmDeleteObject(K.dataset.objectSystem, K.dataset.deleteObject));
      }), b.querySelectorAll("[data-show-system]").forEach((K) => {
        K.addEventListener("click", () => F(this.selectedMapId, K.dataset.showSystem, !1));
      }), b.querySelectorAll("[data-hide-system]").forEach((K) => {
        K.addEventListener("click", () => F(this.selectedMapId, K.dataset.hideSystem, !0));
      }), b.querySelectorAll("[data-delete-system]").forEach((K) => {
        K.addEventListener("click", () => this._confirmDeleteSystem(K.dataset.deleteSystem));
      }), b.querySelectorAll("[data-edit-route]").forEach((K) => {
        K.addEventListener("click", () => this._openViewportEditor("route", { id: K.dataset.editRoute, systemId: K.dataset.routeSystem }));
      }), b.querySelectorAll("[data-show-route]").forEach((K) => {
        K.addEventListener("click", () => A(this.selectedMapId, K.dataset.showRoute, !1, K.dataset.routeSystem));
      }), b.querySelectorAll("[data-hide-route]").forEach((K) => {
        K.addEventListener("click", () => A(this.selectedMapId, K.dataset.hideRoute, !0, K.dataset.routeSystem));
      }), b.querySelectorAll("[data-delete-route]").forEach((K) => {
        K.addEventListener("click", () => this._confirmDeleteRoute(K.dataset.deleteRoute, K.dataset.routeSystem));
      }), b.querySelectorAll("[data-edit-faction]").forEach((K) => {
        K.addEventListener("click", () => this._openViewportEditor("faction", { id: K.dataset.editFaction }));
      }), b.querySelectorAll("[data-show-faction]").forEach((K) => {
        K.addEventListener("click", () => X(this.selectedMapId, K.dataset.showFaction, !1));
      }), b.querySelectorAll("[data-hide-faction]").forEach((K) => {
        K.addEventListener("click", () => X(this.selectedMapId, K.dataset.hideFaction, !0));
      }), b.querySelectorAll("[data-delete-faction]").forEach((K) => {
        K.addEventListener("click", () => this._confirmDeleteFaction(K.dataset.deleteFaction));
      }), (we = b.querySelector("[data-action='export-map']")) == null || we.addEventListener("click", () => {
        this.selectedMapId && c(this.selectedMapId);
      }), (Fe = b.querySelector("[data-action='import-map']")) == null || Fe.addEventListener("click", () => this._onImportMap()), b.querySelectorAll("[data-select-map]").forEach((K) => {
        K.addEventListener("click", () => {
          this.selectedMapId = K.dataset.selectMap, this.expandedSystemId = void 0, this.render({ force: !0 });
        });
      }), b.querySelectorAll("[data-open-map]").forEach((K) => {
        K.addEventListener("click", () => D(K.dataset.openMap));
      }), b.querySelectorAll("[data-show-map]").forEach((K) => {
        K.addEventListener("click", () => z(K.dataset.showMap));
      }), b.querySelectorAll("[data-duplicate-map]").forEach((K) => {
        K.addEventListener("click", async () => {
          const Me = await o(K.dataset.duplicateMap);
          Me && (this.selectedMapId = Me.id, this.render({ force: !0 }));
        });
      }), b.querySelectorAll("[data-delete-map]").forEach((K) => {
        K.addEventListener("click", async () => {
          const Me = K.dataset.deleteMap, De = s(Me);
          await Dialog.confirm({
            title: "Delete Galaxy Map",
            content: `<p>Delete <strong>${Le((De == null ? void 0 : De.title) ?? Me)}</strong>? This cannot be undone.</p>`
          }, lt) && (await d(Me), this.selectedMapId === Me && (this.selectedMapId = null), this.render({ force: !0 }));
        });
      });
    }
    _onImportMap() {
      const S = document.createElement("input");
      S.type = "file", S.accept = ".json,application/json", S.addEventListener("change", async () => {
        var _;
        const b = (_ = S.files) == null ? void 0 : _[0];
        if (b)
          try {
            const V = JSON.parse(await b.text());
            if (!V || typeof V != "object" || Array.isArray(V))
              throw new Error("The selected file does not contain a Galaxy Map object.");
            const j = await r(V);
            if (!j) return;
            this.selectedMapId = j.id, this.expandedSystemId = void 0, this.render({ force: !0 });
          } catch (V) {
            const j = V instanceof Error ? V.message : "The selected file could not be read.";
            N(`Could not import map: ${j}`);
          }
      }, { once: !0 }), S.click();
    }
    async _onCreateMap() {
      const S = await p({
        title: "New Galaxy Map",
        subtitle: "Uncharted theatre",
        description: "A campaign-scale navigation map.",
        visibility: "players",
        factions: Ve() ? [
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
      S && (this.selectedMapId = S.id, this.render({ force: !0 }));
    }
    _openViewportEditor(S, b = {}) {
      var _, V;
      this.selectedMapId && ((V = (_ = D(this.selectedMapId)) == null ? void 0 : _.openEditor) == null || V.call(_, S, b));
    }
    async _confirmDeleteSystem(S) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, lt) && await m(this.selectedMapId, S);
    }
    async _confirmDeleteObject(S, b) {
      await Dialog.confirm({
        title: "Delete Location",
        content: "<p>Delete this location and its linked content from the system?</p>"
      }) && await h(this.selectedMapId, S, b);
    }
    async _confirmDeleteRoute(S, b = "") {
      await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, lt) && await v(this.selectedMapId, S, b);
    }
    async _confirmDeleteFaction(S) {
      await Dialog.confirm({
        title: "Delete Faction",
        content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>"
      }, lt) && await C(this.selectedMapId, S);
    }
    async close(S = {}) {
      return H(this), super.close(S);
    }
  }, oe(w, "DEFAULT_OPTIONS", {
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
  }), oe(w, "PARTS", {
    main: {
      template: `${t}/map-manager.hbs`
    }
  }), w;
}
const _e = 1e-8;
function Dt(e) {
  return e.reduce(({ left: t, right: n, top: i, bottom: s }, [r, c]) => ({
    left: Math.min(t, r),
    right: Math.max(n, r),
    top: Math.min(i, c),
    bottom: Math.max(s, c)
  }), { left: 1 / 0, right: -1 / 0, top: 1 / 0, bottom: -1 / 0 });
}
function cn(e, t) {
  return e.left < t.right - _e && t.left < e.right - _e && e.top < t.bottom - _e && t.top < e.bottom - _e;
}
function Vt(e) {
  return e.map((t, n) => [t, e[(n + 1) % e.length]]);
}
function vn([e, t], [n, i], [s, r]) {
  return (n - e) * (r - t) - (i - t) * (s - e);
}
function dt([e, t]) {
  return `${Math.round(e * 1e7)},${Math.round(t * 1e7)}`;
}
function Yt(e, t) {
  if (!e.length) return e;
  const n = e.map(t);
  if (n.every((c) => c >= -_e)) return e;
  if (n.every((c) => c <= _e)) return [];
  const i = [];
  let s = e.at(-1), r = n.at(-1);
  for (let c = 0; c < e.length; c++) {
    const o = e[c], d = n[c];
    if (d < -_e && r > _e || d > _e && r < -_e) {
      const p = r / (r - d);
      i.push([s[0] + (o[0] - s[0]) * p, s[1] + (o[1] - s[1]) * p]);
    }
    d >= -_e && (!i.length || dt(i.at(-1)) !== dt(o)) && i.push(o), s = o, r = d;
  }
  return i.length > 1 && dt(i[0]) === dt(i.at(-1)) && i.pop(), i.length > 2 && Vt(i).reduce((c, [[o, d], [p, m]]) => c + o * m - p * d, 0) > _e ? i : [];
}
function hi(e, t) {
  const n = e[0] - t[0], i = e[1] - t[1], s = (e[0] + t[0]) / 2, r = (e[1] + t[1]) / 2;
  return ([c, o]) => (c - s) * n + (o - r) * i;
}
function Or(e, t) {
  const n = [];
  let i = e;
  for (const [s, r] of Vt(t)) {
    const c = Yt(i, (o) => -vn(s, r, o));
    if (i = Yt(i, (o) => vn(s, r, o)), !i.length) return { outside: [e], inside: i };
    c.length && n.push(c);
  }
  return { outside: n, inside: i };
}
function $r(e) {
  if (e.length < 2) return e.flatMap(Vt);
  const t = [...new Map(e.flat().map((i) => [dt(i), i])).values()], n = /* @__PURE__ */ new Map();
  for (const [i, s] of e.flatMap(Vt)) {
    const r = s[0] - i[0], c = s[1] - i[1], o = Math.hypot(r, c);
    if (o <= _e) continue;
    const d = t.flatMap((m) => {
      const h = ((m[0] - i[0]) * r + (m[1] - i[1]) * c) / (o * o);
      return h > _e && h < 1 - _e && Math.abs(vn(i, s, m)) / o < _e ? [{ p: m, t: h }] : [];
    }).sort((m, h) => m.t - h.t), p = [i, ...d.map(({ p: m }) => m), s];
    for (let m = 1; m < p.length; m++) {
      const h = [dt(p[m - 1]), dt(p[m])].sort().join("/");
      n.delete(h) || n.set(h, [p[m - 1], p[m]]);
    }
  }
  return [...n.values()];
}
function Fr(e, t) {
  if (!(e != null && e.grid.enabled) || e.territory !== "hex") return !1;
  const n = new Set(t.map((i) => i.id));
  return Object.values(e.sectors).some((i) => n.has(i.factionId));
}
function Rr(e, t, n) {
  return e.some((i) => {
    if (!i.factionId || i.obscured) return !1;
    const s = t.get(i.id), r = n.get(i.id);
    return (s == null ? void 0 : s.x) !== (r == null ? void 0 : r.x) || (s == null ? void 0 : s.y) !== (r == null ? void 0 : r.y) || (s == null ? void 0 : s.elevation) !== (r == null ? void 0 : r.elevation);
  });
}
const jr = 22;
function Nr(e) {
  const t = [];
  for (const n of e) {
    const i = t.find((s) => s.every((r) => Math.hypot(n[0] - r[0], n[1] - r[1]) <= jr));
    i ? i.push(n) : t.push([n]);
  }
  return t;
}
const Sn = (e, t) => e[0] - t[0] || e[1] - t[1];
function gi(e) {
  return e.sort(Sn).filter((t, n) => n === 0 || Sn(t, e[n - 1]) !== 0);
}
function Dr(e) {
  const t = (i, s, r) => (s[0] - i[0]) * (r[1] - i[1]) - (s[1] - i[1]) * (r[0] - i[0]), n = (i) => {
    const s = [];
    for (const r of i) {
      for (; s.length > 1 && t(s[s.length - 2], s[s.length - 1], r) <= 0; ) s.pop();
      s.push(r);
    }
    return s.slice(0, -1);
  };
  return [...n(e), ...n([...e].reverse())];
}
function cs(e, t, { cluster: n = !0 } = {}) {
  const i = /* @__PURE__ */ new Map();
  for (const d of e) {
    if (!d.factionId || d.obscured || !Number.isFinite(d.x) || !Number.isFinite(d.y)) continue;
    const p = i.get(d.factionId) ?? [];
    p.push([Math.max(0, Math.min(100, d.x)), Math.max(0, Math.min(100, d.y))]), i.set(d.factionId, p);
  }
  const s = n ? 5 : 7, r = n ? 7 : 9, c = (d) => Math.round(Math.max(1, Math.min(99, d)) * 100) / 100, o = t.filter((d) => d.kind !== "minor").flatMap(({ id: d, name: p, color: m }) => {
    const h = gi(i.get(d) ?? []);
    return h.length ? (n ? Nr(h) : [h]).map((v) => {
      const C = gi(v.flatMap(([z, F]) => Array.from({ length: 12 }, (A, X) => {
        const N = X * Math.PI / 6;
        return [c(z + Math.cos(N) * s), c(F + Math.sin(N) * r)];
      }))), D = Dr(C);
      return { id: d, name: p, color: m, hull: D, members: v, bounds: Dt(D) };
    }) : [];
  });
  return o.map((d, p) => {
    const m = o.filter((X) => X !== d && cn(d.bounds, X.bounds)), h = m.length ? d.members.flatMap((X) => {
      let N = d.hull;
      for (const B of d.members)
        if (B !== X && (N = Yt(N, hi(X, B))), !N.length) return [];
      const H = Dt(N);
      let w = [N];
      for (const B of m) {
        if (!cn(H, B.bounds)) continue;
        const k = d.id < B.id || d.id === B.id && p < o.indexOf(B);
        if (w = w.flatMap((S) => {
          if (!cn(Dt(S), B.bounds)) return [S];
          const { outside: b, inside: _ } = Or(S, B.hull);
          let V = _;
          for (const j of B.members) {
            if (!V.length) break;
            Sn(X, j) !== 0 ? V = Yt(V, hi(X, j)) : k || (V = []);
          }
          return V.length ? V === _ ? [S] : [...b, V] : b;
        }), !w.length) return [];
      }
      return w;
    }) : [d.hull], v = $r(h), C = h.length ? Dt(h.flat()) : d.bounds, { id: D, name: z, color: F, members: A } = d;
    return {
      id: D,
      name: z,
      color: F,
      members: A,
      caps: h,
      edges: v,
      visible: h.length > 0,
      get fillPath() {
        return h.map((X) => "M" + X.join("L") + "Z").join("");
      },
      get edgePath() {
        return v.map(([X, N]) => `M${X}L${N}`).join("");
      },
      labelX: Math.max(12, Math.min(88, (C.left + C.right) / 2)),
      labelY: Math.max(3, C.top + 1)
    };
  });
}
function ls() {
  var e, t, n;
  try {
    const i = (t = (e = game.modules) == null ? void 0 : e.get) == null ? void 0 : t.call(e, "bounty-board");
    if ((i == null ? void 0 : i.active) === !1) return null;
    const s = i.api ?? ((n = game.scifiSuite) == null ? void 0 : n.bountyBoard);
    return typeof (s == null ? void 0 : s.getBountiesForScene) == "function" ? s : null;
  } catch {
    return null;
  }
}
function Gr(e) {
  const t = ls();
  if (!t || !Array.isArray(e == null ? void 0 : e.sceneIds)) return [];
  const n = /* @__PURE__ */ new Set(), i = [];
  try {
    for (const s of e.sceneIds)
      for (const r of t.getBountiesForScene(String(s)) ?? []) {
        const c = String((r == null ? void 0 : r.id) ?? "");
        !c || n.has(c) || (n.add(c), i.push({
          id: c,
          name: String(r.name || "Unknown target"),
          image: String(r.image || ""),
          status: String(r.status || ""),
          statusLabel: String(r.statusLabel || r.status || ""),
          reward: String(r.reward || ""),
          sceneId: String(r.sceneId || s)
        }));
      }
  } catch {
    return [];
  }
  return i;
}
function zr(e) {
  try {
    const t = ls();
    return typeof (t == null ? void 0 : t.openBounty) == "function" && t.openBounty(String(e)) !== !1;
  } catch {
    return !1;
  }
}
const ot = /* @__PURE__ */ new Map(), Br = 40, Hr = 192;
function Ur(e) {
  return new Promise((t, n) => {
    const i = new Image();
    i.onload = () => t(i), i.onerror = () => n(new Error("Image unavailable")), i.src = e;
  });
}
async function Vr(e) {
  if (!e) return null;
  try {
    const t = await Ur(e), n = Math.min(1, Hr / Math.max(t.naturalWidth || t.width, t.naturalHeight || t.height)), i = Math.max(2, Math.round((t.naturalWidth || t.width) * n)), s = Math.max(2, Math.round((t.naturalHeight || t.height) * n)), r = document.createElement("canvas");
    r.width = i, r.height = s;
    const c = r.getContext("2d", { willReadFrequently: !0 });
    if (!c) return null;
    c.drawImage(t, 0, 0, i, s);
    const o = c.getImageData(0, 0, i, s), d = c.createImageData(i, s), p = new Float32Array(i * s);
    for (let h = 0; h < p.length; h++) {
      const v = h * 4;
      p[h] = o.data[v] * 0.299 + o.data[v + 1] * 0.587 + o.data[v + 2] * 0.114;
    }
    const m = (h, v) => p[v * i + h];
    for (let h = 1; h < s - 1; h++)
      for (let v = 1; v < i - 1; v++) {
        const C = -m(v - 1, h - 1) + m(v + 1, h - 1) - 2 * m(v - 1, h) + 2 * m(v + 1, h) - m(v - 1, h + 1) + m(v + 1, h + 1), D = -m(v - 1, h - 1) - 2 * m(v, h - 1) - m(v + 1, h - 1) + m(v - 1, h + 1) + 2 * m(v, h + 1) + m(v + 1, h + 1), z = Math.hypot(C, D), F = Math.max(0, Math.min(235, (z - 34) * 2.1)), A = (h * i + v) * 4;
        d.data[A] = 104, d.data[A + 1] = 241, d.data[A + 2] = 255, d.data[A + 3] = F;
      }
    return c.clearRect(0, 0, i, s), c.putImageData(d, 0, 0), r.toDataURL("image/png");
  } catch {
    return null;
  }
}
function Yr(e, t = "") {
  const n = `${t}\0${e}`, i = ot.get(n);
  if (i)
    return ot.delete(n), ot.set(n, i), i;
  for (; ot.size >= Br; ) {
    const r = ot.keys().next().value;
    if (r === void 0) break;
    ot.delete(r);
  }
  const s = Vr(e);
  return ot.set(n, s), s;
}
function Xr({ root: e, stage: t, resolveItems: n, onOpen: i }) {
  const s = e.querySelector("[data-intel-layer]");
  if (!s) return null;
  const r = new AbortController(), c = r.signal, o = document.createElement("aside");
  o.className = "gmf-intel-callout", o.setAttribute("aria-label", "Bounty intel"), o.hidden = !0, o.innerHTML = `
    <span class="gmf-intel-callout__connector" aria-hidden="true"></span>
    <div class="gmf-intel-callout__stack" data-intel-list role="group" aria-label="Matching bounties"></div>`, s.append(o);
  let d = [], p = null, m = null, h = null, v = 0, C = 0;
  const D = () => {
    m && clearTimeout(m), m = null;
  }, z = () => {
    v++, h && clearTimeout(h), h = null, m = null, p = null, d = [], C++, o.hidden = !0, o.classList.remove("is-visible", "is-left");
  }, F = (w = 180) => {
    D(), v++, h && clearTimeout(h), h = null, m = setTimeout(z, w);
  }, A = () => {
    if (!p || o.hidden) return;
    const w = t.getBoundingClientRect(), B = p.getBoundingClientRect();
    o.style.setProperty("--gmf-intel-stack-height", `${Math.max(80, w.height - 72)}px`);
    const k = o.offsetWidth || 224, S = o.offsetHeight || 126, b = B.right - w.left + k + 24 > w.width, _ = b ? B.left - w.left - k - 18 : B.right - w.left + 18, V = Math.max(48, Math.min(w.height - S - 12, B.top - w.top + B.height / 2 - S / 2));
    o.classList.toggle("is-left", b), o.style.left = `${Math.max(8, _)}px`, o.style.top = `${V}px`;
  }, X = () => {
    const w = o.querySelector("[data-intel-list]");
    if (!w || !d.length) return z();
    w.replaceChildren();
    const B = ++C;
    d.forEach((k, S) => {
      const b = document.createElement("button");
      b.type = "button", b.className = "gmf-intel-callout__body", b.dataset.intelOpen = k.id, b.style.setProperty("--gmf-intel-index", String(S)), b.style.setProperty("--gmf-intel-delay", `${S * 55}ms`), b.innerHTML = `
        <span class="gmf-intel-callout__portrait"><img alt="" hidden /><i class="fa-solid fa-crosshairs"></i></span>
        <span class="gmf-intel-callout__copy"><small></small><strong></strong><span></span></span>`;
      const _ = b.querySelector("strong"), V = b.querySelector("small"), j = b.querySelector(".gmf-intel-callout__copy > span"), se = b.querySelector("img"), re = b.querySelector("i");
      _ && (_.textContent = k.name), V && (V.textContent = `BOUNTY // ${(k.statusLabel || "INTEL").toUpperCase()}`), j && (j.textContent = k.reward || ""), b.addEventListener("click", () => i(k.id), { signal: c }), k.image && se && (se.src = k.image, se.classList.add("is-css-fallback"), se.hidden = !1, re && (re.hidden = !0), se.onerror = () => {
        B === C && (se.hidden = !0, re && (re.hidden = !1));
      }, Yr(k.image, k.id).then((fe) => {
        !fe || B !== C || !b.isConnected || (se.classList.remove("is-css-fallback"), se.src = fe);
      })), w.append(b);
    }), A();
  }, N = async (w) => {
    D(), p = w;
    const B = ++v;
    let k = [];
    try {
      k = await n(w.dataset.systemId ?? "");
    } catch {
    }
    if (!(B !== v || p !== w)) {
      if (!k.length) return z();
      d = k, o.hidden = !1, X(), requestAnimationFrame(() => {
        A(), o.classList.add("is-visible");
      });
    }
  }, H = (w) => {
    D(), v++, h && clearTimeout(h), h = setTimeout(() => {
      h = null, N(w);
    }, 90);
  };
  return e.querySelectorAll("[data-system-id]").forEach((w) => {
    w.addEventListener("pointerenter", () => H(w), { signal: c }), w.addEventListener("pointerleave", () => F(), { signal: c }), w.addEventListener("focus", () => H(w), { signal: c }), w.addEventListener("blur", () => F(), { signal: c }), w.addEventListener("pointerdown", () => z(), { signal: c });
  }), o.addEventListener("pointerenter", D, { signal: c }), o.addEventListener("pointerleave", () => F(), { signal: c }), o.addEventListener("click", (w) => w.stopPropagation(), { signal: c }), t.addEventListener("wheel", () => requestAnimationFrame(A), { signal: c }), window.addEventListener("resize", A, { signal: c }), {
    dispose() {
      v++, m && clearTimeout(m), h && clearTimeout(h), r.abort(), o.remove();
    }
  };
}
function Wr({ host: e }) {
  const t = document.createElement("aside");
  t.className = "gmf-location-callout", t.hidden = !0, t.innerHTML = `
    <span class="gmf-location-callout__connector" aria-hidden="true"></span>
    <strong data-location-name></strong>`, e.append(t);
  let n = null, i = { x: 0, y: 0, visible: !1 }, s = null;
  const r = () => {
    s && clearTimeout(s), s = null;
  }, c = () => {
    r(), n = null, t.hidden = !0, t.classList.remove("is-visible", "is-left");
  }, o = () => {
    if (!n || t.hidden || !i.visible) return;
    const m = t.offsetWidth || 180, h = t.offsetHeight || 24, v = i.x + m + 76 > e.clientWidth, C = v ? i.x - m - 64 : i.x + 64, D = Math.max(8, Math.min(e.clientHeight - h - 8, i.y - h / 2));
    t.classList.toggle("is-left", v), t.style.left = `${Math.max(8, C)}px`, t.style.top = `${D}px`;
  }, d = (m) => {
    r(), n = m;
    const h = t.querySelector("[data-location-name]");
    h && (h.textContent = m.missing ? "Missing linked scene" : m.accessible ? m.name : "Restricted location"), t.hidden = !1, o(), requestAnimationFrame(() => {
      o(), t.classList.add("is-visible");
    });
  }, p = (m = 180) => {
    r(), s = setTimeout(c, m);
  };
  return {
    show: d,
    scheduleHide: p,
    hide: c,
    setAnchor(m) {
      if (i = m, !m.visible) return p(40);
      o();
    },
    dispose() {
      c(), t.remove();
    }
  };
}
function Jr(e, t, n, i) {
  const s = n.querySelector("[data-ship-layer]"), r = n.querySelector(".gmf-map-stage");
  if (!s || !r) return Promise.resolve();
  const c = (s.parentElement ?? r).getBoundingClientRect(), o = (t.x - e.x) * c.width / 100, d = (t.y - e.y) * c.height / 100, p = Math.atan2(d, o) * 180 / Math.PI, m = document.createElement("div");
  if (m.className = "gmf-travel-ship", m.innerHTML = '<i class="fa-solid fa-rocket"></i>', m.style.left = `${e.x}%`, m.style.top = `${e.y}%`, m.style.setProperty("--gmf-ship-angle", `${p}deg`), s.replaceChildren(m), i && i.length > 2 && typeof m.animate == "function" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const h = [e, ...i.slice(1, -1), t], v = [];
    let C = 0;
    for (let D = 1; D < h.length; D++) {
      const z = h[D - 1], F = h[D], A = (F.x - z.x) * c.width, X = (F.y - z.y) * c.height, N = Math.hypot(A, X);
      if (!N) continue;
      const w = `translate(-50%, -50%) rotate(${Math.atan2(X, A) * 180 / Math.PI}deg)`;
      v.push({ left: `${z.x}%`, top: `${z.y}%`, transform: w, offset: C }), C += N, v.push({ left: `${F.x}%`, top: `${F.y}%`, transform: w, offset: C });
    }
    if (C > 0) {
      for (const z of v) z.offset /= C;
      return m.animate(v, { duration: Ut, fill: "forwards", easing: "linear" }).finished.then(() => m.remove(), () => m.remove());
    }
  }
  return new Promise((h) => {
    let v = !1;
    const C = () => {
      v || (v = !0, m.removeEventListener("transitionend", C), m.classList.add("is-arrived"), globalThis.setTimeout(() => {
        m.remove(), h();
      }, 260));
    };
    m.addEventListener("transitionend", C, { once: !0 }), requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        m.style.left = `${t.x}%`, m.style.top = `${t.y}%`;
      });
    }), globalThis.setTimeout(C, Ut);
  });
}
function Zr(e) {
  return e === "debris" ? "#a4bfce" : "#b3a08d";
}
function Kr(e) {
  const { belt: t } = e;
  if (!t) return [];
  let n = 0;
  for (const c of e.id) n = Math.imul(n, 31) + c.charCodeAt(0) >>> 0;
  const i = () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0, n / 4294967296), s = Math.max(0.1, e.radius - t.width / 2), r = e.radius + t.width / 2;
  return Array.from({ length: t.density }, (c, o) => {
    const d = (o + i()) / t.density * Math.PI * 2, p = s + i() * (r - s);
    return {
      x: p * Math.cos(d),
      y: p * Math.sin(d),
      height: (i() - 0.5) * Math.min(1.5, t.width * 0.25),
      size: 0.1 + i() * 0.27,
      angle: i() * Math.PI * 2
    };
  });
}
function Qr(e, t, n, i = ji()) {
  const s = e.querySelector(".gmf-orbits"), r = s ? t.rings.map((H) => {
    const w = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    w.setAttribute("vector-effect", "non-scaling-stroke"), s.append(w);
    let B;
    return H.belt && (B = document.createElementNS("http://www.w3.org/2000/svg", "path"), B.setAttribute("class", "gmf-orbit-belt"), B.setAttribute("fill", Zr(H.belt.kind)), B.setAttribute("d", Kr(H).map(
      ({ x: k, y: S, size: b }) => `M${k - b},${S}a${b},${b} 0 1 0 ${2 * b},0a${b},${b} 0 1 0 ${-2 * b},0Z`
    ).join("")), s.append(B)), { ...H, ellipse: w, beltPath: B };
  }) : [], c = Array.from(e.querySelectorAll(".gmf-system[data-system-id]")), o = Array.from(e.querySelectorAll("[data-route-from][data-route-to]")), d = new Map(o.filter((H) => H.tagName.toLowerCase() === "polyline").map((H) => [H, (H.getAttribute("points") ?? "").trim().split(/\s+/).slice(1, -1).join(" ")])), p = e.querySelector("[data-route-preview]"), m = Array.from(e.querySelectorAll("[data-territory-faction]")), h = Array.from(e.querySelectorAll("[data-territory-label]")), v = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  let C = Ri, D = null, z, F = /* @__PURE__ */ new Map();
  const A = (H = Ue()) => t.positions(C, i.time(H), !v.matches, z);
  function X() {
    const H = Ue(), w = i.time(H), B = !v.matches, k = A(H), S = fn(1, C);
    for (const b of c) {
      const _ = k.get(b.dataset.systemId);
      if (!_) continue;
      const V = `${Number(_.x.toFixed(5))}%`, j = `${Number(_.y.toFixed(5))}%`;
      b.style.left !== V && (b.style.left = V), b.style.top !== j && (b.style.top = j);
    }
    if (p && p.dataset.start && p.dataset.end) {
      const b = k.get(p.dataset.start), _ = k.get(p.dataset.end);
      if (b && _) {
        const V = `${b.x},${b.y} ${p.dataset.bends} ${_.x},${_.y}`;
        p.getAttribute("points") !== V && p.setAttribute("points", V);
      }
    }
    for (const b of o) {
      const _ = k.get(b.dataset.routeFrom), V = k.get(b.dataset.routeTo);
      if (_ && V && d.has(b)) {
        const j = `${_.x},${_.y} ${d.get(b)} ${V.x},${V.y}`;
        b.getAttribute("points") !== j && b.setAttribute("points", j);
      } else _ && V && (nt(b, "x1", _.x), nt(b, "y1", _.y), nt(b, "x2", V.x), nt(b, "y2", V.y));
    }
    for (const { centerId: b, radius: _, ellipse: V, belt: j, beltPath: se } of r) {
      const re = k.get(b), fe = fn(_, C);
      if (nt(V, "cx", re.x), nt(V, "cy", re.y), nt(V, "rx", fe.x), nt(V, "ry", fe.y), j && se) {
        const me = Qt(j, w, B), ge = `translate(${re.x} ${re.y}) scale(${S.x} ${S.y}) rotate(${me})`;
        se.getAttribute("transform") !== ge && se.setAttribute("transform", ge);
      }
    }
    if (n && m.length && Rr(n.members, F, k)) {
      F = k;
      const b = cs(n.members.map((_) => ({
        ..._,
        ...k.get(_.id)
      })), n.factions, { cluster: !1 });
      for (const _ of b) {
        const V = m.find((ge) => ge.dataset.territoryFaction === _.id), j = V == null ? void 0 : V.querySelector("[data-territory-fill]"), se = V == null ? void 0 : V.querySelector("[data-territory-edge]"), { fillPath: re, edgePath: fe } = _;
        (j == null ? void 0 : j.getAttribute("d")) !== re && (j == null || j.setAttribute("d", re)), (se == null ? void 0 : se.getAttribute("d")) !== fe && (se == null || se.setAttribute("d", fe));
        const me = h.find((ge) => ge.dataset.territoryLabel === _.id);
        me && (me.hidden = !_.visible, me.style.left = `${_.labelX}%`, me.style.top = `${_.labelY}%`);
      }
    }
  }
  function N() {
    D !== null && cancelAnimationFrame(D), D = null, e.isConnected && (X(), (t.animated || s && t.spinningBelts) && !v.matches && !i.paused && (D = requestAnimationFrame(N)));
  }
  return v.addEventListener("change", N), {
    get aspect() {
      return C;
    },
    get motion() {
      return !v.matches;
    },
    refresh: N,
    setAspect(H) {
      Number.isFinite(H) && H > 0 && (C = H), N();
    },
    previewDrag(H, w) {
      z = { id: H, point: w }, X();
    },
    finishDrag(H, w) {
      var b;
      const B = (b = t.attachments.get(H)) == null ? void 0 : b.attachment, k = B && A().get(B.centerId);
      if (!B || !k) return;
      const S = Di(w, k, C);
      return z = { id: H, point: w, angle: S }, { centerId: B.centerId, orbitId: B.orbitId, angle: S };
    },
    cancelDrag() {
      z = void 0, X();
    },
    position(H, w) {
      return t.attachments.has(H) ? A(w).get(H) : void 0;
    },
    dispose() {
      D !== null && cancelAnimationFrame(D), v.removeEventListener("change", N);
    }
  };
}
function nt(e, t, n) {
  const i = String(n);
  e.getAttribute(t) !== i && e.setAttribute(t, i);
}
function ea(e, t, n = Ue) {
  const i = e.querySelector("[data-orbit-editor]");
  if (!i) return;
  const s = i.querySelector("[data-orbit-rows]"), r = i.querySelector("[data-orbit-row-template]"), c = i.querySelector("[data-orbit-attachment]"), o = i.querySelector("[data-orbit-placement]"), d = i.querySelector("[data-orbit-angle]"), p = i.querySelector("[data-orbit-motion]"), m = i.querySelector("[data-orbit-speed]"), h = i.querySelector("[data-orbit-period]"), v = t.orbits ?? [], C = new Map(v.map((A) => [A.id, A.belt]));
  function D(A, X = !1) {
    var se, re, fe, me;
    const N = r.content.firstElementChild.cloneNode(!0), H = N.querySelector("[data-orbit-radius]");
    N.dataset.orbitId = A.id, H.value = String(A.radius);
    const w = N.querySelector("[data-belt-kind]"), B = N.querySelector("[data-belt-fields]"), k = N.querySelector("[data-belt-width]"), S = N.querySelector("[data-belt-density]");
    w.value = ((se = A.belt) == null ? void 0 : se.kind) ?? "", k.value = String(((re = A.belt) == null ? void 0 : re.width) ?? 4), S.value = String(((fe = A.belt) == null ? void 0 : fe.density) ?? 96);
    const b = N.querySelector("[data-belt-motion]"), _ = N.querySelector("[data-belt-speed]"), V = N.querySelector("[data-belt-period]");
    (me = A.belt) != null && me.period && (b.value = A.belt.clockwise ? "clockwise" : "counterclockwise", V.value = String(A.belt.period));
    function j() {
      B.hidden = k.disabled = S.disabled = b.disabled = !w.value, _.hidden = b.value === "fixed", V.disabled = B.hidden || _.hidden;
    }
    w.addEventListener("change", j), b.addEventListener("change", j), j(), N.querySelector("[data-remove-orbit]").addEventListener("click", () => N.remove()), s.append(N), X && H.focus();
  }
  for (const A of v) D(A);
  i.querySelector("[data-add-orbit]").addEventListener("click", () => {
    D({ id: $e("orbit"), radius: Math.min(100, 15 + s.childElementCount * 10) }, !0);
  });
  const z = t.orbit;
  z && (d.value = String(z.angle), z.period && (p.value = z.clockwise ? "clockwise" : "counterclockwise", h.value = String(z.period)));
  function F() {
    o.hidden = !c.value;
    const A = e.querySelector('[name="elevation"]'), X = e.querySelector('[name="inclination"]');
    A && (A.disabled = !o.hidden), X && (X.disabled = o.hidden), d.disabled = o.hidden, m.hidden = p.value === "fixed", h.disabled = o.hidden || m.hidden;
  }
  return c.addEventListener("change", F), p.addEventListener("change", F), F(), () => {
    const A = Array.from(s.querySelectorAll("[data-orbit-row]"), (S) => {
      const b = S.querySelector("[data-belt-kind]").value, _ = {
        id: S.dataset.orbitId,
        radius: S.querySelector("[data-orbit-radius]").valueAsNumber
      };
      if (b === "asteroids" || b === "debris") {
        const V = S.querySelector("[data-belt-motion]").value, j = C.get(_.id), se = V === "fixed" ? 0 : S.querySelector("[data-belt-period]").valueAsNumber, re = V === "fixed" ? (j == null ? void 0 : j.clockwise) ?? !0 : V === "clockwise", me = (j == null ? void 0 : j.period) === se && j.clockwise === re ? j.epoch : n();
        _.belt = {
          kind: b,
          period: se,
          clockwise: re,
          epoch: me,
          width: S.querySelector("[data-belt-width]").valueAsNumber,
          density: S.querySelector("[data-belt-density]").valueAsNumber,
          angle: j ? Qt(j, me) : 0
        };
      }
      return _;
    }), N = A.length !== v.length || A.some((S, b) => {
      var _, V, j, se, re, fe, me, ge, we, Fe;
      return S.id !== v[b].id || S.radius !== v[b].radius || ((_ = S.belt) == null ? void 0 : _.kind) !== ((V = v[b].belt) == null ? void 0 : V.kind) || ((j = S.belt) == null ? void 0 : j.width) !== ((se = v[b].belt) == null ? void 0 : se.width) || ((re = S.belt) == null ? void 0 : re.density) !== ((fe = v[b].belt) == null ? void 0 : fe.density) || ((me = S.belt) == null ? void 0 : me.period) !== ((ge = v[b].belt) == null ? void 0 : ge.period) || ((we = S.belt) == null ? void 0 : we.clockwise) !== ((Fe = v[b].belt) == null ? void 0 : Fe.clockwise);
    }) ? { orbits: A } : {};
    if (!c.value) return z ? { ...N, orbit: null } : N;
    const [H, w] = JSON.parse(c.value), B = {
      centerId: H,
      orbitId: w,
      angle: Number(d.value),
      period: m.hidden ? 0 : Number(h.value),
      clockwise: m.hidden ? (z == null ? void 0 : z.clockwise) ?? !0 : p.value === "clockwise"
    };
    return z && Object.entries(B).every(([S, b]) => z[S] === b) ? N : { ...N, orbit: { ...B, epoch: n() } };
  };
}
const ta = 8e4, ds = 3e4;
class na {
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
      let s = 2 * i + 1;
      if (s + 1 < this.items.length && this.items[s + 1].cost < this.items[s].cost && s++, n.cost <= this.items[s].cost) break;
      this.items[i] = this.items[s], i = s;
    }
    return this.items[i] = n, t;
  }
}
function ia(e, t, n, i) {
  if (!yt(e, n) || !yt(t, n)) return null;
  const s = Ie(e), r = Ie(t), c = /* @__PURE__ */ new Map([[s, 0]]), o = /* @__PURE__ */ new Map(), d = new na();
  d.push({ hex: e, key: s, cost: 0 });
  for (let p = 0; d.items.length && p < ta; p++) {
    const m = d.pop();
    if (m.cost === c.get(m.key)) {
      if (m.key === r) {
        const h = [m.hex];
        let v = o.get(m.key);
        for (; v; )
          h.push(v.hex), v = o.get(v.key);
        return h.reverse();
      }
      for (const h of fr(m.hex)) {
        if (!yt(h, n)) continue;
        const v = Ie(h), C = m.cost + i(v);
        !Number.isFinite(C) || C >= (c.get(v) ?? 1 / 0) || (c.set(v, C), o.set(v, m), d.push({ hex: h, key: v, cost: C }));
      }
    }
  }
  return null;
}
const us = { minutes: 1 / 60, hours: 1, days: 24 };
function fs(e, t) {
  return t && (e == null ? void 0 : e.visibility) !== "players" ? void 0 : e;
}
function ms(e, t, n) {
  return {
    fuel: e * t.fuelRate * ((n == null ? void 0 : n.fuelMultiplier) ?? 1) + ((n == null ? void 0 : n.extraFuel) ?? 0),
    hours: e / t.speed * us[t.timeUnit] * ((n == null ? void 0 : n.timeMultiplier) ?? 1) + ((n == null ? void 0 : n.extraHours) ?? 0)
  };
}
function sa(e, t, n, i, { player: s, onUnavailable: r } = {}) {
  let c = 0, o = 0;
  if (!e.length || e.length > ds + 1) return null;
  for (let m = 0; m < e.length; m++) {
    if (!yt(e[m], t.grid)) return null;
    if (!m) continue;
    if (zi(e[m - 1], e[m]) !== 1) return null;
    const h = fs(t.sectors[Ie(e[m])], s);
    if (h != null && h.blocked)
      return r == null || r("This course crosses a blocked sector."), null;
    const v = ms(t.grid.distance, n, h);
    c += v.fuel, o += v.hours;
  }
  (i == null ? void 0 : i.calculation) === "modified" && (c *= i.fuelMultiplier, o *= i.timeMultiplier);
  const d = e.length - 1, p = d * t.grid.distance;
  return [c, o, p].every((m) => Number.isFinite(m) && m >= 0) ? { fuel: c, hours: o, steps: d, distance: p } : null;
}
function qt(e) {
  const t = (s) => new Intl.NumberFormat(void 0, { maximumSignificantDigits: 7 }).format(s), n = e.hex ? `${t(e.steps)} ${e.steps === 1 ? "sector" : "sectors"} · ` : "", i = e.hours === null ? e.travelTime || "Unknown time" : `${t(e.hours / us[e.timeUnit])} ${e.timeUnit}`;
  return `${n}${t(e.fuel)} ${e.fuelLabel} · ${i}`;
}
function ps(e, t, n) {
  return e.fromSystemId === t && e.toSystemId === n || e.toSystemId === t && e.fromSystemId === n;
}
function ra(e, t) {
  return t ? Ht(t).positions(e.navigation.grid.aspect, 0, !1) : /* @__PURE__ */ new Map();
}
function In(e, t, n, i = !1) {
  return [{ x: t.x, y: t.y }, ...i ? [...e.waypoints].reverse() : e.waypoints, { x: n.x, y: n.y }];
}
function Pt(e, t, n, i, s = {}) {
  var k;
  function r(S) {
    var b;
    return (b = s.onUnavailable) == null || b.call(s, S), null;
  }
  if (!t || !n || t.id === n.id) return null;
  const c = e.navigation, o = c.grid, d = i.routeId ? e.routes.find((S) => S.id === i.routeId && ps(S, t.id, n.id) && (!s.player || S.visibility === "players")) : void 0;
  if (i.routeId && !d || !d && (!o.enabled || c.mode === "classic"))
    return r("No saved route is available for this journey.");
  const p = (d == null ? void 0 : d.calculation) === "manual";
  if (!o.enabled && !p) return r("Enable grid features to calculate travel costs.");
  const m = c.profiles.find((S) => S.id === ((d == null ? void 0 : d.profileId) ?? i.profileId ?? "default"));
  if (!m && !p) return r("The selected ship profile is missing.");
  const h = m ?? c.profiles[0], v = {
    manual: p,
    hex: o.enabled,
    fuelLabel: p ? "fuel" : h.fuelLabel,
    timeUnit: h.timeUnit,
    distanceUnit: o.unit,
    routeType: (d == null ? void 0 : d.type) ?? "Hex course",
    travelTime: p ? d.travelTime : ""
  };
  if (!o.enabled)
    return {
      ...v,
      path: [],
      points: In(d, t, n, d.fromSystemId !== t.id),
      steps: 0,
      distance: 0,
      fuel: d.fuelCost,
      hours: null
    };
  const C = ra(e, s.objects), D = C.get(t.id) ?? { x: t.x, y: t.y }, z = C.get(n.id) ?? { x: n.x, y: n.y }, F = i.waypoints ?? [];
  if (!Array.isArray(F) || F.length > tn || F.some((S) => !S || !Number.isFinite(S.x) || !Number.isFinite(S.y) || !_t(S))) return null;
  const A = d ? In(d, D, z, d.fromSystemId !== t.id) : [D, ...F.map(({ x: S, y: b }) => ({ x: S, y: b })), z], X = A.map((S) => kt({ x: Math.max(0, Math.min(100, S.x)), y: Math.max(0, Math.min(100, S.y)) }, o)), N = !!d || !i.strategy || i.strategy === "direct", H = ((k = s.approvedPath) == null ? void 0 : k.slice()) ?? [];
  if (!s.approvedPath)
    if (N) H.push(...ur(X));
    else {
      if (!["shortest", "fuel", "fastest"].includes(i.strategy)) return null;
      H.push(X[0]);
      const S = (b) => {
        const _ = fs(c.sectors[b], s.player);
        if (_ != null && _.blocked) return 1 / 0;
        const V = ms(o.distance, h, _);
        return i.strategy === "fuel" ? V.fuel : i.strategy === "fastest" ? V.hours : 1;
      };
      for (let b = 1; b < X.length; b++) {
        const _ = ia(X[b - 1], X[b], o, S);
        if (!_ || H.length + _.length - 1 > ds + 1) return null;
        H.push(..._.slice(1));
      }
    }
  if (!H.length || Ie(H[0]) !== Ie(X[0]) || Ie(H.at(-1)) !== Ie(X.at(-1))) return null;
  const w = sa(H, c, h, d, s);
  if (!w) return null;
  const B = [D];
  if (N) B.push(...A.slice(1));
  else {
    let S = 0;
    for (let b = 1; b < X.length; b++) {
      for (; S < H.length && Ie(H[S]) !== Ie(X[b]); )
        S++, S < H.length && Ie(H[S]) !== Ie(X[b]) && B.push(St(H[S], o));
      if (S === H.length) return null;
      B.push(A[b]);
    }
  }
  return {
    ...v,
    ...w,
    path: H,
    points: B,
    fuel: p ? d.fuelCost : w.fuel,
    hours: p ? null : w.hours
  };
}
function aa(e, t, n, i) {
  var h;
  if ((h = e.currentLocation) != null && h.encounter) return null;
  const s = t ? e.systems.find((v) => v.id === t) : null;
  if (t && (!s || e.currentLocation.systemId !== t)) return null;
  const r = s ?? e, c = (s == null ? void 0 : s.objects) ?? e.systems, o = c.find((v) => v.id === (s ? e.currentLocation.objectId : e.currentSystemId)), d = c.find((v) => v.id === n);
  if (!o || !d || o.id === d.id) return null;
  const p = (v) => (s ? Ot(s, v) : v.visibility) === "players";
  if (i && (e.visibility !== "players" || s && s.visibility !== "players" || !p(o) || !p(d))) return null;
  const m = s ? c.filter((v) => !i || p(v)) : void 0;
  return { owner: r, from: o, to: d, objects: m, player: i };
}
function ht(e) {
  return JSON.stringify([
    e.path.map(Ie),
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
function rt(e, t = "") {
  return e.map(([n, i]) => `<option value="${Le(n)}"${n === t ? " selected" : ""}>${Le(i)}</option>`).join("");
}
function oa(e, t = "default") {
  return rt(e.map((n) => [n.id, n.name]), t);
}
function ke(e, t, n, i = "text", s = "") {
  return `<label>${t}<input type="${i}" name="${e}" value="${Le(n)}" ${s}></label>`;
}
function ln(e, t, n) {
  return `<label><input type="checkbox" name="${e}"${n ? " checked" : ""}> ${t}</label>`;
}
function ca(e) {
  return e ? new Promise((t) => {
    const n = new Image(), i = globalThis.setTimeout(() => s(wt), 3e3);
    function s(r) {
      globalThis.clearTimeout(i), n.onload = n.onerror = null, t(r);
    }
    n.onload = () => s(n.naturalWidth / n.naturalHeight || wt), n.onerror = () => s(wt), n.src = e;
  }) : Promise.resolve(wt);
}
function la(e, t, n) {
  var C, D, z;
  const i = e.querySelector("[data-navigation-settings]");
  if (!i) return;
  const s = Je(t.navigation), { grid: r } = s, c = r.enabled || n && ((D = (C = t.navigation) == null ? void 0 : C.grid) == null ? void 0 : D.enabled) == null;
  i.innerHTML = `<details class="gmf-navigation-settings">
    <summary>Navigation</summary>
    ${ln("hex-enabled", "Enable grid features", c)}
    <fieldset class="gmf-grid-options" aria-label="Grid settings" data-grid-options>
    <div class="gmf-panel-create__grid">
      ${ke("hex-columns", "Columns", r.columns ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
      ${ke("hex-rows", "Rows", r.rows ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
    </div>
    <p class="gmf-empty-copy">Set both numbers to centre the grid. Hexes outside it appear fainter.</p>
    <div class="gmf-panel-create__grid">
      <label>Orientation<select name="hex-orientation">${rt([["flat", "Flat-top"], ["point", "Point-top"]], r.orientation)}</select></label>
    </div>
    <details><summary>Fine-tune grid placement</summary>
    <p class="gmf-empty-copy">Clear Columns and Rows to set the size and position by hand.</p>
    <div class="gmf-panel-create__grid">
      ${ke("hex-size", "Hex radius (% of map height)", Math.max(1, r.size), "number", 'min="1" max="50" step="any" required')}
      ${ke("hex-originX", "Start from left (%)", r.originX, "number", 'min="-100" max="100" step="any" required')}
      ${ke("hex-originY", "Start from top (%)", r.originY, "number", 'min="-100" max="100" step="any" required')}
      ${ke("hex-aspect", "Map proportions (width ÷ height)", r.reference ? r.aspect : "", "number", 'min="0.1" max="10" step="any" placeholder="Use background"')}
    </div></details>
    <div class="gmf-panel-create__grid">
      ${ke("hex-color", "Grid colour", r.color, "color")}
      ${ke("hex-opacity", "Line opacity (0–1)", r.opacity, "number", 'min="0" max="1" step="any" required')}
      ${ke("hex-distance", "Distance per hex", r.distance, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
      ${ke("hex-unit", "Distance unit", r.unit, "text", 'maxlength="32" required')}
      <label>Faction territories<select name="hex-territory">${rt([["automatic", "Automatic"], ["hex", "Painted sectors"]], s.territory)}</select></label>
    </div>
    ${ln("hex-playersShow", "Players can show or hide the grid", r.playersShow)}
    ${ln("hex-snap", "Centre markers on hexes", r.snap)}
    <details><summary>Ship speeds and fuel</summary>
      <div data-hex-profiles></div>
      <button type="button" data-hex-profile-add>Add ship profile</button>
    </details>
    </fieldset>
  </details>`;
  const o = (F) => i.querySelector(`[name="hex-${F}"]`);
  function d() {
    const F = !!(o("columns").value || o("rows").value);
    o("columns").required = o("rows").required = F;
    for (const A of ["size", "originX", "originY"]) o(A).disabled = F;
  }
  const p = i.querySelector("[data-grid-options]");
  function m() {
    p.hidden = p.disabled = !o("enabled").checked;
  }
  o("enabled").addEventListener("change", m), m(), o("columns").addEventListener("input", d), o("rows").addEventListener("input", d), d();
  const h = i.querySelector("[data-hex-profiles]");
  function v(F) {
    var X;
    const A = document.createElement("fieldset");
    A.dataset.profileId = F.id, A.className = "gmf-nav-profile", A.innerHTML = `<legend>${F.id === "default" ? "Default profile" : "Ship profile"}</legend>
      <div class="gmf-panel-create__grid">
        ${ke("profile-name", "Name", F.name, "text", 'maxlength="100" required')}
        ${ke("profile-fuelRate", "Fuel per distance unit", F.fuelRate, "number", 'min="0" max="1000000000000" step="any" required')}
        ${ke("profile-fuelLabel", "Fuel label", F.fuelLabel, "text", 'maxlength="32" required')}
        ${ke("profile-speed", "Distance per minute, hour or day", F.speed, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
        <label>Time unit<select name="profile-timeUnit">${rt([["minutes", "Minutes"], ["hours", "Hours"], ["days", "Days"]], F.timeUnit)}</select></label>
      </div>${F.id === "default" ? "" : '<button type="button" data-profile-remove>Remove profile</button>'}`, (X = A.querySelector("[data-profile-remove]")) == null || X.addEventListener("click", () => A.remove()), h.append(A);
  }
  return s.profiles.forEach(v), (z = i.querySelector("[data-hex-profile-add]")) == null || z.addEventListener("click", () => {
    h.childElementCount >= 64 || v({ id: crypto.randomUUID(), name: "Ship", speed: 1, fuelRate: 1, fuelLabel: "fuel", timeUnit: "hours" });
  }), async (F) => {
    const A = (S) => F[`hex-${S}`], X = A("enabled") === "on";
    function N(S, b) {
      for (const _ of Object.keys(F)) (_.startsWith("hex-") || _.startsWith("profile-")) && delete F[_];
      return Object.assign(F, { navigation: S, confirmedGridGeometry: b }), !0;
    }
    if (!X) return N({ ...s, grid: { ...r, enabled: !1 } });
    const H = A("aspect") || await ca(F.backgroundImage), w = Array.from(h.querySelectorAll("[data-profile-id]"), (S) => ({
      id: S.dataset.profileId,
      ...Object.fromEntries(Array.from(
        S.querySelectorAll("[name]"),
        (b) => [b.name.slice(8), b.value]
      ))
    })), B = Je({
      mode: s.mode,
      territory: A("territory"),
      profiles: w,
      grid: {
        columns: A("columns"),
        rows: A("rows"),
        enabled: X,
        aspect: H,
        reference: !!A("aspect") || X,
        orientation: A("orientation"),
        size: A("size"),
        originX: A("originX"),
        originY: A("originY"),
        color: A("color"),
        opacity: A("opacity"),
        distance: A("distance"),
        unit: A("unit"),
        snap: A("snap") === "on",
        playersShow: A("playersShow") === "on"
      }
    });
    A("columns") || Object.assign(B.grid, { columns: null, rows: null });
    let k;
    if (Bt(s, B)) {
      if (!await Dialog.confirm({
        title: "Clear edited sectors?",
        content: "<p>Changing the grid will clear all sector edits, including faction control. Your waypoints will stay in place.</p>"
      })) return !1;
      k = Ze(r);
    }
    return N(B, k);
  };
}
function xt(e) {
  const t = e.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (t.length > tn) return null;
  const n = t.map((s) => s.split(","));
  if (n.some((s) => s.length !== 2)) return null;
  const i = Ln(n.map(([s, r]) => ({ x: s, y: r })));
  return i.length === t.length ? i : null;
}
function da(e, t, n, i, s = 8) {
  let r, c = s ** 2;
  for (let o = 0; o < e.length - 1; o++) {
    const d = e[o], p = e[o + 1], m = (p.x - d.x) * n / 100, h = (p.y - d.y) * i / 100, v = m * m + h * h;
    if (!v) continue;
    const C = (t.x - d.x) * n / 100, D = (t.y - d.y) * i / 100, z = Math.max(0, Math.min(1, (C * m + D * h) / v)), F = (C - z * m) ** 2 + (D - z * h) ** 2;
    F >= c || (c = F, r = { index: o, x: d.x + z * (p.x - d.x), y: d.y + z * (p.y - d.y) });
  }
  return r;
}
function ua(e, t, n, i, s, r) {
  const c = e.querySelector("[data-route-navigation]");
  if (!c || !n) return;
  const o = pn(t), d = n.navigation.profiles, p = !d.some((k) => k.id === o.profileId);
  c.innerHTML = `<details class="gmf-navigation-settings" open>
    <summary>Waypoints and travel costs</summary>
    <p class="gmf-empty-copy">Click the gold route line to insert a stop. Drag a numbered stop to move it or right-click to remove it.</p>
    <label>Waypoints<textarea class="gmf-waypoint-coordinates" name="routeWaypoints" rows="3" wrap="off" placeholder="25,40&#10;60,75">${o.waypoints.map((k) => `${k.x},${k.y}`).join(`
`)}</textarea></label>
    <p class="gmf-empty-copy">One X,Y pair per line. 25,40 means 25% from the left and 40% from the top of the map.</p>
    <div class="gmf-panel-create__grid">
      <label>Travel costs<select name="calculation">${rt([["manual", "Set by GM"], ["calculated", "Use ship rates"], ["modified", "Adjust ship rates"]], o.calculation)}</select></label>
      <label>Ship<select name="profileId">${p ? rt([[o.profileId, "Missing profile"]], o.profileId) : ""}${oa(d, o.profileId)}</select></label>
      ${ke("fuelMultiplier", "Fuel ×", o.fuelMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
      ${ke("timeMultiplier", "Time ×", o.timeMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
    </div>
    <output data-route-estimate></output>
  </details>`;
  const m = c.querySelector("[data-route-estimate]"), h = r.querySelector("[data-route-preview]"), v = r.querySelector(".gmf-map-viewport"), C = c.querySelector("textarea");
  let D;
  function z(k = D, S = !1) {
    D = k;
    const _ = C.value.split(`
`).flatMap((fe, me) => fe.trim() ? [me] : []), V = k === void 0 ? void 0 : _[k];
    if (V === void 0) {
      C.removeAttribute("data-highlight-stop");
      return;
    }
    const j = getComputedStyle(C), se = parseFloat(j.lineHeight), re = parseFloat(j.paddingTop) + V * se;
    S && (re < C.scrollTop ? C.scrollTop = re : re + se > C.scrollTop + C.clientHeight && (C.scrollTop = re + se - C.clientHeight)), C.style.setProperty("--gmf-stop-top", `${re - C.scrollTop}px`), C.style.setProperty("--gmf-stop-bottom", `${re + se - C.scrollTop}px`), C.setAttribute("data-highlight-stop", String(k + 1));
  }
  C.addEventListener("scroll", () => z());
  function F() {
    D = void 0, z();
  }
  const A = [];
  function X(k) {
    C.value = k.map((S) => S.x + "," + S.y).join(`
`), C.dispatchEvent(new Event("input", { bubbles: !0 }));
  }
  function N(k) {
    if (v) {
      for (; A.length > k.length; ) A.pop().remove();
      D !== void 0 && D >= k.length && F(), k.forEach((S, b) => {
        if (!A[b]) {
          const _ = document.createElement("button");
          _.type = "button", _.className = "gmf-waypoint", _.textContent = String(b + 1), _.onpointerenter = () => z(b, !0), _.onpointerleave = F, _.onfocus = () => z(b, !0), _.onblur = F, _.title = `Stop ${b + 1} · Drag to move, right-click to remove`;
          const V = () => {
            const j = xt(C.value);
            j && (F(), j.splice(b, 1), X(j));
          };
          _.oncontextmenu = (j) => {
            j.preventDefault(), j.stopPropagation(), V();
          }, _.onkeydown = (j) => {
            j.key === "Delete" && (j.preventDefault(), V());
          }, _.onpointerdown = (j) => {
            if (j.stopPropagation(), j.button !== 0 || !j.isPrimary) return;
            j.preventDefault();
            const se = xt(C.value);
            if (!se) return;
            const re = se[b], fe = v.getBoundingClientRect(), me = (ge) => Number(Math.max(0, Math.min(100, ge)).toFixed(3));
            _.setPointerCapture(j.pointerId), _.onpointermove = (ge) => {
              ge.pointerId === j.pointerId && (se[b] = {
                x: me(re.x + 100 * (ge.clientX - j.clientX) / fe.width),
                y: me(re.y + 100 * (ge.clientY - j.clientY) / fe.height)
              }, X(se));
            }, _.onlostpointercapture = () => {
              _.onpointermove = null;
            }, _.onpointercancel = () => {
              se[b] = re, X(se);
            };
          }, _.style.setProperty("--gmf-inverse-zoom", String(1 / (Number(v.dataset.gmfZoom) || 1))), v.append(_), A.push(_);
        }
        A[b].style.left = S.x + "%", A[b].style.top = S.y + "%";
      });
    }
  }
  function H(k) {
    if (!v || k.target.closest(".gmf-waypoint")) return;
    const S = v.getBoundingClientRect(), b = { x: 100 * (k.clientX - S.left) / S.width, y: 100 * (k.clientY - S.top) / S.height };
    if (b.x < 0 || b.x > 100 || b.y < 0 || b.y > 100) return;
    const _ = h ? Array.from(h.points) : [];
    return da(_, b, S.width, S.height);
  }
  v == null || v.addEventListener("pointerdown", (k) => {
    k.button !== 0 || !k.isPrimary || !H(k) || (k.preventDefault(), k.stopImmediatePropagation());
  }, !0), v == null || v.addEventListener("click", (k) => {
    const S = H(k);
    if (k.button !== 0 || !S) return;
    k.stopImmediatePropagation();
    const b = xt(C.value);
    if (!b || b.length >= tn) {
      m.textContent = "Check your coordinates. A route can have up to 32 stops.";
      return;
    }
    const { x: _, y: V } = S;
    b.splice(S.index, 0, { x: Number(_.toFixed(3)), y: Number(V.toFixed(3)) }), X(b);
  }, !0), v == null || v.addEventListener("dblclick", (k) => {
    H(k) && k.stopImmediatePropagation();
  }, !0);
  let w = "";
  function B() {
    const k = Object.fromEntries(new FormData(e));
    h && (h.removeAttribute("points"), delete h.dataset.start);
    for (const re of ["profileId", "fuelMultiplier", "timeMultiplier"]) {
      const fe = c.querySelector(`[name="${re}"]`).closest("label");
      fe.hidden = re === "profileId" ? k.calculation === "manual" : k.calculation !== "modified";
    }
    const S = xt(String(k.routeWaypoints ?? ""));
    if (N(S ?? []), z(), !S) {
      m.textContent = "Enter up to 32 waypoint pairs between 0 and 100.";
      return;
    }
    const b = {
      ...pn({ ...k, waypoints: S }),
      id: "editing-route",
      fromSystemId: k.fromSystemId,
      toSystemId: k.toSystemId,
      visibility: "gm",
      type: k.type,
      fuelCost: Number(k.fuelCost),
      travelTime: k.travelTime
    }, _ = i.find((re) => re.id === b.fromSystemId), V = i.find((re) => re.id === b.toSystemId);
    h && _ && V && _ !== V && (h.dataset.start = _.id, h.dataset.end = V.id, h.dataset.bends = S.map((re) => re.x + "," + re.y).join(" "), h.setAttribute("points", `${_.x},${_.y} ${h.dataset.bends} ${V.x},${V.y}`));
    let j = "Travel is unavailable for this course.";
    const se = Pt({ ...n, routes: [b] }, _, V, { routeId: b.id }, {
      objects: s ? i : void 0,
      onUnavailable: (re) => {
        j = re;
      }
    });
    if (se) {
      const re = JSON.stringify([_.id, V.id]);
      re !== w && Be("plotRoute"), w = re;
    } else w = "";
    m.textContent = se ? `${qt(se)}${s && se.hex ? " · Estimates use saved orbit positions" : ""}` : !_ || !V || _ === V ? "Choose two different locations." : j;
  }
  e.addEventListener("input", B), B();
}
const fa = (e) => e.map(({ x: t, y: n }) => `${t},${n}`).join(" ");
let ma = 0;
function hs(e) {
  const t = new Map(e), n = [];
  for (const i of t.keys()) {
    const s = [i];
    let r = i;
    for (; t.has(r); ) {
      const c = t.get(r);
      if (t.delete(r), r = c, r === i) break;
      s.push(r);
    }
    n.push("M" + s.join("L") + "Z");
  }
  return n.join("");
}
function pa(e) {
  const { columns: t, rows: n, orientation: i } = e;
  if (!t || !n) return "M0 0H100V100H0Z";
  const s = i === "flat", r = [], c = (o, d) => {
    const p = dr(o, d, e), m = en(p, e).map(({ x: h, y: v }) => h.toFixed(7) + " " + v.toFixed(7));
    for (let h = 0; h < 6; h++) {
      const v = Gi[((s ? 6 : 5) - h) % 6], C = p.q + v.q, D = p.r + v.r, z = s ? C : C + Math.floor(D / 2), F = s ? D + Math.floor(C / 2) : D;
      (z < 0 || z >= t || F < 0 || F >= n) && r.push([m[h], m[(h + 1) % 6]]);
    }
  };
  for (let o = 0; o < t; o++)
    c(o, 0), n > 1 && c(o, n - 1);
  for (let o = 1; o < n - 1; o++)
    c(0, o), t > 1 && c(t - 1, o);
  return hs(r);
}
function ha(e, t, n, i, s, r, c) {
  const o = e.querySelector("[data-grid-extent]");
  !o || !i || !s || (o.setAttribute("x", String(-r * 100 / i)), o.setAttribute("y", String(-c * 100 / s)), o.setAttribute("width", String(t * 100 / i)), o.setAttribute("height", String(n * 100 / s)));
}
function ga(e) {
  const t = `gmf-hex-pattern-${++ma}`, n = e.orientation === "flat", i = e.size * (n ? 3 : Math.sqrt(3)) / e.aspect, s = e.size * (n ? Math.sqrt(3) : 3), r = { ...e, originX: 0, originY: 0 }, c = /* @__PURE__ */ new Map();
  for (let o = -2; o <= 3; o++)
    for (let d = -2; d <= 3; d++) {
      const p = en({ q: o, r: d }, r).map((m) => `${m.x.toFixed(7)},${m.y.toFixed(7)}`);
      p.forEach((m, h) => {
        const v = p[(h + 1) % 6];
        c.set([m, v].sort().join("/"), `M${m} L${v}`);
      });
    }
  return `<defs><pattern id="${t}" patternTransform="translate(${e.originX} ${e.originY})" width="${i}" height="${s}" patternUnits="userSpaceOnUse">
    <path d="${[...c.values()].join(" ")}" fill="none" stroke="${e.color}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
  </pattern></defs><g opacity="${e.opacity}" fill="url(#${t})">
    <rect data-grid-extent width="100" height="100" opacity=".75"/>
    <path d="${pa(e)}"/>
  </g>`;
}
function ya(e, t) {
  const { grid: n } = e.navigation, i = new Map(e.factions.map((d) => [d.id, d])), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), c = [];
  for (const [d, p] of Object.entries(t)) {
    const m = e.showTerritories && e.navigation.territory === "hex" ? i.get(p.factionId) : null;
    if (!m && !p.color && !p.blocked && !e.tool) continue;
    const v = en(Pn(d), n).map((C) => Math.round(C.x * 1e7) / 1e7 + "," + Math.round(C.y * 1e7) / 1e7);
    if (m) {
      let C = s.get(m.id);
      C || s.set(m.id, C = { faction: m, edges: /* @__PURE__ */ new Map() });
      for (let D = 0; D < v.length; D++) {
        const z = v[D], F = v[(D + 1) % 6], A = z < F ? z + "/" + F : F + "/" + z;
        C.edges.has(A) ? C.edges.delete(A) : C.edges.set(A, [z, F]);
      }
    }
    if (p.color) {
      let C = r.get(p.color);
      C || r.set(p.color, C = []), C.push("M" + v.join("L") + "Z");
    }
    if (p.blocked || e.tool === "sector") {
      const C = p.blocked ? "#ff7575" : "#a0c9d6";
      c.push(`<polygon points="${v.join(" ")}" fill="none"
        stroke="${C}" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
    }
  }
  const o = [];
  for (const { faction: d, edges: p } of s.values()) {
    const m = e.highlightedFactionId && e.highlightedFactionId !== d.id, h = Le(d.color), v = hs(p.values());
    o.push(`<path d="${v}" fill="${h}" opacity="${m ? 0.06 : 0.24}"/>`), c.push(`<path d="${v}" fill="none" stroke="${h}" opacity="${m ? 0.2 : 0.85}"
      stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
  }
  for (const [d, p] of r) o.push(`<path d="${p.join("")}" fill="${d}" fill-opacity="0.24"/>`);
  return o.join("") + c.join("");
}
const gs = [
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
function ba(e, t) {
  const n = game.macros.contents.map((s) => [s.uuid, s.folder ? s.folder.name + " / " + s.name : s.name]);
  n.sort((s, r) => s[1].localeCompare(r[1]));
  const i = !!t && !n.some(([s]) => s === t);
  return `<select data-document-picker="Macro" data-sector-value="${e}">
    ${rt([["", "None"], ...n, ["custom", "Other document…"]], i ? "custom" : t)}
    </select><input data-document-uuid="${e}" aria-label="Macro UUID" type="text"
      placeholder="Paste or drop a Macro UUID" value="${i ? Le(t) : ""}" ${i ? "required" : "hidden disabled"}>`;
}
function yi(e, t) {
  const n = bt();
  return gs.map(([i, s, r]) => {
    const c = e[i], o = `data-sector-value="${i}"`, d = r === "visibility" ? [["players", "Players"], ["gm", "GM only"]] : r === "faction" ? [["", "None"], ...t.map((m) => [m.id, m.name])] : r === "blocked" ? [["false", "Allowed"], ["true", "Blocked"]] : r === "macro" || r === "toggle" ? [["false", "Off"], ["true", "Enabled"]] : void 0, p = r === "Macro" ? ba(i, String(c)) : r === "color" ? `<span class="gmf-sector-colour">
          <input type="color" data-colour-picker value="${c || "#58d8ff"}" aria-label="Pick sector colour">
          <input type="text" ${o} value="${Le(c)}" placeholder="None" pattern="#[a-fA-F0-9]{6}" aria-label="Colour hex code">
          <button type="button" data-clear-colour title="Clear colour" aria-label="Clear colour"><i class="fa-solid fa-xmark"></i></button>
        </span>` : d ? `<select ${o}>${rt(d, String(c))}</select>` : r === "textarea" ? `<textarea ${o} rows="2">${Le(c)}</textarea>` : `<input ${o} type="${r ?? "text"}" value="${Le(c)}"
        ${r === "number" ? `min="0" max="${i === "encounterChance" ? 100 : 1e12}" step="any"` : ""}>`;
    return `<div class="gmf-sector-field"><label title="Include this property"><input type="checkbox" data-sector-include="${i}"${c !== n[i] ? " checked" : ""} aria-label="Apply ${s}"></label>
      <label>${s}${p}</label></div>`;
  }).join("");
}
function va(e, t) {
  var X;
  const n = e.querySelector(".gmf-hex-layer"), i = e.querySelector(".gmf-map-stage"), s = e.querySelector(".gmf-map-viewport");
  if (!n || !i || !s) return;
  const { navigation: r, tool: c } = t, { grid: o } = r, d = Xi(r, t.player);
  n.innerHTML = `${t.showGrid ? ga(o) : ""}${ya(t, d)}<g data-hex-highlight></g>`;
  const p = n.querySelector("[data-hex-highlight]"), m = e.querySelector("[data-hex-panel]"), h = e.querySelector("[data-hex-hover]"), v = /* @__PURE__ */ new Map();
  let C = "", D = null;
  function z(N) {
    const H = s.getBoundingClientRect();
    return { x: (N.clientX - H.left) / H.width * 100, y: (N.clientY - H.top) / H.height * 100 };
  }
  function F() {
    p.innerHTML = [...v.values()].map((N) => `<polygon class="gmf-hex-selected" points="${fa(en(N, o))}"/>`).join("");
  }
  if (m && c === "sector") {
    m.innerHTML = `<h3>Edit sectors</h3><p>Click or drag to select hexes. Shift adds to the selection. Uncheck a setting to clear it. For groups, only checked settings change. Drag with the middle mouse button to pan.</p>
      <output data-hex-result>Choose a hex.</output><form class="gmf-panel-create" data-sector-form>
        <div data-sector-fields>${yi(bt(), t.factions)}</div>
        <button type="submit" disabled>Apply changes</button>
        <button type="button" data-hex-reset disabled>Reset selected sectors</button>
      </form>`;
    const N = m.querySelector("form"), H = () => N.querySelector('[data-sector-value="color"]'), w = (S) => {
      H().value = S, H().dispatchEvent(new Event("input", { bubbles: !0 }));
    };
    N.addEventListener("click", (S) => {
      S.target.closest("[data-clear-colour]") && w("");
    }), N.addEventListener("change", (S) => {
      const b = S.target;
      if (!b.dataset.documentPicker) return;
      const _ = b.nextElementSibling;
      _.hidden = _.disabled = b.value !== "custom", _.required = !_.disabled, _.disabled || _.focus(), N.querySelector(`[data-sector-include="${b.dataset.sectorValue}"]`).checked = !0;
    }), N.addEventListener("dragover", (S) => {
      var b;
      (b = S.target.closest(".gmf-sector-field")) != null && b.querySelector("[data-document-picker]") && S.preventDefault();
    }), N.addEventListener("drop", (S) => {
      var V, j;
      const b = (V = S.target.closest(".gmf-sector-field")) == null ? void 0 : V.querySelector("[data-document-picker]");
      if (!b) return;
      S.preventDefault(), S.stopPropagation();
      let _;
      try {
        _ = JSON.parse(((j = S.dataTransfer) == null ? void 0 : j.getData("text/plain")) || "");
      } catch {
        return;
      }
      (_ == null ? void 0 : _.type) !== b.dataset.documentPicker || typeof _.uuid != "string" || !_.uuid || (b.value = Array.from(b.options).some((se) => se.value === _.uuid) ? _.uuid : "custom", b.nextElementSibling.value = _.uuid, b.dispatchEvent(new Event("change", { bubbles: !0 })));
    }), N.addEventListener("input", (S) => {
      const b = S.target;
      if (b.hasAttribute("data-colour-picker")) return w(b.value);
      const _ = b.dataset.sectorValue || b.dataset.documentUuid;
      _ === "color" && (N.querySelector("[data-colour-picker]").value = /^#[a-f0-9]{6}$/i.test(b.value) ? b.value : "#58d8ff"), _ && (N.querySelector(`[data-sector-include="${_}"]`).checked = !0);
    });
    let B = !1;
    const k = async (S) => {
      if (!(B || !v.size)) {
        B = !0;
        try {
          await t.edit([...v.keys()], S);
        } catch (b) {
          console.error("Galaxy Map | Sector save failed", b), m.querySelector("[data-hex-result]").textContent = "The sector changes could not be saved.";
        } finally {
          B = !1;
        }
      }
    };
    N.addEventListener("submit", (S) => {
      S.preventDefault();
      const b = {}, _ = bt(), V = v.size === 1 ? r.sectors[v.keys().next().value] : null;
      for (const [j, , se] of gs) {
        if (!N.querySelector(`[data-sector-include="${j}"]`).checked) {
          V && V[j] !== _[j] && (b[j] = _[j]);
          continue;
        }
        const re = N.querySelector(`[data-sector-value="${j}"]`), fe = re.dataset.documentPicker && re.value === "custom" ? re.nextElementSibling.value.trim() : re.value;
        b[j] = se === "blocked" || se === "macro" || se === "toggle" ? fe === "true" : fe;
      }
      Object.keys(b).length && k(b);
    }), (X = N.querySelector("[data-hex-reset]")) == null || X.addEventListener("click", () => void k(null));
  }
  if (i.addEventListener("pointermove", (N) => {
    const H = z(N);
    if (!_t(H)) {
      h && (h.textContent = ""), C = "";
      return;
    }
    const w = kt(H, o), B = Ie(w), k = d[B];
    if (h && B !== C && (t.showGrid || c || k != null && k.name || k != null && k.description || k != null && k.blocked) ? h.textContent = [k == null ? void 0 : k.name, k == null ? void 0 : k.description, (k == null ? void 0 : k.blocked) && "Blocked"].filter(Boolean).join(" · ") : h && B !== C && (h.textContent = ""), C = B, !(!D || D.id !== N.pointerId || B === Ie(D.last))) {
      for (const S of Bi(D.last, w)) v.set(Ie(S), S);
      D.last = w, F();
    }
  }), i.addEventListener("pointerleave", () => {
    h && (h.textContent = ""), C = "";
  }), !c) return;
  i.addEventListener("click", (N) => {
    N.button !== 0 || N.target.closest("[data-gmf-context-menu]") || N.stopImmediatePropagation();
  }, !0), i.addEventListener("pointerdown", (N) => {
    if (N.button !== 0 || !N.isPrimary || N.target.closest("[data-gmf-context-menu]")) return;
    const H = z(N);
    if (!_t(H)) return;
    N.preventDefault(), N.stopImmediatePropagation();
    const w = kt(H, o);
    D = { id: N.pointerId, before: new Map(v), last: w }, N.shiftKey || v.clear(), N.shiftKey && v.has(Ie(w)) ? v.delete(Ie(w)) : v.set(Ie(w), w), i.setPointerCapture(N.pointerId), F();
  }, !0);
  function A(N) {
    if (!D || D.id !== N.pointerId) return;
    if (N.type !== "pointerup") {
      v.clear();
      for (const [w, B] of D.before) v.set(w, B);
    }
    D = null, F();
    const H = m.querySelector("[data-sector-fields]");
    if (N.type === "pointerup") {
      const [w] = v.keys(), B = v.size === 1 ? r.sectors[w] : void 0;
      H.innerHTML = yi(B ?? bt(), t.factions);
    }
    m.querySelector("[data-hex-result]").textContent = `${v.size} selected`, m.querySelectorAll("form button[type=submit], [data-hex-reset]").forEach((w) => {
      w.disabled = !v.size;
    });
  }
  i.addEventListener("pointerup", A), i.addEventListener("pointercancel", A), i.addEventListener("lostpointercapture", A);
}
function bi(e, t) {
  return { ...e, sectors: Xi(e, t) };
}
function Sa(e, t, n, i, s) {
  const { grid: r } = t.navigation;
  for (const c of e) {
    if (c.waypoints.length) {
      const p = In(c, c.from, c.to);
      c.navigationPoints = p.map((m) => `${m.x},${m.y}`).join(" ");
    }
    if (c.id !== s || !r.enabled && c.calculation === "manual") continue;
    let o = "Travel is unavailable for this course.";
    const d = Pt(t, c.from, c.to, { routeId: c.id }, {
      player: i,
      objects: n,
      onUnavailable: (p) => {
        o = p;
      }
    });
    c.navigationEstimate = d ? [qt(d), n && d.hex && "Estimates use saved orbit positions"].filter(Boolean).join(" · ") : o;
  }
}
function Ia(e) {
  return e.visibility === "players";
}
function wa(e, t) {
  return t && e.status === "undiscovered";
}
function vi(e, t, n, i) {
  const s = n ? void 0 : t.get(e.factionId);
  return {
    factionId: (s == null ? void 0 : s.id) ?? "",
    factionName: (s == null ? void 0 : s.name) ?? (n || i ? "" : "Unaffiliated"),
    factionColor: !n && e.iconColor || (s == null ? void 0 : s.color) || "#58d8ff"
  };
}
function xa(e, t) {
  return t === "planet" ? { station: "station", anomaly: "diamond", ruins: "diamond", unknown: "diamond" }[e] ?? t : t;
}
function Ma(e, { playerMode: t = !1, selectedSystemId: n = null, selectedRouteId: i = null, factionsDisabled: s = !1 } = {}) {
  var X, N, H;
  t = t || !((X = game.user) != null && X.isGM);
  const r = le(e), c = t ? r.systems.filter(Ia) : r.systems, o = new Set(c.map((w) => w.id)), d = s ? [] : r.factions.filter((w) => !t || w.visibility === "players"), p = new Map(d.filter((w) => w.kind === "major").map((w) => [w.id, w])), m = c.map((w) => {
    const B = wa(w, t), k = B ? "unknown" : w.type, S = B ? "diamond" : xa(k, w.iconStyle), b = B ? "" : w.markerImage;
    return {
      ...w,
      navigation: bi(w.navigation, t),
      image: w.image,
      sceneIds: [...w.sceneIds],
      journalId: w.journalId,
      planetPreset: w.planetPreset,
      planetShape: w.planetShape,
      planetTexture: w.planetTexture,
      planetColor: w.planetColor,
      iconStyle: S,
      displayMarkerImage: b,
      hasCustomMarker: !!b,
      displayName: B ? "???" : w.name,
      displayDescription: B ? "Unresolved sensor contact. Details are not available." : w.description,
      displayType: k,
      displayStatus: B ? "undiscovered" : w.status,
      ...vi(w, p, B, s),
      objects: w.objects.filter((_) => !t || Ot(w, _) === "players").map((_) => ({
        ..._,
        ...vi(_, p, B || t && _.status === "undiscovered", s)
      })),
      obscured: B,
      isCurrent: w.id === r.currentSystemId,
      isSelected: w.id === n,
      gmOnly: w.visibility === "gm",
      animatedCelestial: !b && kn.includes(S),
      hasAlert: ["danger", "locked"].includes(B ? "undiscovered" : w.status),
      alertLabel: w.status === "danger" ? "Hazard advisory" : w.status === "locked" ? "Restricted access" : "",
      hasJournal: !!(!B && w.journalId),
      hasScenes: !!(!B && w.sceneIds.length),
      showImage: !!(!B && w.image),
      canInspectSystem: !!We({ ...w, obscured: B })
    };
  }), h = m.filter((w) => !w.obscured), v = d.map((w) => {
    const B = h.find((we) => we.id === w.headquartersSystemId), { id: k, name: S, color: b, emblem: _, tagline: V, type: j, description: se, visibility: re, kind: fe, prominence: me, reputation: ge } = w;
    return {
      id: k,
      name: S,
      color: b,
      emblem: _,
      tagline: V,
      type: j,
      description: se,
      visibility: re,
      kind: fe,
      prominence: me,
      reputation: ge,
      prominencePercent: w.prominencePercent,
      reputationPercent: w.reputationPercent,
      systemProminencePercent: Object.fromEntries(h.filter((we) => Object.hasOwn(w.systemProminencePercent, we.id)).map((we) => [we.id, w.systemProminencePercent[we.id]])),
      parentFactionId: p.has(w.parentFactionId) ? w.parentFactionId : "",
      systemProminence: Object.fromEntries(h.filter((we) => Object.hasOwn(w.systemProminence, we.id)).map((we) => [we.id, w.systemProminence[we.id]])),
      gmNotes: t ? void 0 : w.gmNotes,
      headquarters: B ? { id: B.id, name: B.displayName } : null,
      controlledSystems: h.filter((we) => we.factionId === k).map((we) => ({ id: we.id, name: we.displayName }))
    };
  }), C = r.routes.filter((w) => !t || w.visibility === "players").filter((w) => o.has(w.fromSystemId) && o.has(w.toSystemId)).map((w) => {
    const B = m.find((S) => S.id === w.fromSystemId), k = m.find((S) => S.id === w.toSystemId);
    return {
      ...w,
      from: B,
      to: k,
      fromName: (B == null ? void 0 : B.displayName) ?? w.fromSystemId,
      toName: (k == null ? void 0 : k.displayName) ?? w.toSystemId,
      isSelected: w.id === i,
      connectsCurrent: w.fromSystemId === r.currentSystemId || w.toSystemId === r.currentSystemId,
      gmOnly: w.visibility === "gm"
    };
  }), D = C.find((w) => w.id === i) ?? null, z = D ? null : m.find((w) => w.id === n) ?? null;
  z && (z.isSelected = !0);
  const F = m.find((w) => w.id === r.currentSystemId) ?? (r.currentLocation.encounter ? null : m[0]) ?? null, A = !r.currentLocation.encounter && z && F && z.id !== F.id ? C.find((w) => w.fromSystemId === F.id && w.toSystemId === z.id || w.toSystemId === F.id && w.fromSystemId === z.id) : null;
  return z && (z.canTravel = !!A, z.travelRouteId = (A == null ? void 0 : A.id) ?? "", z.isCurrent = z.id === (F == null ? void 0 : F.id), z.isDestination = !!(A && !z.isCurrent)), C.forEach((w) => {
    w.isActive = w.isSelected || w.id === (A == null ? void 0 : A.id);
  }), {
    ...r,
    currentLocation: t && r.currentLocation.encounter ? { systemId: r.currentLocation.systemId, objectId: "", encounter: {
      x: r.currentLocation.encounter.x,
      y: r.currentLocation.encounter.y
    } } : r.currentLocation,
    navigation: bi(r.navigation, t),
    systems: m,
    routes: C,
    factions: v,
    selectedSystem: z,
    selectedRoute: D,
    currentSystem: F,
    selectedType: D ? "route" : z ? "system" : null,
    playerMode: t,
    isGM: ((N = game.user) == null ? void 0 : N.isGM) ?? !1,
    canEdit: ((H = game.user) == null ? void 0 : H.isGM) && !t
  };
}
function Ea(e) {
  var s;
  if (!e) return null;
  const t = le(e), n = new Map(t.systems.map((r) => [r.id, r])), i = new Map(t.factions.map((r) => [r.id, r]));
  return {
    ...t,
    travelApprovalModeLabel: ((s = xn.find((r) => r.value === t.travelApprovalMode)) == null ? void 0 : s.label) ?? "Unanimous agreement",
    factions: t.factions.map((r) => ({
      ...r,
      systemCount: t.systems.filter((c) => c.factionId === r.id).length
    })),
    systems: t.systems.map((r) => {
      var c;
      return {
        ...r,
        factionName: ((c = i.get(r.factionId)) == null ? void 0 : c.name) ?? "Unaffiliated"
      };
    }),
    routes: [
      ...t.routes.map((r) => {
        var c, o;
        return {
          ...r,
          systemId: "",
          scopeLabel: "Galaxy route",
          fromName: ((c = n.get(r.fromSystemId)) == null ? void 0 : c.name) ?? r.fromSystemId,
          toName: ((o = n.get(r.toSystemId)) == null ? void 0 : o.name) ?? r.toSystemId
        };
      }),
      ...t.systems.flatMap((r) => {
        const c = new Map(r.objects.map((o) => [o.id, o]));
        return r.routes.map((o) => {
          var d, p;
          return {
            ...o,
            systemId: r.id,
            scopeLabel: `Inside ${r.name}`,
            fromName: ((d = c.get(o.fromSystemId)) == null ? void 0 : d.name) ?? o.fromSystemId,
            toName: ((p = c.get(o.toSystemId)) == null ? void 0 : p.name) ?? o.toSystemId
          };
        });
      })
    ]
  };
}
function Pa(e, t, n, i = "") {
  return e ? e.objects.map((s) => {
    var o;
    const r = n && (e.obscured || s.status === "undiscovered"), c = r ? "" : s.markerImage;
    return {
      ...s,
      systemId: e.id,
      displayName: r ? "???" : s.name,
      displayDescription: r ? "Unresolved sensor contact. Details are not available." : s.description,
      displayType: r ? "unknown" : s.kind,
      displayStatus: r ? "undiscovered" : s.status,
      displayMarkerImage: c,
      hasCustomMarker: !!c,
      obscured: r,
      gmOnly: Ot(e, s) === "gm",
      isSelected: s.id === i,
      isCurrent: ((o = t == null ? void 0 : t.currentLocation) == null ? void 0 : o.objectId) === s.id,
      animatedCelestial: !c && kn.includes(s.iconStyle),
      hasJournal: !!(!r && s.journalId),
      hasScenes: !!(!r && s.sceneIds.length),
      showImage: !!(!r && s.image),
      canInspectSystem: !!We({ ...s, obscured: r })
    };
  }) : [];
}
function La(e, t, n, i = "") {
  const s = new Set(t.map((r) => r.id));
  return e ? (e.routes ?? []).filter((r) => (!n || r.visibility === "players") && s.has(r.fromSystemId) && s.has(r.toSystemId)).map((r) => {
    const c = t.find((d) => d.id === r.fromSystemId), o = t.find((d) => d.id === r.toSystemId);
    return {
      ...r,
      from: c,
      to: o,
      fromName: (c == null ? void 0 : c.displayName) ?? r.fromSystemId,
      toName: (o == null ? void 0 : o.displayName) ?? r.toSystemId,
      isSelected: r.id === i,
      isActive: r.id === i,
      gmOnly: r.visibility === "gm"
    };
  }) : [];
}
const Ta = ["hex-grid", "orbits", "territories", "routes"];
function ka(e) {
  var n, i;
  return (((i = (n = foundry.applications) == null ? void 0 : n.ux) == null ? void 0 : i.TextEditor) ?? globalThis.TextEditor).getDragEventData(e) ?? {};
}
async function ys(e) {
  var r, c, o, d, p, m, h, v;
  const t = ka(e), n = globalThis.fromUuid, i = t.uuid && n ? await n(t.uuid) : null;
  if (["Scene", "JournalEntry"].includes(i == null ? void 0 : i.documentName)) return i;
  const s = String(t.sceneId || t.journalId || t.id || "");
  return s ? t.type === "Scene" ? ((c = (r = game.scenes) == null ? void 0 : r.get) == null ? void 0 : c.call(r, s)) ?? null : ["JournalEntry", "Journal"].includes(t.type) ? ((d = (o = game.journal) == null ? void 0 : o.get) == null ? void 0 : d.call(o, s)) ?? null : ((m = (p = game.scenes) == null ? void 0 : p.get) == null ? void 0 : m.call(p, s)) ?? ((v = (h = game.journal) == null ? void 0 : h.get) == null ? void 0 : v.call(h, s)) ?? null : null;
}
async function _a(e) {
  const t = await ys(e);
  return (t == null ? void 0 : t.documentName) === "Scene" ? t : null;
}
function qa(e) {
  var K;
  const {
    templateRoot: t,
    getRawMap: n,
    prepareMapForDisplay: i,
    upsertSystem: s,
    upsertObject: r,
    upsertRoute: c,
    editSectors: o,
    upsertFaction: d,
    updateMapMetadata: p,
    deleteFaction: m,
    getTextureGuideMarkup: h,
    activateObjectEditorControls: v,
    revealSystemToPlayers: C,
    revealRouteToPlayers: D,
    hideSystemFromPlayers: z,
    setObjectVisibility: F,
    hideRouteFromPlayers: A,
    deleteSystem: X,
    deleteObject: N,
    deleteRoute: H,
    setCurrentSystem: w,
    setCurrentObject: B,
    requestTravelToSystem: k,
    requestTravelToObject: S,
    exportMap: b,
    initiateGMTravel: _,
    notifyInfo: V,
    notifyError: j,
    saveSystemPosition: se,
    saveObjectPosition: re,
    savePlanetLocation: fe,
    removePlanetLocation: me,
    unlinkPlanetScene: ge,
    clearMapView: we
  } = e, Fe = /* @__PURE__ */ new Map();
  return K = class extends sn() {
    constructor(f = {}) {
      var L, a;
      const l = f.mapId, y = !((L = game.user) != null && L.isGM) || f.playerMode === !0, E = (a = globalThis.window) == null ? void 0 : a.innerWidth, u = E >= 1e3 ? Math.min(1120, E - 340) : 1120;
      super({
        ...f,
        position: { width: u, height: Math.round(u * 760 / 1120), ...f.position },
        id: `galaxy-map-view-${y ? "player" : "gm"}-${l}`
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
      oe(this, "_shownPlanetId", null);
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
      oe(this, "_orbitClocks", /* @__PURE__ */ new Map());
      oe(this, "_orbitLayer", null);
      oe(this, "_viewportResizeObserver", null);
      oe(this, "_viewportStage", null);
      oe(this, "_baseWindowHeight", null);
      oe(this, "_inspectorResize");
      this.mapId = l, this.playerMode = y, this.selectedSystemId = f.selectedSystemId ?? null, this.selectedRouteId = f.selectedRouteId ?? null, this.activeSystemId = f.activeSystemId ?? null, this.selectedObjectId = f.selectedObjectId ?? null, this.zoom = 1, this.panX = 0, this.panY = 0, this._drag = null, this._contextTarget = null, this._boundContextClose = null, this.externalFocus = null, this._externalFocusTimeout = null, this._pendingFocusZoom = null;
    }
    _orbitClock(f) {
      let l = this._orbitClocks.get(f);
      return l || this._orbitClocks.set(f, l = ji()), l;
    }
    get title() {
      const f = n(this.mapId), l = this.playerMode ? "Player View" : "GM View";
      return f ? `${f.title} - ${l}` : `Galaxy Map - ${l}`;
    }
    _layerVisibilityKey(f, l) {
      var E, u;
      return `galaxy-map.${f === "hex-grid" ? "grid" : f}Visibility:${JSON.stringify([(E = game.world) == null ? void 0 : E.id, (u = game.user) == null ? void 0 : u.id, this.mapId, l])}`;
    }
    _layerVisible(f, l) {
      const y = this._layerVisibilityKey(f, l), E = Fe.get(y);
      if (E !== void 0) return E;
      try {
        const u = globalThis.localStorage.getItem(y);
        if (u === "true" || u === "false") return u === "true";
      } catch {
      }
      return f !== "territories" || !!l;
    }
    _setLayerVisibility(f, l, y) {
      const E = this._layerVisibilityKey(f, l);
      try {
        globalThis.localStorage.setItem(E, String(y)), Fe.delete(E);
      } catch {
        Fe.set(E, y);
      }
    }
    async _prepareContext(f) {
      var qe, Ae, Xe, ze, et, tt, Yn, Xn, Wn, Jn, Zn, Kn, Qn, ei, ti, ni;
      const l = await super._prepareContext(f), y = !Ve();
      y && (this.factionPanelOpen = !1, this.factionRegistry = !1, this.selectedFactionId = "", ((qe = this.creationPanel) == null ? void 0 : qe.kind) === "faction" && (this.creationPanel = null));
      const E = n(this.mapId), u = E ? i(E, {
        factionsDisabled: y,
        playerMode: this.playerMode,
        selectedSystemId: this.selectedSystemId,
        selectedRouteId: this.selectedRouteId
      }) : null, L = u == null ? void 0 : u.factions.find((ee) => ee.id === this.selectedFactionId), a = L ? {
        ...L,
        parentName: (Ae = u == null ? void 0 : u.factions.find((ee) => ee.id === L.parentFactionId)) == null ? void 0 : Ae.name
      } : null;
      a || (this.selectedFactionId = ""), u != null && u.systems && (u.systems = u.systems.map((ee) => ({
        ...ee,
        displayType: "system",
        animatedCelestial: !1,
        hasCustomMarker: !!ee.displayMarkerImage
      })), u.selectedSystem && (u.selectedSystem = u.systems.find((ee) => ee.id === u.selectedSystem.id) ?? null)), u != null && u.systems && this.externalFocus && (u.systems = u.systems.map((ee) => ee.id === this.externalFocus.systemId ? { ...ee, isExternalFocus: !0, externalFocus: this.externalFocus } : ee), ((Xe = u.selectedSystem) == null ? void 0 : Xe.id) === this.externalFocus.systemId && (u.selectedSystem = u.systems.find((ee) => ee.id === this.externalFocus.systemId))), !this.activeSystemId && this.selectedSystemId && !(u != null && u.selectedSystem) && (this.selectedSystemId = null);
      const g = (u == null ? void 0 : u.systems) ?? [], x = g.find((ee) => ee.id === this.activeSystemId) ?? null;
      x && (u.backgroundImage = x.obscured ? "" : x.backgroundImage || "");
      const $ = Pa(x, u, this.playerMode, this.selectedObjectId);
      x && this.selectedObjectId && !$.some((ee) => ee.id === this.selectedObjectId) && (this.selectedObjectId = null);
      const O = $.find((ee) => ee.id === this.selectedObjectId) ?? null, U = La(x, $, this.playerMode, this.selectedRouteId), W = U.find((ee) => ee.id === this.selectedRouteId) ?? null, Y = $.find((ee) => ee.isCurrent) ?? null, te = O && Y && O.id !== Y.id ? U.find((ee) => ee.fromSystemId === Y.id && ee.toSystemId === O.id || ee.toSystemId === Y.id && ee.fromSystemId === O.id) : null;
      O && (O.canTravel = !!te, O.isDestination = !!(te && !O.isCurrent), O.travelRouteId = (te == null ? void 0 : te.id) ?? ""), U.forEach((ee) => {
        ee.isActive = ee.isSelected || ee.id === (te == null ? void 0 : te.id);
      }), x && (u.systems = $, u.routes = U, u.selectedSystem = W ? null : O, u.selectedRoute = W, u.currentSystem = Y);
      const ne = (ze = x ?? u) == null ? void 0 : ze.navigation, Z = (x == null ? void 0 : x.id) ?? "";
      this.hexScope !== Z && (this.hexScope = Z, this.hexTool = "");
      const de = $.find((ee) => ee.id === this.planetSystemId) ?? (x ? null : u == null ? void 0 : u.systems.find((ee) => ee.id === this.planetSystemId)), ce = !this.playerMode || (E == null ? void 0 : E.visibility) === "players" ? We(de) : null;
      ce || (this.planetSystemId = null);
      const ue = x && !ce && $.some((ee) => {
        var Ce;
        return (Ce = ee.orbits) == null ? void 0 : Ce.length;
      }) ? Ht(
        $,
        new Set($.filter((ee) => ee.obscured).map((ee) => ee.id))
      ) : null, xe = de && ce ? `${de.id}:${ce.preset}` : null;
      xe !== this._planetStaticViewKey && (this._planetStaticViewKey = xe, this.planetStatic = !!(xe && rr(ce == null ? void 0 : ce.preset)));
      const I = de && ce ? this._preparePlanetLocations(de, ce.shape) : [], M = de ?? O, q = !!((et = game.user) != null && et.isGM && !this.playerMode && x && M), P = ((M == null ? void 0 : M.sceneIds) ?? []).map((ee) => {
        var Ce, at;
        return (at = (Ce = game.scenes) == null ? void 0 : Ce.get) == null ? void 0 : at.call(Ce, ee);
      }).filter((ee) => {
        var Ce, at;
        return ee && (((Ce = game.user) == null ? void 0 : Ce.isGM) || ((at = ee.testUserPermission) == null ? void 0 : at.call(ee, game.user, "OBSERVER")));
      }).map((ee) => ({ id: ee.id, uuid: ee.uuid, name: ee.name || "Linked Scene" })), T = M != null && M.journalId ? (Yn = (tt = game.journal) == null ? void 0 : tt.get) == null ? void 0 : Yn.call(tt, M.journalId) : null, R = T && ((Xn = game.user) != null && Xn.isGM || (Wn = T.testUserPermission) != null && Wn.call(T, game.user, "OBSERVER")) ? { id: T.id, uuid: T.uuid, name: T.name || "Linked Journal" } : null, J = this.creationPanel ? {
        ...this.creationPanel,
        ...this.creationPanel.data,
        kind: this.creationPanel.kind,
        entityKind: (Jn = this.creationPanel.data) == null ? void 0 : Jn.kind,
        factionScale: (Zn = this.creationPanel.data) == null ? void 0 : Zn.kind,
        isSystem: this.creationPanel.kind === "system",
        isEntity: this.creationPanel.kind === "entity",
        isRoute: this.creationPanel.kind === "route",
        isFaction: this.creationPanel.kind === "faction",
        isMap: this.creationPanel.kind === "map",
        hasSpatialSettings: ["map", "system", "entity"].includes(this.creationPanel.kind),
        mapTitle: (Kn = this.creationPanel.data) == null ? void 0 : Kn.title,
        title: this.creationPanel.kind === "map" ? "Edit Galaxy" : `${this.creationPanel.editId ? "Edit" : "Create"} ${{ system: "System", entity: "Location", route: "Route", faction: "Faction" }[this.creationPanel.kind]}`,
        submitLabel: this.creationPanel.editId ? "Save changes" : "Create",
        systemOptions: (x ? $ : (u == null ? void 0 : u.systems) ?? []).map((ee) => ({ id: ee.id, name: ee.displayName || ee.name })),
        orbitOptions: this.creationPanel.kind === "entity" ? $.flatMap((ee) => (ee.orbits ?? []).flatMap((Ce, at) => {
          const Vs = { centerId: ee.id, orbitId: Ce.id };
          if (!En($, this.creationPanel.editId, Vs)) return [];
          const Ft = this.creationPanel.data.orbit;
          return [{
            value: JSON.stringify([ee.id, Ce.id]),
            label: `${ee.name} · Orbit ${at + 1} (${Ce.radius}%)`,
            selected: (Ft == null ? void 0 : Ft.centerId) === ee.id && Ft.orbitId === Ce.id
          }];
        })) : [],
        missingFaction: !!(this.creationPanel.data.factionId && !(u != null && u.factions.some((ee) => ee.id === this.creationPanel.data.factionId))),
        missingHeadquarters: !!(this.creationPanel.data.headquartersSystemId && !g.some((ee) => ee.id === this.creationPanel.data.headquartersSystemId)),
        headquartersOptions: this.creationPanel.kind === "faction" ? g.map((ee) => ({ id: ee.id, name: ee.name })) : [],
        factionOptions: ((u == null ? void 0 : u.factions) ?? []).filter((ee) => ee.kind === "major").map((ee) => ({ id: ee.id, name: ee.name })),
        parentFactionOptions: ((u == null ? void 0 : u.factions) ?? []).filter((ee) => ee.kind === "major" && ee.id !== this.creationPanel.editId)
      } : null, G = !!(ne != null && ne.grid.enabled && !ce && (!this.playerMode || !(x != null && x.obscured)));
      G || (this.hexTool = "");
      const ie = G && (!this.playerMode || ne.grid.playersShow), ae = ie && this._layerVisible("hex-grid", Z), ye = J || this.factionPanelOpen || this.factionRegistry ? "" : this.hexTool;
      u && Sa(
        u.routes,
        x ?? u,
        x ? $ : void 0,
        this.playerMode,
        (Qn = u.selectedRoute) == null ? void 0 : Qn.id
      );
      const be = this.factionPanelOpen && !ce && !J && !this.factionRegistry, Te = this._layerVisible("orbits", Z), Pe = !y && this._layerVisible("territories", Z), Q = Fr(ne, (u == null ? void 0 : u.factions) ?? []), pe = !ce && !J && !this.factionRegistry && (a == null ? void 0 : a.kind) === "major" ? a.id : void 0, ve = be && !a && u ? this._prepareFactionPanel(u, x) : null;
      return {
        ...l,
        immersiveLabel: u != null && u.canEdit && ((ei = e.immersive) != null && ei.find(this.mapId, x == null ? void 0 : x.id)) ? "Open Immersive Scene" : "Create Immersive Scene",
        map: u,
        factionsDisabled: y,
        factionDossier: a,
        showFactionPanel: be,
        factionPanel: ve,
        highlightedFactionId: pe,
        systemView: !!(x && !ce),
        activeSystem: x,
        selectedObject: O,
        planetView: !!ce,
        planetSystem: de,
        planetAppearance: ce,
        planetLocations: I,
        hasPlanetLocations: I.length > 0,
        canPlacePlanetLocations: q,
        linkedPlanetScenes: P,
        linkedPlanetJournal: R,
        creationPanel: J,
        factionRegistry: this.factionRegistry,
        appearanceGuideMarkup: J != null && J.isEntity ? h(J.planetShape || "sphere") : "",
        encounter: ((ti = u == null ? void 0 : u.currentLocation) == null ? void 0 : ti.systemId) === Z ? u.currentLocation.encounter : null,
        hexEnabled: G,
        hexTool: ye,
        canShowGrid: ie,
        showGrid: ae,
        hexAspect: G ? ne.grid.aspect : null,
        hexLayerSettings: G ? {
          navigation: ne,
          systemId: Z,
          player: this.playerMode,
          tool: ye,
          showGrid: ae,
          showTerritories: Pe && Q,
          highlightedFactionId: pe,
          factions: u.factions
        } : null,
        showInspector: !!(ye || ve || J || this.factionRegistry || a || ce || u != null && u.selectedSystem || u != null && u.selectedRoute),
        territories: Pe && u && !ce && !Q ? cs(u.systems, u.factions, { cluster: !x }) : [],
        showTerritories: Pe,
        showRoutes: this._layerVisible("routes", Z),
        orbitLayout: ue,
        hasOrbits: !!(ue != null && ue.rings.length),
        canPauseOrbits: !!((ue != null && ue.animated || Te && (ue != null && ue.spinningBelts)) && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches),
        orbitsPaused: ((ni = this._orbitClocks.get(Z)) == null ? void 0 : ni.paused) ?? !1,
        showOrbits: Te,
        hardContrast: this.hardContrast,
        mapId: this.mapId,
        playerMode: this.playerMode,
        zoomPercent: Math.round(this.zoom * 100),
        panX: this.panX,
        panY: this.panY,
        zoom: this.zoom,
        missingMap: !E
      };
    }
    _prepareFactionPanel(f, l) {
      var U;
      const y = this.factionPanelTab === "reputation", E = y ? "reputation" : "prominence", { showLabels: u, showPercentages: L } = mi(E), a = bn(E);
      y || a.unshift({ id: "Unrated", label: "Unrated" });
      const g = /* @__PURE__ */ new Map();
      for (const W of f.factions) {
        const Y = g.get(W.parentFactionId) ?? [];
        Y.push(W), g.set(W.parentFactionId, Y);
      }
      const x = (l == null ? void 0 : l.id) ?? "", $ = !!((U = game.user) != null && U.isGM && (y || !(l != null && l.obscured))), O = (g.get("") ?? []).flatMap((W) => [W, ...g.get(W.id) ?? []]).map((W) => {
        var Z;
        const Y = y ? W.reputation : x ? W.systemProminence[x] ?? "Unrated" : W.prominence, te = ((Z = a.find((de) => de.id === Y)) == null ? void 0 : Z.label) ?? "Unrated", ne = y ? W.reputationPercent : x ? W.systemProminencePercent[x] : W.prominencePercent;
        return { ...W, ratingId: Y, value: te, percentage: ne, hasPercentage: Et(ne) };
      });
      return {
        reputation: y,
        scale: E,
        title: It[E].title,
        showLabels: u,
        showPercentages: L,
        choices: a,
        systemId: x,
        scope: (l == null ? void 0 : l.displayName) ?? f.title,
        canEdit: $,
        canManage: f.canEdit,
        showRatingControls: $ && (u || f.canEdit),
        rows: O
      };
    }
    async _saveFactionPercentage(f, l, y, E) {
      var $;
      const u = E ? "reputation" : "prominence";
      if (!(($ = game.user) != null && $.isGM) || !Ve() || !mi(u).showPercentages) return;
      if (y !== null && !Et(y)) {
        j(`Enter a whole ${u} percentage from 0 to 100.`);
        return;
      }
      const L = n(this.mapId);
      if (!L) return;
      const a = le(L), g = a.factions.find((O) => O.id === f);
      if (!g || !E && l && !a.systems.some((O) => O.id === l)) {
        j("The faction or system is no longer on this map.");
        return;
      }
      let x = E ? { reputationPercent: y } : { prominencePercent: y };
      !E && l && (x = { systemProminencePercent: y === null ? Object.fromEntries(Object.entries(g.systemProminencePercent).filter(([U]) => U !== l)) : { ...g.systemProminencePercent, [l]: y } });
      try {
        await d(this.mapId, { id: f, ...x });
      } catch (O) {
        console.error(`Galaxy Map failed to save faction ${u} percentage`, O), j(`Could not save the ${u} percentage.`);
      }
    }
    async _saveFactionStanding(f, l, y, E) {
      var x;
      if (!((x = game.user) != null && x.isGM) || !Ve()) return !1;
      const u = E ? "reputation" : "prominence";
      if ((E || l !== "Unrated") && !bn(u).some(($) => $.id === l))
        return j(`That ${u} rating is no longer available.`), !1;
      const L = n(this.mapId);
      if (!L) return !1;
      const a = le(L).factions.find(($) => $.id === f);
      if (!a)
        return j("That faction is no longer on this map."), !1;
      const g = E ? { reputation: l } : y ? { systemProminence: { ...a.systemProminence, [y]: l } } : { prominence: l };
      try {
        return !!await d(this.mapId, { id: f, ...g });
      } catch ($) {
        console.error("Galaxy Map failed to save faction standing", $), j("Could not save the faction change.");
      }
      return !1;
    }
    _onRender(f, l) {
      var E, u, L, a, g, x, $;
      (E = this._orbitLayer) == null || E.dispose(), this._orbitLayer = null, (u = this._bountyIntelCallout) == null || u.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), super._onRender(f, l);
      const y = this.element;
      if (y) {
        const O = f.planetView ? this.planetSystemId : null;
        O && O !== this._shownPlanetId && Be("planetDetails"), this._shownPlanetId = O, this._attachPartListeners("main", y, l), (L = y.querySelector("[data-action=immersive]")) == null || L.addEventListener("click", () => e.immersive.open(this.mapId, this.activeSystemId || "", this)), (a = this._inspectorResize) == null || a.abort(), this._inspectorResize = new AbortController(), (g = window.addEventListener) == null || g.call(window, "resize", () => this._positionInspector(), { signal: this._inspectorResize.signal }), this._positionInspector(!0), this._observeViewport(y);
        const U = y.querySelector(".gmf-map-viewport");
        if (U && f.hasOrbits && (this._orbitLayer = Qr(U, f.orbitLayout, {
          members: f.map.systems,
          factions: f.map.factions
        }, this._orbitClock(f.activeSystem.id))), f.hexLayerSettings) {
          const W = f.hexLayerSettings;
          va(y, {
            ...W,
            edit: (Y, te) => o(this.mapId, W.systemId, Ze(W.navigation.grid), Y, te)
          });
        }
        if (this._applyViewportTransform(y), this._mountBountyIntelCallout(y), this.externalFocus && this._pendingFocusZoom !== null) {
          const W = le(n(this.mapId)).systems.find((Y) => Y.id === this.externalFocus.systemId);
          W && this._centerOnSystem(W, y, this._pendingFocusZoom), this._pendingFocusZoom = null;
        }
        (x = e.immersive) == null || x.setPlanetView(this, !!f.planetView), f.planetView ? this._mountPlanetRenderer(y, f.planetAppearance) : this._planetReturnFocus && (($ = y.querySelector("[data-action='inspect-system']")) == null || $.focus(), this._planetReturnFocus = !1);
      }
    }
    _attachPartListeners(f, l, y) {
      var $, O, U, W, Y, te, ne, Z, de, ce, ue, xe, I, M, q, P, T, R, J, G, ie, ae, ye, be, Te, Pe;
      const E = ($ = l.matches) != null && $.call(l, ".gmf-map-stage") ? l : (O = l.querySelector) == null ? void 0 : O.call(l, ".gmf-map-stage, .gmf-planet-stage");
      if ((E == null ? void 0 : E.dataset.gmfMapBound) === "true") return;
      E && (E.dataset.gmfMapBound = "true");
      const u = (U = E == null ? void 0 : E.matches) != null && U.call(E, ".gmf-map-stage") ? E : null;
      super._attachPartListeners(f, l, y), nn(this, l), this._attachPlanetListeners(l), this._attachCreationPanel(l);
      const L = l.querySelector(".gmf-object-appearance-panel");
      L && (v(L), this._attachAppearancePreview(l));
      for (const Q of Ta)
        (W = l.querySelector(`[data-action='toggle-${Q}']`)) == null || W.addEventListener("click", (pe) => {
          const ve = pe.currentTarget;
          this._setLayerVisibility(Q, this.activeSystemId ?? "", ve.getAttribute("aria-pressed") !== "true"), this.render({ force: !0 });
        });
      (Y = l.querySelector("[data-action='toggle-faction-panel']")) == null || Y.addEventListener("click", () => {
        this.factionPanelOpen = !this.factionPanelOpen, this.factionRegistry = !1, this.selectedFactionId = "", this.render({ force: !0 });
      }), l.querySelectorAll("[data-faction-panel-tab]").forEach((Q) => {
        Q.addEventListener("click", () => {
          this.factionPanelTab = Q.dataset.factionPanelTab ?? "prominence", this.render({ force: !0 });
        });
      });
      const a = l.querySelectorAll("[data-faction-rating]"), g = l.querySelectorAll(
        "[data-faction-rating], [data-faction-percentage] button[type='submit']"
      );
      a.forEach((Q) => {
        Q.addEventListener("click", async () => {
          const pe = Q.closest("[data-faction-standing]"), ve = Q.dataset.factionRating;
          if (!pe || !ve || Q.disabled) return;
          if (Q.getAttribute("aria-pressed") === "true") {
            pe.open = !1;
            return;
          }
          const { factionStanding: qe = "", prominenceSystemId: Ae = "", reputation: Xe } = pe.dataset;
          g.forEach((ze) => {
            ze.disabled = !0;
          });
          try {
            await this._saveFactionStanding(qe, ve, Ae, Xe === "true") && (pe.open = !1);
          } finally {
            g.forEach((ze) => {
              ze.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-faction-percentage]").forEach((Q) => {
        const pe = Q.querySelector('input[type="number"]'), ve = Q.querySelector('button[type="submit"]');
        !pe || !ve || Q.addEventListener("submit", async (qe) => {
          if (qe.preventDefault(), ve.disabled || !Q.reportValidity()) return;
          const Ae = pe.value === "" ? null : pe.valueAsNumber, { factionPercentage: Xe = "", prominenceSystemId: ze = "", reputation: et } = Q.dataset;
          g.forEach((tt) => {
            tt.disabled = !0;
          });
          try {
            await this._saveFactionPercentage(Xe, ze, Ae, et === "true");
          } finally {
            g.forEach((tt) => {
              tt.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-inspect-faction]").forEach((Q) => {
        Q.addEventListener("click", () => {
          this._selectionTimer && clearTimeout(this._selectionTimer), this.selectedFactionId = Q.dataset.inspectFaction ?? "", this.render({ force: !0 });
        });
      }), (te = l.querySelector("[data-action='clear-faction']")) == null || te.addEventListener("click", () => {
        this.selectedFactionId = "", this.render({ force: !0 });
      }), (ne = l.querySelector("[data-action='add-route']")) == null || ne.addEventListener("click", () => {
        const Q = this.activeSystemId ? this.selectedObjectId : this.selectedSystemId;
        Q && this._openCreationPanel("route", { fromSystemId: Q });
      }), (Z = l.querySelector("[data-action='pause-orbits']")) == null || Z.addEventListener("click", (Q) => {
        if (!this.activeSystemId || !this._orbitLayer) return;
        const pe = this._orbitClock(this.activeSystemId);
        pe.toggle();
        const ve = Q.currentTarget;
        ve.title = ve.ariaLabel = pe.paused ? "Resume orbits" : "Pause orbits", ve.ariaPressed = String(pe.paused), ve.querySelector("i").className = pe.paused ? "fa-solid fa-play" : "fa-solid fa-pause", this._orbitLayer.refresh();
      }), (de = l.querySelector("[data-action='edit-orbits']")) == null || de.addEventListener("click", () => {
        var Q;
        !this.playerMode && ((Q = game.user) != null && Q.isGM) && this.selectedObjectId && this._openEditPanel("entity", this.selectedObjectId, !0);
      }), (ce = l.querySelector("[data-action='continue-travel']")) == null || ce.addEventListener("click", () => e.continueTravel(this.mapId)), l.querySelectorAll("[data-hex-tool]").forEach((Q) => {
        Q.addEventListener("click", () => {
          var ve;
          const pe = Q.dataset.hexTool;
          pe === "sector" && (this.playerMode || !((ve = game.user) != null && ve.isGM)) || (this.hexTool = this.hexTool === pe ? "" : pe, this.creationPanel = null, this.factionPanelOpen = !1, this.factionRegistry = !1, this.render({ force: !0 }));
        });
      }), (ue = l.querySelector("[data-action='edit-current-layer']")) == null || ue.addEventListener("click", () => {
        var Q;
        !((Q = game.user) != null && Q.isGM) || this.playerMode || (this.activeSystemId ? this._openEditPanel("system", this.activeSystemId) : this._openCreationPanel("map", le(n(this.mapId)), this.mapId));
      }), (xe = l.querySelector("[data-action='toggle-hard-contrast']")) == null || xe.addEventListener("click", (Q) => {
        var ve;
        this.hardContrast = !this.hardContrast;
        const pe = (ve = l.matches) != null && ve.call(l, ".gmf-galaxy") ? l : l.querySelector(".gmf-galaxy");
        pe == null || pe.classList.toggle("is-hard-contrast", this.hardContrast), Q.currentTarget.setAttribute("aria-pressed", String(this.hardContrast));
      }), l.querySelectorAll(".gmf-system[data-system-id]").forEach((Q) => {
        var pe, ve;
        Q.addEventListener("click", (qe) => {
          if (Q.dataset.dragged === "true") {
            Q.dataset.dragged = "false";
            return;
          }
          qe.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = globalThis.setTimeout(() => {
            const Ae = this.activeSystemId ? this.selectedObjectId : this.selectedSystemId;
            Q.dataset.systemId !== Ae && Be("select"), this.selectedFactionId = "", this.activeSystemId ? this.selectedObjectId = Q.dataset.systemId : this.selectedSystemId = Q.dataset.systemId, this.selectedRouteId = null, this.render({ force: !0 });
          }, 180);
        }), Q.addEventListener("dblclick", (qe) => {
          var Xe;
          if (qe.preventDefault(), qe.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null, Q.dataset.obscured === "true") return;
          const Ae = Q.dataset.systemId;
          if (this.selectedFactionId = "", this.selectedRouteId = null, this.creationPanel = null, this.activeSystemId) {
            this.selectedObjectId = Ae;
            const ze = (Xe = le(n(this.mapId)).systems.find((et) => et.id === this.activeSystemId)) == null ? void 0 : Xe.objects.find((et) => et.id === Ae);
            We(ze) && (this.planetSystemId = Ae);
          } else
            Be("enterSystem"), this.selectedSystemId = Ae, this.activeSystemId = Ae, this.selectedObjectId = null;
          this.render({ force: !0 });
        }), !this.playerMode && ((pe = game.user) != null && pe.isGM) && ((ve = Q.querySelector("[data-resize-marker]")) == null || ve.addEventListener("pointerdown", (qe) => this._startMarkerResize(qe, Q)), Q.addEventListener("pointerdown", (qe) => this._startSystemDrag(qe, l, Q)));
      }), this._mountBountyIntelCallout(l), l.querySelectorAll("[data-route-id]").forEach((Q) => {
        Q.addEventListener("click", (pe) => {
          var ve;
          if (pe.stopPropagation(), this.selectedFactionId = "", this.playerMode && this.selectedRouteId !== Q.dataset.routeId && Be("plotRoute"), this.selectedRouteId = Q.dataset.routeId, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, !this.playerMode && ((ve = game.user) != null && ve.isGM)) {
            this._openEditPanel("route", Q.dataset.routeId);
            return;
          }
          this.render({ force: !0 });
        });
      }), u == null || u.addEventListener("wheel", (Q) => this._onWheelZoom(Q, l), { passive: !1 }), u == null || u.addEventListener("pointerdown", (Q) => this._startPan(Q, l)), u == null || u.addEventListener("contextmenu", (Q) => this._openContextMenu(Q, l), { capture: !0 }), l.querySelectorAll("[data-context-action]").forEach((Q) => {
        Q.addEventListener("click", (pe) => this._handleContextAction(pe, l));
      }), (I = l.querySelector("[data-action='open-journal']")) == null || I.addEventListener("click", () => this._openLinkedJournal()), (M = l.querySelector("[data-action='edit-system']")) == null || M.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._openEditPanel("entity", this.selectedObjectId) : this.selectedSystemId && this._openEditPanel("system", this.selectedSystemId);
      }), (q = l.querySelector("[data-action='open-system']")) == null || q.addEventListener("click", () => {
        !this.selectedSystemId || l.querySelector(".gmf-system.is-selected[data-obscured='true']") || (Be("enterSystem"), this.activeSystemId = this.selectedSystemId, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 }));
      }), (P = l.querySelector("[data-action='navigate-up']")) == null || P.addEventListener("click", () => {
        if (this.creationPanel = null, this.planetSystemId)
          this._disposePlanetRenderer(), this.planetSystemId = null, this._planetReturnFocus = !0;
        else if (this.activeSystemId)
          Be("returnGalaxy"), this.activeSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null;
        else return;
        this.render({ force: !0 });
      }), (T = l.querySelector("[data-action='reveal-system']")) == null || T.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? F(this.mapId, this.activeSystemId, this.selectedObjectId, "players") : this.selectedSystemId && C(this.mapId, this.selectedSystemId);
      }), (R = l.querySelector("[data-action='hide-system']")) == null || R.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? F(this.mapId, this.activeSystemId, this.selectedObjectId, "gm") : this.selectedSystemId && z(this.mapId, this.selectedSystemId, !0);
      }), (J = l.querySelector("[data-action='delete-system']")) == null || J.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._confirmDeleteObject(this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && this._confirmDeleteSystem(this.selectedSystemId);
      }), (G = l.querySelector("[data-action='set-current-system']")) == null || G.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? B(this.mapId, this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && w(this.mapId, this.selectedSystemId);
      }), (ie = l.querySelector("[data-action='travel-to-system']")) == null || ie.addEventListener("click", () => {
        this.selectedSystemId && (this.playerMode ? k(this.mapId, this.selectedSystemId) : this._travelToSystem(this.selectedSystemId, l));
      }), (ae = l.querySelector("[data-action='travel-to-object']")) == null || ae.addEventListener("click", () => {
        !this.activeSystemId || !this.selectedObjectId || (this.playerMode ? S(this.mapId, this.activeSystemId, this.selectedObjectId) : this._travelToObject(this.activeSystemId, this.selectedObjectId, l));
      }), (ye = l.querySelector("[data-action='edit-route']")) == null || ye.addEventListener("click", () => {
        this.selectedRouteId && this._openEditPanel("route", this.selectedRouteId);
      }), (be = l.querySelector("[data-action='reveal-route']")) == null || be.addEventListener("click", () => {
        this.selectedRouteId && D(this.mapId, this.selectedRouteId, this.activeSystemId ?? "");
      }), (Te = l.querySelector("[data-action='hide-route']")) == null || Te.addEventListener("click", () => {
        this.selectedRouteId && A(this.mapId, this.selectedRouteId, !0, this.activeSystemId ?? "");
      }), (Pe = l.querySelector("[data-action='delete-route']")) == null || Pe.addEventListener("click", () => {
        this.selectedRouteId && this._confirmDeleteRoute(this.selectedRouteId);
      });
    }
    _applyViewportTransform(f, l = !0, y) {
      var W, Y, te, ne;
      const E = f.querySelector(".gmf-map-stage");
      if (!E || E !== this._viewportStage || !E.isConnected || !((W = this.element) != null && W.contains(E))) return;
      const u = f.querySelector(".gmf-map-viewport");
      if (!u) return;
      const L = y ?? E.getBoundingClientRect();
      if (!y || !this._worldWidth || !this._worldHeight) {
        const Z = u.querySelector(".gmf-map-background");
        Z && (this.zoom = Math.max(1, this.zoom));
        const de = Z != null && Z.naturalWidth && (Z != null && Z.naturalHeight) ? Z.naturalWidth / Z.naturalHeight : null;
        de ? this._adjustWindowToBackground(E, de) : Z || this._adjustWindowToBackground(E, null);
        const ce = Number((Y = u.dataset) == null ? void 0 : Y.hexAspect) || de, ue = L.width / Math.max(1, L.height);
        ce && ce > ue ? (this._worldWidth = L.width, this._worldHeight = L.width / ce) : ce ? (this._worldHeight = L.height, this._worldWidth = L.height * ce) : (this._worldWidth = L.width, this._worldHeight = L.height), u.style.width = `${this._worldWidth}px`, u.style.height = `${this._worldHeight}px`, (te = this._orbitLayer) == null || te.setAspect(this._worldWidth / this._worldHeight), Z && Z.dataset.gmfWorldImageBound !== "true" && (Z.dataset.gmfWorldImageBound = "true", Z.addEventListener("load", () => this._applyViewportTransform(f), { once: !0 }));
      }
      const a = this._worldWidth * this.zoom, g = this._worldHeight * this.zoom, x = Math.max(0, (L.width - a) / 2), $ = Math.max(0, (L.height - g) / 2), O = Math.min(96, L.width * 0.22, L.height * 0.22), U = (Z, de, ce, ue = 0) => {
        const xe = l ? ce - ue : 0;
        return Ee(Z + xe, Math.min(de, 0) + ce - O, ce + O);
      };
      if (this.panX = U(this.panX, L.width - a, x, this._panInsetX), this.panY = U(this.panY, L.height - g, $, this._panInsetY), this._panInsetX = x, this._panInsetY = $, ha(u, L.width, L.height, a, g, this.panX, this.panY), u.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`, u.dataset && u.dataset.gmfZoom !== String(this.zoom)) {
        u.dataset.gmfZoom = String(this.zoom);
        const Z = String(1 / this.zoom);
        u.querySelectorAll(".gmf-waypoint, .gmf-encounter").forEach((de) => {
          de.style.setProperty("--gmf-inverse-zoom", Z);
        });
      }
      (ne = f.querySelector("[data-zoom-label]")) == null || ne.replaceChildren(`${Math.round(this.zoom * 100)}%`);
    }
    setPosition(f = {}) {
      var y;
      const l = (y = super.setPosition) == null ? void 0 : y.call(this, f);
      return this._positionInspector(), l;
    }
    _positionInspector(f = !1) {
      const l = this.element, y = l == null ? void 0 : l.querySelector(".gmf-galaxy");
      if (!l || !(y != null && y.querySelector(".gmf-galaxy__content--inspector > .gmf-system-panel"))) return;
      const { left: E, right: u, width: L } = l.getBoundingClientRect(), g = (parseFloat(getComputedStyle(y).getPropertyValue("--gmf-inspector-width")) || 300) + 18, x = document.documentElement.clientWidth;
      u + g <= x ? y.dataset.inspectorSide = "right" : E >= g ? y.dataset.inspectorSide = "left" : f && L + g + 6 <= x ? this.setPosition({ left: Math.max(6, x - L - g) }) : y.dataset.inspectorSide = "below";
    }
    _adjustWindowToBackground(f, l) {
      const y = f.closest(".window-app, .application, .app");
      if (!y || !this.setPosition) return;
      const E = y.getBoundingClientRect();
      if (!l) {
        this._baseWindowHeight && Math.abs(E.height - this._baseWindowHeight) > 2 && this.setPosition({ height: Math.min(this._baseWindowHeight, window.innerHeight - 24) }), this._baseWindowHeight = null;
        return;
      }
      this._baseWindowHeight ?? (this._baseWindowHeight = E.height);
      const u = f.getBoundingClientRect(), L = Ee(u.width / l, 240, window.innerHeight - 96);
      if (Math.abs(u.height - L) <= 2) return;
      const a = Ee(E.height + L - u.height, 320, window.innerHeight - 24);
      this.setPosition({ height: Math.round(a) });
    }
    _observeViewport(f) {
      var y;
      (y = this._viewportResizeObserver) == null || y.disconnect();
      const l = f.querySelector(".gmf-map-stage");
      this._viewportStage = l, l && (this._viewportResizeObserver = new ResizeObserver(() => this._applyViewportTransform(f)), this._viewportResizeObserver.observe(l));
    }
    _setZoom(f, l) {
      const y = l.querySelector(".gmf-map-background") ? 1 : an;
      this.zoom = Ee(f, y, on), this._applyViewportTransform(l);
    }
    _mountBountyIntelCallout(f) {
      var E;
      if (this._bountyIntelCallout || f.querySelector(".gmf-intel-callout")) return;
      const l = (E = f.matches) != null && E.call(f, ".gmf-map-stage") ? f : f.querySelector(".gmf-map-stage"), y = f;
      !l || !y.querySelector("[data-intel-layer]") || (this._bountyIntelCallout = Xr({
        root: y,
        stage: l,
        resolveItems: (u) => {
          var g;
          const L = le(n(this.mapId)), a = this.activeSystemId ? (g = L.systems.find((x) => x.id === this.activeSystemId)) == null ? void 0 : g.objects.find((x) => x.id === u) : L.systems.find((x) => x.id === u);
          return a ? Gr(a) : [];
        },
        onOpen: (u) => zr(u)
      }));
    }
    _attachPlanetListeners(f) {
      var l, y, E, u, L, a;
      (l = f.querySelector("[data-action='inspect-system']")) == null || l.addEventListener("click", () => {
        var x, $;
        const g = n(this.mapId);
        if (!(this.playerMode && (g == null ? void 0 : g.visibility) !== "players")) {
          if (this.activeSystemId) {
            const U = (x = le(g).systems.find((W) => W.id === this.activeSystemId)) == null ? void 0 : x.objects.find((W) => W.id === this.selectedObjectId);
            if (!We(U)) return;
            this.planetSystemId = this.selectedObjectId;
          } else {
            this.activeSystemId = this.selectedSystemId;
            const O = le(g);
            this.selectedObjectId = (($ = O.systems.find((U) => U.id === this.activeSystemId)) == null ? void 0 : $.primaryObjectId) ?? null, this.planetSystemId = this.selectedObjectId;
          }
          this.render({ force: !0 });
        }
      }), (y = f.querySelector("[data-action='planet-pause']")) == null || y.addEventListener("click", () => {
        var g;
        return (g = this._planetRenderer) == null ? void 0 : g.setPaused(!this._planetRenderer.paused);
      }), (E = f.querySelector("[data-action='planet-zoom-in']")) == null || E.addEventListener("click", () => {
        var g;
        return (g = this._planetRenderer) == null ? void 0 : g.zoom(-0.25);
      }), (u = f.querySelector("[data-action='planet-zoom-out']")) == null || u.addEventListener("click", () => {
        var g;
        return (g = this._planetRenderer) == null ? void 0 : g.zoom(0.25);
      }), (L = f.querySelector("[data-action='planet-reset']")) == null || L.addEventListener("click", () => {
        var g;
        return (g = this._planetRenderer) == null ? void 0 : g.reset();
      }), (a = f.querySelector("[data-action='planet-static']")) == null || a.addEventListener("click", () => {
        this.planetStatic = !this.planetStatic, this.render({ force: !0 });
      }), this._attachPlanetLocationList(f), this._attachLinkedContentDrop(f);
    }
    _getPlanetObject() {
      var l;
      return ((l = le(n(this.mapId)).systems.find((y) => y.id === this.activeSystemId)) == null ? void 0 : l.objects.find((y) => y.id === this.planetSystemId)) ?? null;
    }
    _preparePlanetLocations(f, l) {
      return ((f == null ? void 0 : f.planetLocations) ?? []).filter((y) => y.shape === l).map((y) => {
        var L, a, g, x, $, O;
        const E = (a = (L = game.scenes) == null ? void 0 : L.get) == null ? void 0 : a.call(L, y.sceneId), u = !!(E && ((g = game.user) != null && g.isGM || (x = E.testUserPermission) != null && x.call(E, game.user, "OBSERVER")));
        return {
          ...y,
          name: E ? u || ($ = game.user) != null && $.isGM ? E.name || "Linked Scene" : "Restricted location" : "Missing linked scene",
          accessible: u,
          missing: !E,
          canRemove: !!((O = game.user) != null && O.isGM && !this.playerMode)
        };
      });
    }
    _getPlanetLocationItem(f) {
      var y;
      const l = this._getPlanetObject();
      return this._preparePlanetLocations(l, (y = We(l)) == null ? void 0 : y.shape).find((E) => E.id === f) ?? null;
    }
    _attachPlanetLocationList(f) {
      var E;
      const l = this.element ?? f;
      f.querySelectorAll("[data-planet-scene-drag]").forEach((u) => u.addEventListener("dragstart", (L) => {
        L.dataTransfer && (L.dataTransfer.setData("text/plain", JSON.stringify({ type: "Scene", id: u.dataset.planetSceneDrag, uuid: u.dataset.planetSceneUuid })), L.dataTransfer.effectAllowed = "link");
      })), f.querySelectorAll("[data-unlink-planet-scene]").forEach((u) => u.addEventListener("click", async (L) => {
        var $, O, U;
        L.preventDefault(), L.stopPropagation();
        const a = u.dataset.unlinkPlanetScene ?? "", g = this.planetSystemId || this.selectedObjectId;
        if (!a || !this.activeSystemId || !g) return;
        const x = ((U = (O = ($ = game.scenes) == null ? void 0 : $.get) == null ? void 0 : O.call($, a)) == null ? void 0 : U.name) || "Scene";
        await ge(this.mapId, this.activeSystemId, g, a) && V(`${x} unlinked from this location.`);
      })), f.querySelectorAll("[data-open-linked-scene]").forEach((u) => u.addEventListener("click", () => {
        var a, g, x;
        const L = (g = (a = game.scenes) == null ? void 0 : a.get) == null ? void 0 : g.call(a, u.dataset.openLinkedScene ?? "");
        L != null && L.view ? L.view() : (x = L == null ? void 0 : L.sheet) == null || x.render(!0);
      })), f.querySelectorAll("[data-open-planet-location]").forEach((u) => u.addEventListener("click", () => this._openPlanetLocation(u.dataset.openPlanetLocation ?? ""))), f.querySelectorAll("[data-remove-planet-location]").forEach((u) => u.addEventListener("click", () => this._removePlanetLocation(u.dataset.removePlanetLocation ?? "", f))), f.querySelectorAll("[data-planet-location-drag]").forEach((u) => {
        u.addEventListener("dragstart", (L) => {
          var g;
          if (!L.dataTransfer) return;
          const a = u.dataset.planetLocationDrag ?? "";
          L.dataTransfer.setData("application/x-gmf-surface-location", a), L.dataTransfer.setData("text/plain", JSON.stringify({ type: "GalaxySurfaceLocation", locationId: a })), L.dataTransfer.effectAllowed = "move", (g = l.querySelector("[data-planet-location-trash]")) == null || g.classList.add("is-armed");
        }), u.addEventListener("dragend", () => {
          var L;
          return (L = l.querySelector("[data-planet-location-trash]")) == null ? void 0 : L.classList.remove("is-armed", "is-dragover");
        });
      });
      const y = l.querySelector("[data-planet-location-trash]");
      (y == null ? void 0 : y.dataset.gmfTrashBound) !== "true" && (y && (y.dataset.gmfTrashBound = "true"), y == null || y.addEventListener("dragover", (u) => {
        var L;
        (L = u.dataTransfer) != null && L.types.includes("application/x-gmf-surface-location") && (u.preventDefault(), u.dataTransfer.dropEffect = "move", y.classList.add("is-dragover"));
      }), y == null || y.addEventListener("dragleave", () => y.classList.remove("is-dragover")), y == null || y.addEventListener("drop", (u) => {
        var a;
        u.preventDefault();
        const L = ((a = u.dataTransfer) == null ? void 0 : a.getData("application/x-gmf-surface-location")) ?? "";
        y.classList.remove("is-armed", "is-dragover"), L && this._removePlanetLocation(L, f);
      })), (E = f.querySelector("[data-clear-planet-locations]")) == null || E.addEventListener("click", () => this._clearPlanetLocations(f));
    }
    _attachLinkedContentDrop(f) {
      var y, E;
      const l = f.querySelector("[data-linked-content-drop]");
      !l || !((y = game.user) != null && y.isGM) || this.playerMode || (l.addEventListener("dragover", (u) => {
        u.preventDefault(), u.dataTransfer && (u.dataTransfer.dropEffect = "link"), l.classList.add("is-document-dragover");
      }), l.addEventListener("dragleave", (u) => {
        l.contains(u.relatedTarget) || l.classList.remove("is-document-dragover");
      }), l.addEventListener("drop", async (u) => {
        var x;
        u.preventDefault(), u.stopPropagation(), l.classList.remove("is-document-dragover");
        const L = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !L) return;
        const a = await ys(u), g = (x = le(n(this.mapId)).systems.find(($) => $.id === this.activeSystemId)) == null ? void 0 : x.objects.find(($) => $.id === L);
        if (!a || !g) {
          j("Drop a Foundry Scene or Journal here.");
          return;
        }
        if (a.documentName === "Scene") {
          const $ = [.../* @__PURE__ */ new Set([...g.sceneIds ?? [], a.id])];
          await r(this.mapId, this.activeSystemId, { ...g, sceneIds: $ }), V(`${a.name || "Scene"} linked to ${g.name}.`);
        } else if (a.documentName === "JournalEntry")
          await r(this.mapId, this.activeSystemId, { ...g, journalId: a.id }), V(`${a.name || "Journal"} linked to ${g.name}.`);
        else {
          j("Drop a Foundry Scene or Journal here.");
          return;
        }
      }), (E = f.querySelector("[data-unlink-linked-journal]")) == null || E.addEventListener("click", async (u) => {
        var g;
        u.preventDefault(), u.stopPropagation();
        const L = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !L) return;
        const a = (g = le(n(this.mapId)).systems.find((x) => x.id === this.activeSystemId)) == null ? void 0 : g.objects.find((x) => x.id === L);
        a && await r(this.mapId, this.activeSystemId, { ...a, journalId: "" });
      }));
    }
    _openPlanetLocation(f) {
      var E, u, L;
      const l = this._getPlanetLocationItem(f), y = l ? (u = (E = game.scenes) == null ? void 0 : E.get) == null ? void 0 : u.call(E, l.sceneId) : null;
      if (!l || !y || !l.accessible) {
        j(l != null && l.missing ? "That location is unavailable." : "You do not have permission to view that scene.");
        return;
      }
      y.view ? y.view() : (L = y.sheet) == null || L.render(!0);
    }
    async _removePlanetLocation(f, l) {
      var E;
      if (!((E = game.user) != null && E.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const y = this._getPlanetLocationItem(f);
      !y || !await me(this.mapId, this.activeSystemId, this.planetSystemId, f) || (this._syncPlanetLocations(l), V(`${y.name} removed from the surface.`));
    }
    async _clearPlanetLocations(f) {
      var E, u;
      if (!((E = game.user) != null && E.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const l = this._getPlanetObject(), y = this._preparePlanetLocations(l, (u = We(l)) == null ? void 0 : u.shape);
      for (const L of y) await me(this.mapId, this.activeSystemId, this.planetSystemId, L.id);
      this._syncPlanetLocations(f), y.length && V(`Cleared ${y.length} surface location${y.length === 1 ? "" : "s"}.`);
    }
    async _placePlanetLocation(f, l, y) {
      var a;
      if (!((a = game.user) != null && a.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const E = await _a(f);
      if (!E) {
        j("Drop a Foundry Scene onto the 3D surface.");
        return;
      }
      const u = this._getPlanetObject();
      if (!(u != null && u.sceneIds.includes(E.id))) {
        j(`Link ${E.name || "this scene"} to the object before placing it on the surface.`);
        return;
      }
      await fe(this.mapId, this.activeSystemId, this.planetSystemId, { ...l, sceneId: E.id }) && (this._syncPlanetLocations(y), V(`${E.name || "Scene"} placed on the ${l.shape}. Drag it again to move it.`));
    }
    _syncPlanetLocations(f) {
      var L, a, g;
      const l = this.element ?? f, y = this._getPlanetObject(), E = this._preparePlanetLocations(y, (L = We(y)) == null ? void 0 : L.shape);
      (a = this._planetRenderer) == null || a.setLocations((y == null ? void 0 : y.planetLocations) ?? []);
      const u = l.querySelector("[data-planet-location-list]");
      u && (u.innerHTML = E.length ? E.map((x) => `
        <div class="gmf-planet-location-row ${x.accessible ? "" : "is-restricted"}" ${x.canRemove ? `draggable="true" data-planet-location-drag="${Le(x.id)}" title="Drag to the trash bin to remove"` : ""}>
          <button type="button" data-open-planet-location="${Le(x.id)}" ${x.accessible ? "" : "disabled"}><i class="fa-solid ${x.accessible ? "fa-location-dot" : "fa-lock"}"></i><span>${Le(x.name)}</span></button>
          ${x.canRemove ? `<button type="button" data-remove-planet-location="${Le(x.id)}" title="Remove location" aria-label="Remove ${Le(x.name)}"><i class="fa-solid fa-trash"></i></button>` : ""}
        </div>`).join("") : '<p class="gmf-planet-locations__empty">No surface locations placed.</p>', this._attachPlanetLocationList(u), (g = l.querySelector("[data-planet-location-removal]")) == null || g.toggleAttribute("hidden", E.length === 0));
    }
    refreshPlanetLocations(f, l) {
      this.activeSystemId !== f || this.planetSystemId !== l || this.element && this._syncPlanetLocations(this.element);
    }
    async focusSystem(f, l = {}) {
      var O;
      const y = le(n(this.mapId));
      if (!y.systems.find((U) => U.id === f)) return !1;
      const u = i(y, {
        playerMode: this.playerMode,
        selectedSystemId: f,
        selectedRouteId: null
      });
      if (!((O = u == null ? void 0 : u.systems) != null && O.some((U) => U.id === f))) return !1;
      const L = String(l.focusId || f).slice(0, 80), a = ["distress", "warning", "objective", "custom"].includes(l.kind) ? l.kind : "custom", g = /^#[0-9a-f]{6}$/i.test(l.color ?? "") ? l.color : a === "distress" ? "#ff5c7a" : "#58d8ff", x = Ee(Number(l.duration) || 0, 0, 6e5), $ = Ee(Number(l.zoom) || 1.45, an, on);
      return this.externalFocus = {
        id: L,
        systemId: f,
        kind: a,
        color: g,
        label: String(l.label || (a === "distress" ? "Distress signal" : "Signal located")).slice(0, 120)
      }, this.selectedFactionId = "", this.selectedSystemId = f, this.planetSystemId = null, this.selectedRouteId = null, this._pendingFocusZoom = $, this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, await this.render({ force: !0 }), this.bringToFront(), x > 0 && (this._externalFocusTimeout = globalThis.setTimeout(() => {
        var U;
        ((U = this.externalFocus) == null ? void 0 : U.id) === L && this.clearSystemFocus(L);
      }, x)), !0;
    }
    async focusLocation(f, l = "", y = {}) {
      const u = le(n(this.mapId)).systems.find((a) => a.id === f), L = (u == null ? void 0 : u.objects.find((a) => a.id === l)) ?? (u == null ? void 0 : u.objects.find((a) => a.id === u.primaryObjectId));
      return !u || !L || this.playerMode && (u.visibility !== "players" || Ot(u, L) !== "players") ? !1 : (this.selectedFactionId = "", this.activeSystemId = u.id, this.selectedSystemId = u.id, this.selectedObjectId = L.id, this.selectedRouteId = null, this.planetSystemId = y.detail === !0 && We(L) ? L.id : null, await this.render({ force: !0 }), this.bringToFront(), !0);
    }
    clearSystemFocus(f = "") {
      return !this.externalFocus || f && this.externalFocus.id !== f ? !1 : (this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, this._pendingFocusZoom = null, this.externalFocus = null, this.rendered && this.render({ force: !0 }), !0);
    }
    _centerOnSystem(f, l, y) {
      const E = l.querySelector(".gmf-map-stage");
      if (!E) return;
      const u = E.getBoundingClientRect();
      this.zoom = y, this.panX = u.width / 2 - Number(f.x) / 100 * this._worldWidth * y, this.panY = u.height / 2 - Number(f.y) / 100 * this._worldHeight * y, this._applyViewportTransform(l, !1);
    }
    _onWheelZoom(f, l) {
      f.preventDefault();
      const y = l.querySelector(".gmf-map-stage");
      if (!y) return;
      const E = y.getBoundingClientRect(), u = this.zoom, L = l.querySelector(".gmf-map-background") ? 1 : an, a = Ee(u * Math.exp(-f.deltaY * 15e-4), L, on), g = f.clientX - E.left, x = f.clientY - E.top, $ = (g - this.panX) / u, O = (x - this.panY) / u;
      this.zoom = a, this.panX = g - $ * a, this.panY = x - O * a, this._applyViewportTransform(l, !1, E);
    }
    _startPan(f, l) {
      var W;
      const y = ((W = this.creationPanel) == null ? void 0 : W.kind) === "route", E = (this.hexTool || y) && f.button === 1;
      if (f.button !== 0 && !E || !E && f.target.closest("[data-system-id], [data-route-id], button, input")) return;
      f.preventDefault();
      const u = f.clientX, L = f.clientY, a = this.panX, g = this.panY, x = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      let $ = !1;
      const O = (Y) => {
        $ = $ || Math.abs(Y.clientX - u) > 3 || Math.abs(Y.clientY - L) > 3, this.panX = a + Y.clientX - u, this.panY = g + Y.clientY - L, this._applyViewportTransform(l, !0, x);
      }, U = () => {
        window.removeEventListener("pointermove", O), window.removeEventListener("pointerup", U), window.removeEventListener("pointercancel", U), !(this.hexTool || y) && ($ || (this.selectedFactionId = "", this.selectedRouteId = null, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, this.render({ force: !0 })));
      };
      window.addEventListener("pointermove", O), window.addEventListener("pointerup", U, { once: !0 }), window.addEventListener("pointercancel", U, { once: !0 });
    }
    _startSystemDrag(f, l, y) {
      var Z;
      if (f.button !== 0) return;
      f.preventDefault(), f.stopPropagation(), (Z = y.setPointerCapture) == null || Z.call(y, f.pointerId);
      const E = f.clientX, u = f.clientY, L = this._orbitLayer, a = y.dataset.systemId, g = this.activeSystemId;
      let x = this._pointerToMapPercent(f, l), $ = !1, O = null;
      const U = Array.from(l.querySelectorAll(`[data-route-from="${y.dataset.systemId}"]`)), W = Array.from(l.querySelectorAll(`[data-route-to="${y.dataset.systemId}"]`)), Y = () => {
        L ? L.previewDrag(a, x) : (y.style.left = `${x.x}%`, y.style.top = `${x.y}%`, this._updateConnectedRoutes(U, W, x.x, x.y));
      }, te = (de) => {
        const ce = Math.abs(de.clientX - E), ue = Math.abs(de.clientY - u);
        !$ && ce <= 4 && ue <= 4 || ($ = !0, y.classList.add("is-dragging"), x = this._pointerToMapPercent(de, l), y.dataset.dragged = "true", !O && (O = requestAnimationFrame(() => {
          O = null, Y();
        })));
      }, ne = async (de) => {
        if (O && cancelAnimationFrame(O), y.classList.remove("is-dragging"), window.removeEventListener("pointermove", te), window.removeEventListener("pointerup", ne), window.removeEventListener("pointercancel", ne), (de == null ? void 0 : de.type) === "pointercancel") {
          y.dataset.dragged = "false", L ? L.cancelDrag() : $ && this.render({ force: !0 });
          return;
        }
        if (!(y.isConnected === !1 || g !== this.activeSystemId) && $) {
          Y();
          const ce = L == null ? void 0 : L.finishDrag(a, x);
          if (g)
            try {
              await re(this.mapId, g, a, x.x, x.y, ce) || this.render({ force: !0 });
            } catch {
              L == null || L.cancelDrag(), j("Could not save the location position."), this.render({ force: !0 });
            }
          else await se(this.mapId, y.dataset.systemId, x.x, x.y);
        }
      };
      window.addEventListener("pointermove", te), window.addEventListener("pointerup", ne, { once: !0 }), window.addEventListener("pointercancel", ne, { once: !0 });
    }
    _startMarkerResize(f, l) {
      var O;
      if (f.button !== 0) return;
      f.preventDefault(), f.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
      const y = Ee(Number(l.dataset.iconSize) || 28, 18, 56), E = l.getBoundingClientRect(), u = E.left + E.width / 2, L = E.top + E.height / 2, a = Math.hypot(f.clientX - u, f.clientY - L);
      let g = y;
      l.dataset.dragged = "true", l.classList.add("is-resizing"), (O = l.setPointerCapture) == null || O.call(l, f.pointerId);
      const x = (U) => {
        const W = Math.hypot(U.clientX - u, U.clientY - L);
        g = Ee(Math.round(y + (W - a) / Math.max(this.zoom, 0.01)), 18, 56), l.dataset.iconSize = String(g), l.style.setProperty("--gmf-system-size", `${g}px`);
      }, $ = async () => {
        if (l.classList.remove("is-resizing"), window.removeEventListener("pointermove", x), window.removeEventListener("pointerup", $), window.removeEventListener("pointercancel", $), globalThis.setTimeout(() => {
          l.dataset.dragged = "false";
        }, 0), g !== y)
          if (this.activeSystemId) {
            const U = le(n(this.mapId)).systems.find((Y) => Y.id === this.activeSystemId), W = U == null ? void 0 : U.objects.find((Y) => Y.id === l.dataset.systemId);
            W && await r(this.mapId, this.activeSystemId, { ...W, iconSize: g });
          } else
            await s(this.mapId, { id: l.dataset.systemId, iconSize: g });
      };
      window.addEventListener("pointermove", x), window.addEventListener("pointerup", $, { once: !0 }), window.addEventListener("pointercancel", $, { once: !0 });
    }
    _pointerToMapPercent(f, l) {
      const E = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      return {
        x: Ee((f.clientX - E.left - this.panX) / this.zoom / this._worldWidth * 100, 0, 100),
        y: Ee((f.clientY - E.top - this.panY) / this.zoom / this._worldHeight * 100, 0, 100)
      };
    }
    _updateConnectedRoutes(f, l, y, E) {
      const u = (L, a) => {
        const g = L.getAttribute("points");
        if (g) {
          const x = g.trim().split(/\s+/);
          x[a === 1 ? 0 : x.length - 1] = `${y},${E}`, L.setAttribute("points", x.join(" "));
        } else
          L.setAttribute("x" + a, String(y)), L.setAttribute("y" + a, String(E));
      };
      f.forEach((L) => u(L, 1)), l.forEach((L) => u(L, 2));
    }
    _openContextMenu(f, l) {
      var te;
      if (!((te = game.user) != null && te.isGM) || this.playerMode || f.target.closest(".gmf-context-menu, .gmf-waypoint")) return;
      f.preventDefault(), f.stopPropagation();
      const y = f.target.closest("[data-route-id]"), E = f.target.closest("[data-system-id]"), u = this._pointerToMapPercent(f, l);
      this._contextTarget = y ? { type: "route", id: y.dataset.routeId, position: u } : E ? { type: "system", id: E.dataset.systemId, position: u } : { type: "stage", id: null, position: u };
      const L = l.querySelector("[data-gmf-context-menu]");
      if (!L) return;
      L.querySelectorAll("[data-context-show]").forEach((ne) => {
        ne.hidden = ne.dataset.contextShow !== this._contextTarget.type;
      }), L.hidden = !1;
      const a = L.offsetWidth || 184, g = L.offsetHeight || 260, $ = l.querySelector(".gmf-map-stage").getBoundingClientRect(), O = f.clientX - $.left, U = f.clientY - $.top, W = Math.max(4, $.width - a - 4), Y = Math.max(4, $.height - g - 4);
      L.style.left = `${Ee(O, 4, W)}px`, L.style.top = `${Ee(U, 4, Y)}px`, this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = () => this._hideContextMenu(l), globalThis.setTimeout(() => document.addEventListener("click", this._boundContextClose, { once: !0 }), 0);
    }
    _hideContextMenu(f = null) {
      const l = f ?? this.element ?? null, y = l == null ? void 0 : l.querySelector("[data-gmf-context-menu]");
      y && (y.hidden = !0), this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = null;
    }
    async _handleContextAction(f, l) {
      f.preventDefault(), f.stopPropagation();
      const y = f.currentTarget.dataset.contextAction, E = this._contextTarget;
      this._hideContextMenu(l), E && (y === "add-system" ? this._openCreationPanel("system", { x: E.position.x, y: E.position.y }) : y === "add-entity" ? this.activeSystemId && this._openCreationPanel("entity", { x: E.position.x, y: E.position.y }) : y === "manage-factions" ? (this.creationPanel = null, this.factionRegistry = !0, this.render({ force: !0 })) : y === "add-faction" ? this._openCreationPanel("faction") : y === "edit-map-details" ? this._openCreationPanel("map", le(n(this.mapId)), this.mapId) : y === "export-map" ? b(this.mapId) : y === "edit-system" ? this._openEditPanel("system", E.id) : y === "edit-entity" ? this.activeSystemId && this._openEditPanel("entity", E.id) : y === "add-route-from-marker" ? this._openCreationPanel("route", { fromSystemId: E.id }) : y === "reveal-system" ? await C(this.mapId, E.id) : y === "hide-system" ? await z(this.mapId, E.id, !0) : y === "delete-system" ? await this._confirmDeleteSystem(E.id) : y === "reveal-entity" ? this.activeSystemId && await F(this.mapId, this.activeSystemId, E.id, "players") : y === "hide-entity" ? this.activeSystemId && await F(this.mapId, this.activeSystemId, E.id, "gm") : y === "delete-entity" ? this.activeSystemId && await this._confirmDeleteObject(this.activeSystemId, E.id) : y === "edit-route" ? this._openEditPanel("route", E.id) : y === "reveal-route" ? await D(this.mapId, E.id, this.activeSystemId ?? "") : y === "hide-route" ? await A(this.mapId, E.id, !0, this.activeSystemId ?? "") : y === "delete-route" && await this._confirmDeleteRoute(E.id));
    }
    async _confirmDeleteSystem(f) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, lt) && await X(this.mapId, f);
    }
    async _confirmDeleteObject(f, l) {
      await Dialog.confirm({ title: "Delete Location", content: "<p>Delete this location and its linked content?</p>" }) && (await N(this.mapId, f, l), this.selectedObjectId = null);
    }
    _openCreationPanel(f, l = {}, y = null) {
      var g, x, $, O;
      if (!((g = game.user) != null && g.isGM) || this.playerMode) return;
      const E = le(n(this.mapId)), u = this.activeSystemId ? ((x = E.systems.find((U) => U.id === this.activeSystemId)) == null ? void 0 : x.objects) ?? [] : E.systems;
      if (f === "route" && u.length < 2) {
        j(this.activeSystemId ? "Create at least two locations before adding a route." : "Create at least two systems before adding a route.");
        return;
      }
      const L = l.fromSystemId || (($ = u[0]) == null ? void 0 : $.id) || "", a = f === "map" ? { title: "Galaxy Map", subtitle: "", description: "", backgroundImage: "", visibility: "players", travelApprovalMode: "unanimous" } : f === "system" ? { name: "New System", status: "known", visibility: "gm", description: "", markerImage: "", backgroundImage: "" } : f === "entity" ? {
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
      } : f === "route" ? { type: "safe", visibility: "gm", travelTime: "", fuelCost: 0, notes: "" } : { name: "New Faction", color: "#58d8ff", visibility: "gm", description: "" };
      if (this.hexTool = "", this.creationPanel = {
        kind: f,
        editId: y,
        data: {
          ...a,
          ..._i(),
          ...Jt({}, f === "system"),
          ...l,
          x: Number.isFinite(Number(l.x)) ? Number(l.x) : 50,
          y: Number.isFinite(Number(l.y)) ? Number(l.y) : 50,
          fromSystemId: L,
          toSystemId: l.toSystemId || ((O = u.find((U) => U.id !== L)) == null ? void 0 : O.id) || ""
        }
      }, this.factionRegistry = !1, f === "faction" && this.selectedFactionId === y) {
        this.render({ force: !0 });
        return;
      }
      this.selectedFactionId = "", this.selectedSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 });
    }
    _openEditPanel(f, l, y = !1) {
      var L, a;
      const E = le(n(this.mapId)), u = f === "system" ? E.systems.find((g) => g.id === l) : f === "entity" ? (L = E.systems.find((g) => g.id === this.activeSystemId)) == null ? void 0 : L.objects.find((g) => g.id === l) : f === "route" ? this.activeSystemId ? (a = E.systems.find((g) => g.id === this.activeSystemId)) == null ? void 0 : a.routes.find((g) => g.id === l) : E.routes.find((g) => g.id === l) : E.factions.find((g) => g.id === l);
      u && this._openCreationPanel(f, y ? { ...u, showOrbitEditor: y } : u, l);
    }
    openEditor(f, l = {}) {
      var y;
      return !((y = game.user) != null && y.isGM) || this.playerMode || f === "faction" && !Ve() ? !1 : (this._disposePlanetRenderer(), this.planetSystemId = null, f === "entity" ? (this.activeSystemId = l.systemId || this.activeSystemId, this.selectedSystemId = this.activeSystemId) : f === "route" ? this.activeSystemId = l.systemId || null : ["map", "system", "faction"].includes(f) && (this.activeSystemId = null), f === "map" ? this._openCreationPanel("map", le(n(this.mapId)), this.mapId) : l.id ? this._openEditPanel(f, l.id) : this._openCreationPanel(f, l.defaults || {}), !0);
    }
    _attachCreationPanel(f) {
      var a, g, x, $, O, U, W, Y;
      (a = f.querySelector("[data-action='delete-edited-route']")) == null || a.addEventListener("click", () => {
        var ne;
        const te = this.creationPanel;
        (ne = game.user) != null && ne.isGM && !this.playerMode && (te == null ? void 0 : te.kind) === "route" && te.editId && this._confirmDeleteRoute(te.editId, te);
      }), (g = f.querySelector("[data-action='cancel-panel-create']")) == null || g.addEventListener("click", () => {
        this.creationPanel = null, this.render({ force: !0 });
      }), (x = f.querySelector("[data-action='close-faction-registry']")) == null || x.addEventListener("click", () => {
        this.factionRegistry = !1, this.render({ force: !0 });
      }), ($ = f.querySelector("[data-action='add-inline-faction']")) == null || $.addEventListener("click", () => this._openCreationPanel("faction")), f.querySelectorAll("[data-edit-inline-faction]").forEach((te) => {
        te.addEventListener("click", () => this._openEditPanel("faction", te.dataset.editInlineFaction || ""));
      }), f.querySelectorAll("[data-delete-inline-faction]").forEach((te) => {
        te.addEventListener("click", async () => {
          await Dialog.confirm({ title: "Delete Faction", content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>" }, lt) && (await m(this.mapId, te.dataset.deleteInlineFaction), this.factionRegistry = !0, this.render({ force: !0 }));
        });
      });
      const l = f.querySelector("[data-panel-create-form]");
      if (!l) return;
      const y = l.querySelector('select[name="kind"]'), E = l.querySelector('select[name="parentFactionId"]');
      y && E && y.addEventListener("change", () => {
        E.disabled = y.value !== "minor";
      }), Cn(l);
      const u = ea(
        l,
        ((O = this.creationPanel) == null ? void 0 : O.data) ?? {},
        () => this.activeSystemId ? this._orbitClock(this.activeSystemId).time() : Ue()
      ), L = la(
        l,
        ((U = this.creationPanel) == null ? void 0 : U.data) ?? {},
        l.dataset.createKind === "system" && !((W = this.creationPanel) != null && W.editId)
      );
      if (l.dataset.createKind === "route") {
        const te = le(n(this.mapId)), ne = this.activeSystemId ? te.systems.find((Z) => Z.id === this.activeSystemId) : te;
        ua(l, ((Y = this.creationPanel) == null ? void 0 : Y.data) ?? {}, ne, (ne == null ? void 0 : ne.objects) ?? te.systems, !!this.activeSystemId, f);
      }
      l.addEventListener("submit", async (te) => {
        te.preventDefault();
        const ne = l.dataset.createKind || "", Z = Object.fromEntries(new FormData(l).entries());
        f.querySelectorAll('[form="gmf-panel-editor-form"][name]').forEach((M) => {
          M instanceof HTMLInputElement && ["checkbox", "radio"].includes(M.type) && !M.checked || (Z[M.name] = M.value);
        }), ne === "entity" && (Object.assign(Z, u == null ? void 0 : u()), Z.markerImage = Z.useCustomMarker === "true" ? Z.markerImage ?? "" : "", delete Z.useCustomMarker);
        const de = Number(Z.x), ce = Number(Z.y), ue = this.creationPanel, xe = (ue == null ? void 0 : ue.data) ?? {};
        if (ue != null && ue.editId && (Z.id = ue.editId), L && !await L(Z) || !l.isConnected) return;
        if (ne === "route") {
          const M = xt(Z.routeWaypoints ?? "");
          if (!M) {
            j("Enter up to 32 waypoint pairs between 0 and 100.");
            return;
          }
          Z.waypoints = M, delete Z.routeWaypoints;
        }
        this.creationPanel = null;
        let I = null;
        if (ne === "map") I = await p(this.mapId, { ...xe, ...Z });
        else if (ne === "system")
          delete Z.x, delete Z.y, I = await s(this.mapId, ue != null && ue.editId ? Z : { ...Z, x: de, y: ce });
        else if (ne === "entity" && this.activeSystemId) {
          const { orbit: M, orbits: q, ...P } = xe;
          if (I = await r(this.mapId, this.activeSystemId, { ...P, ...Z, x: de, y: ce }), !I) {
            this.creationPanel = ue;
            return;
          }
        } else if (ne === "route") {
          if (!Z.fromSystemId || !Z.toSystemId || Z.fromSystemId === Z.toSystemId) {
            j(`Choose two different ${this.activeSystemId ? "locations" : "systems"} for the route.`), this._openCreationPanel("route", { ...xe, ...Z }, (ue == null ? void 0 : ue.editId) ?? null);
            return;
          }
          I = await c(this.mapId, { ...xe, ...Z }, this.activeSystemId ?? "");
        } else ne === "faction" && (delete Z.x, delete Z.y, I = await d(this.mapId, Z), this.factionRegistry = !!(I && !this.selectedFactionId && !this.factionPanelOpen));
        !I && ["map", "system", "faction", "route"].includes(ne) && (this.creationPanel = { ...ue, data: { ...xe, ...Z } }), I != null && I.id && (ne === "system" && (this.selectedSystemId = I.id), ne === "entity" && (this.selectedObjectId = I.id), ne === "route" && (this.selectedRouteId = I.id)), this.render({ force: !0 });
      }), globalThis.setTimeout(() => {
        var te;
        return (te = l.querySelector("[autofocus]")) == null ? void 0 : te.focus();
      }, 0);
    }
    _attachAppearancePreview(f) {
      const l = f.querySelector("[data-panel-marker-preview-system]"), y = f.querySelector("[data-panel-marker-preview-icon]"), E = f.querySelector("[data-panel-marker-preview-label]");
      if (!l) return;
      let u = 0;
      const L = ["name", "kind", "status", "iconStyle", "iconColor", "markerImage"].map((g) => f.querySelector(`[name="${g}"]`)), a = async () => {
        const g = (Y, te) => {
          var ne;
          return ((ne = f.querySelector(`[name="${Y}"]`)) == null ? void 0 : ne.value) || te;
        }, x = g("kind", "planet"), $ = g("status", "known"), O = g("iconStyle", x), U = g("markerImage", "").trim();
        l.className = `gmf-system gmf-system--${x} gmf-icon--${O} gmf-status--${$}${U ? " has-custom-marker" : ""}`, l.style.setProperty("--gmf-faction-color", g("iconColor", "#58d8ff")), l.style.setProperty("--gmf-system-size", "42px"), E && (E.textContent = g("name", "New Location"));
        const W = ++u;
        if (y && U) {
          const Y = document.createElement("img");
          Y.className = "gmf-custom-marker__image", Y.src = U, Y.alt = "", Y.draggable = !1, y.replaceChildren(Y);
        } else if (y && kn.includes(O)) {
          const Y = await globalThis.renderTemplate(`${t}/celestial-icon.hbs`, { system: { iconStyle: O } });
          W === u && (y.innerHTML = Y);
        } else y && (y.innerHTML = '<span class="gmf-system__core"></span>');
      };
      L.forEach((g) => {
        g == null || g.addEventListener("input", a), g == null || g.addEventListener("change", a);
      }), a();
    }
    async _confirmDeleteRoute(f, l) {
      const y = this.activeSystemId ?? "";
      if (!await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, lt)) return;
      await H(this.mapId, f, y) && l && this.creationPanel === l && (this.creationPanel = null, this.render({ force: !0 }));
    }
    _submitHexTravel(f, l, y) {
      return this.playerMode ? f ? S(this.mapId, f, l, y) : k(this.mapId, l, y) : _(this.mapId, f, l, y);
    }
    async _travelToSystem(f, l) {
      return this._submitHexTravel("", f);
    }
    async _travelToObject(f, l, y) {
      return this._submitHexTravel(f, l);
    }
    _animateShipTravel(f, l, y, E) {
      var g, x;
      const u = Ue(), L = ((g = this._orbitLayer) == null ? void 0 : g.position(f.id, u)) ?? f, a = ((x = this._orbitLayer) == null ? void 0 : x.position(l.id, u + Ut)) ?? l;
      return Jr(L, a, y, E);
    }
    getOrbitGeometry(f) {
      return this.playerMode || this.activeSystemId !== f || !this._orbitLayer ? null : {
        aspect: this._orbitLayer.aspect,
        motion: this._orbitLayer.motion,
        time: this._orbitClock(f).time()
      };
    }
    _openLinkedJournal() {
      var y, E;
      const f = this._getSelectedRawSystem();
      if (!(f != null && f.journalId)) return;
      const l = (y = game.journal) == null ? void 0 : y.get(f.journalId);
      if (!l) {
        j(`Journal "${f.journalId}" was not found.`);
        return;
      }
      (E = l.sheet) == null || E.render(!0);
    }
    _getSelectedRawSystem() {
      var l;
      const f = le(n(this.mapId));
      return this.activeSystemId ? ((l = f.systems.find((y) => y.id === this.activeSystemId)) == null ? void 0 : l.objects.find((y) => y.id === this.selectedObjectId)) ?? null : f.systems.find((y) => y.id === this.selectedSystemId) ?? null;
    }
    async close(f = {}) {
      var l, y, E, u, L;
      return (l = this._inspectorResize) == null || l.abort(), (y = this._orbitLayer) == null || y.dispose(), this._orbitLayer = null, this._viewportStage = null, (E = this._bountyIntelCallout) == null || E.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), this._hideContextMenu(), this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, (u = this._viewportResizeObserver) == null || u.disconnect(), this._viewportResizeObserver = null, (L = e.immersive) == null || L.setPlanetView(this, !1), we(this), super.close(f);
    }
    _disposePlanetRenderer() {
      var f, l;
      this._planetGeneration++, (f = this._planetLocationCallout) == null || f.dispose(), this._planetLocationCallout = null, (l = this._planetRenderer) == null || l.dispose(), this._planetRenderer = null;
    }
    _setPlanetFallback(f, l) {
      const y = f.querySelector(".gmf-planet-fallback");
      y && (y.style.backgroundImage = l.texture ? `url(${JSON.stringify(l.texture)})` : "none", y.style.backgroundColor = l.color);
      const E = f.querySelector("[data-planet-canvas]");
      E && (E.dataset.planetShape = l.shape, E.dataset.planetPreset = l.preset);
      const u = f.querySelector(".gmf-planet-stage");
      u == null || u.style.setProperty("--gmf-planet-color", l.color);
    }
    async _mountPlanetRenderer(f, l) {
      var a, g, x;
      const y = f.querySelector("[data-planet-canvas]");
      if (!y || !l) return;
      this._setPlanetFallback(f, l);
      const E = this._planetGeneration, u = f.querySelector("[data-action='planet-static']"), L = f.querySelectorAll("[data-planet-control]");
      if (u) {
        const $ = this.planetStatic ? "Enable 3D" : "Static view";
        u.setAttribute("title", $), u.setAttribute("aria-label", $), u.setAttribute("aria-pressed", String(this.planetStatic));
        const O = u.querySelector("i");
        O && (O.className = this.planetStatic ? "fa-solid fa-cube" : "fa-solid fa-image");
      }
      if (this.planetStatic) {
        L.forEach(($) => $.disabled = !0);
        return;
      }
      try {
        const { createPlanetRenderer: $ } = await import("./planet-renderer-B4fWpxmq.js").then((O) => O.H);
        if (E !== this._planetGeneration || !y.isConnected) return;
        L.forEach((O) => O.disabled = !1), this._planetRenderer = $(y, {
          texture: l.texture,
          color: l.color,
          appearancePreset: l.preset,
          shape: l.shape,
          finish: l.finish,
          detailStrength: l.detailStrength,
          locations: ((a = this._getPlanetObject()) == null ? void 0 : a.planetLocations) ?? [],
          canPlaceLocations: !!((g = game.user) != null && g.isGM && !this.playerMode),
          onLocationDrop: (O, U) => void this._placePlanetLocation(O, U, f),
          onInvalidLocationDrop: () => j("Drop the scene directly onto the visible 3D surface."),
          onMarkerHover: (O) => {
            var W;
            const U = this._getPlanetLocationItem(O.id);
            U && ((W = this._planetLocationCallout) == null || W.show(U));
          },
          onMarkerLeave: () => {
            var O;
            return (O = this._planetLocationCallout) == null ? void 0 : O.scheduleHide();
          },
          onMarkerPosition: (O) => {
            var U;
            return (U = this._planetLocationCallout) == null ? void 0 : U.setAnchor(O);
          },
          onMarkerOpen: (O) => this._openPlanetLocation(O.id),
          onMarkerContextMenu: (x = game.user) != null && x.isGM && !this.playerMode ? (O) => void this._removePlanetLocation(O.id, f) : null,
          isVisible: () => !this.minimized,
          onPaused: (O) => {
            const U = f.querySelector("[data-action='planet-pause']");
            if (U) {
              const W = O ? "Resume rotation" : "Pause rotation";
              U.setAttribute("title", W), U.setAttribute("aria-label", W), U.setAttribute("aria-pressed", String(O));
              const Y = U.querySelector("i");
              Y && (Y.className = O ? "fa-solid fa-play" : "fa-solid fa-pause");
            }
          },
          onStopped: () => {
            L.forEach((O) => O.disabled = !0);
          }
        }), this._planetLocationCallout = Wr({ host: y });
      } catch {
        L.forEach(($) => $.disabled = !0);
      }
    }
  }, oe(K, "DEFAULT_OPTIONS", {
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
  }), oe(K, "PARTS", {
    main: {
      template: `${t}/galaxy-map.hbs`
    }
  }), K;
}
function Ca(e) {
  var r;
  const { templateRoot: t, getVisibleMaps: n, openMap: i, clearChooser: s } = e;
  return r = class extends sn() {
    async _prepareContext(o) {
      return { ...await super._prepareContext(o), maps: n() };
    }
    _attachPartListeners(o, d, p) {
      super._attachPartListeners(o, d, p), nn(this, d), d.querySelectorAll("[data-player-open-map]").forEach((m) => {
        m.addEventListener("click", () => {
          i(m.dataset.playerOpenMap, { playerMode: !0 }), this.close();
        });
      });
    }
    async close(o = {}) {
      return s(this), super.close(o);
    }
  }, oe(r, "DEFAULT_OPTIONS", {
    id: "galaxy-map-player-chooser",
    classes: ["galaxy-map", "galaxy-map-framework", "gmf-manager-window", "gmf-map-chooser-window"],
    window: { title: "Choose Galaxy Map", icon: "fa-solid fa-satellite", resizable: !0 },
    position: { width: 480, height: 420 }
  }), oe(r, "PARTS", { main: { template: `${t}/player-map-chooser.hbs` } }), r;
}
function Aa(e, t) {
  var r;
  const { setting: n, title: i, icon: s } = It[t];
  return r = class extends sn() {
    constructor() {
      super(...arguments);
      oe(this, "draft", null);
    }
    async _prepareContext(d) {
      var h;
      const p = await super._prepareContext(d), m = !!((h = game.user) != null && h.isGM && Ve());
      return { ...p, canEdit: m, title: i, scale: t, ratings: m ? this.draft ?? bn(t) : [] };
    }
    _onRender(d, p) {
      var C;
      super._onRender(d, p);
      const h = this.element.querySelector("[data-faction-ratings]");
      if (!h) return;
      const v = () => Array.from(h.querySelectorAll("[data-rating-label]"), (D) => ({
        id: D.dataset.ratingLabel,
        label: D.value
      }));
      (C = h.querySelector("[data-add-rating]")) == null || C.addEventListener("click", () => {
        this.draft = [...v(), { id: $e(t), label: "" }], this.render({ force: !0 });
      }), h.querySelectorAll("[data-remove-rating]").forEach((D) => {
        D.addEventListener("click", () => {
          this.draft = v().filter((z) => z.id !== D.dataset.removeRating), this.render({ force: !0 });
        });
      }), h.addEventListener("submit", async (D) => {
        var N;
        if (D.preventDefault(), !((N = game.user) != null && N.isGM) || !Ve()) return;
        const z = h.querySelector("[data-rating-status]"), F = v().map(({ id: H, label: w }) => ({ id: H, label: w.trim() })), A = F.map((H) => H.label.toLowerCase());
        if (A.includes("") || new Set(A).size !== F.length) {
          z.textContent = "Enter a unique name for each rating.";
          return;
        }
        if (t === "prominence" && A.includes("unrated")) {
          z.textContent = "Unrated is reserved for factions without a prominence rating.";
          return;
        }
        const X = h.querySelector("fieldset");
        if (!X.disabled) {
          X.disabled = !0, z.textContent = "Saving…";
          try {
            await game.settings.set(he, n, { ratings: F }), this.draft = null, z.textContent = `${i} ratings saved.`;
          } catch (H) {
            z.textContent = `Could not save ${t} ratings.`, console.error(`Galaxy Map failed to save ${t} ratings`, H);
          } finally {
            X.disabled = !1;
          }
        }
      });
    }
  }, oe(r, "DEFAULT_OPTIONS", {
    id: `galaxy-map-${t}-settings`,
    window: { title: `${i} Ratings`, icon: s, resizable: !0 },
    position: { width: 520, height: 480 }
  }), oe(r, "PARTS", {
    main: { template: `${e}/faction-rating-settings.hbs`, scrollable: [""] }
  }), r;
}
function Oa(e) {
  Cn(e), e.querySelectorAll("[data-use-custom-marker]").forEach((C) => {
    const D = (C.closest("form") ?? e).querySelector("[data-custom-marker-field]"), z = (D == null ? void 0 : D.querySelector('[name="markerImage"]')) ?? null, F = (D == null ? void 0 : D.querySelectorAll("button")) ?? [], A = () => {
      const X = C.checked;
      D == null || D.classList.toggle("is-disabled", !X), z && (z.disabled = !X), F.forEach((N) => {
        N.disabled = !X;
      }), !X && (z != null && z.value) && (z.value = "", z.dispatchEvent(new Event("input", { bubbles: !0 })), z.dispatchEvent(new Event("change", { bubbles: !0 })));
    };
    C.addEventListener("change", A), A();
  });
  const t = e.querySelector("[data-texture-upload-fields]"), n = e.querySelector('[name="planetTexture"]'), i = e.querySelector('[name="planetPreset"]'), s = e.querySelector('[name="planetShape"]'), r = e.querySelector('[name="planetFinish"]'), c = e.querySelector('[name="planetColor"]'), o = e.querySelector("[data-texture-guide]"), d = e.querySelector("[data-texture-guide-section]"), p = e.querySelectorAll("[data-texture-guide-preview]"), m = () => {
    if (!i || !s) return;
    const C = Fi(i.value, s.value);
    i.replaceChildren(...$i(s.value).map((D) => {
      const z = document.createElement("option");
      return z.value = D.value, z.textContent = D.label, z;
    })), i.value = C;
  }, h = () => {
    const C = (i == null ? void 0 : i.value) === "custom", D = (i == null ? void 0 : i.value) === "none";
    return t && (t.hidden = !C), d && (d.hidden = !C), n && (n.required = C), s && (s.disabled = D), r && (r.disabled = D), c && (c.disabled = (i == null ? void 0 : i.value) !== "color"), C;
  }, v = () => {
    var D;
    if (!o) return;
    const C = (D = n == null ? void 0 : n.value) == null ? void 0 : D.trim();
    C ? o.dataset.hasTexture = "true" : delete o.dataset.hasTexture, p.forEach((z) => {
      z.onerror = C ? () => {
        z.hidden = !0;
      } : null, z.hidden = !C, C ? z.src = C : z.removeAttribute("src");
    });
  };
  i == null || i.addEventListener("change", () => {
    !h() && (n != null && n.value) && (n.value = "", n.dispatchEvent(new Event("change", { bubbles: !0 })));
  }), n == null || n.addEventListener("change", v), s == null || s.addEventListener("change", () => {
    o && (o.dataset.shape = s.value), m(), h();
  }), m(), h(), v();
}
function $a(e) {
  const { notifyError: t, notifyInfo: n, requireGM: i, refreshOpenApps: s, closeOpenMap: r, getOpenMapViews: c } = e, o = (I) => foundry.utils.deepClone(I), d = (I) => game.socket.emit(Oe, { action: "refresh", mapId: I });
  function p() {
    return o(game.settings.get(he, Gt) ?? {});
  }
  async function m(I) {
    return i("save galaxy map data") && await game.settings.set(he, Gt, I ?? {}), I;
  }
  function h(I) {
    var q;
    const M = (q = game.settings.get(he, Gt)) == null ? void 0 : q[I];
    return M ? o(M) : null;
  }
  async function v(I, M, { refresh: q = !0 } = {}) {
    return I[M] = le(I[M]), await m(I), q && s(M), d(M), I[M];
  }
  async function C(I = {}) {
    if (!i("create galaxy maps")) return null;
    const M = p(), q = le(I);
    return M[q.id] = q, await m(M), s(q.id), o(q);
  }
  async function D(I, M = {}) {
    if (!i("update galaxy maps")) return null;
    const q = p();
    if (!q[I])
      return t(`Map "${I}" was not found.`), null;
    const P = le(q[I]), T = le({ ...M, id: I, navigation: M.navigation ?? P.navigation });
    if (Bt(P.navigation, T.navigation)) {
      if (M.confirmedGridGeometry !== Ze(P.navigation.grid))
        return t("Confirm the geometry change in Edit Galaxy to reset its sectors."), null;
      T.navigation.sectors = {};
    }
    const R = new Map(P.systems.map((G) => [G.id, G.navigation])), J = new Set((Array.isArray(M.systems) ? M.systems : []).filter((G) => G == null ? void 0 : G.navigation).map((G) => String(G.id)));
    for (const G of T.systems) {
      const ie = R.get(G.id);
      if (ie && (J.has(G.id) || (G.navigation = ie), Bt(ie, G.navigation)))
        return t("Confirm the geometry change in Edit System to reset its sectors."), null;
    }
    return q[I] = T, await m(q), s(I), o(T);
  }
  function z(I, M) {
    var P;
    const q = Je({
      ...I,
      ...M.navigation,
      grid: { ...I.grid, ...(P = M.navigation) == null ? void 0 : P.grid },
      sectors: I.sectors
    });
    if (Bt(I, q)) {
      if (M.confirmedGridGeometry !== Ze(I.grid))
        return t("The grid geometry changed. Reopen the editor before resetting sectors."), null;
      q.sectors = {};
    }
    return q;
  }
  let F = Promise.resolve();
  function A(I, M, q, P, T) {
    const R = F.then(() => X(I, M, q, P, T));
    return F = R.catch(() => {
    }), R;
  }
  async function X(I, M, q, P, T) {
    var ie;
    if (!i("edit map sectors")) return null;
    const R = p();
    if (!R[I]) return null;
    const J = le(R[I]), G = (ie = M ? J.systems.find((ae) => ae.id === M) : J) == null ? void 0 : ie.navigation;
    if (!(G != null && G.grid.enabled) || Ze(G.grid) !== q)
      return t("The grid changed. Select the sectors again."), null;
    for (const ae of P) {
      const ye = Pn(ae);
      if (!ye || !yt(ye, G.grid)) continue;
      const be = Ie(ye);
      T ? G.sectors[be] = { ...G.sectors[be], ...T } : delete G.sectors[be];
    }
    return R[I] = J, v(R, I);
  }
  async function N(I, M = {}) {
    const q = h(I);
    if (!i("update galaxy map metadata") || !q)
      return q || t(`Map "${I}" was not found.`), null;
    const P = z(Je(q.navigation), M);
    return P ? D(I, {
      ...q,
      navigation: P,
      confirmedGridGeometry: M.confirmedGridGeometry,
      title: M.title,
      subtitle: M.subtitle,
      description: M.description,
      ...Jt({ ...q, ...M }),
      sounds: M.sounds ?? q.sounds,
      backgroundImage: M.backgroundImage,
      visibility: M.visibility,
      travelApprovalMode: M.travelApprovalMode
    }) : null;
  }
  async function H(I) {
    if (!i("delete galaxy maps")) return !1;
    const M = p();
    return M[I] ? (delete M[I], await m(M), r(I), s(), !0) : !1;
  }
  async function w(I) {
    if (!i("duplicate galaxy maps")) return null;
    const M = h(I);
    if (!M)
      return t(`Map "${I}" was not found.`), null;
    const q = le({ ...M, id: $e("map"), title: `${M.title} Copy` }), P = p();
    return P[q.id] = q, await m(P), s(q.id), o(q);
  }
  async function B(I, M = {}) {
    var Te;
    if (!i("save star systems")) return null;
    const q = p();
    if (!q[I])
      return t(`Map "${I}" was not found.`), null;
    const P = le(q[I]), T = P.systems.find((Pe) => Pe.id === M.id);
    if (M.factionId && M.factionId !== (T == null ? void 0 : T.factionId) && !P.factions.some((Pe) => Pe.id === M.factionId))
      return t("Choose a faction on this galaxy map."), null;
    const R = M.objects ?? (T == null ? void 0 : T.objects) ?? [], J = (T == null ? void 0 : T.primaryObjectId) || ((Te = R[0]) == null ? void 0 : Te.id), G = ["image", "sceneIds", "planetLocations", "journalId", "planetPreset", "planetShape", "planetFinish", "planetTexture", "planetColor"], ie = R.map((Pe) => Pe.id !== J ? Pe : oi({
      ...Pe,
      ...Object.fromEntries(G.filter((Q) => M[Q] !== void 0).map((Q) => [Q, M[Q]]))
    })), ae = z(Je(T == null ? void 0 : T.navigation, !T), M);
    if (!ae) return null;
    const ye = es({ ...T, ...M, navigation: ae, objects: ie });
    T || Object.assign(ye, Rt(ye, P.navigation.grid));
    const be = P.systems.findIndex((Pe) => Pe.id === ye.id);
    return be >= 0 ? P.systems[be] = ye : P.systems.push(ye), q[I] = P, await v(q, I), o(ye);
  }
  async function k(I, M, q = {}) {
    var ae, ye, be;
    if (!i("save locations")) return null;
    const P = p(), T = P[I] ? le(P[I]) : null, R = T == null ? void 0 : T.systems.find((Te) => Te.id === M);
    if (!T || !R) return null;
    const J = R.objects.findIndex((Te) => Te.id === q.id), G = R.objects[J], ie = oi({ orbits: G == null ? void 0 : G.orbits, orbit: G == null ? void 0 : G.orbit, ...q });
    if (ie.orbit && !En(R.objects, ie.id, ie.orbit))
      return t("Choose an orbit that exists in this system and does not depend on this location."), null;
    if (G != null && G.orbit || (ae = G == null ? void 0 : G.orbits) != null && ae.length) {
      const Te = S(I, M), Pe = Te.time ?? Ue(), Q = Ht(R.objects).positions(Te.aspect, Pe, Te.motion);
      G.orbit && !ie.orbit && rn(ie, Q.get(ie.id)), G.orbit && ie.orbit && ie.orbit.epoch !== G.orbit.epoch && ie.orbit.centerId === G.orbit.centerId && ie.orbit.orbitId === G.orbit.orbitId && ie.orbit.angle === G.orbit.angle && (ie.orbit.angle = Qt(G.orbit, Pe, Te.motion));
      for (const pe of R.objects)
        ((ye = pe.orbit) == null ? void 0 : ye.centerId) === ie.id && !((be = ie.orbits) != null && be.some((ve) => ve.id === pe.orbit.orbitId)) && rn(pe, Q.get(pe.id));
    }
    return !ie.orbit && (!G || G.x !== ie.x || G.y !== ie.y) && !(G != null && G.orbit) && Object.assign(ie, Rt(ie, R.navigation.grid)), J >= 0 ? R.objects[J] = ie : R.objects.push(ie), R.primaryObjectId || (R.primaryObjectId = ie.id), P[I] = T, await v(P, I), o(ie);
  }
  function S(I, M) {
    var q;
    for (const P of c(I)) {
      const T = (q = P.getOrbitGeometry) == null ? void 0 : q.call(P, M);
      if (T) return T;
    }
    return { aspect: Ri, motion: !0, time: Ue() };
  }
  function b(I, M, q) {
    const P = M.objects.filter((ie) => ie.orbit && (ie.id === q || ie.orbit.centerId === q));
    if (!P.length) return;
    const { aspect: T, motion: R, time: J } = S(I, M.id), G = Ht(M.objects).positions(T, J ?? Ue(), R);
    for (const ie of P) rn(ie, G.get(ie.id));
  }
  const _ = (I, M, q) => {
    var P;
    for (const T of c(I)) (P = T.refreshPlanetLocations) == null || P.call(T, M, q);
  };
  async function V(I, M, q, P = {}) {
    var ye;
    if (!i("place surface locations")) return null;
    const T = p(), R = T[I] ? le(T[I]) : null, J = (ye = R == null ? void 0 : R.systems.find((be) => be.id === M)) == null ? void 0 : ye.objects.find((be) => be.id === q);
    if (!R || !J) return null;
    const G = String(P.sceneId || "");
    if (!J.sceneIds.includes(G))
      return t("Only scenes linked to this object can be placed on its surface."), null;
    const ie = Zi(P), ae = J.planetLocations.findIndex((be) => be.sceneId === G && be.shape === ie.shape);
    return ae >= 0 && (ie.id = J.planetLocations[ae].id), ae >= 0 ? J.planetLocations[ae] = ie : J.planetLocations.push(ie), T[I] = le(R), await m(T), _(I, M, q), game.socket.emit(Oe, { action: "planet-locations", mapId: I, systemId: M, objectId: q }), o(ie);
  }
  async function j(I, M, q, P) {
    var ie;
    if (!i("remove surface locations")) return !1;
    const T = p(), R = T[I] ? le(T[I]) : null, J = (ie = R == null ? void 0 : R.systems.find((ae) => ae.id === M)) == null ? void 0 : ie.objects.find((ae) => ae.id === q);
    if (!R || !J) return !1;
    const G = J.planetLocations.length;
    return J.planetLocations = J.planetLocations.filter((ae) => ae.id !== P), J.planetLocations.length === G ? !1 : (T[I] = le(R), await m(T), _(I, M, q), game.socket.emit(Oe, { action: "planet-locations", mapId: I, systemId: M, objectId: q }), !0);
  }
  async function se(I, M, q, P) {
    var R, J;
    if (!i("unlink scenes from locations")) return !1;
    const T = (J = (R = h(I)) == null ? void 0 : R.systems.find((G) => G.id === M)) == null ? void 0 : J.objects.find((G) => G.id === q);
    return T != null && T.sceneIds.includes(P) ? !!await k(I, M, { ...T, sceneIds: T.sceneIds.filter((G) => G !== P) }) : !1;
  }
  async function re(I, M, q) {
    var J;
    if (!i("delete locations")) return !1;
    const P = p(), T = P[I] ? le(P[I]) : null, R = T == null ? void 0 : T.systems.find((G) => G.id === M);
    return !T || !R ? !1 : (b(I, R, q), R.objects = R.objects.filter((G) => G.id !== q), R.primaryObjectId === q && (R.primaryObjectId = ((J = R.objects[0]) == null ? void 0 : J.id) ?? ""), T.currentLocation.objectId === q && (T.currentLocation.objectId = R.primaryObjectId), P[I] = T, await v(P, I), !0);
  }
  async function fe(I, M, q) {
    var ie;
    if (!i("move locations")) return null;
    const P = p(), T = P[I] ? le(P[I]) : null, R = T == null ? void 0 : T.systems.find((ae) => ae.objects.some((ye) => ye.id === M)), J = T == null ? void 0 : T.systems.find((ae) => ae.id === q), G = R == null ? void 0 : R.objects.find((ae) => ae.id === M);
    return !T || !R || !J || !G ? null : (R.id !== J.id && b(I, R, M), R.objects = R.objects.filter((ae) => ae.id !== M), J.objects.push(G), R.primaryObjectId === M && (R.primaryObjectId = ((ie = R.objects[0]) == null ? void 0 : ie.id) ?? ""), J.primaryObjectId || (J.primaryObjectId = M), T.currentLocation.objectId === M && (T.currentLocation.systemId = J.id), P[I] = T, await v(P, I), o(G));
  }
  async function me(I, M, q) {
    if (!i("set the arrival object")) return null;
    const P = p(), T = P[I] ? le(P[I]) : null, R = T == null ? void 0 : T.systems.find((J) => J.id === M);
    return !T || !(R != null && R.objects.some((J) => J.id === q)) ? null : (R.primaryObjectId = q, T.currentLocation.systemId === M && !T.currentLocation.objectId && (T.currentLocation.objectId = q), P[I] = T, await v(P, I), o(R));
  }
  async function ge(I, M, q, P, T, R) {
    var ye;
    if (!i("place locations")) return null;
    const J = p(), G = J[I] ? le(J[I]) : null, ie = G == null ? void 0 : G.systems.find((be) => be.id === M), ae = ie == null ? void 0 : ie.objects.find((be) => be.id === q);
    if (!G || !ie || !ae) return null;
    if (R) {
      if (((ye = ae.orbit) == null ? void 0 : ye.centerId) !== R.centerId || ae.orbit.orbitId !== R.orbitId) return null;
      ae.orbit.angle = R.angle, ae.orbit.epoch = S(I, M).time ?? Ue();
    } else
      ae.x = Ee(Ne(P, ae.x), 0, 100), ae.y = Ee(Ne(T, ae.y), 0, 100);
    return ae.orbit || Object.assign(ae, Rt(ae, Je(ie.navigation).grid)), J[I] = G, await v(J, I), o(ae);
  }
  async function we(I, M, q, P) {
    var G;
    if (!i("change object visibility")) return null;
    const T = p(), R = T[I] ? le(T[I]) : null, J = (G = R == null ? void 0 : R.systems.find((ie) => ie.id === M)) == null ? void 0 : G.objects.find((ie) => ie.id === q);
    return !R || !J ? null : (J.visibility = Ji.includes(P) ? P : "inherit", J.visibility === "players" && ["undiscovered", "locked"].includes(J.status) && (J.status = "known"), T[I] = R, await v(T, I), o(J));
  }
  async function Fe(I, M) {
    var T;
    if (!i("delete star systems")) return !1;
    const q = p(), P = q[I];
    if (!P) return !1;
    P.systems = P.systems.filter((R) => R.id !== M), P.routes = P.routes.filter((R) => R.fromSystemId !== M && R.toSystemId !== M), P.currentSystemId === M && (P.currentSystemId = ((T = P.systems[0]) == null ? void 0 : T.id) ?? "");
    for (const R of P.factions ?? []) R.headquartersSystemId === M && (R.headquartersSystemId = "");
    return await v(q, I), !0;
  }
  async function K(I, M, q) {
    if (!i("pause travel")) return null;
    const P = p();
    return P[I] ? (P[I].currentLocation = { systemId: M, objectId: "", encounter: q }, P[I].currentSystemId = M, v(P, I)) : null;
  }
  async function Me(I, M) {
    if (!i("set current location")) return null;
    const q = p(), P = q[I] ? le(q[I]) : null, T = P == null ? void 0 : P.systems.find((R) => R.id === M);
    return !P || !T ? (t(`System "${M}" was not found.`), null) : ((P.currentLocation.encounter || P.currentLocation.systemId !== M) && (P.currentLocation = { systemId: M, objectId: T.primaryObjectId }), P.currentSystemId = M, q[I] = P, await v(q, I), o(T));
  }
  async function De(I, M, q) {
    if (!i("set current location")) return null;
    const P = p(), T = P[I] ? le(P[I]) : null, R = T == null ? void 0 : T.systems.find((G) => G.id === M), J = R == null ? void 0 : R.objects.find((G) => G.id === q);
    return !T || !R || !J ? null : (T.currentSystemId = M, T.currentLocation = { systemId: M, objectId: q }, P[I] = T, await v(P, I), o(J));
  }
  async function f(I, M = {}, q = "") {
    var ie;
    if (!i("save routes")) return null;
    const P = p(), T = P[I], R = q ? (ie = T == null ? void 0 : T.systems) == null ? void 0 : ie.find((ae) => ae.id === q) : T;
    if (!T || !R)
      return t(q ? `System "${q}" was not found.` : `Map "${I}" was not found.`), null;
    Array.isArray(R.routes) || (R.routes = []);
    const J = _n(M);
    if (!J.fromSystemId || !J.toSystemId || J.fromSystemId === J.toSystemId)
      return t("Routes require two different systems."), null;
    const G = R.routes.findIndex((ae) => ae.id === J.id);
    return G >= 0 ? R.routes[G] = J : R.routes.push(J), await v(P, I), o(J);
  }
  async function l(I, M, q = "") {
    var J;
    if (!i("delete routes")) return !1;
    const P = p(), T = P[I], R = q ? (J = T == null ? void 0 : T.systems) == null ? void 0 : J.find((G) => G.id === q) : T;
    return R ? (R.routes = (R.routes ?? []).filter((G) => G.id !== M), await v(P, I), !0) : !1;
  }
  async function y(I, M = {}) {
    var J;
    if (!i("save factions")) return null;
    const q = p();
    if (!q[I])
      return t(`Map "${I}" was not found.`), null;
    const P = le(q[I]), T = P.factions.findIndex((G) => G.id === M.id), R = ts({ ...P.factions[T], ...M });
    return R.parentFactionId && (R.parentFactionId === R.id || !P.factions.some((G) => G.id === R.parentFactionId && G.kind === "major")) ? (t("Choose a major faction on this galaxy map as the parent."), null) : R.headquartersSystemId && R.headquartersSystemId !== ((J = P.factions[T]) == null ? void 0 : J.headquartersSystemId) && !P.systems.some((G) => G.id === R.headquartersSystemId) ? (t("Choose a headquarters system on this galaxy map."), null) : (T >= 0 ? P.factions[T] = R : P.factions.push(R), q[I] = P, await v(q, I), o(R));
  }
  async function E(I, M) {
    if (!i("delete factions")) return !1;
    const q = p();
    if (!q[I]) return !1;
    const P = le(q[I]);
    P.factions = P.factions.filter((T) => T.id !== M);
    for (const T of [P, ...P.systems])
      for (const R of Object.values(T.navigation.sectors))
        R.factionId === M && (R.factionId = "");
    for (const T of P.systems) {
      T.factionId === M && (T.factionId = "");
      for (const R of T.objects ?? []) R.factionId === M && (R.factionId = "");
    }
    return q[I] = P, await v(q, I), !0;
  }
  async function u(I, M, q, P, T = "") {
    var ye, be, Te, Pe;
    if (!i(`${P ? "hide" : "reveal"} ${{ faction: "factions", system: "star systems", route: "routes" }[M]}`)) return null;
    const J = p(), G = J[I], ie = T ? (ye = G == null ? void 0 : G.systems) == null ? void 0 : ye.find((Q) => Q.id === T) : G, ae = M === "faction" ? (be = G == null ? void 0 : G.factions) == null ? void 0 : be.find((Q) => Q.id === q) : M === "system" ? (Te = G == null ? void 0 : G.systems) == null ? void 0 : Te.find((Q) => Q.id === q) : (Pe = ie == null ? void 0 : ie.routes) == null ? void 0 : Pe.find((Q) => Q.id === q);
    return !G || !ae ? (t(`${M[0].toUpperCase()}${M.slice(1)} "${q}" was not found.`), null) : (ae.visibility = P ? "gm" : "players", M === "system" && !P && ["undiscovered", "locked"].includes(ae.status) && (ae.status = "known"), await v(J, I), o(ae));
  }
  async function L(I, M, q = !0) {
    const P = await u(I, "faction", M, q);
    return P && n(`${P.name} ${q ? "hidden from" : "visible to"} players.`), P;
  }
  async function a(I, M, { notify: q = !0 } = {}) {
    var G;
    const P = h(I), T = (G = P == null ? void 0 : P.systems) == null ? void 0 : G.find((ie) => ie.id === M), R = T && (T.visibility !== "players" || ["undiscovered", "locked"].includes(T.status)), J = await u(I, "system", M, !1);
    return J ? (R && P.visibility === "players" && Be("revealSystem"), q && U(I, J.id, !!(R && P.visibility === "players")), n(`${J.name} revealed to players.`), J) : null;
  }
  async function g(I, M, q = !0) {
    if (!q) return a(I, M);
    const P = await u(I, "system", M, !0);
    return P && n(`${P.name} hidden from players.`), P;
  }
  async function x(I, M, q = "") {
    const P = await u(I, "route", M, !1, q);
    return P && n("Route revealed to players."), P;
  }
  async function $(I, M, q = !0, P = "") {
    const T = await u(I, "route", M, q, P);
    return T && n(`Route ${q ? "hidden from" : "visible to"} players.`), T;
  }
  async function O(I, M, q, P) {
    var G;
    if (!i("move star systems")) return null;
    const T = p(), R = T[I], J = (G = R == null ? void 0 : R.systems) == null ? void 0 : G.find((ie) => ie.id === M);
    return J ? (J.x = Ee(Ne(q, J.x), 0, 100), J.y = Ee(Ne(P, J.y), 0, 100), Object.assign(J, Rt(J, Je(R.navigation).grid)), await v(T, I, { refresh: !1 }), o(J)) : (t(`System "${M}" was not found.`), null);
  }
  function U(I, M, q = !1) {
    var T, R;
    if (!i("notify players about discoveries")) return;
    const P = (R = (T = h(I)) == null ? void 0 : T.systems) == null ? void 0 : R.find((J) => J.id === M);
    if (!P) {
      t(`System "${M}" was not found.`);
      return;
    }
    game.socket.emit(Oe, { action: "notify", mapId: I, systemId: M, playCue: q, message: `New System Discovered: ${P.name}` }), n(`Discovery notification sent: ${P.name}.`);
  }
  async function W(I, { replace: M = !1 } = {}) {
    if (!i("import galaxy maps")) return null;
    const q = p();
    let P = le(I);
    return q[P.id] && !M && (P = le({ ...P, id: $e("map"), title: `${P.title} Import` })), q[P.id] = P, await m(q), s(P.id), n(`Imported ${P.title}.`), o(P);
  }
  function Y(I) {
    if (!i("export galaxy maps")) return;
    const M = h(I);
    if (!M) {
      t(`Map "${I}" was not found.`);
      return;
    }
    qr(`${_r(M.title)}.json`, le(M));
  }
  const te = () => Object.values(p()).map(le), ne = (I, M) => o(le(h(I)).systems.find((q) => q.id === String(M)) ?? null);
  function Z(I, M) {
    const q = le(h(I));
    for (const P of q.systems) {
      const T = P.objects.find((R) => R.id === String(M));
      if (T) return { systemId: P.id, object: o(T) };
    }
    return null;
  }
  const de = (I, M) => {
    const q = le(h(I)).systems.find((P) => P.id === String(M));
    return [...new Set((q == null ? void 0 : q.objects.flatMap((P) => P.sceneIds)) ?? [])];
  }, ce = (I, M) => {
    var q;
    return [...((q = Z(I, M)) == null ? void 0 : q.object.sceneIds) ?? []];
  };
  function ue(I) {
    return te().flatMap((M) => M.systems.flatMap((q) => q.objects.filter((P) => P.sceneIds.includes(String(I))).map((P) => ({ mapId: M.id, mapTitle: M.title, systemId: q.id, systemName: q.name, object: o(P) }))));
  }
  function xe(I) {
    return te().flatMap((M) => M.systems.filter((q) => q.objects.some((P) => P.sceneIds.includes(String(I)))).map((q) => ({ mapId: M.id, mapTitle: M.title, system: o(q) })));
  }
  return {
    getMapStore: p,
    saveMapStore: m,
    getRawMap: h,
    createMap: C,
    updateMap: D,
    updateMapMetadata: N,
    deleteMap: H,
    duplicateMap: w,
    upsertSystem: B,
    upsertObject: k,
    savePlanetLocation: V,
    removePlanetLocation: j,
    unlinkPlanetScene: se,
    deleteObject: re,
    moveObject: fe,
    setPrimaryObject: me,
    saveObjectPosition: ge,
    setObjectVisibility: we,
    deleteSystem: Fe,
    setCurrentSystem: Me,
    setCurrentObject: De,
    setEncounter: K,
    editSectors: A,
    upsertRoute: f,
    deleteRoute: l,
    upsertFaction: y,
    deleteFaction: E,
    hideFactionFromPlayers: L,
    saveSystemPosition: O,
    revealSystemToPlayers: a,
    hideSystemFromPlayers: g,
    revealRouteToPlayers: x,
    hideRouteFromPlayers: $,
    notifySystemDiscovered: U,
    importMapData: W,
    exportMap: Y,
    getMaps: te,
    getSystem: ne,
    getObject: Z,
    getSceneIdsForSystem: de,
    getSceneIdsForObject: ce,
    getObjectsForScene: ue,
    getSystemsForScene: xe,
    updateOpenPlanetLocations: _
  };
}
function Fa(e, t) {
  return t.path.slice(1).map((n) => {
    const i = e.sectors[Ie(n)];
    return [(i == null ? void 0 : i.encounterChance) ?? 0, (i == null ? void 0 : i.pauseOnEncounter) ?? !1, (i == null ? void 0 : i.macroEnabled) ?? !1, (i == null ? void 0 : i.macroUuid) ?? ""];
  });
}
function Ra(e, t, n) {
  for (let i = n + 1; i < t.path.length; i++) {
    const s = e.sectors[Ie(t.path[i])];
    if (s != null && s.pauseOnEncounter && s.encounterChance > 0 && Math.random() * 100 < s.encounterChance) return i;
  }
  return 0;
}
function Si(e, t, n, i) {
  if (!n && !i) return t.points;
  const s = (o) => St(t.path[o], e.grid), r = [n ? s(n) : t.points[0]];
  let c = 0;
  for (const o of t.points.slice(1, -1)) {
    const d = Ie(kt(o, e.grid));
    for (; c < t.path.length && Ie(t.path[c]) !== d; ) c++;
    if (i && c >= i) break;
    (!n || c >= n) && r.push(o);
  }
  return r.push(i ? s(i) : t.points.at(-1)), r;
}
async function ja(e, t, n, i, s, r = 0, c = 0) {
  const o = globalThis.fromUuid;
  for (let d = r + 1; d <= (c || t.path.length - 1); d++) {
    const p = t.path[d], m = Ie(p), h = e.sectors[m];
    if (h && h.macroEnabled && h.macroUuid)
      try {
        const v = await (o == null ? void 0 : o(h.macroUuid));
        if ((v == null ? void 0 : v.documentName) !== "Macro") throw new Error("Missing Macro");
        await v.execute({ galaxyNavigation: {
          ...n,
          q: p.q,
          r: p.r,
          stepIndex: d,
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
      } catch (v) {
        console.warn("Galaxy Map | Sector macro failed", v), s(`The macro for sector ${m} could not run.`);
      }
  }
  t.hex && !c && i(`Journey complete · ${qt(t)}`);
}
function Na(e) {
  const {
    getRawMap: t,
    setCurrentSystem: n,
    setCurrentObject: i,
    getOpenMapViews: s,
    getAppHtml: r,
    notifyInfo: c,
    notifyError: o,
    getActiveUsers: d,
    getPrimaryGM: p,
    isPrimaryGM: m
  } = e, h = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Set(), F = /* @__PURE__ */ new Set(), A = /* @__PURE__ */ new Map();
  function X(a, g, x, $, O) {
    const U = t(a);
    if (!U) return null;
    const W = le(U);
    if (O) {
      const te = W.currentLocation.encounter;
      if ((te == null ? void 0 : te.requestId) !== O.requestId || te.step !== O.step || W.currentLocation.systemId !== g) return null;
      W.currentSystemId = g || te.origin, W.currentLocation = { systemId: W.currentSystemId, objectId: g ? te.origin : "" };
    }
    const Y = aa(W, g, x, $);
    return Y ? { ...Y, map: W } : null;
  }
  function N(a, g, x) {
    const $ = (O) => x && O.status === "undiscovered" ? "???" : O.name;
    return {
      travelScope: g ? "object" : "system",
      systemId: g,
      fromSystemId: g || a.from.id,
      toSystemId: g || a.to.id,
      fromObjectId: g ? a.from.id : "",
      toObjectId: g ? a.to.id : "",
      fromName: $(a.from),
      toName: $(a.to)
    };
  }
  function H(a, g) {
    const x = a.owner.routes.find(($) => ps($, a.from.id, a.to.id) && (!g || $.visibility === "players"));
    return x ? { routeId: x.id } : { strategy: "direct", profileId: "default" };
  }
  function w(a, g, x, $) {
    const O = X(a, g, x, !0);
    if (!O)
      return o("The origin or travel destination is unavailable."), null;
    if (!p())
      return o("A GM must be online to approve player travel."), null;
    const U = $ ?? H(O, !0);
    let W = "No route is available to that destination.";
    const Y = Pt(O.owner, O.from, O.to, U, {
      ...O,
      onUnavailable: (ne) => {
        W = ne;
      }
    });
    if (!Y)
      return o(W), null;
    const te = {
      action: "travel-request",
      requestId: $e("travel"),
      mapId: a,
      ...N(O, g, !0),
      requesterId: game.user.id,
      course: U,
      quote: ht(Y)
    };
    return game.socket.emit(Oe, te), c(`Travel request sent: ${te.fromName} to ${te.toName}.`), te;
  }
  function B(a, g, x) {
    return w(a, "", g, x);
  }
  function k(a, g, x, $) {
    return w(a, g, x, $);
  }
  function S(a, g) {
    var W, Y;
    if (!g) return;
    D.set(a, g);
    const x = (W = C.get(a)) == null ? void 0 : W.root;
    if (!x) return;
    const $ = x.querySelector("[data-travel-progress-count]"), O = x.querySelector("[data-travel-progress-pending]"), U = x.querySelector("[data-travel-progress-bar]");
    $ && ($.textContent = `${g.acceptedCount} of ${g.requiredApprovals} approvals`), O && (O.textContent = (Y = g.pendingNames) != null && Y.length ? `Waiting for: ${g.pendingNames.join(", ")}` : "All votes received"), U && (U.style.width = `${Math.min(100, g.acceptedCount / Math.max(1, g.requiredApprovals) * 100)}%`);
  }
  function b(a) {
    var W, Y, te, ne, Z;
    if (!(a != null && a.requestId) || a.requesterId === ((W = game.user) == null ? void 0 : W.id) || !((te = a.voterIds) != null && te.includes((Y = game.user) == null ? void 0 : Y.id)) || v.has(a.requestId)) return;
    v.add(a.requestId);
    let g = !1, x = !1, $ = null;
    const O = (de) => {
      if (g) return;
      g = !0;
      const ce = {
        action: "travel-vote",
        requestId: a.requestId,
        mapId: a.mapId,
        userId: game.user.id,
        userName: game.user.name,
        accepted: de
      };
      game.socket.emit(Oe, ce), y(ce);
    }, U = ((ne = xn.find((de) => de.value === a.approvalMode)) == null ? void 0 : ne.label) ?? "Unanimous agreement";
    $ = new Dialog({
      title: "Travel Request",
      content: `<section class="gmf-travel-request">
        <p><strong>${Le(a.requesterName)}</strong> wants to travel on <strong>${Le(a.mapTitle)}</strong>.</p>
        <p>${Le(a.fromName)} &rarr; ${Le(a.toName)}</p>
        <p class="gmf-travel-request__meta">${Le((m() ? (Z = h.get(a.requestId)) == null ? void 0 : Z.fullEstimate : null) ?? a.estimate)}
          ${a.systemId && a.hex ? " · Uses saved orbit positions" : ""}
          ${a.hex ? m() ? " · GM calculation" : " · Known sectors" : ""}</p>
        <p class="gmf-travel-request__mode"><i class="fa-solid fa-users"></i> ${Le(U)}</p>
        <div class="gmf-travel-progress" data-travel-progress aria-live="polite">
          <div class="gmf-travel-progress__bar"><span data-travel-progress-bar></span></div>
          <strong data-travel-progress-count>Waiting for vote status…</strong><span data-travel-progress-pending></span>
        </div></section>`,
      render: (de) => {
        const ce = os(de), ue = C.get(a.requestId);
        ue && (ue.root = ce), S(a.requestId, D.get(a.requestId));
      },
      buttons: {
        accept: { icon: '<i class="fa-solid fa-check"></i>', label: "Accept", callback: () => O(!0) },
        decline: { icon: '<i class="fa-solid fa-xmark"></i>', label: "Decline", callback: () => O(!1) }
      },
      default: "accept",
      close: () => {
        C.delete(a.requestId), x || O(!1);
      }
    }, { classes: ["galaxy-map", "gmf-crud-dialog"], width: 420, height: Math.max(320, Math.min(440, window.innerHeight - 80)) }), C.set(a.requestId, { root: null, resolve: () => {
      x = !0, g = !0, $ == null || $.close();
    } }), $.render(!0);
  }
  const _ = (a) => {
    var g;
    return !!(a != null && a.coordinatorId && a.coordinatorId === ((g = p()) == null ? void 0 : g.id));
  };
  function V(a) {
    const g = si(a);
    return {
      action: "travel-progress",
      requestId: a.requestId,
      mapId: a.mapId,
      requesterId: a.requesterId,
      approvalMode: a.approvalMode,
      acceptedCount: g.acceptedCount,
      declinedCount: g.declinedCount,
      requiredApprovals: g.required,
      participantCount: a.participantCount,
      pendingNames: g.pendingIds.map((x) => {
        var $;
        return (($ = a.voterNames) == null ? void 0 : $[x]) || "Navigator";
      }),
      coordinatorId: game.user.id
    };
  }
  function j(a) {
    const g = V(a);
    return S(a.requestId, g), game.socket.emit(Oe, g), g;
  }
  function se(a) {
    var x, $, O;
    if (!(a != null && a.requestId) || !_(a)) return;
    const g = D.get(a.requestId);
    if (S(a.requestId, a), a.requesterId === ((x = game.user) == null ? void 0 : x.id) && (!g || g.acceptedCount !== a.acceptedCount || g.declinedCount !== a.declinedCount)) {
      const U = ($ = a.pendingNames) != null && $.length ? ` Waiting for ${a.pendingNames.join(", ")}.` : "";
      (O = ui.notifications) == null || O.info(`Travel vote: ${a.acceptedCount}/${a.requiredApprovals} approvals.${U}`);
    }
  }
  function re(a) {
    return !a || typeof a != "object" || a.routeId !== void 0 && (typeof a.routeId != "string" || a.routeId.length > 200) || a.profileId !== void 0 && (typeof a.profileId != "string" || a.profileId.length > 80) || a.strategy !== void 0 && !["direct", "shortest", "fuel", "fastest"].includes(a.strategy) ? null : { routeId: a.routeId, profileId: a.profileId, strategy: a.strategy, waypoints: a.waypoints };
  }
  function fe(a, g, x, $, O, U) {
    const W = X(a, g, x, O, U);
    if (!W || !$.routeId && !W.owner.navigation.grid.enabled) return null;
    const Y = Pt(W.owner, W.from, W.to, $, W);
    if (!Y) return null;
    const te = g ? W.owner.objects : void 0, ne = O && Y.hex ? Pt(W.owner, W.from, W.to, $, {
      objects: te,
      approvedPath: $.routeId ? void 0 : Y.path
    }) : Y;
    if (!ne || ne.path.length !== Y.path.length || ne.path.some((ue, xe) => ue.q !== Y.path[xe].q || ue.r !== Y.path[xe].r)) return null;
    const Z = W.owner.navigation, de = JSON.stringify([
      W.from.id,
      W.from.visibility,
      W.to.visibility,
      W.to.primaryObjectId,
      W.map.travelApprovalMode,
      ht(Y),
      ht(ne),
      ne.hex ? Ze(Z.grid) : "",
      ne.points,
      Fa(Z, ne)
    ]), ce = JSON.stringify([Ze(Z.grid), ne.path.map(Ie), ne.points]);
    return U && (U.itinerary !== ce || !ne.path[U.step]) ? null : { scope: W, publicQuote: Y, actual: ne, navigation: Z, snapshot: de, itinerary: ce };
  }
  function me(a) {
    if (!m() || typeof (a == null ? void 0 : a.requestId) != "string" || !a.requestId || a.requestId.length > 80 || h.has(a.requestId) || z.has(a.requestId)) return null;
    const g = d().find((G) => G.id === a.requesterId && !G.isGM);
    if (!g || typeof a.mapId != "string") return null;
    const x = a.travelScope === "object" ? a.systemId : "";
    if (a.travelScope === "object" && (typeof x != "string" || !x)) return null;
    const $ = x ? a.toObjectId : a.toSystemId, O = x ? a.fromObjectId : a.fromSystemId, U = re(a.course), W = U && fe(a.mapId, x, $, U, !0), Y = F.has(a.mapId) || [...h.values()].some((G) => G.mapId === a.mapId), te = W && W.scope.from.id === O && ht(W.publicQuote) !== a.quote;
    if (Y || !W || W.scope.from.id !== O || te)
      return l(
        { requestId: a.requestId, mapId: a.mapId },
        { reason: Y ? "Another journey is already pending on this map." : te ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." }
      ), null;
    const { scope: ne, publicQuote: Z, actual: de, snapshot: ce } = W, ue = ar(d(), g.id, p(), ne.map.travelApprovalMode), xe = {
      action: "travel-ballot",
      requestId: a.requestId,
      mapId: ne.map.id,
      mapTitle: ne.map.title,
      ...N(ne, x, !0),
      requesterId: g.id,
      requesterName: g.name,
      coordinatorId: game.user.id,
      estimate: qt(Z),
      fullEstimate: qt(de),
      hex: de.hex,
      ...ue,
      accepted: /* @__PURE__ */ new Set(),
      declined: /* @__PURE__ */ new Set(),
      course: U,
      snapshot: ce,
      player: !0,
      timeoutId: globalThis.setTimeout(() => {
        const G = h.get(a.requestId);
        G && l(G, { reason: "Travel request timed out." });
      }, br)
    };
    h.set(xe.requestId, xe), j(xe);
    const { fullEstimate: I, snapshot: M, timeoutId: q, accepted: P, declined: T, course: R, ...J } = xe;
    return J;
  }
  function ge(a) {
    var W;
    const g = le(t(a.mapId)), x = a.travelScope === "object", $ = x ? g.systems.find((Y) => Y.id === a.systemId) : null, O = x ? $ == null ? void 0 : $.objects.find((Y) => Y.id === a.fromObjectId) : g.systems.find((Y) => Y.id === a.fromSystemId), U = x ? $ == null ? void 0 : $.objects.find((Y) => Y.id === a.toObjectId) : g.systems.find((Y) => Y.id === a.toSystemId);
    if (!(!O || !U) && !((a.stopping || a.resuming) && (!Array.isArray(a.points) || a.points.length < 2 || !a.points.every((Y) => Number.isFinite(Y == null ? void 0 : Y.x) && Number.isFinite(Y == null ? void 0 : Y.y))))) {
      try {
        (W = e.onAnimation) == null || W.call(e, a);
      } catch (Y) {
        console.warn("Galaxy Map | Immersive animation failed", Y);
      }
      s(a.mapId).forEach((Y) => {
        var ne;
        const te = r(Y);
        if (te) {
          if (x) {
            if (Y.activeSystemId !== $.id) return;
            Y.selectedObjectId = U.id;
          } else {
            if (Y.activeSystemId) return;
            Y.selectedSystemId = U.id;
          }
          Y.selectedRouteId = null, !(Y.playerMode && (g.visibility !== "players" || x && $.visibility !== "players" || (x ? [O, U].some((Z) => Ot($, Z) !== "players") : [O, U].some((Z) => Z.visibility !== "players")))) && ((ne = Y._animateShipTravel) == null || ne.call(
            Y,
            a.resuming ? a.points[0] : O,
            a.stopping ? a.points.at(-1) : U,
            te,
            a.points
          ));
        }
      });
    }
  }
  function we(a) {
    var g, x;
    !_(a) || a.coordinatorId === ((g = game.user) == null ? void 0 : g.id) || typeof a.mapId != "string" || typeof a.requestId != "string" || A.get(a.mapId) === a.requestId || (A.set(a.mapId, a.requestId), ge(a), (x = e.onTravelCue) == null || x.call(e, a, "depart"));
  }
  function Fe(a) {
    var g, x;
    !_(a) || a.coordinatorId === ((g = game.user) == null ? void 0 : g.id) || !A.has(a.mapId) || A.get(a.mapId) !== a.requestId || (A.delete(a.mapId), (x = e.onTravelCue) == null || x.call(e, a, a.stopping ? "encounter" : "arrive"));
  }
  function K(a) {
    var g;
    h.delete(a.requestId), a.timeoutId && globalThis.clearTimeout(a.timeoutId), v.delete(a.requestId), (g = C.get(a.requestId)) == null || g.resolve(), C.delete(a.requestId), D.delete(a.requestId);
  }
  async function Me(a) {
    var U, W, Y, te, ne;
    const g = a.systemId || "", x = g ? a.toObjectId : a.toSystemId, $ = () => fe(a.mapId, g, x, a.course, a.player, a.resume), O = $();
    if (F.has(a.mapId) || z.has(a.requestId) || !O || O.snapshot !== a.snapshot) {
      l(a, { reason: "That route changed or is no longer available. Choose a route and try again." });
      return;
    }
    F.add(a.mapId), z.add(a.requestId), K(a);
    try {
      const Z = ((U = a.resume) == null ? void 0 : U.step) ?? 0, de = Ra(O.navigation, O.actual, Z), ce = {
        resuming: !!Z,
        stopping: !!de,
        action: "travel-animation",
        requestId: a.requestId,
        mapId: a.mapId,
        ...N(O.scope, g, a.player),
        coordinatorId: game.user.id,
        routeId: a.course.routeId,
        points: Si(O.navigation, O.actual, Z, de)
      }, ue = a.player ? O.publicQuote : (W = fe(a.mapId, g, x, a.course, !0, a.resume)) == null ? void 0 : W.publicQuote, xe = ue && ue.path.length === O.actual.path.length && ue.path.every((R, J) => Ie(R) === Ie(O.actual.path[J]));
      xe && game.socket.emit(Oe, {
        ...ce,
        ...N(O.scope, g, !0),
        points: Si(O.navigation, ue, Z, de)
      }), ge(ce), (Y = e.onTravelCue) == null || Y.call(e, ce, "depart"), await new Promise((R) => globalThis.setTimeout(R, Ut));
      const I = $();
      if (!I || I.snapshot !== a.snapshot || !m()) {
        const R = I && ht(O.publicQuote) !== ht(I.publicQuote);
        l(a, { reason: R ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." });
        return;
      }
      const M = ((te = a.resume) == null ? void 0 : te.requestId) ?? a.requestId, q = I.scope.from.id, P = I.actual.path[de];
      if (!(de ? await e.setEncounter(a.mapId, g, {
        ...P,
        ...St(P, I.navigation.grid),
        origin: q,
        destination: x,
        step: de,
        requestId: M,
        course: a.course,
        player: a.player,
        itinerary: I.itinerary
      }) : a.travelScope === "object" ? await i(a.mapId, g, x) : await n(a.mapId, x))) throw new Error("Could not save the party location");
      (ne = e.onTravelCue) == null || ne.call(e, ce, de ? "encounter" : "arrive"), xe && game.socket.emit(Oe, {
        action: "travel-result",
        mapId: ce.mapId,
        requestId: ce.requestId,
        systemId: g,
        coordinatorId: game.user.id,
        stopping: !!de
      }), a.player && game.socket.emit(Oe, { ...ce, points: void 0, action: "travel-approved" }), c(de ? "Encounter! Travel paused. Choose Continue travel when ready." : `Arrived at ${a.toName}.`), await ja(I.navigation, I.actual, {
        mapId: a.mapId,
        systemId: g,
        requestId: M,
        origin: q,
        destination: x
      }, c, o, Z, de);
    } catch (Z) {
      console.error("Galaxy Map | Travel failed", Z), l(a, { reason: "Travel could not be completed." });
    } finally {
      F.delete(a.mapId);
    }
  }
  function De(a) {
    if (!m()) return o("The primary GM can continue travel.");
    if (F.has(a)) return o("The current travel step is still running.");
    const g = le(t(a) ?? {}), { systemId: x, encounter: $ } = g.currentLocation;
    if (!$) return;
    const O = re($.course), U = O && fe(a, x, $.destination, O, $.player, $);
    return U ? Me({
      mapId: a,
      requestId: $e("travel"),
      ...N(U.scope, x, $.player),
      course: O,
      snapshot: U.snapshot,
      player: $.player,
      resume: $
    }) : o("The course changed or is blocked. Restore it or set a new party location.");
  }
  function f(a, g, x, $) {
    if (!m()) {
      o("The primary GM coordinates travel on this map.");
      return;
    }
    if (F.has(a) || [...h.values()].some((Y) => Y.mapId === a)) {
      o("Another journey is already pending on this map.");
      return;
    }
    const O = X(a, g, x, !1);
    if (!O) {
      o("The origin or travel destination is unavailable.");
      return;
    }
    const U = $ ?? H(O, !1), W = fe(a, g, x, U, !1);
    if (!W) {
      o("No available course to that destination.");
      return;
    }
    return Me({
      mapId: a,
      requestId: $e("travel"),
      ...N(O, g, !1),
      course: U,
      snapshot: W.snapshot,
      player: !1
    });
  }
  function l(a, { voterName: g = "", reason: x = "" } = {}) {
    K(a);
    const $ = x || `${g || "A participant"} declined the request.`, O = {
      action: "travel-declined",
      requestId: a.requestId,
      mapId: a.mapId,
      fromName: a.fromName,
      toName: a.toName,
      voterName: g,
      reason: $,
      coordinatorId: game.user.id
    };
    a.player !== !1 && game.socket.emit(Oe, O), c(`Travel cancelled: ${$}`);
  }
  function y(a) {
    if (!m() || !(a != null && a.requestId)) return;
    const g = h.get(a.requestId);
    if (!g || !g.voterIds.includes(a.userId) || g.accepted.has(a.userId) || g.declined.has(a.userId)) return;
    a.accepted ? g.accepted.add(a.userId) : g.declined.add(a.userId);
    const x = si(g);
    j(g), x.outcome === "approved" ? Me(g) : x.outcome === "declined" && l(g, {
      voterName: a.userName,
      reason: g.approvalMode === "unanimous" ? `${a.userName || "A participant"} declined the unanimous request.` : "The remaining votes cannot reach a majority."
    });
  }
  function E(a) {
    var g;
    A.get(a.mapId) === a.requestId && A.delete(a.mapId), a.requestId && v.delete(a.requestId), (g = C.get(a.requestId)) == null || g.resolve(), C.delete(a.requestId), D.delete(a.requestId);
  }
  function u(a) {
    var g, x;
    !_(a) || a.coordinatorId === ((g = game.user) == null ? void 0 : g.id) || (E(a), (x = ui.notifications) == null || x.info(a.stopping ? "Encounter! Travel paused." : `Travel approved: ${a.fromName} to ${a.toName}.`));
  }
  function L(a) {
    var g, x;
    !_(a) || a.coordinatorId === ((g = game.user) == null ? void 0 : g.id) || (E(a), (x = ui.notifications) == null || x.warn(`Travel cancelled: ${a.reason || `${a.voterName || "A participant"} declined.`}`));
  }
  return {
    requestTravelToSystem: B,
    requestTravelToObject: k,
    initiateGMTravel: f,
    continueTravel: De,
    promptForTravelRequest: b,
    isPrimaryGMMessage: _,
    handleTravelProgress: se,
    trackTravelRequest: me,
    handleTravelAnimation: we,
    handleTravelResult: Fe,
    handleTravelVote: y,
    handleTravelApproved: u,
    handleTravelDeclined: L
  };
}
function Da(e) {
  return `
    <div class="gmf-texture-guide" data-texture-guide data-shape="${Le(e)}">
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
let Ye = null;
const ft = /* @__PURE__ */ new Map();
let Se = null, gt = null;
function Ii(e) {
  return foundry.utils.deepClone(e);
}
function Ke(e) {
  var t;
  (t = ui.notifications) == null || t.error(`[Galaxy Map] ${e}`);
}
function mt(e) {
  var t;
  (t = ui.notifications) == null || t.info(`[Galaxy Map] ${e}`);
}
function An(e = "change galaxy maps") {
  var t;
  return (t = game.user) != null && t.isGM ? !0 : (Ke(`Only a GM can ${e}.`), !1);
}
function bs() {
  return game.users.filter((e) => e.active);
}
function vs() {
  return bs().filter((e) => e.isGM).sort((e, t) => String(e.id).localeCompare(String(t.id)))[0] ?? null;
}
function Ss() {
  var e, t;
  return !!((e = game.user) != null && e.isGM && ((t = vs()) == null ? void 0 : t.id) === game.user.id);
}
const {
  getMapStore: wi,
  saveMapStore: xi,
  getRawMap: pt,
  createMap: Is,
  updateMap: Ga,
  updateMapMetadata: ws,
  deleteMap: xs,
  duplicateMap: Ms,
  upsertSystem: Es,
  upsertObject: Ps,
  savePlanetLocation: Ls,
  removePlanetLocation: Ts,
  unlinkPlanetScene: ks,
  deleteObject: On,
  moveObject: za,
  setPrimaryObject: Ba,
  saveObjectPosition: _s,
  setObjectVisibility: qs,
  deleteSystem: $n,
  setCurrentSystem: Fn,
  setCurrentObject: Rn,
  setEncounter: Ha,
  editSectors: Ua,
  upsertRoute: Cs,
  deleteRoute: jn,
  upsertFaction: As,
  deleteFaction: Nn,
  hideFactionFromPlayers: Os,
  saveSystemPosition: $s,
  revealSystemToPlayers: Fs,
  hideSystemFromPlayers: Dn,
  revealRouteToPlayers: Rs,
  hideRouteFromPlayers: Gn,
  importMapData: js,
  exportMap: zn,
  getMaps: $t,
  getSystem: Va,
  getObject: Ya,
  getSceneIdsForSystem: Xa,
  getSceneIdsForObject: Wa,
  getObjectsForScene: Ja,
  getSystemsForScene: Za,
  updateOpenPlanetLocations: Ka
} = $a({ notifyError: Ke, notifyInfo: mt, requireGM: An, refreshOpenApps: Lt, closeOpenMap: co, getOpenMapViews: Ct });
function Ns(e) {
  var n;
  const t = Ds(e);
  return ((n = t == null ? void 0 : t.closest) == null ? void 0 : n.call(t, ".window-app, .application, .app")) ?? t;
}
function Qa(e) {
  return e.map((t) => {
    var s, r;
    const n = Ns(t);
    if (!n) return null;
    const i = Number.parseInt(((r = (s = globalThis.getComputedStyle) == null ? void 0 : s.call(globalThis, n)) == null ? void 0 : r.zIndex) ?? "", 10);
    return { app: t, zIndex: n.style.zIndex || (Number.isFinite(i) ? String(i) : "") };
  }).filter(Boolean);
}
function dn(e) {
  for (const t of e) {
    const n = Ns(t.app);
    !(n != null && n.isConnected) || !t.zIndex || (n.style.zIndex = t.zIndex);
  }
}
async function Lt(e = null) {
  var r;
  vt.refresh(e);
  const t = [...ft.entries()].filter(([c, o]) => (o == null ? void 0 : o.rendered) && (!e || c === e)).map(([, c]) => c);
  Se != null && Se.rendered && (!e || Se.mapId === e) && t.push(Se);
  const n = [Ye != null && Ye.rendered ? Ye : null, ...t].filter(Boolean), i = Qa(n), s = n.map((c) => Promise.resolve(c.render({ force: !0 })));
  dn(i), await Promise.allSettled(s), dn(i), (r = globalThis.requestAnimationFrame) == null || r.call(globalThis, () => dn(i));
}
function Ct(e) {
  const t = [...ft.values()];
  return Se && t.push(Se), t.filter((n) => (n == null ? void 0 : n.rendered) && n.mapId === e);
}
function Ds(e) {
  return e.element ?? null;
}
const {
  requestTravelToSystem: Bn,
  requestTravelToObject: Hn,
  initiateGMTravel: Gs,
  continueTravel: zs,
  promptForTravelRequest: Mi,
  isPrimaryGMMessage: eo,
  handleTravelProgress: to,
  trackTravelRequest: no,
  handleTravelAnimation: io,
  handleTravelResult: so,
  handleTravelVote: ro,
  handleTravelApproved: ao,
  handleTravelDeclined: oo
} = Na({
  onAnimation: (e) => vt.travel(e),
  onTravelCue: (e, t) => {
    var i;
    const n = e.systemId || "";
    (e.coordinatorId === ((i = game.user) == null ? void 0 : i.id) || vt.isViewing(e.mapId, n) || Ct(e.mapId).some((s) => s.rendered && (s.activeSystemId || "") === n)) && Be(t);
  },
  getRawMap: pt,
  setCurrentSystem: Fn,
  setCurrentObject: Rn,
  setEncounter: Ha,
  getOpenMapViews: Ct,
  getAppHtml: Ds,
  notifyInfo: mt,
  notifyError: Ke,
  getActiveUsers: bs,
  getPrimaryGM: vs,
  isPrimaryGM: Ss
});
function co(e) {
  const t = ft.get(e);
  t && t.close(), (Se == null ? void 0 : Se.mapId) === e && Se.close();
}
function Qe(e, t = {}) {
  var o;
  const n = pt(e);
  if (!n)
    return Ke(`Map "${e}" was not found.`), null;
  const i = !((o = game.user) != null && o.isGM) || t.playerMode === !0;
  if (i && n.visibility !== "players" && !t.broadcast)
    return Ke("That galaxy map is not visible to players."), null;
  const s = i ? `player:${e}` : e, r = i && (Se == null ? void 0 : Se.mapId) === e ? Se : ft.get(s);
  if (r != null && r.rendered)
    return r.bringToFront(), r;
  const c = new ho({ mapId: e, playerMode: i });
  return i ? Se = c : ft.set(s, c), c.render({ force: !0 }), c;
}
async function lo(e, t, n = {}) {
  var s;
  if (!e || !t) return !1;
  const i = Qe(e, {
    playerMode: n.playerMode ?? !((s = game.user) != null && s.isGM),
    broadcast: n.broadcast === !0
  });
  return i != null && i.focusSystem ? i.focusSystem(t, n) : !1;
}
async function Bs(e, t = {}, n = {}) {
  var c, o;
  const i = String(t.systemId || ""), s = String(t.objectId || "");
  if (!e || !i) return !1;
  const r = Qe(e, { playerMode: n.playerMode ?? !((c = game.user) != null && c.isGM), broadcast: n.broadcast === !0 });
  return r ? s && r.focusLocation ? r.focusLocation(i, s, n) : (o = r.focusSystem) == null ? void 0 : o.call(r, i, n) : !1;
}
function uo(e, t = "") {
  var i;
  let n = !1;
  for (const s of Ct(e))
    n = ((i = s.clearSystemFocus) == null ? void 0 : i.call(s, t)) || n;
  return n;
}
function Un() {
  return An("open the map manager") ? (Ye || (Ye = new mo()), Ye.render({ force: !0 }), Ye) : null;
}
function Vn() {
  const e = Hs();
  return e.length ? e.length === 1 ? Qe(e[0].id, { playerMode: !0 }) : (gt || (gt = new po()), gt.render({ force: !0 }), gt) : (mt("No galaxy map is currently visible to players."), null);
}
function Hs() {
  return $t().filter((e) => e.visibility === "players").sort((e, t) => e.title.localeCompare(t.title));
}
function fo() {
  var t;
  const e = $t().sort((n, i) => n.title.localeCompare(i.title));
  return (t = game.user) != null && t.isGM ? e.length === 1 ? Qe(e[0].id) : Un() : Vn();
}
function Us(e) {
  if (An("broadcast galaxy maps")) {
    if (!pt(e)) {
      Ke(`Map "${e}" was not found.`);
      return;
    }
    game.socket.emit(Oe, { action: "open", mapId: e }), mt("Map broadcast sent to players.");
  }
}
const mo = Ar({
  templateRoot: Re,
  getMaps: $t,
  prepareMapForManager: Ea,
  getRawMap: pt,
  importMapData: js,
  exportMap: zn,
  duplicateMap: Ms,
  deleteMap: xs,
  createMap: Is,
  deleteSystem: $n,
  deleteObject: On,
  deleteRoute: jn,
  deleteFaction: Nn,
  openMap: Qe,
  showMapToPlayers: Us,
  hideSystemFromPlayers: Dn,
  hideRouteFromPlayers: Gn,
  hideFactionFromPlayers: Os,
  notifyError: Ke,
  clearManagerApp: (e) => {
    Ye === e && (Ye = null);
  }
}), po = Ca({
  templateRoot: Re,
  getVisibleMaps: Hs,
  openMap: Qe,
  clearChooser: (e) => {
    gt === e && (gt = null);
  }
}), vt = nr({
  getRawMap: pt,
  getMaps: $t,
  openMap: Qe,
  focusLocation: Bs,
  notifyError: Ke,
  initiateGMTravel: Gs,
  continueTravel: zs,
  requestTravelToObject: Hn,
  requestTravelToSystem: Bn,
  closeDetails: async (e) => {
    for (const t of Ct(e)) t.planetSystemId && await t.close();
  }
}), ho = qa({
  immersive: vt,
  templateRoot: Re,
  getRawMap: pt,
  prepareMapForDisplay: Ma,
  upsertSystem: Es,
  upsertObject: Ps,
  upsertRoute: Cs,
  editSectors: Ua,
  upsertFaction: As,
  updateMapMetadata: ws,
  deleteFaction: Nn,
  getTextureGuideMarkup: Da,
  activateObjectEditorControls: Oa,
  revealSystemToPlayers: Fs,
  revealRouteToPlayers: Rs,
  hideSystemFromPlayers: Dn,
  setObjectVisibility: qs,
  hideRouteFromPlayers: Gn,
  deleteSystem: $n,
  deleteObject: On,
  deleteRoute: jn,
  setCurrentSystem: Fn,
  setCurrentObject: Rn,
  requestTravelToSystem: Bn,
  requestTravelToObject: Hn,
  initiateGMTravel: Gs,
  continueTravel: zs,
  exportMap: zn,
  notifyInfo: mt,
  notifyError: Ke,
  saveSystemPosition: $s,
  saveObjectPosition: _s,
  savePlanetLocation: Ls,
  removePlanetLocation: Ts,
  unlinkPlanetScene: ks,
  clearMapView: (e) => {
    e.playerMode && Se === e && (Se = null);
    for (const [t, n] of ft.entries())
      n === e && ft.delete(t);
  }
});
function go() {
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
      return (n = game.user) != null && n.isGM ? Un() : Vn();
    }
  }), !0) : !1;
}
Hooks.once("init", async () => {
  Ks(), game.settings.register(he, Ei, {
    name: "Enable Factions",
    hint: "Show faction controls, ratings, and territories on galaxy maps. Turning this off keeps existing faction data.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    requiresReload: !0,
    onChange: () => Lt()
  });
  for (const e of ["reputation", "prominence"]) {
    const { setting: t, title: n, icon: i, labelsSetting: s, percentagesSetting: r } = It[e];
    for (const [c, o, d] of [[s, "Labels", !0], [r, "Percentages", !1]])
      game.settings.register(he, c, {
        name: `Show ${n} ${o}`,
        hint: d ? `Show the named rating in the ${n} tab.` : `Show a bar and numeric percentage in the ${n} tab.`,
        scope: "world",
        config: Ve(),
        type: Boolean,
        default: d,
        onChange: () => Lt()
      });
    game.settings.register(he, t, {
      scope: "world",
      config: !1,
      type: Object,
      default: { ratings: as(e) },
      onChange: () => Lt()
    }), Ve() && game.settings.registerMenu(he, `faction${n}`, {
      name: `Faction ${n}`,
      label: `Edit ${n} Ratings`,
      hint: `Rename, add, or remove the ${e} ratings available on galaxy maps in this world.`,
      icon: i,
      type: Aa(Re, e),
      restricted: !0
    });
  }
  game.settings.register(he, Gt, {
    onChange: () => vt.refresh(),
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(he, zt, {
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(he, un, {
    scope: "world",
    config: !1,
    type: Boolean,
    default: !1
  }), Handlebars.registerHelper("gmfEq", (e, t) => e === t), Handlebars.registerHelper("gmfJson", (e) => JSON.stringify(e, null, 2)), Handlebars.registerHelper("gmfPercent", (e) => `${Number(e).toFixed(3)}%`), Handlebars.registerHelper("gmfFallback", (e, t) => e || t), Hooks.on("renderDialog", (e, t) => {
    var s, r;
    const n = os(t), i = ((s = n == null ? void 0 : n.closest) == null ? void 0 : s.call(n, ".window-app, .application, .app")) ?? n;
    (r = i == null ? void 0 : i.classList) != null && r.contains("galaxy-map") && kr(e, t);
  }), await loadTemplates([
    `${Re}/map-manager.hbs`,
    `${Re}/galaxy-map.hbs`,
    `${Re}/map-context-menu.hbs`,
    `${Re}/celestial-icon.hbs`,
    `${Re}/object-appearance-panel.hbs`,
    `${Re}/system-details.hbs`,
    `${Re}/faction-panel.hbs`,
    `${Re}/player-map-chooser.hbs`
  ]);
});
Hooks.once("ready", async () => {
  vt.install(), game.galaxyMap = {
    openMap: Qe,
    focusSystem: lo,
    focusLocation: Bs,
    clearSystemFocus: uo,
    openMapManager: Un,
    openGalaxyMapFromSceneControls: fo,
    openPlayerMapChooser: Vn,
    createMap: Is,
    getMaps: $t,
    getSystem: Va,
    getObject: Ya,
    getSceneIdsForSystem: Xa,
    getSystemsForScene: Za,
    getSceneIdsForObject: Wa,
    getObjectsForScene: Ja,
    showMapToPlayers: Us,
    updateMap: Ga,
    updateMapMetadata: ws,
    deleteMap: xs,
    duplicateMap: Ms,
    upsertSystem: Es,
    deleteSystem: $n,
    upsertObject: Ps,
    deleteObject: On,
    moveObject: za,
    setPrimaryObject: Ba,
    upsertRoute: Cs,
    deleteRoute: jn,
    upsertFaction: As,
    deleteFaction: Nn,
    saveSystemPosition: $s,
    saveObjectPosition: _s,
    savePlanetLocation: Ls,
    removePlanetLocation: Ts,
    unlinkPlanetScene: ks,
    setCurrentSystem: Fn,
    setCurrentObject: Rn,
    revealSystemToPlayers: Fs,
    revealRouteToPlayers: Rs,
    hideSystemFromPlayers: Dn,
    setObjectVisibility: qs,
    hideRouteFromPlayers: Gn,
    hideFactionFromPlayers: Os,
    requestTravelToSystem: Bn,
    requestTravelToObject: Hn,
    importMapData: js,
    exportMap: zn
  };
  const e = game.modules.get(he);
  if (e && (e.api = game.galaxyMap), go(), Ss()) {
    const t = wi();
    try {
      await Qs(Object.values(t));
    } catch (i) {
      console.warn("Galaxy Map | Could not migrate navigation sounds", i);
    }
    if (Object.values(t).some((i) => Number((i == null ? void 0 : i.schemaVersion) || 1) < st)) {
      const i = Ii(game.settings.get(he, zt) ?? {});
      Object.keys(i).length || await game.settings.set(he, zt, t);
      const s = Object.fromEntries(Object.entries(t).map(([r, c]) => [r, le(c)]));
      await xi(s), mt('Your galaxy maps were updated to the new format. Everything from the old single map is now inside a system called "System 1", and a backup of the old data was kept.');
    }
    if (!game.settings.get(he, un)) {
      const i = Ii(game.settings.get(he, zt) ?? {}), s = wi();
      let r = 0;
      for (const [c, o] of Object.entries(i)) {
        if (!s[c]) continue;
        const d = le(s[c]);
        for (const p of (o == null ? void 0 : o.systems) ?? []) {
          const m = Ki(p == null ? void 0 : p.planetLocations);
          if (!m.length) continue;
          const h = d.systems.flatMap((v) => v.objects).find((v) => v.id === p.id || v.id === `${p.id}-object`);
          !h || h.planetLocations.length || (h.planetLocations = m.filter((v) => h.sceneIds.includes(v.sceneId)), r += h.planetLocations.length);
        }
        s[c] = le(d);
      }
      r && (await xi(s), mt(`Restored ${r} surface location${r === 1 ? "" : "s"} that went missing in an earlier update.`)), await game.settings.set(he, un, !0);
    }
  }
  game.socket.on(Oe, (t = {}) => {
    var n, i, s, r, c;
    if (t.action === "travel-request") {
      const o = no(t);
      o && (game.socket.emit(Oe, o), Mi(o));
      return;
    }
    if (t.action === "travel-ballot") {
      eo(t) && t.coordinatorId !== ((n = game.user) == null ? void 0 : n.id) && Mi(t);
      return;
    }
    if (t.action === "travel-vote") {
      ro(t);
      return;
    }
    if (t.action === "travel-progress") {
      to(t);
      return;
    }
    if (t.action === "travel-approved") {
      ao(t);
      return;
    }
    if (t.action === "travel-declined") {
      oo(t);
      return;
    }
    if (t.action === "travel-animation") {
      io(t);
      return;
    }
    if (t.action === "travel-result") {
      so(t);
      return;
    }
    if (t.action === "planet-locations") {
      Ka(t.mapId, t.systemId, t.objectId);
      return;
    }
    if (t.action === "refresh") {
      (i = game.user) != null && i.isGM ? Lt(t.mapId) : (Se == null ? void 0 : Se.mapId) === t.mapId && Se.render({ force: !0 });
      return;
    }
    if (!((s = game.user) != null && s.isGM) && (t.action === "open" && t.mapId && (Se == null || Se.close(), Qe(t.mapId, { playerMode: !0, broadcast: !0 })), t.action === "notify")) {
      const o = t.playCue === !0 ? pt(t.mapId) : null;
      (o == null ? void 0 : o.visibility) === "players" && ((r = o.systems) != null && r.some((d) => d.id === t.systemId && d.visibility === "players")) && Be("revealSystem"), (c = ui.notifications) == null || c.info(t.message || "New system discovered."), (Se == null ? void 0 : Se.mapId) === t.mapId && Se.render({ force: !0 });
    }
  }), console.log(`${he} | Ready. API available at game.galaxyMap.`);
});
export {
  aa as A,
  Fr as B,
  qi as D,
  wt as G,
  Ut as T,
  Ve as a,
  Zr as b,
  Kr as c,
  cs as d,
  ji as e,
  Ht as f,
  bo as g,
  qt as h,
  We as i,
  Ze as j,
  en as k,
  Ie as l,
  fr as m,
  fn as n,
  Qt as o,
  Ue as p,
  Pn as q,
  Be as r,
  Ma as s,
  Sa as t,
  Pa as u,
  La as v,
  ht as w,
  Pt as x,
  ps as y,
  Rr as z
};
