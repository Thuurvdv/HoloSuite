var ir = Object.defineProperty;
var sr = (e, t, n) => t in e ? ir(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var de = (e, t, n) => sr(e, typeof t != "symbol" ? t + "" : t, n);
const ye = "galaxy-map", zt = "maps", _i = "enableFactions", rr = "showProminencePercentages", ar = "reputationRatings", or = "prominenceRatings", Bt = "schemaV1Backup", hn = "surfaceLocationRecoveryV2", $e = `module.${ye}`, Re = `modules/${ye}/templates`, qi = "playNavigationSounds", Zt = "navigationSounds", Ut = [
  { key: "select", label: "Select a map item" },
  { key: "enterSystem", label: "Enter a system" },
  { key: "returnGalaxy", label: "Return to the galaxy" },
  { key: "plotRoute", label: "Plot a route" },
  { key: "depart", label: "Depart" },
  { key: "arrive", label: "Arrive" },
  { key: "encounter", label: "Encounter interrupts travel" },
  { key: "revealSystem", label: "Reveal a system" },
  { key: "planetDetails", label: "Open planet details" }
];
function cr() {
  game.settings.register(ye, Zt, {
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(ye, qi, {
    name: "Play Map Navigation Sounds",
    hint: "Play the sounds the GM has chosen for Galaxy Map on this client.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !0
  });
}
function Kt(e) {
  const t = {};
  if (!e || typeof e != "object") return t;
  for (const { key: n } of Ut) {
    const i = e[n];
    i === null ? t[n] = null : typeof i == "string" && i.trim() && (t[n] = i.trim());
  }
  return t;
}
function Ci() {
  var e;
  return Kt((e = game.settings.get(ye, Zt)) == null ? void 0 : e.cues);
}
async function Ai(e) {
  var t;
  return (t = game.user) != null && t.isGM ? (await game.settings.set(ye, Zt, { cues: Kt(e) }), !0) : !1;
}
async function lr(e) {
  var i;
  if ((i = game.settings.get(ye, Zt)) != null && i.cues) return;
  const t = e.map((s) => Kt(s.sounds)), n = {};
  for (const { key: s } of Ut) {
    const r = new Set(t.map((c) => c[s]).filter((c) => c !== void 0));
    r.size === 1 && (n[s] = r.values().next().value);
  }
  await Ai(n);
}
async function Be(e) {
  var i;
  const t = Ci()[e];
  if (!t || game.settings.get(ye, qi) === !1) return;
  const n = (typeof foundry < "u" ? (i = foundry.audio) == null ? void 0 : i.AudioHelper : void 0) ?? (typeof AudioHelper < "u" ? AudioHelper : void 0);
  try {
    await (n == null ? void 0 : n.play({ src: t, volume: 0.45, autoplay: !0, loop: !1 }, !1));
  } catch (s) {
    console.warn("Galaxy Map | Navigation sound could not play", s);
  }
}
function dr(e) {
  return (e == null ? void 0 : e.version) !== 1 || typeof e.mapId != "string" || !e.mapId.trim() ? null : e.scope === "galaxy" ? { version: 1, mapId: e.mapId, scope: "galaxy", systemId: "" } : e.scope === "system" && typeof e.systemId == "string" && e.systemId.trim() ? { version: 1, mapId: e.mapId, scope: "system", systemId: e.systemId } : null;
}
const nt = (e) => {
  var t;
  return dr((t = e == null ? void 0 : e.getFlag) == null ? void 0 : t.call(e, ye, "immersive"));
};
function ur(e, t, n) {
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
      const h = nt(m);
      return (h == null ? void 0 : h.mapId) === d && h.systemId === p;
    });
  }
  function o(d, p = "") {
    if (!e.user.isGM || !(d != null && d.id)) throw Error("A GM and an existing map are required.");
    const m = d.systems.find((A) => A.id === p);
    if (p && !m) throw Error("Missing system.");
    const h = JSON.stringify([d.id, p]), b = c(d.id, p);
    if (b) return Promise.resolve(b);
    if (!r.has(h)) {
      const A = { version: 1, mapId: d.id, scope: m ? "system" : "galaxy", ...m && { systemId: p } };
      r.set(h, s().then((R) => t({
        folder: R.id,
        name: m ? d.title + " / " + m.name + " · 3D" : d.title + " · 3D",
        navigation: !0,
        navName: "Galaxy Map · 3D",
        active: !1,
        grid: { type: 0 },
        backgroundColor: "#03070b",
        thumb: "icons/svg/compass.svg",
        flags: { [ye]: { immersive: A } }
      })).finally(() => r.delete(h)));
    }
    return r.get(h);
  }
  return { find: c, ensure: o };
}
function fr(e, t = () => import("./renderer-DIGrrd16.js")) {
  const n = ur({
    get scenes() {
      return game.scenes;
    },
    get folders() {
      return game.folders;
    },
    get user() {
      return game.user;
    }
  }, ($) => CONFIG.Scene.documentClass.create($), ($) => CONFIG.Folder.documentClass.create($));
  let i = 0, s, r, c = "", o = !1;
  const d = /* @__PURE__ */ new Set();
  function p() {
    i++, d.clear(), s == null || s.dispose(), s = void 0, r == null || r.remove(), r = void 0, c = "";
  }
  function m($, _) {
    p();
    const J = {
      canvas: "Enable Foundry canvas to open the immersive scene.",
      startup: "The immersive view could not start. Check Foundry canvas and WebGL 2 support.",
      context: "The immersive view lost its WebGL context. The 2D map is available.",
      render: "The immersive chart could not be drawn. The 2D map is available."
    };
    e.notifyError(J[_]), $ && e.getRawMap($) && e.openMap($);
  }
  async function h($) {
    var w, U, k, v;
    p();
    const _ = $ == null ? void 0 : $.scene, J = nt(_);
    if (!J) return;
    const N = i;
    c = J.mapId;
    const B = ((w = $.app) == null ? void 0 : w.canvas) ?? ((U = $.app) == null ? void 0 : U.view);
    if (!(B != null && B.parentElement)) return m(c, "canvas");
    try {
      const { mount: y } = await t();
      if (N !== i || !B.isConnected || (await ((k = e.closeDetails) == null ? void 0 : k.call(e, J.mapId)), N !== i || !B.isConnected)) return;
      r = document.createElement("section"), r.className = "gmf-immersive", r.dataset.holosuiteBranding = ye, r.style.zIndex = getComputedStyle(B).zIndex, B.after(r);
      const q = (v = document.getElementById) == null ? void 0 : v.call(document, "sidebar"), X = () => {
        if (N !== i) return;
        const F = B.getBoundingClientRect(), re = q == null ? void 0 : q.getBoundingClientRect(), ae = re && re.width > 180 && re.left > F.left + 320 && re.height > F.height * 0.5 ? Math.min(F.width, re.left - F.left) : F.width;
        Object.assign(r.style, {
          left: F.left + "px",
          top: F.top + "px",
          width: ae + "px",
          height: F.height + "px"
        });
      };
      X(), s = y(r, J, {
        ...e,
        fit: X,
        view: B,
        sidebar: q,
        exit: () => {
          p();
          const F = document.createElement("button");
          F.type = "button", F.className = "gmf-resume", F.textContent = "Resume 3D", F.style.zIndex = getComputedStyle(B).zIndex, F.onclick = async () => {
            var re, ae;
            await ((re = e.closeDetails) == null ? void 0 : re.call(e, J.mapId)), r === F && ((ae = $.scene) == null ? void 0 : ae.id) === _.id && h($);
          }, B.after(F), r = F;
        },
        fail: (F = "render") => {
          N === i && m(J.mapId, F);
        },
        repair: async (F) => {
          !game.user.isGM || !e.getRawMap(F) || await _.setFlag(ye, "immersive", { version: 1, mapId: F, scope: "galaxy", systemId: "" });
        }
      });
    } catch (y) {
      if (N !== i) return;
      console.error("Galaxy Map | Immersive mount failed", y), m(J.mapId, "startup");
    }
  }
  let b;
  function A($) {
    const _ = b;
    _ && (b = void 0, requestAnimationFrame(() => {
      const { target: J, loading: N } = _;
      !$.ready || $.loading || $.scene !== N || game.scenes.viewed !== N || game.scenes.active !== J || J === N || J.view().catch((B) => console.warn("Galaxy Map | Scene switch failed", B));
    }));
  }
  function R() {
    var $;
    Hooks.on("canvasReady", (_) => (A(_), h(_))), Hooks.on("canvasTearDown", p), Hooks.on("updateScene", (_, J) => {
      var N, B, w;
      if (J.active && game.settings.get("core", "noCanvas") && nt(_)) return m(nt(_).mapId, "canvas");
      if (J.active) {
        const U = globalThis.canvas;
        b = U != null && U.loading && (nt(_) || nt(U.scene)) ? { target: _, loading: U.scene } : void 0, U != null && U.ready && A(U);
      }
      _.id === ((B = (N = globalThis.canvas) == null ? void 0 : N.scene) == null ? void 0 : B.id) && ((w = J.flags) != null && w[ye]) && h(canvas);
    }), window.addEventListener("pagehide", p), ($ = globalThis.canvas) != null && $.ready ? h(canvas) : game.settings.get("core", "noCanvas") && nt(game.scenes.active) && m(nt(game.scenes.active).mapId, "canvas");
  }
  async function D($, _, J) {
    var N, B;
    if (!(o || !game.user.isGM)) {
      o = !0;
      try {
        const w = await n.ensure(e.getRawMap($), _);
        if (!w) return;
        if (game.settings.get("core", "noCanvas")) return e.notifyError("Enable Foundry canvas to open the immersive scene.");
        await J.close(), ((B = (N = globalThis.canvas) == null ? void 0 : N.scene) == null ? void 0 : B.id) === w.id && canvas.ready ? await h(canvas) : await w.view();
      } catch (w) {
        console.error(w), e.notifyError("Could not open the immersive scene. Check scene permissions and canvas settings.");
      } finally {
        o = !1;
      }
    }
  }
  return {
    install: R,
    open: D,
    start: h,
    stop: p,
    find: n.find,
    setPlanetView($, _) {
      if (!s) return;
      const J = d.size > 0;
      _ ? d.add($) : d.delete($), J !== d.size > 0 && s.setPaused(!J);
    },
    refresh: ($) => {
      if (!(!s || $ && $ !== c))
        try {
          s.refresh();
        } catch (_) {
          console.error("Galaxy Map | Immersive refresh failed", _), m(c, "render");
        }
    },
    travel: ($) => {
      $.mapId === c && (s == null || s.travel($));
    },
    isViewing: ($, _) => $ === c && (s == null ? void 0 : s.isViewing(_))
  };
}
function dt(e, t, n, i) {
  const s = e === "" || e == null ? NaN : Number(e);
  return Number.isFinite(s) ? Math.min(i, Math.max(n, s)) : t;
}
function $i(e = {}) {
  return {
    elevation: dt(e.elevation, 0, -200, 200),
    scale3d: dt(e.scale3d, 1, 0.1, 12)
  };
}
function Oi(e = {}) {
  return {
    ...$i(e),
    inclination: dt(e.inclination, 0, -90, 90),
    axialTilt: dt(e.axialTilt, 0, -180, 180),
    rotationSpeed: dt(e.rotationSpeed, 1.5, -90, 90)
  };
}
function Qt(e = {}, t = !1) {
  const n = (i, s) => t && (e[i] == null || e[i] === "") ? null : s;
  return {
    skyImage: typeof e.skyImage == "string" ? e.skyImage.trim().replace(/^modules\/galaxy-map\/assets\/space-panorama\.png$/, Fi) : "",
    skyBrightness: n("skyBrightness", dt(e.skyBrightness, 70, 0, 200)),
    territoryThickness: n("territoryThickness", dt(e.territoryThickness, 9, 1, 100))
  };
}
const Fi = "modules/galaxy-map/assets/space-panorama.webp";
function _o(e, t) {
  return {
    panorama: (t == null ? void 0 : t.skyImage) || e.skyImage || Fi,
    brightness: ((t == null ? void 0 : t.skyBrightness) ?? e.skyBrightness ?? 70) / 100,
    thickness: (t == null ? void 0 : t.territoryThickness) ?? e.territoryThickness ?? 9
  };
}
const Tt = [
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
], Ri = [
  ...Tt,
  { value: "color", label: "Flat color" },
  { value: "custom", label: "Custom texture" },
  { value: "none", label: "No detail view" }
], mr = [
  { value: "sphere", label: "Sphere" },
  { value: "cube", label: "Cube" },
  { value: "donut", label: "Donut" },
  { value: "asteroid", label: "Asteroid" },
  { value: "crystal", label: "Crystal" },
  { value: "cylinder", label: "Cylinder" }
], pr = [
  { value: "smooth", label: "Smooth" },
  { value: "matte", label: "Matte" },
  { value: "holographic", label: "Holographic" }
];
function en(e) {
  return mr.some((t) => t.value === e) ? String(e) : "sphere";
}
function ji(e) {
  return pr.some((t) => t.value === e) ? String(e) : "smooth";
}
function Pn(e) {
  return e === "auto" ? "ice" : Ri.some((t) => t.value === e) ? String(e) : "ice";
}
const Ni = /* @__PURE__ */ new Set(["color", "custom", "none"]), ci = {
  sphere: Tt.map((e) => e.value).filter((e) => !["prison", "anomaly", "cube", "donut-planet"].includes(e)),
  cube: ["cube"],
  donut: ["donut-planet"],
  asteroid: ["asteroid"],
  crystal: ["anomaly"],
  cylinder: ["prison"]
};
function Di(e) {
  const t = new Set(ci[en(e)] ?? ci.sphere);
  return Ri.filter((n) => t.has(n.value) || Ni.has(n.value));
}
function Gi(e, t) {
  var s;
  const n = Pn(e), i = Di(t);
  return i.some((r) => r.value === n) ? n : ((s = i.find((r) => !Ni.has(r.value))) == null ? void 0 : s.value) ?? "color";
}
function hr(e) {
  return e === "black-hole";
}
function We(e, t = "") {
  if (!e || e.obscured || e.planetPreset === "none") return null;
  const n = Pn(e.planetPreset), i = Tt.find((c) => c.value === t) ?? Tt.find((c) => c.value === n) ?? Tt[0], s = !t && n === "custom" && !!e.planetTexture, r = !t && n === "color";
  return {
    texture: r ? null : s ? e.planetTexture : `modules/galaxy-map/assets/planets/${i.texture}`,
    label: r ? "Flat color" : s ? "Custom texture" : i.label,
    preset: r ? "color" : s ? "custom" : i.value,
    color: r ? e.planetColor || "#58d8ff" : i.color,
    shape: en(e.planetShape),
    finish: ji(e.planetFinish)
  };
}
const Tn = [
  { value: "gm", label: "GM approval" },
  { value: "majority", label: "Majority vote" },
  { value: "unanimous", label: "Unanimous agreement" }
];
function Ln(e) {
  return Tn.some((t) => t.value === e) ? String(e) : "unanimous";
}
function gr(e, t, n, i) {
  const s = Ln(i), r = [...new Map((e ?? []).filter((h) => h == null ? void 0 : h.id).map((h) => [String(h.id), h])).values()], c = s === "gm" ? n != null && n.id ? [n] : [] : r.filter((h) => String(h.id) !== String(t)), o = c.map((h) => String(h.id)), d = Object.fromEntries(c.map((h) => [String(h.id), String(h.name || "Navigator").slice(0, 80)])), p = o.length + (s === "gm" ? 0 : 1), m = s === "gm" ? 1 : s === "majority" ? Math.floor(p / 2) + 1 : p;
  return { approvalMode: s, voterIds: o, voterNames: d, participantCount: p, requiredApprovals: m };
}
function li(e) {
  const t = Ln(e == null ? void 0 : e.approvalMode), n = [...new Set(((e == null ? void 0 : e.voterIds) ?? []).map((m) => String(m)))], i = new Set([...(e == null ? void 0 : e.accepted) ?? []].map((m) => String(m))), s = new Set([...(e == null ? void 0 : e.declined) ?? []].map((m) => String(m))), r = t === "gm" ? 0 : 1, c = Math.max(1, Number(e == null ? void 0 : e.requiredApprovals) || (t === "unanimous" ? n.length + 1 : 1)), o = r + n.filter((m) => i.has(m)).length, d = n.filter((m) => s.has(m)).length, p = n.filter((m) => !i.has(m) && !s.has(m));
  return o >= c ? { outcome: "approved", acceptedCount: o, declinedCount: d, required: c, pendingIds: p } : t === "unanimous" && d > 0 ? { outcome: "declined", acceptedCount: o, declinedCount: d, required: c, pendingIds: p } : o + p.length < c ? { outcome: "declined", acceptedCount: o, declinedCount: d, required: c, pendingIds: p } : { outcome: "pending", acceptedCount: o, declinedCount: d, required: c, pendingIds: p };
}
const zi = 16 / 9;
function Ue() {
  var t;
  const e = typeof game > "u" || (t = game.time) == null ? void 0 : t.serverTime;
  return Number.isFinite(e) ? e : Date.now();
}
function Bi(e = Ue) {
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
function tn(e) {
  return (e % 360 + 360) % 360;
}
function yr(e) {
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
        angle: tn(Ge(s.angle, 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)),
        epoch: Ge(s.epoch, 0, 0, Number.MAX_SAFE_INTEGER)
      };
    }
    t.set(n.id, i);
  }
  return [...t.values()];
}
function br(e) {
  if (!(typeof (e == null ? void 0 : e.centerId) != "string" || !e.centerId || typeof e.orbitId != "string" || !e.orbitId))
    return {
      centerId: e.centerId,
      orbitId: e.orbitId,
      angle: tn(Ge(e.angle, 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)),
      period: Number(e.period) > 0 ? Ge(e.period, 60, 5, 3600) : 0,
      clockwise: e.clockwise !== !1,
      epoch: Ge(e.epoch, 0, 0, Number.MAX_SAFE_INTEGER)
    };
}
function kn(e, t, n) {
  const i = new Map(e.map((s) => [s.id, s]));
  return Hi(i, t, n);
}
function Hi(e, t, n) {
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
function nn(e, t, n = !0) {
  if (!n || !e.period) return e.angle;
  const i = (t - e.epoch) % (e.period * 1e3);
  return tn(e.angle + i / (e.period * 1e3) * 360 * (e.clockwise ? 1 : -1));
}
function gn(e, t) {
  return { x: e / Math.max(1, t), y: e * Math.min(1, t) };
}
function Ui(e, t, n) {
  return tn(Math.atan2(e.y - t.y, (e.x - t.x) * n) * 180 / Math.PI);
}
function Vt(e, t = /* @__PURE__ */ new Set()) {
  const n = new Map(e.map((d) => [d.id, d])), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
  function c(d) {
    var h;
    if (r.has(d.id) || (r.add(d.id), !d.orbit)) return;
    const p = n.get(d.orbit.centerId), m = (h = p == null ? void 0 : p.orbits) == null ? void 0 : h.find((b) => {
      var A;
      return b.id === ((A = d.orbit) == null ? void 0 : A.orbitId);
    });
    if (p && m && Hi(n, d.id, d.orbit) && (c(p), !s.has(p.id) && !t.has(p.id))) {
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
      const b = /* @__PURE__ */ new Map();
      function A(R) {
        const D = b.get(R.id);
        if (D) return D;
        const $ = i.get(R.id), _ = (h == null ? void 0 : h.id) === R.id ? h.point : R;
        let J = { x: _.x, y: _.y };
        if ($) {
          const N = A(n.get($.attachment.centerId)), w = ((h == null ? void 0 : h.id) === R.id ? h.angle ?? Ui(_, N, d) : nn($.attachment, p, m)) * Math.PI / 180, U = gn($.orbit.radius, d);
          J = { x: N.x + U.x * Math.cos(w), y: N.y + U.y * Math.sin(w) };
        }
        return b.set(R.id, J), J;
      }
      return e.forEach(A), b;
    }
  };
}
function cn(e, t) {
  t && (e.x = Ge(t.x, e.x, 0, 100), e.y = Ge(t.y, e.y, 0, 100)), delete e.orbit;
}
const Et = 16 / 9, Vi = [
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
function Me(e) {
  return `${e.q},${e.r}`;
}
function _n(e) {
  if (!/^-?\d{1,4},-?\d{1,4}$/.test(e)) return null;
  const [t, n] = e.split(",").map(Number);
  return { q: t, r: n };
}
function Yi(e, t) {
  const n = e.q - t.q, i = e.r - t.r;
  return Math.max(Math.abs(n), Math.abs(i), Math.abs(n + i));
}
function yn(e, t) {
  const n = -e - t;
  let i = Math.round(e), s = Math.round(t);
  const r = Math.abs(i - e), c = Math.abs(s - t), o = Math.abs(Math.round(n) - n);
  return r > c && r > o ? i = -s - Math.round(n) : c > o && (s = -i - Math.round(n)), { q: i || 0, r: s || 0 };
}
function vr(e, t, n) {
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
function Sr(e, t, n) {
  return n.orientation === "flat" ? { q: e, r: t - Math.floor(e / 2) } : { q: e - Math.floor(t / 2), r: t };
}
function _t(e, t) {
  const n = (e.x - t.originX) * t.aspect / t.size, i = (e.y - t.originY) / t.size;
  return t.orientation === "flat" ? yn(2 * n / 3, i / Math.sqrt(3) - n / 3) : yn(n / Math.sqrt(3) - i / 3, 2 * i / 3);
}
function wt(e, t) {
  const { q: n, r: i } = e, s = t.orientation === "flat";
  return {
    x: t.originX + t.size / t.aspect * (s ? 1.5 * n : Math.sqrt(3) * (n + i / 2)),
    y: t.originY + t.size * (s ? Math.sqrt(3) * (i + n / 2) : 1.5 * i)
  };
}
function sn(e, t) {
  const n = wt(e, t);
  return Array.from({ length: 6 }, (i, s) => {
    const r = (s + (t.orientation === "point" ? 0.5 : 0)) * Math.PI / 3;
    return { x: n.x + t.size * Math.cos(r) / t.aspect, y: n.y + t.size * Math.sin(r) };
  });
}
function qt(e) {
  return e.x >= 0 && e.x <= 100 && e.y >= 0 && e.y <= 100;
}
function yt(e, t) {
  const n = wt(e, t);
  if (qt(n)) return !0;
  const i = t.orientation === "flat", s = Math.abs(n.x - 50) * t.aspect, r = Math.abs(n.y - 50), c = 50 * t.aspect, o = 50, d = Math.sqrt(3) * t.size / 2;
  if (s > c + (i ? t.size : d) || r > o + (i ? d : t.size)) return !1;
  const p = i ? Math.sqrt(3) / 2 : 0.5, m = i ? 0.5 : Math.sqrt(3) / 2;
  return p * s + m * r <= p * c + m * o + d + 1e-8;
}
function Xi(e, t) {
  const n = Yi(e, t);
  return n ? Array.from({ length: n + 1 }, (i, s) => yn(
    (e.q * (n - s) + t.q * s) / n + 1e-7,
    (e.r * (n - s) + t.r * s) / n + 1e-7
  )) : [e];
}
function Ir(e) {
  const t = e.slice(0, 1);
  for (let n = 1; n < e.length; n++) t.push(...Xi(e[n - 1], e[n]).slice(1));
  return t;
}
function wr(e) {
  return Vi.map(({ q: t, r: n }) => ({ q: e.q + t, r: e.r + n }));
}
function Ze(e) {
  return [e.orientation, e.size, e.originX, e.originY, e.aspect].join("/");
}
function jt(e, t) {
  if (!t.enabled || !t.snap) return e;
  const n = wt(_t(e, t), t);
  return qt(n) ? n : e;
}
const Wi = 1e12, He = (e, t = 4e3) => typeof e == "string" ? e.trim().slice(0, t) : "", Ji = (e) => typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "", ot = (e, t = 0) => je(e, t, 0, Wi), Zi = (e) => je(e, 1, 1e-9, Wi);
function bt(e = {}) {
  return {
    name: He(e.name, 120),
    color: Ji(e.color),
    description: He(e.description),
    notes: He(e.notes),
    fuelMultiplier: ot(e.fuelMultiplier, 1),
    timeMultiplier: ot(e.timeMultiplier, 1),
    extraFuel: ot(e.extraFuel),
    extraHours: ot(e.extraHours),
    blocked: e.blocked === !0,
    visibility: e.visibility === "gm" ? "gm" : "players",
    factionId: He(e.factionId, 120),
    encounterChance: je(e.encounterChance, 0, 0, 100),
    pauseOnEncounter: e.pauseOnEncounter === !0,
    macroUuid: He(e.macroUuid, 512),
    macroEnabled: e.macroEnabled === !0
  };
}
const Ki = bt(), xr = Object.keys(Ki);
function di(e, t) {
  return {
    id: t,
    name: He(e == null ? void 0 : e.name, 100) || (t === "default" ? "Default" : t),
    fuelRate: ot(e == null ? void 0 : e.fuelRate, 1),
    fuelLabel: He(e == null ? void 0 : e.fuelLabel, 32) || "fuel",
    speed: Zi(e == null ? void 0 : e.speed),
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
    aspect: je(n == null ? void 0 : n.aspect, Et, 0.1, 10),
    reference: (n == null ? void 0 : n.reference) === !0 || i,
    color: Ji(n == null ? void 0 : n.color) || "#58d8ff",
    opacity: je(n == null ? void 0 : n.opacity, 0.25, 0, 1),
    distance: Zi(n == null ? void 0 : n.distance),
    unit: He(n == null ? void 0 : n.unit, 32) || "hex",
    snap: (n == null ? void 0 : n.snap) === !0,
    playersShow: (n == null ? void 0 : n.playersShow) === !0
  };
  const r = je(n == null ? void 0 : n.columns, 0, 1, 100), c = je(n == null ? void 0 : n.rows, 0, 1, 100);
  Number.isInteger(r) && Number.isInteger(c) && r && c && (s = vr(s, r, c));
  const o = {};
  for (const [p, m] of Object.entries((e == null ? void 0 : e.sectors) ?? {})) {
    const h = _n(p);
    if (!h || !m || typeof m != "object" || !yt(h, s)) continue;
    const b = bt(m);
    xr.some((A) => b[A] !== Ki[A]) && (o[Me(h)] = b);
  }
  const d = /* @__PURE__ */ new Map([["default", di(null, "default")]]);
  for (const p of Array.isArray(e == null ? void 0 : e.profiles) ? e.profiles.slice(0, 64) : []) {
    const m = He(p == null ? void 0 : p.id, 80);
    m && d.set(m, di(p, m));
  }
  return {
    grid: s,
    sectors: o,
    profiles: [...d.values()],
    mode: (e == null ? void 0 : e.mode) === "hex" || (e == null ? void 0 : e.mode) === "hybrid" ? e.mode : "classic",
    territory: (e == null ? void 0 : e.territory) === "hex" ? "hex" : "automatic"
  };
}
function Ht(e, t) {
  return Object.keys(e.sectors).length > 0 && Ze(e.grid) !== Ze(t.grid);
}
const rn = 32;
function qn(e) {
  return Array.isArray(e) ? e.slice(0, rn).flatMap((t) => {
    const n = je(t == null ? void 0 : t.x, NaN, 0, 100), i = je(t == null ? void 0 : t.y, NaN, 0, 100);
    return Number.isFinite(n) && Number.isFinite(i) ? [{ x: n, y: i }] : [];
  }) : [];
}
function bn(e) {
  return {
    calculation: e.calculation === "calculated" || e.calculation === "modified" ? e.calculation : "manual",
    profileId: He(e.profileId, 80) || "default",
    fuelMultiplier: ot(e.fuelMultiplier, 1),
    timeMultiplier: ot(e.timeMultiplier, 1),
    waypoints: qn(e.waypoints)
  };
}
function Qi(e, t) {
  return t ? Object.fromEntries(Object.entries(e.sectors).filter(([, n]) => n.visibility === "players").map(([n, i]) => [n, { ...i, notes: "", macroEnabled: !1, macroUuid: "", encounterChance: 0, pauseOnEncounter: !1 }])) : e.sectors;
}
const it = 4, Mr = ["core", "colony", "frontier", "ruins", "restricted", "unknown"], Er = ["star", "planet", "moon", "station", "asteroid", "anomaly", "black-hole", "other"], es = ["undiscovered", "known", "visited", "danger", "locked"], Pr = ["safe", "dangerous", "restricted", "smuggler", "unknown"], vn = ["gm", "players"], ts = ["inherit", ...vn], Tr = [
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
], Cn = Tr.map((e) => e.value), An = Cn, ln = 0.2, dn = 10, Yt = 2400, Lr = 6e4;
function Oe(e = "gmf") {
  return `${e}-${foundry.utils.randomID(10)}`;
}
function $t(e, t = "players") {
  const n = vn.includes(t) ? t : "players";
  return vn.includes(e) ? e : n;
}
function kr(e) {
  return ts.includes(e) ? String(e) : "inherit";
}
function _r(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "#58d8ff";
}
function Sn(e) {
  return typeof e == "string" && /^#[0-9a-f]{6}$/i.test(e) ? e : "";
}
function Ne(e, t = 0) {
  const n = Number(e);
  return Number.isFinite(n) ? n : t;
}
function qr(e) {
  const t = Array.isArray(e) ? e : e ? [e] : [];
  return [...new Set(t.map((n) => String(n).trim()).filter(Boolean))];
}
function Pe(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function fi(e, t) {
  return !Array.isArray(e) || e.length < 3 ? [...t] : e.slice(0, 3).map((n, i) => Pe(Ne(n, t[i]), -2.5, 2.5));
}
function ns(e = {}) {
  const t = fi(e.normal, [0, 0, 1]), n = Math.hypot(...t) || 1;
  return {
    id: String(e.id || Oe("location")),
    sceneId: String(e.sceneId || "").trim(),
    shape: en(e.shape),
    position: fi(e.position, [0, 0, 1]),
    normal: t.map((i) => i / n),
    surfaceVersion: 1
  };
}
function is(e) {
  const t = /* @__PURE__ */ new Set();
  return (Array.isArray(e) ? e : []).slice(0, 64).map(ns).filter((n) => {
    const i = `${n.sceneId}:${n.shape}`;
    return !n.sceneId || t.has(i) ? !1 : (t.add(i), !0);
  });
}
function ss(e = {}) {
  return Er.includes(e.kind) ? e.kind : e.type === "station" || e.iconStyle === "station" ? "station" : e.type === "anomaly" ? "anomaly" : e.iconStyle === "star" ? "star" : e.iconStyle === "black-hole" ? "black-hole" : e.planetShape === "asteroid" ? "asteroid" : ["planet", "terrestrial", "gas-giant", "ice-world", "volcanic", "artificial", "ringed"].includes(e.iconStyle) ? "planet" : "other";
}
function In(e = {}) {
  const t = qr(e.sceneIds === void 0 ? e.sceneId : e.sceneIds), n = String(e.planetTexture || "").trim(), i = en(e.planetShape), s = Pn(e.planetPreset), r = Gi(s, i), c = n && !["none", "color"].includes(r) ? "custom" : r, o = ss(e), d = yr(e.orbits), p = br(e.orbit);
  return {
    id: String(e.id || Oe("object")),
    name: String(e.name || "Unnamed Object"),
    kind: o,
    x: Pe(Ne(e.x, 50), 0, 100),
    y: Pe(Ne(e.y, 50), 0, 100),
    status: es.includes(e.status) ? e.status : "known",
    visibility: kr(e.visibility),
    factionId: String(e.factionId || ""),
    description: String(e.description || ""),
    image: String(e.image || ""),
    sceneIds: t,
    planetLocations: is(e.planetLocations).filter((h) => t.includes(h.sceneId)),
    journalId: String(e.journalId || ""),
    notes: String(e.notes || "").trim(),
    ...Oi(e),
    iconColor: Sn(e.iconColor),
    iconSize: Pe(Ne(e.iconSize, 28), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: Cn.includes(e.iconStyle) ? e.iconStyle : o === "star" ? "star" : o === "station" ? "station" : "planet",
    pulse: e.pulse !== !1,
    planetPreset: c,
    planetShape: i,
    planetFinish: ji(e.planetFinish),
    planetTexture: n,
    planetColor: Sn(e.planetColor) || "#58d8ff",
    ...d.length ? { orbits: d } : {},
    ...p ? { orbit: p } : {}
  };
}
const mi = In;
function rs(e = {}) {
  var d;
  const t = Array.isArray(e.objects) ? e.objects.map(In) : [], n = t.filter((p) => p.orbit && !kn(t, p.id, p.orbit));
  for (const p of n) delete p.orbit;
  const i = new Set(t.map((p) => p.id)), s = (Array.isArray(e.routes) ? e.routes : []).map($n).filter((p) => p.fromSystemId !== p.toSystemId && i.has(p.fromSystemId) && i.has(p.toSystemId)), r = t.some((p) => p.id === e.primaryObjectId) ? String(e.primaryObjectId) : ((d = t[0]) == null ? void 0 : d.id) ?? "", c = t.find((p) => p.id === r) ?? In(e), o = {
    id: String(e.id || Oe("system")),
    name: String(e.name || "Unnamed System"),
    x: Pe(Ne(e.x, 50), 0, 100),
    y: Pe(Ne(e.y, 50), 0, 100),
    type: Mr.includes(e.type) ? e.type : "unknown",
    factionId: String(e.factionId || ""),
    status: es.includes(e.status) ? e.status : "known",
    description: String(e.description || ""),
    visibility: $t(e.visibility, "players"),
    notes: String(e.notes || "").trim(),
    ...$i(e),
    ...Qt(e, !0),
    backgroundImage: String(e.backgroundImage || "").trim(),
    iconColor: Sn(e.iconColor),
    iconSize: Pe(Ne(e.iconSize, 30), 18, 56),
    markerImage: String(e.markerImage || "").trim(),
    iconStyle: Cn.includes(e.iconStyle) ? e.iconStyle : "star",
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
function $n(e = {}) {
  return {
    id: String(e.id || Oe("route")),
    fromSystemId: String(e.fromSystemId || ""),
    toSystemId: String(e.toSystemId || ""),
    ...typeof e.name == "string" && e.name.trim() ? { name: e.name.trim().slice(0, 100) } : {},
    type: Pr.includes(e.type) ? e.type : "unknown",
    travelTime: String(e.travelTime || ""),
    fuelCost: Ne(e.fuelCost, 0),
    visibility: $t(e.visibility, "players"),
    notes: String(e.notes || ""),
    ...bn(e)
  };
}
function Lt(e) {
  return typeof e == "number" && Number.isInteger(e) && e >= 0 && e <= 100;
}
function as(e = {}) {
  const t = e.kind === "minor" ? "minor" : "major", n = Object.fromEntries(Object.entries(e.systemProminence ?? {}).filter(([, i]) => typeof i == "string" && i && i !== "Unrated"));
  return {
    ...e,
    id: String(e.id || Oe("faction")),
    name: String(e.name || "Unaffiliated"),
    color: _r(e.color),
    description: String(e.description || ""),
    visibility: $t(e.visibility, "players"),
    emblem: String(e.emblem || "").trim(),
    tagline: String(e.tagline || "").trim(),
    type: String(e.type || "").trim(),
    headquartersSystemId: String(e.headquartersSystemId || ""),
    gmNotes: String(e.gmNotes || ""),
    kind: t,
    parentFactionId: t === "minor" ? String(e.parentFactionId || "") : "",
    prominence: typeof e.prominence == "string" && e.prominence ? e.prominence : "Unrated",
    systemProminence: n,
    prominencePercent: Lt(e.prominencePercent) ? e.prominencePercent : null,
    systemProminencePercent: Object.fromEntries(Object.entries(e.systemProminencePercent ?? {}).filter(([, i]) => Lt(i))),
    reputation: typeof e.reputation == "string" && e.reputation ? e.reputation : "Neutral",
    reputationPercent: Lt(e.reputationPercent) ? e.reputationPercent : null
  };
}
function On(e = {}) {
  return `${String(e.id || "galaxy")}-system-1`;
}
function Cr(e = {}) {
  const t = String(e.id || e.objectId || Oe("object")), n = ss(e);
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
function os(e, t, n = "", i = On(e), s = []) {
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
    visibility: $t(e.visibility, "players"),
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
function Ar(e, t) {
  var c;
  const i = (Array.isArray(e.systems) ? e.systems : []).map(Cr), s = String(e.currentSystemId || ((c = i[0]) == null ? void 0 : c.id) || ""), r = os(e, i, s, On(e), Array.isArray(e.routes) ? e.routes : []);
  return {
    ...e,
    schemaVersion: it,
    migratedFromSchema: t,
    systems: [r],
    routes: [],
    currentLocation: { systemId: r.id, objectId: r.primaryObjectId },
    currentSystemId: r.id
  };
}
function pi(e) {
  return !!(e != null && e.id && (e == null ? void 0 : e.primaryObjectId) === `${e.id}-object` && Array.isArray(e.objects) && e.objects.some((t) => t.id === e.primaryObjectId));
}
function $r(e) {
  var B, w, U, k;
  const t = Array.isArray(e.systems) ? e.systems : [], n = t.filter(pi), i = t.filter((v) => !pi(v));
  if (!n.length && t.length) return { ...e, schemaVersion: it };
  const s = new Set(i.map((v) => String(v.id)));
  let r = On(e);
  s.has(r) && (r = `${r}-legacy`);
  const c = new Set(n.map((v) => String(v.id))), o = new Map(n.map((v) => [String(v.id), String(v.primaryObjectId)])), d = n.flatMap((v) => (v.objects ?? []).map((y) => {
    const q = y.id === v.primaryObjectId;
    return {
      ...y,
      x: q ? v.x : y.x,
      y: q ? v.y : y.y,
      visibility: y.visibility === "inherit" ? v.visibility : y.visibility,
      factionId: y.factionId || v.factionId || ""
    };
  })), p = String(((B = e.currentLocation) == null ? void 0 : B.systemId) || e.currentSystemId || ""), m = n.find((v) => v.id === p), h = String(((w = e.currentLocation) == null ? void 0 : w.objectId) || (m == null ? void 0 : m.primaryObjectId) || ((U = d[0]) == null ? void 0 : U.id) || ""), b = Array.isArray(e.routes) ? e.routes : [], A = b.filter((v) => c.has(String(v.fromSystemId)) && c.has(String(v.toSystemId))).map((v) => ({ ...v, fromSystemId: o.get(String(v.fromSystemId)), toSystemId: o.get(String(v.toSystemId)) })), R = os(e, d, h, r, A), D = [R, ...i], $ = new Set(D.map((v) => String(v.id))), _ = /* @__PURE__ */ new Set(), J = b.filter((v) => !(c.has(String(v.fromSystemId)) && c.has(String(v.toSystemId)))).map((v) => ({
    ...v,
    fromSystemId: c.has(String(v.fromSystemId)) ? r : v.fromSystemId,
    toSystemId: c.has(String(v.toSystemId)) ? r : v.toSystemId
  })).filter((v) => {
    if (v.fromSystemId === v.toSystemId || !$.has(String(v.fromSystemId)) || !$.has(String(v.toSystemId))) return !1;
    const y = [v.fromSystemId, v.toSystemId].sort().join(":");
    return _.has(y) ? !1 : (_.add(y), !0);
  }), N = c.has(p) || !$.has(p) ? r : p;
  return {
    ...e,
    schemaVersion: it,
    migratedFromSchema: 2,
    systems: D,
    routes: J,
    currentLocation: { systemId: N, objectId: N === r ? R.primaryObjectId : ((k = e.currentLocation) == null ? void 0 : k.objectId) ?? "" },
    currentSystemId: N
  };
}
function Or(e = {}) {
  const t = Number(e.schemaVersion) || 1;
  if (t > it) throw new Error(`Galaxy Map schema ${t} is newer than supported schema ${it}.`);
  return t >= 3 ? { ...e, schemaVersion: it } : t < 2 ? Ar(e, t) : $r(e);
}
function ue(e = {}) {
  var R, D, $, _, J, N, B, w, U;
  const t = Or(e), n = Array.isArray(t.systems) ? t.systems.map(rs) : [], i = Array.isArray(t.routes) ? t.routes.map($n) : [], s = Array.isArray(t.factions) ? t.factions.filter((k) => k && typeof k == "object").map(as) : [], r = new Set(s.filter((k) => k.kind === "major").map((k) => k.id)), c = new Set(n.map((k) => k.id));
  for (const k of s)
    (!r.has(k.parentFactionId) || k.parentFactionId === k.id) && (k.parentFactionId = ""), k.systemProminence = Object.fromEntries(Object.entries(k.systemProminence).filter(([v]) => c.has(v))), k.systemProminencePercent = Object.fromEntries(Object.entries(k.systemProminencePercent).filter(([v]) => c.has(v)));
  const o = (R = t.currentLocation) == null ? void 0 : R.encounter, d = o && Number.isInteger(o.step) && o.step > 0 && Number.isInteger(o.q) && Number.isInteger(o.r) && Number.isFinite(o.x) && Number.isFinite(o.y) && o.origin && o.destination && o.requestId && (!t.currentLocation.systemId || c.has(t.currentLocation.systemId)) ? {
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
      routeId: String(((D = o.course) == null ? void 0 : D.routeId) || ""),
      profileId: String((($ = o.course) == null ? void 0 : $.profileId) || "default"),
      strategy: ((_ = o.course) == null ? void 0 : _.strategy) || "direct",
      waypoints: qn((J = o.course) == null ? void 0 : J.waypoints)
    }
  } : void 0, p = String(((N = t.currentLocation) == null ? void 0 : N.systemId) || t.currentSystemId || ((B = n[0]) == null ? void 0 : B.id) || ""), m = n.some((k) => k.id === p) ? p : ((w = n[0]) == null ? void 0 : w.id) ?? "", h = n.find((k) => k.id === m), b = String(((U = t.currentLocation) == null ? void 0 : U.objectId) || ""), A = h != null && h.objects.some((k) => k.id === b) ? b : (h == null ? void 0 : h.primaryObjectId) ?? "";
  return {
    ...Qt(t),
    schemaVersion: it,
    id: String(t.id || Oe("map")),
    title: String(t.title || "Untitled Galaxy Map"),
    subtitle: String(t.subtitle || ""),
    description: String(t.description || ""),
    backgroundImage: String(t.backgroundImage || ""),
    visibility: $t(t.visibility, "players"),
    travelApprovalMode: Ln(t.travelApprovalMode),
    currentLocation: d ? { systemId: String(t.currentLocation.systemId || ""), objectId: "", encounter: d } : { systemId: m, objectId: A },
    currentSystemId: d ? String(t.currentLocation.systemId || "") : m,
    systems: n,
    routes: i,
    factions: s,
    navigation: Je(t.navigation),
    sounds: Kt(t.sounds)
  };
}
function Ot(e, t) {
  return (t == null ? void 0 : t.visibility) === "inherit" ? (e == null ? void 0 : e.visibility) ?? "gm" : (t == null ? void 0 : t.visibility) ?? "gm";
}
const Fr = "modules/galaxy-map/assets/frames/galaxy-frame-cyan.svg";
let hi = null;
const gi = /* @__PURE__ */ new Map();
let Nt = null;
const Dt = {
  default: { primary: "#69e8ff", success: "#62ffb6", background: "#03070b" },
  ember: { primary: "#ffb86b", success: "#ffe08a", background: "#0d0604" },
  violet: { primary: "#a9b8ff", success: "#7dffc4", background: "#070713" },
  "space-police": { primary: "#fff15a", success: "#9fffd1", background: "#020202" },
  red: { primary: "#ff304f", success: "#66ffc7", background: "#050103" },
  corporate: { primary: "#147dba", success: "#21875c", background: "#dce3e6" }
};
function yi(e, t, n) {
  const i = (c) => [1, 3, 5].map((o) => Number.parseInt(c.slice(o, o + 2), 16)), s = i(e), r = i(t);
  return `rgb(${s.map((c, o) => Math.round(c * n + r[o] * (1 - n))).join(", ")})`;
}
function Rr() {
  var i, s, r, c, o, d;
  const e = document.documentElement, t = ((i = e == null ? void 0 : e.dataset) == null ? void 0 : i.holosuiteDeviceStyle) || ((r = (s = document.body) == null ? void 0 : s.dataset) == null ? void 0 : r.holosuiteDeviceStyle) || "";
  if (Dt[t]) return Dt[t];
  const n = ((c = e == null ? void 0 : e.dataset) == null ? void 0 : c.holosuiteTheme) || ((d = (o = document.body) == null ? void 0 : o.dataset) == null ? void 0 : d.holosuiteTheme) || "default";
  return Dt[n] ?? Dt.default;
}
async function cs(e) {
  const { primary: t, success: n, background: i } = Rr(), s = yi(t, i, 0.58), r = yi(t, i, 0.34), c = [t, n, s, r, i].join("|");
  e.dataset.gmfFramePalette = c;
  let o = gi.get(c);
  if (!o)
    try {
      hi ?? (hi = fetch(Fr).then((m) => {
        if (!m.ok) throw new Error(`Galaxy frame request failed (${m.status})`);
        return m.text();
      }));
      let d = await hi;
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
      o = URL.createObjectURL(new Blob([d], { type: "image/svg+xml" })), gi.set(c, o);
    } catch {
      return;
    }
  e.isConnected && e.dataset.gmfFramePalette === c && e.style.setProperty("--gmf-frame-image", `url("${o}")`);
}
function jr() {
  if (Nt) return;
  Nt = new MutationObserver(() => {
    document.querySelectorAll(".gmf-manager-window, .gmf-map-window, .gmf-crud-dialog").forEach((t) => void cs(t));
  });
  const e = { attributes: !0, attributeFilter: ["data-holosuite-theme", "data-holosuite-device-style"] };
  Nt.observe(document.documentElement, e), document.body && Nt.observe(document.body, e);
}
function ls(e) {
  return e instanceof HTMLElement ? e : (e == null ? void 0 : e[0]) instanceof HTMLElement ? e[0] : null;
}
function ds(e) {
  var t, n;
  return e ? (t = e.matches) != null && t.call(e, ".window-app, .application, .app") ? e : (n = e.closest) == null ? void 0 : n.call(e, ".window-app, .application, .app") : null;
}
function an(e, t) {
  const n = ls(t), i = ds(n);
  i && (jr(), cs(i));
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
        var D, $, _;
        if (c.button !== 0) return;
        const o = c.target;
        if ((D = o == null ? void 0 : o.closest) != null && D.call(o, "button, input, select, textarea, a, [data-action]")) return;
        const d = i.getBoundingClientRect(), p = c.clientX, m = c.clientY, h = d.left, b = d.top;
        ($ = e.bringToFront ?? e.bringToTop) == null || $.call(e), (_ = r.setPointerCapture) == null || _.call(r, c.pointerId), r.classList.add("is-dragging");
        const A = (J) => {
          var k;
          const N = i.getBoundingClientRect().width, B = i.getBoundingClientRect().height, w = Math.max(0, Math.min(window.innerWidth - Math.min(N, 80), h + J.clientX - p)), U = Math.max(0, Math.min(window.innerHeight - Math.min(B, 48), b + J.clientY - m));
          (k = e.setPosition) == null || k.call(e, { left: w, top: U });
        }, R = () => {
          r.classList.remove("is-dragging"), r.removeEventListener("pointermove", A), r.removeEventListener("pointerup", R), r.removeEventListener("pointercancel", R);
        };
        r.addEventListener("pointermove", A), r.addEventListener("pointerup", R), r.addEventListener("pointercancel", R);
      }));
  }
}
function Nr(e, t) {
  var p, m;
  const n = ls(t), i = ds(n), s = (p = i == null ? void 0 : i.querySelector) == null ? void 0 : p.call(i, ":scope > .window-content");
  if (!n || !i || !s || s.querySelector(":scope > .gmf-dialog-header")) return;
  const r = document.createElement("header");
  r.className = "gmf-dialog-header", r.dataset.gmfWindowDrag = "true";
  const c = document.createElement("div");
  c.className = "gmf-dialog-header__identity", c.innerHTML = '<span class="gmf-dialog-header__orb"><i class="fa-solid fa-satellite"></i></span><span><small>GALAXY MAP // CONTROL PANEL</small><strong></strong></span>';
  const o = c.querySelector("strong");
  o && (o.textContent = (e == null ? void 0 : e.title) || ((m = i.querySelector(".window-title")) == null ? void 0 : m.textContent) || "Galaxy Map");
  const d = document.createElement("button");
  d.type = "button", d.className = "gmf-window-close", d.dataset.action = "close-window", d.title = "Close", d.setAttribute("aria-label", "Close window"), d.innerHTML = '<i class="fa-solid fa-xmark"></i>', r.append(c, d), s.prepend(r), an(e, i);
}
const ct = {
  classes: ["galaxy-map", "gmf-crud-dialog"]
};
function on() {
  const { ApplicationV2: e, HandlebarsApplicationMixin: t } = foundry.applications.api;
  return t(e);
}
function Ve() {
  var e;
  return ((e = game.settings) == null ? void 0 : e.get(ye, _i)) !== !1;
}
const xt = {
  reputation: {
    setting: ar,
    title: "Reputation",
    icon: "fa-solid fa-users",
    labelsSetting: "showReputationLabels",
    percentagesSetting: "showReputationPercentages",
    defaults: ["Hostile", "Unfriendly", "Neutral", "Friendly", "Allied"]
  },
  prominence: {
    setting: or,
    title: "Prominence",
    icon: "fa-solid fa-layer-group",
    labelsSetting: "showProminenceLabels",
    percentagesSetting: rr,
    defaults: ["Absent", "Limited", "Established", "Influential", "Dominant"]
  }
};
function bi(e) {
  var i, s;
  const { labelsSetting: t, percentagesSetting: n } = xt[e];
  return {
    showLabels: ((i = game.settings) == null ? void 0 : i.get(ye, t)) !== !1,
    showPercentages: ((s = game.settings) == null ? void 0 : s.get(ye, n)) === !0
  };
}
function us(e) {
  return xt[e].defaults.map((t) => ({ id: t, label: t }));
}
function wn(e) {
  var n, i;
  const t = (i = (n = game.settings) == null ? void 0 : n.get(ye, xt[e].setting)) == null ? void 0 : i.ratings;
  return Array.isArray(t) ? t.filter((s) => typeof (s == null ? void 0 : s.id) == "string" && s.id && typeof s.label == "string" && s.label.trim()) : us(e);
}
function Dr(e) {
  return String(e || "galaxy-map").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "galaxy-map";
}
function Gr(e, t) {
  const n = JSON.stringify(t, null, 2), i = globalThis.saveDataToFile;
  if (typeof i == "function") {
    i(n, "application/json", e);
    return;
  }
  const s = new Blob([n], { type: "application/json" }), r = URL.createObjectURL(s), c = document.createElement("a");
  c.href = r, c.download = e, document.body.appendChild(c), c.click(), c.remove(), setTimeout(() => URL.revokeObjectURL(r), 0);
}
function Te(e) {
  const t = document.createElement("div");
  return t.textContent = String(e ?? ""), t.innerHTML;
}
function fs(e) {
  return (e == null ? void 0 : e[0]) ?? e ?? null;
}
function vi(e) {
  e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function zr(e = globalThis) {
  var s, r, c;
  const t = (c = (r = (s = e.foundry) == null ? void 0 : s.applications) == null ? void 0 : r.apps) == null ? void 0 : c.FilePicker, n = t == null ? void 0 : t.implementation;
  if (typeof n == "function") return n;
  if (typeof t == "function") return t;
  const i = typeof FilePicker == "function" ? FilePicker : e.FilePicker;
  return typeof i == "function" ? i : null;
}
function Fn(e) {
  const t = (n) => n ? e.querySelector(`[name="${n}"]`) : null;
  e.querySelectorAll("[data-browse-target]").forEach((n) => {
    n.addEventListener("click", (i) => {
      i.preventDefault();
      const s = t(n.dataset.browseTarget);
      if (!s) return;
      const r = zr();
      if (!r) {
        console.error("galaxy-map | Foundry FilePicker is unavailable.");
        return;
      }
      new r({
        type: n.dataset.browseType === "audio" ? "audio" : "image",
        current: s.value,
        callback: (c) => {
          s.value = c, vi(s);
        }
      }).browse();
    });
  }), e.querySelectorAll("[data-clear-target]").forEach((n) => {
    n.addEventListener("click", (i) => {
      i.preventDefault();
      const s = t(n.dataset.clearTarget);
      s && (s.value = "", vi(s));
    });
  });
}
function Br(e) {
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
    deleteRoute: b,
    deleteFaction: A,
    openMap: R,
    showMapToPlayers: D,
    hideSystemFromPlayers: $,
    hideRouteFromPlayers: _,
    hideFactionFromPlayers: J,
    notifyError: N,
    clearManagerApp: B
  } = e;
  return w = class extends on() {
    constructor(v = {}) {
      super(v);
      de(this, "selectedMapId");
      de(this, "activeTab");
      de(this, "expandedSystemId");
      de(this, "soundSettingsOpen", !1);
      this.selectedMapId = v.selectedMapId ?? null, this.activeTab = ["systems", "routes", "factions"].includes(v.activeTab) ? v.activeTab : "systems", this.expandedSystemId = v.expandedSystemId;
    }
    async _prepareContext(v) {
      var ae, me;
      const y = await super._prepareContext(v), q = !Ve();
      q && this.activeTab === "factions" && (this.activeTab = "systems");
      const X = n().sort((fe, be) => fe.title.localeCompare(be.title));
      (!this.selectedMapId || !X.some((fe) => fe.id === this.selectedMapId)) && (this.selectedMapId = ((ae = X[0]) == null ? void 0 : ae.id) ?? null);
      const F = this.selectedMapId ? i(s(this.selectedMapId)) : null;
      if (F) {
        const fe = new Set(F.systems.map((be) => be.id));
        this.expandedSystemId && !fe.has(this.expandedSystemId) && (this.expandedSystemId = void 0), this.expandedSystemId === void 0 && (this.expandedSystemId = ((me = F.systems[0]) == null ? void 0 : me.id) ?? null), F.systems = F.systems.map((be) => ({
          ...be,
          isExpanded: be.id === this.expandedSystemId
        }));
      }
      const re = Ci();
      return {
        ...y,
        soundSettingsOpen: this.soundSettingsOpen,
        soundFields: Ut.map(({ key: fe, label: be }) => ({ key: fe, label: be, path: re[fe], muted: re[fe] === null })),
        maps: X,
        selectedMap: F,
        selectedMapId: this.selectedMapId,
        activeTab: this.activeTab,
        factionsDisabled: q,
        showSystems: this.activeTab === "systems",
        showRoutes: this.activeTab === "routes",
        showFactions: this.activeTab === "factions",
        hasMaps: X.length > 0
      };
    }
    _attachPartListeners(v, y, q) {
      var re, ae, me, fe, be, Se, Fe;
      super._attachPartListeners(v, y, q), an(this, y);
      const X = y.querySelector("[data-world-sounds]"), F = X == null ? void 0 : X.querySelector("form");
      X && F && (X.addEventListener("toggle", () => {
        this.soundSettingsOpen = X.open;
      }), Fn(F), F.addEventListener("submit", async (te) => {
        te.preventDefault();
        const Le = new FormData(F), De = F.querySelector('button[type="submit"]'), f = F.querySelector("[role=status]");
        De.disabled = !0, f.textContent = "";
        try {
          await Ai(Object.fromEntries(Ut.map(({ key: g }) => [g, Le.has(`mute-${g}`) ? null : Le.get(`sound-${g}`)]))) && (f.textContent = "Saved for all galaxies.");
        } catch (l) {
          N("Could not save navigation sounds."), console.error("Galaxy Map | Could not save navigation sounds", l);
        } finally {
          De.disabled = !1;
        }
      })), (re = y.querySelector("[data-action='create-map']")) == null || re.addEventListener("click", () => this._onCreateMap()), (ae = y.querySelector("[data-action='edit-map-metadata']")) == null || ae.addEventListener("click", () => {
        this._openViewportEditor("map");
      }), (me = y.querySelector("[data-action='create-system']")) == null || me.addEventListener("click", () => {
        this._openViewportEditor("system");
      }), (fe = y.querySelector("[data-action='create-route']")) == null || fe.addEventListener("click", () => {
        this._openViewportEditor("route");
      }), (be = y.querySelector("[data-action='create-faction']")) == null || be.addEventListener("click", () => {
        this._openViewportEditor("faction");
      }), y.querySelectorAll("[data-manager-tab]").forEach((te) => {
        te.addEventListener("click", () => {
          const Le = te.dataset.managerTab;
          !["systems", "routes", "factions"].includes(Le) || Le === this.activeTab || (this.activeTab = Le, this.render({ force: !0 }));
        });
      }), y.querySelectorAll("[data-toggle-system]").forEach((te) => {
        te.addEventListener("click", () => {
          const Le = te.dataset.toggleSystem;
          this.expandedSystemId = this.expandedSystemId === Le ? null : Le, this.render({ force: !0 });
        });
      }), y.querySelectorAll("[data-edit-system]").forEach((te) => {
        te.addEventListener("click", () => this._openViewportEditor("system", { id: te.dataset.editSystem }));
      }), y.querySelectorAll("[data-create-object]").forEach((te) => {
        te.addEventListener("click", () => this._openViewportEditor("entity", { systemId: te.dataset.createObject }));
      }), y.querySelectorAll("[data-edit-object]").forEach((te) => {
        te.addEventListener("click", () => this._openViewportEditor("entity", { systemId: te.dataset.objectSystem, id: te.dataset.editObject }));
      }), y.querySelectorAll("[data-delete-object]").forEach((te) => {
        te.addEventListener("click", () => this._confirmDeleteObject(te.dataset.objectSystem, te.dataset.deleteObject));
      }), y.querySelectorAll("[data-show-system]").forEach((te) => {
        te.addEventListener("click", () => $(this.selectedMapId, te.dataset.showSystem, !1));
      }), y.querySelectorAll("[data-hide-system]").forEach((te) => {
        te.addEventListener("click", () => $(this.selectedMapId, te.dataset.hideSystem, !0));
      }), y.querySelectorAll("[data-delete-system]").forEach((te) => {
        te.addEventListener("click", () => this._confirmDeleteSystem(te.dataset.deleteSystem));
      }), y.querySelectorAll("[data-edit-route]").forEach((te) => {
        te.addEventListener("click", () => this._openViewportEditor("route", { id: te.dataset.editRoute, systemId: te.dataset.routeSystem }));
      }), y.querySelectorAll("[data-show-route]").forEach((te) => {
        te.addEventListener("click", () => _(this.selectedMapId, te.dataset.showRoute, !1, te.dataset.routeSystem));
      }), y.querySelectorAll("[data-hide-route]").forEach((te) => {
        te.addEventListener("click", () => _(this.selectedMapId, te.dataset.hideRoute, !0, te.dataset.routeSystem));
      }), y.querySelectorAll("[data-delete-route]").forEach((te) => {
        te.addEventListener("click", () => this._confirmDeleteRoute(te.dataset.deleteRoute, te.dataset.routeSystem));
      }), y.querySelectorAll("[data-edit-faction]").forEach((te) => {
        te.addEventListener("click", () => this._openViewportEditor("faction", { id: te.dataset.editFaction }));
      }), y.querySelectorAll("[data-show-faction]").forEach((te) => {
        te.addEventListener("click", () => J(this.selectedMapId, te.dataset.showFaction, !1));
      }), y.querySelectorAll("[data-hide-faction]").forEach((te) => {
        te.addEventListener("click", () => J(this.selectedMapId, te.dataset.hideFaction, !0));
      }), y.querySelectorAll("[data-delete-faction]").forEach((te) => {
        te.addEventListener("click", () => this._confirmDeleteFaction(te.dataset.deleteFaction));
      }), (Se = y.querySelector("[data-action='export-map']")) == null || Se.addEventListener("click", () => {
        this.selectedMapId && c(this.selectedMapId);
      }), (Fe = y.querySelector("[data-action='import-map']")) == null || Fe.addEventListener("click", () => this._onImportMap()), y.querySelectorAll("[data-select-map]").forEach((te) => {
        te.addEventListener("click", () => {
          this.selectedMapId = te.dataset.selectMap, this.expandedSystemId = void 0, this.render({ force: !0 });
        });
      }), y.querySelectorAll("[data-open-map]").forEach((te) => {
        te.addEventListener("click", () => R(te.dataset.openMap));
      }), y.querySelectorAll("[data-show-map]").forEach((te) => {
        te.addEventListener("click", () => D(te.dataset.showMap));
      }), y.querySelectorAll("[data-duplicate-map]").forEach((te) => {
        te.addEventListener("click", async () => {
          const Le = await o(te.dataset.duplicateMap);
          Le && (this.selectedMapId = Le.id, this.render({ force: !0 }));
        });
      }), y.querySelectorAll("[data-delete-map]").forEach((te) => {
        te.addEventListener("click", async () => {
          const Le = te.dataset.deleteMap, De = s(Le);
          await Dialog.confirm({
            title: "Delete Galaxy Map",
            content: `<p>Delete <strong>${Te((De == null ? void 0 : De.title) ?? Le)}</strong>? This cannot be undone.</p>`
          }, ct) && (await d(Le), this.selectedMapId === Le && (this.selectedMapId = null), this.render({ force: !0 }));
        });
      });
    }
    _onImportMap() {
      const v = document.createElement("input");
      v.type = "file", v.accept = ".json,application/json", v.addEventListener("change", async () => {
        var q;
        const y = (q = v.files) == null ? void 0 : q[0];
        if (y)
          try {
            const X = JSON.parse(await y.text());
            if (!X || typeof X != "object" || Array.isArray(X))
              throw new Error("The selected file does not contain a Galaxy Map object.");
            const F = await r(X);
            if (!F) return;
            this.selectedMapId = F.id, this.expandedSystemId = void 0, this.render({ force: !0 });
          } catch (X) {
            const F = X instanceof Error ? X.message : "The selected file could not be read.";
            N(`Could not import map: ${F}`);
          }
      }, { once: !0 }), v.click();
    }
    async _onCreateMap() {
      const v = await p({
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
      v && (this.selectedMapId = v.id, this.render({ force: !0 }));
    }
    _openViewportEditor(v, y = {}) {
      var q, X;
      this.selectedMapId && ((X = (q = R(this.selectedMapId)) == null ? void 0 : q.openEditor) == null || X.call(q, v, y));
    }
    async _confirmDeleteSystem(v) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, ct) && await m(this.selectedMapId, v);
    }
    async _confirmDeleteObject(v, y) {
      await Dialog.confirm({
        title: "Delete Location",
        content: "<p>Delete this location and its linked content from the system?</p>"
      }) && await h(this.selectedMapId, v, y);
    }
    async _confirmDeleteRoute(v, y = "") {
      await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, ct) && await b(this.selectedMapId, v, y);
    }
    async _confirmDeleteFaction(v) {
      await Dialog.confirm({
        title: "Delete Faction",
        content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>"
      }, ct) && await A(this.selectedMapId, v);
    }
    async close(v = {}) {
      return B(this), super.close(v);
    }
  }, de(w, "DEFAULT_OPTIONS", {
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
  }), de(w, "PARTS", {
    main: {
      template: `${t}/map-manager.hbs`
    }
  }), w;
}
const qe = 1e-8;
function Gt(e) {
  return e.reduce(({ left: t, right: n, top: i, bottom: s }, [r, c]) => ({
    left: Math.min(t, r),
    right: Math.max(n, r),
    top: Math.min(i, c),
    bottom: Math.max(s, c)
  }), { left: 1 / 0, right: -1 / 0, top: 1 / 0, bottom: -1 / 0 });
}
function un(e, t) {
  return e.left < t.right - qe && t.left < e.right - qe && e.top < t.bottom - qe && t.top < e.bottom - qe;
}
function Xt(e) {
  return e.map((t, n) => [t, e[(n + 1) % e.length]]);
}
function xn([e, t], [n, i], [s, r]) {
  return (n - e) * (r - t) - (i - t) * (s - e);
}
function lt([e, t]) {
  return `${Math.round(e * 1e7)},${Math.round(t * 1e7)}`;
}
function Wt(e, t) {
  if (!e.length) return e;
  const n = e.map(t);
  if (n.every((c) => c >= -qe)) return e;
  if (n.every((c) => c <= qe)) return [];
  const i = [];
  let s = e.at(-1), r = n.at(-1);
  for (let c = 0; c < e.length; c++) {
    const o = e[c], d = n[c];
    if (d < -qe && r > qe || d > qe && r < -qe) {
      const p = r / (r - d);
      i.push([s[0] + (o[0] - s[0]) * p, s[1] + (o[1] - s[1]) * p]);
    }
    d >= -qe && (!i.length || lt(i.at(-1)) !== lt(o)) && i.push(o), s = o, r = d;
  }
  return i.length > 1 && lt(i[0]) === lt(i.at(-1)) && i.pop(), i.length > 2 && Xt(i).reduce((c, [[o, d], [p, m]]) => c + o * m - p * d, 0) > qe ? i : [];
}
function Si(e, t) {
  const n = e[0] - t[0], i = e[1] - t[1], s = (e[0] + t[0]) / 2, r = (e[1] + t[1]) / 2;
  return ([c, o]) => (c - s) * n + (o - r) * i;
}
function Hr(e, t) {
  const n = [];
  let i = e;
  for (const [s, r] of Xt(t)) {
    const c = Wt(i, (o) => -xn(s, r, o));
    if (i = Wt(i, (o) => xn(s, r, o)), !i.length) return { outside: [e], inside: i };
    c.length && n.push(c);
  }
  return { outside: n, inside: i };
}
function Ur(e) {
  if (e.length < 2) return e.flatMap(Xt);
  const t = [...new Map(e.flat().map((i) => [lt(i), i])).values()], n = /* @__PURE__ */ new Map();
  for (const [i, s] of e.flatMap(Xt)) {
    const r = s[0] - i[0], c = s[1] - i[1], o = Math.hypot(r, c);
    if (o <= qe) continue;
    const d = t.flatMap((m) => {
      const h = ((m[0] - i[0]) * r + (m[1] - i[1]) * c) / (o * o);
      return h > qe && h < 1 - qe && Math.abs(xn(i, s, m)) / o < qe ? [{ p: m, t: h }] : [];
    }).sort((m, h) => m.t - h.t), p = [i, ...d.map(({ p: m }) => m), s];
    for (let m = 1; m < p.length; m++) {
      const h = [lt(p[m - 1]), lt(p[m])].sort().join("/");
      n.delete(h) || n.set(h, [p[m - 1], p[m]]);
    }
  }
  return [...n.values()];
}
function Vr(e, t) {
  if (!(e != null && e.grid.enabled) || e.territory !== "hex") return !1;
  const n = new Set(t.map((i) => i.id));
  return Object.values(e.sectors).some((i) => n.has(i.factionId));
}
function Yr(e, t, n) {
  return e.some((i) => {
    if (!i.factionId || i.obscured) return !1;
    const s = t.get(i.id), r = n.get(i.id);
    return (s == null ? void 0 : s.x) !== (r == null ? void 0 : r.x) || (s == null ? void 0 : s.y) !== (r == null ? void 0 : r.y) || (s == null ? void 0 : s.elevation) !== (r == null ? void 0 : r.elevation);
  });
}
const Xr = 22;
function Wr(e) {
  const t = [];
  for (const n of e) {
    const i = t.find((s) => s.every((r) => Math.hypot(n[0] - r[0], n[1] - r[1]) <= Xr));
    i ? i.push(n) : t.push([n]);
  }
  return t;
}
const Mn = (e, t) => e[0] - t[0] || e[1] - t[1];
function Ii(e) {
  return e.sort(Mn).filter((t, n) => n === 0 || Mn(t, e[n - 1]) !== 0);
}
function Jr(e) {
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
function ms(e, t, { cluster: n = !0 } = {}) {
  const i = /* @__PURE__ */ new Map();
  for (const d of e) {
    if (!d.factionId || d.obscured || !Number.isFinite(d.x) || !Number.isFinite(d.y)) continue;
    const p = i.get(d.factionId) ?? [];
    p.push([Math.max(0, Math.min(100, d.x)), Math.max(0, Math.min(100, d.y))]), i.set(d.factionId, p);
  }
  const s = n ? 5 : 7, r = n ? 7 : 9, c = (d) => Math.round(Math.max(1, Math.min(99, d)) * 100) / 100, o = t.filter((d) => d.kind !== "minor").flatMap(({ id: d, name: p, color: m }) => {
    const h = Ii(i.get(d) ?? []);
    return h.length ? (n ? Wr(h) : [h]).map((b) => {
      const A = Ii(b.flatMap(([D, $]) => Array.from({ length: 12 }, (_, J) => {
        const N = J * Math.PI / 6;
        return [c(D + Math.cos(N) * s), c($ + Math.sin(N) * r)];
      }))), R = Jr(A);
      return { id: d, name: p, color: m, hull: R, members: b, bounds: Gt(R) };
    }) : [];
  });
  return o.map((d, p) => {
    const m = o.filter((J) => J !== d && un(d.bounds, J.bounds)), h = m.length ? d.members.flatMap((J) => {
      let N = d.hull;
      for (const U of d.members)
        if (U !== J && (N = Wt(N, Si(J, U))), !N.length) return [];
      const B = Gt(N);
      let w = [N];
      for (const U of m) {
        if (!un(B, U.bounds)) continue;
        const k = d.id < U.id || d.id === U.id && p < o.indexOf(U);
        if (w = w.flatMap((v) => {
          if (!un(Gt(v), U.bounds)) return [v];
          const { outside: y, inside: q } = Hr(v, U.hull);
          let X = q;
          for (const F of U.members) {
            if (!X.length) break;
            Mn(J, F) !== 0 ? X = Wt(X, Si(J, F)) : k || (X = []);
          }
          return X.length ? X === q ? [v] : [...y, X] : y;
        }), !w.length) return [];
      }
      return w;
    }) : [d.hull], b = Ur(h), A = h.length ? Gt(h.flat()) : d.bounds, { id: R, name: D, color: $, members: _ } = d;
    return {
      id: R,
      name: D,
      color: $,
      members: _,
      caps: h,
      edges: b,
      visible: h.length > 0,
      get fillPath() {
        return h.map((J) => "M" + J.join("L") + "Z").join("");
      },
      get edgePath() {
        return b.map(([J, N]) => `M${J}L${N}`).join("");
      },
      labelX: Math.max(12, Math.min(88, (A.left + A.right) / 2)),
      labelY: Math.max(3, A.top + 1)
    };
  });
}
function ps() {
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
function Zr(e) {
  const t = ps();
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
function Kr(e) {
  try {
    const t = ps();
    return typeof (t == null ? void 0 : t.openBounty) == "function" && t.openBounty(String(e)) !== !1;
  } catch {
    return !1;
  }
}
const at = /* @__PURE__ */ new Map(), Qr = 40, ea = 192;
function ta(e) {
  return new Promise((t, n) => {
    const i = new Image();
    i.onload = () => t(i), i.onerror = () => n(new Error("Image unavailable")), i.src = e;
  });
}
async function na(e) {
  if (!e) return null;
  try {
    const t = await ta(e), n = Math.min(1, ea / Math.max(t.naturalWidth || t.width, t.naturalHeight || t.height)), i = Math.max(2, Math.round((t.naturalWidth || t.width) * n)), s = Math.max(2, Math.round((t.naturalHeight || t.height) * n)), r = document.createElement("canvas");
    r.width = i, r.height = s;
    const c = r.getContext("2d", { willReadFrequently: !0 });
    if (!c) return null;
    c.drawImage(t, 0, 0, i, s);
    const o = c.getImageData(0, 0, i, s), d = c.createImageData(i, s), p = new Float32Array(i * s);
    for (let h = 0; h < p.length; h++) {
      const b = h * 4;
      p[h] = o.data[b] * 0.299 + o.data[b + 1] * 0.587 + o.data[b + 2] * 0.114;
    }
    const m = (h, b) => p[b * i + h];
    for (let h = 1; h < s - 1; h++)
      for (let b = 1; b < i - 1; b++) {
        const A = -m(b - 1, h - 1) + m(b + 1, h - 1) - 2 * m(b - 1, h) + 2 * m(b + 1, h) - m(b - 1, h + 1) + m(b + 1, h + 1), R = -m(b - 1, h - 1) - 2 * m(b, h - 1) - m(b + 1, h - 1) + m(b - 1, h + 1) + 2 * m(b, h + 1) + m(b + 1, h + 1), D = Math.hypot(A, R), $ = Math.max(0, Math.min(235, (D - 34) * 2.1)), _ = (h * i + b) * 4;
        d.data[_] = 104, d.data[_ + 1] = 241, d.data[_ + 2] = 255, d.data[_ + 3] = $;
      }
    return c.clearRect(0, 0, i, s), c.putImageData(d, 0, 0), r.toDataURL("image/png");
  } catch {
    return null;
  }
}
function ia(e, t = "") {
  const n = `${t}\0${e}`, i = at.get(n);
  if (i)
    return at.delete(n), at.set(n, i), i;
  for (; at.size >= Qr; ) {
    const r = at.keys().next().value;
    if (r === void 0) break;
    at.delete(r);
  }
  const s = na(e);
  return at.set(n, s), s;
}
function sa({ root: e, stage: t, resolveItems: n, onOpen: i }) {
  const s = e.querySelector("[data-intel-layer]");
  if (!s) return null;
  const r = new AbortController(), c = r.signal, o = document.createElement("aside");
  o.className = "gmf-intel-callout", o.setAttribute("aria-label", "Bounty intel"), o.hidden = !0, o.innerHTML = `
    <span class="gmf-intel-callout__connector" aria-hidden="true"></span>
    <div class="gmf-intel-callout__stack" data-intel-list role="group" aria-label="Matching bounties"></div>`, s.append(o);
  let d = [], p = null, m = null, h = null, b = 0, A = 0;
  const R = () => {
    m && clearTimeout(m), m = null;
  }, D = () => {
    b++, h && clearTimeout(h), h = null, m = null, p = null, d = [], A++, o.hidden = !0, o.classList.remove("is-visible", "is-left");
  }, $ = (w = 180) => {
    R(), b++, h && clearTimeout(h), h = null, m = setTimeout(D, w);
  }, _ = () => {
    if (!p || o.hidden) return;
    const w = t.getBoundingClientRect(), U = p.getBoundingClientRect();
    o.style.setProperty("--gmf-intel-stack-height", `${Math.max(80, w.height - 72)}px`);
    const k = o.offsetWidth || 224, v = o.offsetHeight || 126, y = U.right - w.left + k + 24 > w.width, q = y ? U.left - w.left - k - 18 : U.right - w.left + 18, X = Math.max(48, Math.min(w.height - v - 12, U.top - w.top + U.height / 2 - v / 2));
    o.classList.toggle("is-left", y), o.style.left = `${Math.max(8, q)}px`, o.style.top = `${X}px`;
  }, J = () => {
    const w = o.querySelector("[data-intel-list]");
    if (!w || !d.length) return D();
    w.replaceChildren();
    const U = ++A;
    d.forEach((k, v) => {
      const y = document.createElement("button");
      y.type = "button", y.className = "gmf-intel-callout__body", y.dataset.intelOpen = k.id, y.style.setProperty("--gmf-intel-index", String(v)), y.style.setProperty("--gmf-intel-delay", `${v * 55}ms`), y.innerHTML = `
        <span class="gmf-intel-callout__portrait"><img alt="" hidden /><i class="fa-solid fa-crosshairs"></i></span>
        <span class="gmf-intel-callout__copy"><small></small><strong></strong><span></span></span>`;
      const q = y.querySelector("strong"), X = y.querySelector("small"), F = y.querySelector(".gmf-intel-callout__copy > span"), re = y.querySelector("img"), ae = y.querySelector("i");
      q && (q.textContent = k.name), X && (X.textContent = `BOUNTY // ${(k.statusLabel || "INTEL").toUpperCase()}`), F && (F.textContent = k.reward || ""), y.addEventListener("click", () => i(k.id), { signal: c }), k.image && re && (re.src = k.image, re.classList.add("is-css-fallback"), re.hidden = !1, ae && (ae.hidden = !0), re.onerror = () => {
        U === A && (re.hidden = !0, ae && (ae.hidden = !1));
      }, ia(k.image, k.id).then((me) => {
        !me || U !== A || !y.isConnected || (re.classList.remove("is-css-fallback"), re.src = me);
      })), w.append(y);
    }), _();
  }, N = async (w) => {
    R(), p = w;
    const U = ++b;
    let k = [];
    try {
      k = await n(w.dataset.systemId ?? "");
    } catch {
    }
    if (!(U !== b || p !== w)) {
      if (!k.length) return D();
      d = k, o.hidden = !1, J(), requestAnimationFrame(() => {
        _(), o.classList.add("is-visible");
      });
    }
  }, B = (w) => {
    R(), b++, h && clearTimeout(h), h = setTimeout(() => {
      h = null, N(w);
    }, 90);
  };
  return e.querySelectorAll("[data-system-id]").forEach((w) => {
    w.addEventListener("pointerenter", () => B(w), { signal: c }), w.addEventListener("pointerleave", () => $(), { signal: c }), w.addEventListener("focus", () => B(w), { signal: c }), w.addEventListener("blur", () => $(), { signal: c }), w.addEventListener("pointerdown", () => D(), { signal: c });
  }), o.addEventListener("pointerenter", R, { signal: c }), o.addEventListener("pointerleave", () => $(), { signal: c }), o.addEventListener("click", (w) => w.stopPropagation(), { signal: c }), t.addEventListener("wheel", () => requestAnimationFrame(_), { signal: c }), window.addEventListener("resize", _, { signal: c }), {
    dispose() {
      b++, m && clearTimeout(m), h && clearTimeout(h), r.abort(), o.remove();
    }
  };
}
function ra({ host: e }) {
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
    const m = t.offsetWidth || 180, h = t.offsetHeight || 24, b = i.x + m + 76 > e.clientWidth, A = b ? i.x - m - 64 : i.x + 64, R = Math.max(8, Math.min(e.clientHeight - h - 8, i.y - h / 2));
    t.classList.toggle("is-left", b), t.style.left = `${Math.max(8, A)}px`, t.style.top = `${R}px`;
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
const aa = 0.01;
function hs() {
  var e, t, n;
  try {
    const i = (t = (e = game.modules) == null ? void 0 : e.get) == null ? void 0 : t.call(e, "holodock");
    return i != null && i.active && typeof ((n = i.api) == null ? void 0 : n.getTravelShip) == "function" ? i.api : null;
  } catch {
    return null;
  }
}
function Rn() {
  var e;
  try {
    return ((e = hs()) == null ? void 0 : e.getTravelShip()) ?? null;
  } catch (t) {
    return console.warn("Galaxy Map | HoloDock's active ship could not be read", t), null;
  }
}
async function oa(e) {
  var t, n;
  return e > 0 && await ((n = (t = hs()) == null ? void 0 : t.spendTravelFuel) == null ? void 0 : n.call(t, e)) === !0;
}
const kt = (e) => new Intl.NumberFormat(void 0, { maximumFractionDigits: 2 }).format(e);
function gs(e, t) {
  return !!(e != null && e.fuel) && t > e.fuel.value + aa;
}
function Jt(e, { fuel: t, fuelLabel: n }) {
  return gs(e, t) ? `${e.name} needs ${kt(t)} ${n} for this trip but has ${kt(e.fuel.value)}.` : "";
}
function ys(e, t) {
  return e != null && e.fuel ? Jt(e, t) || `${e.name} has ${kt(e.fuel.value)} of ${kt(e.fuel.max)} ${t.fuelLabel}. This trip uses ${kt(t.fuel)}.` : "";
}
function ca(e, t, n, i) {
  const s = n.querySelector("[data-ship-layer]"), r = n.querySelector(".gmf-map-stage");
  if (!s || !r) return Promise.resolve();
  const c = (s.parentElement ?? r).getBoundingClientRect(), o = (t.x - e.x) * c.width / 100, d = (t.y - e.y) * c.height / 100, p = Math.atan2(d, o) * 180 / Math.PI, m = document.createElement("div"), h = Rn();
  if (m.className = h != null && h.miniature ? "gmf-travel-ship has-miniature" : "gmf-travel-ship", m.innerHTML = h != null && h.miniature ? `<img class="gmf-ship-miniature" src="${Te(h.miniature)}" alt="" draggable="false">` : '<i class="fa-solid fa-rocket"></i>', m.style.setProperty("--gmf-miniature-rotation", `${(h == null ? void 0 : h.miniatureRotation) ?? 0}deg`), m.style.left = `${e.x}%`, m.style.top = `${e.y}%`, m.style.setProperty("--gmf-ship-angle", `${p}deg`), s.replaceChildren(m), i && i.length > 2 && typeof m.animate == "function" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const b = [e, ...i.slice(1, -1), t], A = [];
    let R = 0;
    for (let D = 1; D < b.length; D++) {
      const $ = b[D - 1], _ = b[D], J = (_.x - $.x) * c.width, N = (_.y - $.y) * c.height, B = Math.hypot(J, N);
      if (!B) continue;
      const U = `translate(-50%, -50%) rotate(${Math.atan2(N, J) * 180 / Math.PI}deg)`;
      A.push({ left: `${$.x}%`, top: `${$.y}%`, transform: U, offset: R }), R += B, A.push({ left: `${_.x}%`, top: `${_.y}%`, transform: U, offset: R });
    }
    if (R > 0) {
      for (const $ of A) $.offset /= R;
      return m.animate(A, { duration: Yt, fill: "forwards", easing: "linear" }).finished.then(() => m.remove(), () => m.remove());
    }
  }
  return new Promise((b) => {
    let A = !1;
    const R = () => {
      A || (A = !0, m.removeEventListener("transitionend", R), m.classList.add("is-arrived"), globalThis.setTimeout(() => {
        m.remove(), b();
      }, 260));
    };
    m.addEventListener("transitionend", R, { once: !0 }), requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        m.style.left = `${t.x}%`, m.style.top = `${t.y}%`;
      });
    }), globalThis.setTimeout(R, Yt);
  });
}
function la(e) {
  return e === "debris" ? "#a4bfce" : "#b3a08d";
}
function da(e) {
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
function ua(e, t, n, i = Bi()) {
  const s = e.querySelector(".gmf-orbits"), r = s ? t.rings.map((B) => {
    const w = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    w.setAttribute("vector-effect", "non-scaling-stroke"), s.append(w);
    let U;
    return B.belt && (U = document.createElementNS("http://www.w3.org/2000/svg", "path"), U.setAttribute("class", "gmf-orbit-belt"), U.setAttribute("fill", la(B.belt.kind)), U.setAttribute("d", da(B).map(
      ({ x: k, y: v, size: y }) => `M${k - y},${v}a${y},${y} 0 1 0 ${2 * y},0a${y},${y} 0 1 0 ${-2 * y},0Z`
    ).join("")), s.append(U)), { ...B, ellipse: w, beltPath: U };
  }) : [], c = Array.from(e.querySelectorAll(".gmf-system[data-system-id]")), o = Array.from(e.querySelectorAll("[data-route-from][data-route-to]")), d = new Map(o.filter((B) => B.tagName.toLowerCase() === "polyline").map((B) => [B, (B.getAttribute("points") ?? "").trim().split(/\s+/).slice(1, -1).join(" ")])), p = e.querySelector("[data-route-preview]"), m = Array.from(e.querySelectorAll("[data-territory-faction]")), h = Array.from(e.querySelectorAll("[data-territory-label]")), b = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  let A = zi, R = null, D, $ = /* @__PURE__ */ new Map();
  const _ = (B = Ue()) => t.positions(A, i.time(B), !b.matches, D);
  function J() {
    const B = Ue(), w = i.time(B), U = !b.matches, k = _(B), v = gn(1, A);
    for (const y of c) {
      const q = k.get(y.dataset.systemId);
      if (!q) continue;
      const X = `${Number(q.x.toFixed(5))}%`, F = `${Number(q.y.toFixed(5))}%`;
      y.style.left !== X && (y.style.left = X), y.style.top !== F && (y.style.top = F);
    }
    if (p && p.dataset.start && p.dataset.end) {
      const y = k.get(p.dataset.start), q = k.get(p.dataset.end);
      if (y && q) {
        const X = `${y.x},${y.y} ${p.dataset.bends} ${q.x},${q.y}`;
        p.getAttribute("points") !== X && p.setAttribute("points", X);
      }
    }
    for (const y of o) {
      const q = k.get(y.dataset.routeFrom), X = k.get(y.dataset.routeTo);
      if (q && X && d.has(y)) {
        const F = `${q.x},${q.y} ${d.get(y)} ${X.x},${X.y}`;
        y.getAttribute("points") !== F && y.setAttribute("points", F);
      } else q && X && (tt(y, "x1", q.x), tt(y, "y1", q.y), tt(y, "x2", X.x), tt(y, "y2", X.y));
    }
    for (const { centerId: y, radius: q, ellipse: X, belt: F, beltPath: re } of r) {
      const ae = k.get(y), me = gn(q, A);
      if (tt(X, "cx", ae.x), tt(X, "cy", ae.y), tt(X, "rx", me.x), tt(X, "ry", me.y), F && re) {
        const fe = nn(F, w, U), be = `translate(${ae.x} ${ae.y}) scale(${v.x} ${v.y}) rotate(${fe})`;
        re.getAttribute("transform") !== be && re.setAttribute("transform", be);
      }
    }
    if (n && m.length && Yr(n.members, $, k)) {
      $ = k;
      const y = ms(n.members.map((q) => ({
        ...q,
        ...k.get(q.id)
      })), n.factions, { cluster: !1 });
      for (const q of y) {
        const X = m.find((be) => be.dataset.territoryFaction === q.id), F = X == null ? void 0 : X.querySelector("[data-territory-fill]"), re = X == null ? void 0 : X.querySelector("[data-territory-edge]"), { fillPath: ae, edgePath: me } = q;
        (F == null ? void 0 : F.getAttribute("d")) !== ae && (F == null || F.setAttribute("d", ae)), (re == null ? void 0 : re.getAttribute("d")) !== me && (re == null || re.setAttribute("d", me));
        const fe = h.find((be) => be.dataset.territoryLabel === q.id);
        fe && (fe.hidden = !q.visible, fe.style.left = `${q.labelX}%`, fe.style.top = `${q.labelY}%`);
      }
    }
  }
  function N() {
    R !== null && cancelAnimationFrame(R), R = null, e.isConnected && (J(), (t.animated || s && t.spinningBelts) && !b.matches && !i.paused && (R = requestAnimationFrame(N)));
  }
  return b.addEventListener("change", N), {
    get aspect() {
      return A;
    },
    get motion() {
      return !b.matches;
    },
    refresh: N,
    setAspect(B) {
      Number.isFinite(B) && B > 0 && (A = B), N();
    },
    previewDrag(B, w) {
      D = { id: B, point: w }, J();
    },
    finishDrag(B, w) {
      var y;
      const U = (y = t.attachments.get(B)) == null ? void 0 : y.attachment, k = U && _().get(U.centerId);
      if (!U || !k) return;
      const v = Ui(w, k, A);
      return D = { id: B, point: w, angle: v }, { centerId: U.centerId, orbitId: U.orbitId, angle: v };
    },
    cancelDrag() {
      D = void 0, J();
    },
    position(B, w) {
      return t.attachments.has(B) ? _(w).get(B) : void 0;
    },
    dispose() {
      R !== null && cancelAnimationFrame(R), b.removeEventListener("change", N);
    }
  };
}
function tt(e, t, n) {
  const i = String(n);
  e.getAttribute(t) !== i && e.setAttribute(t, i);
}
function fa(e, t, n = Ue) {
  const i = e.querySelector("[data-orbit-editor]");
  if (!i) return;
  const s = i.querySelector("[data-orbit-rows]"), r = i.querySelector("[data-orbit-row-template]"), c = i.querySelector("[data-orbit-attachment]"), o = i.querySelector("[data-orbit-placement]"), d = i.querySelector("[data-orbit-angle]"), p = i.querySelector("[data-orbit-motion]"), m = i.querySelector("[data-orbit-speed]"), h = i.querySelector("[data-orbit-period]"), b = t.orbits ?? [], A = new Map(b.map((_) => [_.id, _.belt]));
  function R(_, J = !1) {
    var re, ae, me, fe;
    const N = r.content.firstElementChild.cloneNode(!0), B = N.querySelector("[data-orbit-radius]");
    N.dataset.orbitId = _.id, B.value = String(_.radius);
    const w = N.querySelector("[data-belt-kind]"), U = N.querySelector("[data-belt-fields]"), k = N.querySelector("[data-belt-width]"), v = N.querySelector("[data-belt-density]");
    w.value = ((re = _.belt) == null ? void 0 : re.kind) ?? "", k.value = String(((ae = _.belt) == null ? void 0 : ae.width) ?? 4), v.value = String(((me = _.belt) == null ? void 0 : me.density) ?? 96);
    const y = N.querySelector("[data-belt-motion]"), q = N.querySelector("[data-belt-speed]"), X = N.querySelector("[data-belt-period]");
    (fe = _.belt) != null && fe.period && (y.value = _.belt.clockwise ? "clockwise" : "counterclockwise", X.value = String(_.belt.period));
    function F() {
      U.hidden = k.disabled = v.disabled = y.disabled = !w.value, q.hidden = y.value === "fixed", X.disabled = U.hidden || q.hidden;
    }
    w.addEventListener("change", F), y.addEventListener("change", F), F(), N.querySelector("[data-remove-orbit]").addEventListener("click", () => N.remove()), s.append(N), J && B.focus();
  }
  for (const _ of b) R(_);
  i.querySelector("[data-add-orbit]").addEventListener("click", () => {
    R({ id: Oe("orbit"), radius: Math.min(100, 15 + s.childElementCount * 10) }, !0);
  });
  const D = t.orbit;
  D && (d.value = String(D.angle), D.period && (p.value = D.clockwise ? "clockwise" : "counterclockwise", h.value = String(D.period)));
  function $() {
    o.hidden = !c.value;
    const _ = e.querySelector('[name="elevation"]'), J = e.querySelector('[name="inclination"]');
    _ && (_.disabled = !o.hidden), J && (J.disabled = o.hidden), d.disabled = o.hidden, m.hidden = p.value === "fixed", h.disabled = o.hidden || m.hidden;
  }
  return c.addEventListener("change", $), p.addEventListener("change", $), $(), () => {
    const _ = Array.from(s.querySelectorAll("[data-orbit-row]"), (v) => {
      const y = v.querySelector("[data-belt-kind]").value, q = {
        id: v.dataset.orbitId,
        radius: v.querySelector("[data-orbit-radius]").valueAsNumber
      };
      if (y === "asteroids" || y === "debris") {
        const X = v.querySelector("[data-belt-motion]").value, F = A.get(q.id), re = X === "fixed" ? 0 : v.querySelector("[data-belt-period]").valueAsNumber, ae = X === "fixed" ? (F == null ? void 0 : F.clockwise) ?? !0 : X === "clockwise", fe = (F == null ? void 0 : F.period) === re && F.clockwise === ae ? F.epoch : n();
        q.belt = {
          kind: y,
          period: re,
          clockwise: ae,
          epoch: fe,
          width: v.querySelector("[data-belt-width]").valueAsNumber,
          density: v.querySelector("[data-belt-density]").valueAsNumber,
          angle: F ? nn(F, fe) : 0
        };
      }
      return q;
    }), N = _.length !== b.length || _.some((v, y) => {
      var q, X, F, re, ae, me, fe, be, Se, Fe;
      return v.id !== b[y].id || v.radius !== b[y].radius || ((q = v.belt) == null ? void 0 : q.kind) !== ((X = b[y].belt) == null ? void 0 : X.kind) || ((F = v.belt) == null ? void 0 : F.width) !== ((re = b[y].belt) == null ? void 0 : re.width) || ((ae = v.belt) == null ? void 0 : ae.density) !== ((me = b[y].belt) == null ? void 0 : me.density) || ((fe = v.belt) == null ? void 0 : fe.period) !== ((be = b[y].belt) == null ? void 0 : be.period) || ((Se = v.belt) == null ? void 0 : Se.clockwise) !== ((Fe = b[y].belt) == null ? void 0 : Fe.clockwise);
    }) ? { orbits: _ } : {};
    if (!c.value) return D ? { ...N, orbit: null } : N;
    const [B, w] = JSON.parse(c.value), U = {
      centerId: B,
      orbitId: w,
      angle: Number(d.value),
      period: m.hidden ? 0 : Number(h.value),
      clockwise: m.hidden ? (D == null ? void 0 : D.clockwise) ?? !0 : p.value === "clockwise"
    };
    return D && Object.entries(U).every(([v, y]) => D[v] === y) ? N : { ...N, orbit: { ...U, epoch: n() } };
  };
}
const ma = 8e4, bs = 3e4;
class pa {
  constructor() {
    de(this, "items", []);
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
function ha(e, t, n, i) {
  if (!yt(e, n) || !yt(t, n)) return null;
  const s = Me(e), r = Me(t), c = /* @__PURE__ */ new Map([[s, 0]]), o = /* @__PURE__ */ new Map(), d = new pa();
  d.push({ hex: e, key: s, cost: 0 });
  for (let p = 0; d.items.length && p < ma; p++) {
    const m = d.pop();
    if (m.cost === c.get(m.key)) {
      if (m.key === r) {
        const h = [m.hex];
        let b = o.get(m.key);
        for (; b; )
          h.push(b.hex), b = o.get(b.key);
        return h.reverse();
      }
      for (const h of wr(m.hex)) {
        if (!yt(h, n)) continue;
        const b = Me(h), A = m.cost + i(b);
        !Number.isFinite(A) || A >= (c.get(b) ?? 1 / 0) || (c.set(b, A), o.set(b, m), d.push({ hex: h, key: b, cost: A }));
      }
    }
  }
  return null;
}
const vs = { minutes: 1 / 60, hours: 1, days: 24 };
function Ss(e, t) {
  return t && (e == null ? void 0 : e.visibility) !== "players" ? void 0 : e;
}
function Is(e, t, n) {
  return {
    fuel: e * t.fuelRate * ((n == null ? void 0 : n.fuelMultiplier) ?? 1) + ((n == null ? void 0 : n.extraFuel) ?? 0),
    hours: e / t.speed * vs[t.timeUnit] * ((n == null ? void 0 : n.timeMultiplier) ?? 1) + ((n == null ? void 0 : n.extraHours) ?? 0)
  };
}
function ws(e, t, n, i, { player: s, onUnavailable: r } = {}) {
  let c = 0, o = 0;
  if (!e.length || e.length > bs + 1) return null;
  for (let m = 0; m < e.length; m++) {
    if (!yt(e[m], t.grid)) return null;
    if (!m) continue;
    if (Yi(e[m - 1], e[m]) !== 1) return null;
    const h = Ss(t.sectors[Me(e[m])], s);
    if (h != null && h.blocked)
      return r == null || r("This course crosses a blocked sector."), null;
    const b = Is(t.grid.distance, n, h);
    c += b.fuel, o += b.hours;
  }
  (i == null ? void 0 : i.calculation) === "modified" && (c *= i.fuelMultiplier, o *= i.timeMultiplier);
  const d = e.length - 1, p = d * t.grid.distance;
  return [c, o, p].every((m) => Number.isFinite(m) && m >= 0) ? { fuel: c, hours: o, steps: d, distance: p } : null;
}
function fn(e, t, n, i) {
  var o, d;
  if (i <= 0) return 0;
  if (i >= t.steps) return t.fuel;
  if (t.manual) return t.fuel * i / t.steps;
  const { profiles: s } = e.navigation, r = (o = e.routes) == null ? void 0 : o.find((p) => p.id === n.routeId), c = s.find((p) => p.id === ((r == null ? void 0 : r.profileId) ?? n.profileId ?? "default")) ?? s[0];
  return ((d = ws(t.path.slice(0, i + 1), e.navigation, c, r)) == null ? void 0 : d.fuel) ?? 0;
}
function Ct(e) {
  const t = (s) => new Intl.NumberFormat(void 0, { maximumSignificantDigits: 7 }).format(s), n = e.hex ? `${t(e.steps)} ${e.steps === 1 ? "sector" : "sectors"} · ` : "", i = e.hours === null ? e.travelTime || "Unknown time" : `${t(e.hours / vs[e.timeUnit])} ${e.timeUnit}`;
  return `${n}${t(e.fuel)} ${e.fuelLabel} · ${i}`;
}
function xs(e, t, n) {
  return e.fromSystemId === t && e.toSystemId === n || e.toSystemId === t && e.fromSystemId === n;
}
function ga(e, t) {
  return t ? Vt(t).positions(e.navigation.grid.aspect, 0, !1) : /* @__PURE__ */ new Map();
}
function En(e, t, n, i = !1) {
  return [{ x: t.x, y: t.y }, ...i ? [...e.waypoints].reverse() : e.waypoints, { x: n.x, y: n.y }];
}
function vt(e, t, n, i, s = {}) {
  var k;
  function r(v) {
    var y;
    return (y = s.onUnavailable) == null || y.call(s, v), null;
  }
  if (!t || !n || t.id === n.id) return null;
  const c = e.navigation, o = c.grid, d = i.routeId ? e.routes.find((v) => v.id === i.routeId && xs(v, t.id, n.id) && (!s.player || v.visibility === "players")) : void 0;
  if (i.routeId && !d || !d && (!o.enabled || c.mode === "classic"))
    return r("No saved route is available for this journey.");
  const p = (d == null ? void 0 : d.calculation) === "manual";
  if (!o.enabled && !p) return r("Enable grid features to calculate travel costs.");
  const m = c.profiles.find((v) => v.id === ((d == null ? void 0 : d.profileId) ?? i.profileId ?? "default"));
  if (!m && !p) return r("The selected ship profile is missing.");
  const h = m ?? c.profiles[0], b = {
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
      ...b,
      path: [],
      points: En(d, t, n, d.fromSystemId !== t.id),
      steps: 0,
      distance: 0,
      fuel: d.fuelCost,
      hours: null
    };
  const A = ga(e, s.objects), R = A.get(t.id) ?? { x: t.x, y: t.y }, D = A.get(n.id) ?? { x: n.x, y: n.y }, $ = i.waypoints ?? [];
  if (!Array.isArray($) || $.length > rn || $.some((v) => !v || !Number.isFinite(v.x) || !Number.isFinite(v.y) || !qt(v))) return null;
  const _ = d ? En(d, R, D, d.fromSystemId !== t.id) : [R, ...$.map(({ x: v, y }) => ({ x: v, y })), D], J = _.map((v) => _t({ x: Math.max(0, Math.min(100, v.x)), y: Math.max(0, Math.min(100, v.y)) }, o)), N = !!d || !i.strategy || i.strategy === "direct", B = ((k = s.approvedPath) == null ? void 0 : k.slice()) ?? [];
  if (!s.approvedPath)
    if (N) B.push(...Ir(J));
    else {
      if (!["shortest", "fuel", "fastest"].includes(i.strategy)) return null;
      B.push(J[0]);
      const v = (y) => {
        const q = Ss(c.sectors[y], s.player);
        if (q != null && q.blocked) return 1 / 0;
        const X = Is(o.distance, h, q);
        return i.strategy === "fuel" ? X.fuel : i.strategy === "fastest" ? X.hours : 1;
      };
      for (let y = 1; y < J.length; y++) {
        const q = ha(J[y - 1], J[y], o, v);
        if (!q || B.length + q.length - 1 > bs + 1) return null;
        B.push(...q.slice(1));
      }
    }
  if (!B.length || Me(B[0]) !== Me(J[0]) || Me(B.at(-1)) !== Me(J.at(-1))) return null;
  const w = ws(B, c, h, d, s);
  if (!w) return null;
  const U = [R];
  if (N) U.push(..._.slice(1));
  else {
    let v = 0;
    for (let y = 1; y < J.length; y++) {
      for (; v < B.length && Me(B[v]) !== Me(J[y]); )
        v++, v < B.length && Me(B[v]) !== Me(J[y]) && U.push(wt(B[v], o));
      if (v === B.length) return null;
      U.push(_[y]);
    }
  }
  return {
    ...b,
    ...w,
    path: B,
    points: U,
    fuel: p ? d.fuelCost : w.fuel,
    hours: p ? null : w.hours
  };
}
function Ms(e, t, n, i) {
  var h;
  if ((h = e.currentLocation) != null && h.encounter) return null;
  const s = t ? e.systems.find((b) => b.id === t) : null;
  if (t && (!s || e.currentLocation.systemId !== t)) return null;
  const r = s ?? e, c = (s == null ? void 0 : s.objects) ?? e.systems, o = c.find((b) => b.id === (s ? e.currentLocation.objectId : e.currentSystemId)), d = c.find((b) => b.id === n);
  if (!o || !d || o.id === d.id) return null;
  const p = (b) => (s ? Ot(s, b) : b.visibility) === "players";
  if (i && (e.visibility !== "players" || s && s.visibility !== "players" || !p(o) || !p(d))) return null;
  const m = s ? c.filter((b) => !i || p(b)) : void 0;
  return { owner: r, from: o, to: d, objects: m, player: i };
}
function ht(e) {
  return JSON.stringify([
    e.path.map(Me),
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
function st(e, t = "") {
  return e.map(([n, i]) => `<option value="${Te(n)}"${n === t ? " selected" : ""}>${Te(i)}</option>`).join("");
}
function ya(e, t = "default") {
  return st(e.map((n) => [n.id, n.name]), t);
}
function _e(e, t, n, i = "text", s = "") {
  return `<label>${t}<input type="${i}" name="${e}" value="${Te(n)}" ${s}></label>`;
}
function mn(e, t, n) {
  return `<label><input type="checkbox" name="${e}"${n ? " checked" : ""}> ${t}</label>`;
}
function ba(e) {
  return e ? new Promise((t) => {
    const n = new Image(), i = globalThis.setTimeout(() => s(Et), 3e3);
    function s(r) {
      globalThis.clearTimeout(i), n.onload = n.onerror = null, t(r);
    }
    n.onload = () => s(n.naturalWidth / n.naturalHeight || Et), n.onerror = () => s(Et), n.src = e;
  }) : Promise.resolve(Et);
}
function va(e, t, n) {
  var A, R, D;
  const i = e.querySelector("[data-navigation-settings]");
  if (!i) return;
  const s = Je(t.navigation), { grid: r } = s, c = r.enabled || n && ((R = (A = t.navigation) == null ? void 0 : A.grid) == null ? void 0 : R.enabled) == null;
  i.innerHTML = `<details class="gmf-navigation-settings">
    <summary>Navigation</summary>
    ${mn("hex-enabled", "Enable grid features", c)}
    <fieldset class="gmf-grid-options" aria-label="Grid settings" data-grid-options>
    <div class="gmf-panel-create__grid">
      ${_e("hex-columns", "Columns", r.columns ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
      ${_e("hex-rows", "Rows", r.rows ?? "", "number", 'min="1" max="100" step="1" placeholder="Auto"')}
    </div>
    <p class="gmf-empty-copy">Set both numbers to centre the grid. Hexes outside it appear fainter.</p>
    <div class="gmf-panel-create__grid">
      <label>Orientation<select name="hex-orientation">${st([["flat", "Flat-top"], ["point", "Point-top"]], r.orientation)}</select></label>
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
      <label>Faction territories<select name="hex-territory">${st([["automatic", "Automatic"], ["hex", "Painted sectors"]], s.territory)}</select></label>
    </div>
    ${mn("hex-playersShow", "Players can show or hide the grid", r.playersShow)}
    ${mn("hex-snap", "Centre markers on hexes", r.snap)}
    <details><summary>Ship speeds and fuel</summary>
      <div data-hex-profiles></div>
      <button type="button" data-hex-profile-add>Add ship profile</button>
    </details>
    </fieldset>
  </details>`;
  const o = ($) => i.querySelector(`[name="hex-${$}"]`);
  function d() {
    const $ = !!(o("columns").value || o("rows").value);
    o("columns").required = o("rows").required = $;
    for (const _ of ["size", "originX", "originY"]) o(_).disabled = $;
  }
  const p = i.querySelector("[data-grid-options]");
  function m() {
    p.hidden = p.disabled = !o("enabled").checked;
  }
  o("enabled").addEventListener("change", m), m(), o("columns").addEventListener("input", d), o("rows").addEventListener("input", d), d();
  const h = i.querySelector("[data-hex-profiles]");
  function b($) {
    var J;
    const _ = document.createElement("fieldset");
    _.dataset.profileId = $.id, _.className = "gmf-nav-profile", _.innerHTML = `<legend>${$.id === "default" ? "Default profile" : "Ship profile"}</legend>
      <div class="gmf-panel-create__grid">
        ${_e("profile-name", "Name", $.name, "text", 'maxlength="100" required')}
        ${_e("profile-fuelRate", "Fuel per distance unit", $.fuelRate, "number", 'min="0" max="1000000000000" step="any" required')}
        ${_e("profile-fuelLabel", "Fuel label", $.fuelLabel, "text", 'maxlength="32" required')}
        ${_e("profile-speed", "Distance per minute, hour or day", $.speed, "number", 'min="0.000000001" max="1000000000000" step="any" required')}
        <label>Time unit<select name="profile-timeUnit">${st([["minutes", "Minutes"], ["hours", "Hours"], ["days", "Days"]], $.timeUnit)}</select></label>
      </div>${$.id === "default" ? "" : '<button type="button" data-profile-remove>Remove profile</button>'}`, (J = _.querySelector("[data-profile-remove]")) == null || J.addEventListener("click", () => _.remove()), h.append(_);
  }
  return s.profiles.forEach(b), (D = i.querySelector("[data-hex-profile-add]")) == null || D.addEventListener("click", () => {
    h.childElementCount >= 64 || b({ id: crypto.randomUUID(), name: "Ship", speed: 1, fuelRate: 1, fuelLabel: "fuel", timeUnit: "hours" });
  }), async ($) => {
    const _ = (v) => $[`hex-${v}`], J = _("enabled") === "on";
    function N(v, y) {
      for (const q of Object.keys($)) (q.startsWith("hex-") || q.startsWith("profile-")) && delete $[q];
      return Object.assign($, { navigation: v, confirmedGridGeometry: y }), !0;
    }
    if (!J) return N({ ...s, grid: { ...r, enabled: !1 } });
    const B = _("aspect") || await ba($.backgroundImage), w = Array.from(h.querySelectorAll("[data-profile-id]"), (v) => ({
      id: v.dataset.profileId,
      ...Object.fromEntries(Array.from(
        v.querySelectorAll("[name]"),
        (y) => [y.name.slice(8), y.value]
      ))
    })), U = Je({
      mode: s.mode,
      territory: _("territory"),
      profiles: w,
      grid: {
        columns: _("columns"),
        rows: _("rows"),
        enabled: J,
        aspect: B,
        reference: !!_("aspect") || J,
        orientation: _("orientation"),
        size: _("size"),
        originX: _("originX"),
        originY: _("originY"),
        color: _("color"),
        opacity: _("opacity"),
        distance: _("distance"),
        unit: _("unit"),
        snap: _("snap") === "on",
        playersShow: _("playersShow") === "on"
      }
    });
    _("columns") || Object.assign(U.grid, { columns: null, rows: null });
    let k;
    if (Ht(s, U)) {
      if (!await Dialog.confirm({
        title: "Clear edited sectors?",
        content: "<p>Changing the grid will clear all sector edits, including faction control. Your waypoints will stay in place.</p>"
      })) return !1;
      k = Ze(r);
    }
    return N(U, k);
  };
}
function Pt(e) {
  const t = e.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (t.length > rn) return null;
  const n = t.map((s) => s.split(","));
  if (n.some((s) => s.length !== 2)) return null;
  const i = qn(n.map(([s, r]) => ({ x: s, y: r })));
  return i.length === t.length ? i : null;
}
function Sa(e, t, n, i, s = 8) {
  let r, c = s ** 2;
  for (let o = 0; o < e.length - 1; o++) {
    const d = e[o], p = e[o + 1], m = (p.x - d.x) * n / 100, h = (p.y - d.y) * i / 100, b = m * m + h * h;
    if (!b) continue;
    const A = (t.x - d.x) * n / 100, R = (t.y - d.y) * i / 100, D = Math.max(0, Math.min(1, (A * m + R * h) / b)), $ = (A - D * m) ** 2 + (R - D * h) ** 2;
    $ >= c || (c = $, r = { index: o, x: d.x + D * (p.x - d.x), y: d.y + D * (p.y - d.y) });
  }
  return r;
}
function Ia(e, t, n, i, s, r) {
  const c = e.querySelector("[data-route-navigation]");
  if (!c || !n) return;
  const o = bn(t), d = n.navigation.profiles, p = !d.some((k) => k.id === o.profileId);
  c.innerHTML = `<details class="gmf-navigation-settings" open>
    <summary>Waypoints and travel costs</summary>
    <p class="gmf-empty-copy">Click the gold route line to insert a stop. Drag a numbered stop to move it or right-click to remove it.</p>
    <label>Waypoints<textarea class="gmf-waypoint-coordinates" name="routeWaypoints" rows="3" wrap="off" placeholder="25,40&#10;60,75">${o.waypoints.map((k) => `${k.x},${k.y}`).join(`
`)}</textarea></label>
    <p class="gmf-empty-copy">One X,Y pair per line. 25,40 means 25% from the left and 40% from the top of the map.</p>
    <div class="gmf-panel-create__grid">
      <label>Travel costs<select name="calculation">${st([["manual", "Set by GM"], ["calculated", "Use ship rates"], ["modified", "Adjust ship rates"]], o.calculation)}</select></label>
      <label>Ship<select name="profileId">${p ? st([[o.profileId, "Missing profile"]], o.profileId) : ""}${ya(d, o.profileId)}</select></label>
      ${_e("fuelMultiplier", "Fuel ×", o.fuelMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
      ${_e("timeMultiplier", "Time ×", o.timeMultiplier, "number", 'min="0" max="1000000000000" step="any" required')}
    </div>
    <output data-route-estimate></output>
  </details>`;
  const m = c.querySelector("[data-route-estimate]"), h = r.querySelector("[data-route-preview]"), b = r.querySelector(".gmf-map-viewport"), A = c.querySelector("textarea");
  let R;
  function D(k = R, v = !1) {
    R = k;
    const q = A.value.split(`
`).flatMap((me, fe) => me.trim() ? [fe] : []), X = k === void 0 ? void 0 : q[k];
    if (X === void 0) {
      A.removeAttribute("data-highlight-stop");
      return;
    }
    const F = getComputedStyle(A), re = parseFloat(F.lineHeight), ae = parseFloat(F.paddingTop) + X * re;
    v && (ae < A.scrollTop ? A.scrollTop = ae : ae + re > A.scrollTop + A.clientHeight && (A.scrollTop = ae + re - A.clientHeight)), A.style.setProperty("--gmf-stop-top", `${ae - A.scrollTop}px`), A.style.setProperty("--gmf-stop-bottom", `${ae + re - A.scrollTop}px`), A.setAttribute("data-highlight-stop", String(k + 1));
  }
  A.addEventListener("scroll", () => D());
  function $() {
    R = void 0, D();
  }
  const _ = [];
  function J(k) {
    A.value = k.map((v) => v.x + "," + v.y).join(`
`), A.dispatchEvent(new Event("input", { bubbles: !0 }));
  }
  function N(k) {
    if (b) {
      for (; _.length > k.length; ) _.pop().remove();
      R !== void 0 && R >= k.length && $(), k.forEach((v, y) => {
        if (!_[y]) {
          const q = document.createElement("button");
          q.type = "button", q.className = "gmf-waypoint", q.textContent = String(y + 1), q.onpointerenter = () => D(y, !0), q.onpointerleave = $, q.onfocus = () => D(y, !0), q.onblur = $, q.title = `Stop ${y + 1} · Drag to move, right-click to remove`;
          const X = () => {
            const F = Pt(A.value);
            F && ($(), F.splice(y, 1), J(F));
          };
          q.oncontextmenu = (F) => {
            F.preventDefault(), F.stopPropagation(), X();
          }, q.onkeydown = (F) => {
            F.key === "Delete" && (F.preventDefault(), X());
          }, q.onpointerdown = (F) => {
            if (F.stopPropagation(), F.button !== 0 || !F.isPrimary) return;
            F.preventDefault();
            const re = Pt(A.value);
            if (!re) return;
            const ae = re[y], me = b.getBoundingClientRect(), fe = (be) => Number(Math.max(0, Math.min(100, be)).toFixed(3));
            q.setPointerCapture(F.pointerId), q.onpointermove = (be) => {
              be.pointerId === F.pointerId && (re[y] = {
                x: fe(ae.x + 100 * (be.clientX - F.clientX) / me.width),
                y: fe(ae.y + 100 * (be.clientY - F.clientY) / me.height)
              }, J(re));
            }, q.onlostpointercapture = () => {
              q.onpointermove = null;
            }, q.onpointercancel = () => {
              re[y] = ae, J(re);
            };
          }, q.style.setProperty("--gmf-inverse-zoom", String(1 / (Number(b.dataset.gmfZoom) || 1))), b.append(q), _.push(q);
        }
        _[y].style.left = v.x + "%", _[y].style.top = v.y + "%";
      });
    }
  }
  function B(k) {
    if (!b || k.target.closest(".gmf-waypoint")) return;
    const v = b.getBoundingClientRect(), y = { x: 100 * (k.clientX - v.left) / v.width, y: 100 * (k.clientY - v.top) / v.height };
    if (y.x < 0 || y.x > 100 || y.y < 0 || y.y > 100) return;
    const q = h ? Array.from(h.points) : [];
    return Sa(q, y, v.width, v.height);
  }
  b == null || b.addEventListener("pointerdown", (k) => {
    k.button !== 0 || !k.isPrimary || !B(k) || (k.preventDefault(), k.stopImmediatePropagation());
  }, !0), b == null || b.addEventListener("click", (k) => {
    const v = B(k);
    if (k.button !== 0 || !v) return;
    k.stopImmediatePropagation();
    const y = Pt(A.value);
    if (!y || y.length >= rn) {
      m.textContent = "Check your coordinates. A route can have up to 32 stops.";
      return;
    }
    const { x: q, y: X } = v;
    y.splice(v.index, 0, { x: Number(q.toFixed(3)), y: Number(X.toFixed(3)) }), J(y);
  }, !0), b == null || b.addEventListener("dblclick", (k) => {
    B(k) && k.stopImmediatePropagation();
  }, !0);
  let w = "";
  function U() {
    const k = Object.fromEntries(new FormData(e));
    h && (h.removeAttribute("points"), delete h.dataset.start);
    for (const ae of ["profileId", "fuelMultiplier", "timeMultiplier"]) {
      const me = c.querySelector(`[name="${ae}"]`).closest("label");
      me.hidden = ae === "profileId" ? k.calculation === "manual" : k.calculation !== "modified";
    }
    const v = Pt(String(k.routeWaypoints ?? ""));
    if (N(v ?? []), D(), !v) {
      m.textContent = "Enter up to 32 waypoint pairs between 0 and 100.";
      return;
    }
    const y = {
      ...bn({ ...k, waypoints: v }),
      id: "editing-route",
      fromSystemId: k.fromSystemId,
      toSystemId: k.toSystemId,
      visibility: "gm",
      type: k.type,
      fuelCost: Number(k.fuelCost),
      travelTime: k.travelTime
    }, q = i.find((ae) => ae.id === y.fromSystemId), X = i.find((ae) => ae.id === y.toSystemId);
    h && q && X && q !== X && (h.dataset.start = q.id, h.dataset.end = X.id, h.dataset.bends = v.map((ae) => ae.x + "," + ae.y).join(" "), h.setAttribute("points", `${q.x},${q.y} ${h.dataset.bends} ${X.x},${X.y}`));
    let F = "Travel is unavailable for this course.";
    const re = vt({ ...n, routes: [y] }, q, X, { routeId: y.id }, {
      objects: s ? i : void 0,
      onUnavailable: (ae) => {
        F = ae;
      }
    });
    if (re) {
      const ae = JSON.stringify([q.id, X.id]);
      ae !== w && Be("plotRoute"), w = ae;
    } else w = "";
    m.textContent = re ? `${Ct(re)}${s && re.hex ? " · Estimates use saved orbit positions" : ""}` : !q || !X || q === X ? "Choose two different locations." : F;
  }
  e.addEventListener("input", U), U();
}
const wa = (e) => e.map(({ x: t, y: n }) => `${t},${n}`).join(" ");
let xa = 0;
function Es(e) {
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
function Ma(e) {
  const { columns: t, rows: n, orientation: i } = e;
  if (!t || !n) return "M0 0H100V100H0Z";
  const s = i === "flat", r = [], c = (o, d) => {
    const p = Sr(o, d, e), m = sn(p, e).map(({ x: h, y: b }) => h.toFixed(7) + " " + b.toFixed(7));
    for (let h = 0; h < 6; h++) {
      const b = Vi[((s ? 6 : 5) - h) % 6], A = p.q + b.q, R = p.r + b.r, D = s ? A : A + Math.floor(R / 2), $ = s ? R + Math.floor(A / 2) : R;
      (D < 0 || D >= t || $ < 0 || $ >= n) && r.push([m[h], m[(h + 1) % 6]]);
    }
  };
  for (let o = 0; o < t; o++)
    c(o, 0), n > 1 && c(o, n - 1);
  for (let o = 1; o < n - 1; o++)
    c(0, o), t > 1 && c(t - 1, o);
  return Es(r);
}
function Ea(e, t, n, i, s, r, c) {
  const o = e.querySelector("[data-grid-extent]");
  !o || !i || !s || (o.setAttribute("x", String(-r * 100 / i)), o.setAttribute("y", String(-c * 100 / s)), o.setAttribute("width", String(t * 100 / i)), o.setAttribute("height", String(n * 100 / s)));
}
function Pa(e) {
  const t = `gmf-hex-pattern-${++xa}`, n = e.orientation === "flat", i = e.size * (n ? 3 : Math.sqrt(3)) / e.aspect, s = e.size * (n ? Math.sqrt(3) : 3), r = { ...e, originX: 0, originY: 0 }, c = /* @__PURE__ */ new Map();
  for (let o = -2; o <= 3; o++)
    for (let d = -2; d <= 3; d++) {
      const p = sn({ q: o, r: d }, r).map((m) => `${m.x.toFixed(7)},${m.y.toFixed(7)}`);
      p.forEach((m, h) => {
        const b = p[(h + 1) % 6];
        c.set([m, b].sort().join("/"), `M${m} L${b}`);
      });
    }
  return `<defs><pattern id="${t}" patternTransform="translate(${e.originX} ${e.originY})" width="${i}" height="${s}" patternUnits="userSpaceOnUse">
    <path d="${[...c.values()].join(" ")}" fill="none" stroke="${e.color}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
  </pattern></defs><g opacity="${e.opacity}" fill="url(#${t})">
    <rect data-grid-extent width="100" height="100" opacity=".75"/>
    <path d="${Ma(e)}"/>
  </g>`;
}
function Ta(e, t) {
  const { grid: n } = e.navigation, i = new Map(e.factions.map((d) => [d.id, d])), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), c = [];
  for (const [d, p] of Object.entries(t)) {
    const m = e.showTerritories && e.navigation.territory === "hex" ? i.get(p.factionId) : null;
    if (!m && !p.color && !p.blocked && !e.tool) continue;
    const b = sn(_n(d), n).map((A) => Math.round(A.x * 1e7) / 1e7 + "," + Math.round(A.y * 1e7) / 1e7);
    if (m) {
      let A = s.get(m.id);
      A || s.set(m.id, A = { faction: m, edges: /* @__PURE__ */ new Map() });
      for (let R = 0; R < b.length; R++) {
        const D = b[R], $ = b[(R + 1) % 6], _ = D < $ ? D + "/" + $ : $ + "/" + D;
        A.edges.has(_) ? A.edges.delete(_) : A.edges.set(_, [D, $]);
      }
    }
    if (p.color) {
      let A = r.get(p.color);
      A || r.set(p.color, A = []), A.push("M" + b.join("L") + "Z");
    }
    if (p.blocked || e.tool === "sector") {
      const A = p.blocked ? "#ff7575" : "#a0c9d6";
      c.push(`<polygon points="${b.join(" ")}" fill="none"
        stroke="${A}" stroke-width="1" vector-effect="non-scaling-stroke"/>`);
    }
  }
  const o = [];
  for (const { faction: d, edges: p } of s.values()) {
    const m = e.highlightedFactionId && e.highlightedFactionId !== d.id, h = Te(d.color), b = Es(p.values());
    o.push(`<path d="${b}" fill="${h}" opacity="${m ? 0.06 : 0.24}"/>`), c.push(`<path d="${b}" fill="none" stroke="${h}" opacity="${m ? 0.2 : 0.85}"
      stroke-width="1.5" vector-effect="non-scaling-stroke"/>`);
  }
  for (const [d, p] of r) o.push(`<path d="${p.join("")}" fill="${d}" fill-opacity="0.24"/>`);
  return o.join("") + c.join("");
}
const Ps = [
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
function La(e, t) {
  const n = game.macros.contents.map((s) => [s.uuid, s.folder ? s.folder.name + " / " + s.name : s.name]);
  n.sort((s, r) => s[1].localeCompare(r[1]));
  const i = !!t && !n.some(([s]) => s === t);
  return `<select data-document-picker="Macro" data-sector-value="${e}">
    ${st([["", "None"], ...n, ["custom", "Other document…"]], i ? "custom" : t)}
    </select><input data-document-uuid="${e}" aria-label="Macro UUID" type="text"
      placeholder="Paste or drop a Macro UUID" value="${i ? Te(t) : ""}" ${i ? "required" : "hidden disabled"}>`;
}
function wi(e, t) {
  const n = bt();
  return Ps.map(([i, s, r]) => {
    const c = e[i], o = `data-sector-value="${i}"`, d = r === "visibility" ? [["players", "Players"], ["gm", "GM only"]] : r === "faction" ? [["", "None"], ...t.map((m) => [m.id, m.name])] : r === "blocked" ? [["false", "Allowed"], ["true", "Blocked"]] : r === "macro" || r === "toggle" ? [["false", "Off"], ["true", "Enabled"]] : void 0, p = r === "Macro" ? La(i, String(c)) : r === "color" ? `<span class="gmf-sector-colour">
          <input type="color" data-colour-picker value="${c || "#58d8ff"}" aria-label="Pick sector colour">
          <input type="text" ${o} value="${Te(c)}" placeholder="None" pattern="#[a-fA-F0-9]{6}" aria-label="Colour hex code">
          <button type="button" data-clear-colour title="Clear colour" aria-label="Clear colour"><i class="fa-solid fa-xmark"></i></button>
        </span>` : d ? `<select ${o}>${st(d, String(c))}</select>` : r === "textarea" ? `<textarea ${o} rows="2">${Te(c)}</textarea>` : `<input ${o} type="${r ?? "text"}" value="${Te(c)}"
        ${r === "number" ? `min="0" max="${i === "encounterChance" ? 100 : 1e12}" step="any"` : ""}>`;
    return `<div class="gmf-sector-field"><label title="Include this property"><input type="checkbox" data-sector-include="${i}"${c !== n[i] ? " checked" : ""} aria-label="Apply ${s}"></label>
      <label>${s}${p}</label></div>`;
  }).join("");
}
function ka(e, t) {
  var J;
  const n = e.querySelector(".gmf-hex-layer"), i = e.querySelector(".gmf-map-stage"), s = e.querySelector(".gmf-map-viewport");
  if (!n || !i || !s) return;
  const { navigation: r, tool: c } = t, { grid: o } = r, d = Qi(r, t.player);
  n.innerHTML = `${t.showGrid ? Pa(o) : ""}${Ta(t, d)}<g data-hex-highlight></g>`;
  const p = n.querySelector("[data-hex-highlight]"), m = e.querySelector("[data-hex-panel]"), h = e.querySelector("[data-hex-hover]"), b = /* @__PURE__ */ new Map();
  let A = "", R = null;
  function D(N) {
    const B = s.getBoundingClientRect();
    return { x: (N.clientX - B.left) / B.width * 100, y: (N.clientY - B.top) / B.height * 100 };
  }
  function $() {
    p.innerHTML = [...b.values()].map((N) => `<polygon class="gmf-hex-selected" points="${wa(sn(N, o))}"/>`).join("");
  }
  if (m && c === "sector") {
    m.innerHTML = `<h3>Edit sectors</h3><p>Click or drag to select hexes. Shift adds to the selection. Uncheck a setting to clear it. For groups, only checked settings change. Drag with the middle mouse button to pan.</p>
      <output data-hex-result>Choose a hex.</output><form class="gmf-panel-create" data-sector-form>
        <div data-sector-fields>${wi(bt(), t.factions)}</div>
        <button type="submit" disabled>Apply changes</button>
        <button type="button" data-hex-reset disabled>Reset selected sectors</button>
      </form>`;
    const N = m.querySelector("form"), B = () => N.querySelector('[data-sector-value="color"]'), w = (v) => {
      B().value = v, B().dispatchEvent(new Event("input", { bubbles: !0 }));
    };
    N.addEventListener("click", (v) => {
      v.target.closest("[data-clear-colour]") && w("");
    }), N.addEventListener("change", (v) => {
      const y = v.target;
      if (!y.dataset.documentPicker) return;
      const q = y.nextElementSibling;
      q.hidden = q.disabled = y.value !== "custom", q.required = !q.disabled, q.disabled || q.focus(), N.querySelector(`[data-sector-include="${y.dataset.sectorValue}"]`).checked = !0;
    }), N.addEventListener("dragover", (v) => {
      var y;
      (y = v.target.closest(".gmf-sector-field")) != null && y.querySelector("[data-document-picker]") && v.preventDefault();
    }), N.addEventListener("drop", (v) => {
      var X, F;
      const y = (X = v.target.closest(".gmf-sector-field")) == null ? void 0 : X.querySelector("[data-document-picker]");
      if (!y) return;
      v.preventDefault(), v.stopPropagation();
      let q;
      try {
        q = JSON.parse(((F = v.dataTransfer) == null ? void 0 : F.getData("text/plain")) || "");
      } catch {
        return;
      }
      (q == null ? void 0 : q.type) !== y.dataset.documentPicker || typeof q.uuid != "string" || !q.uuid || (y.value = Array.from(y.options).some((re) => re.value === q.uuid) ? q.uuid : "custom", y.nextElementSibling.value = q.uuid, y.dispatchEvent(new Event("change", { bubbles: !0 })));
    }), N.addEventListener("input", (v) => {
      const y = v.target;
      if (y.hasAttribute("data-colour-picker")) return w(y.value);
      const q = y.dataset.sectorValue || y.dataset.documentUuid;
      q === "color" && (N.querySelector("[data-colour-picker]").value = /^#[a-f0-9]{6}$/i.test(y.value) ? y.value : "#58d8ff"), q && (N.querySelector(`[data-sector-include="${q}"]`).checked = !0);
    });
    let U = !1;
    const k = async (v) => {
      if (!(U || !b.size)) {
        U = !0;
        try {
          await t.edit([...b.keys()], v);
        } catch (y) {
          console.error("Galaxy Map | Sector save failed", y), m.querySelector("[data-hex-result]").textContent = "The sector changes could not be saved.";
        } finally {
          U = !1;
        }
      }
    };
    N.addEventListener("submit", (v) => {
      v.preventDefault();
      const y = {}, q = bt(), X = b.size === 1 ? r.sectors[b.keys().next().value] : null;
      for (const [F, , re] of Ps) {
        if (!N.querySelector(`[data-sector-include="${F}"]`).checked) {
          X && X[F] !== q[F] && (y[F] = q[F]);
          continue;
        }
        const ae = N.querySelector(`[data-sector-value="${F}"]`), me = ae.dataset.documentPicker && ae.value === "custom" ? ae.nextElementSibling.value.trim() : ae.value;
        y[F] = re === "blocked" || re === "macro" || re === "toggle" ? me === "true" : me;
      }
      Object.keys(y).length && k(y);
    }), (J = N.querySelector("[data-hex-reset]")) == null || J.addEventListener("click", () => void k(null));
  }
  if (i.addEventListener("pointermove", (N) => {
    const B = D(N);
    if (!qt(B)) {
      h && (h.textContent = ""), A = "";
      return;
    }
    const w = _t(B, o), U = Me(w), k = d[U];
    if (h && U !== A && (t.showGrid || c || k != null && k.name || k != null && k.description || k != null && k.blocked) ? h.textContent = [k == null ? void 0 : k.name, k == null ? void 0 : k.description, (k == null ? void 0 : k.blocked) && "Blocked"].filter(Boolean).join(" · ") : h && U !== A && (h.textContent = ""), A = U, !(!R || R.id !== N.pointerId || U === Me(R.last))) {
      for (const v of Xi(R.last, w)) b.set(Me(v), v);
      R.last = w, $();
    }
  }), i.addEventListener("pointerleave", () => {
    h && (h.textContent = ""), A = "";
  }), !c) return;
  i.addEventListener("click", (N) => {
    N.button !== 0 || N.target.closest("[data-gmf-context-menu]") || N.stopImmediatePropagation();
  }, !0), i.addEventListener("pointerdown", (N) => {
    if (N.button !== 0 || !N.isPrimary || N.target.closest("[data-gmf-context-menu]")) return;
    const B = D(N);
    if (!qt(B)) return;
    N.preventDefault(), N.stopImmediatePropagation();
    const w = _t(B, o);
    R = { id: N.pointerId, before: new Map(b), last: w }, N.shiftKey || b.clear(), N.shiftKey && b.has(Me(w)) ? b.delete(Me(w)) : b.set(Me(w), w), i.setPointerCapture(N.pointerId), $();
  }, !0);
  function _(N) {
    if (!R || R.id !== N.pointerId) return;
    if (N.type !== "pointerup") {
      b.clear();
      for (const [w, U] of R.before) b.set(w, U);
    }
    R = null, $();
    const B = m.querySelector("[data-sector-fields]");
    if (N.type === "pointerup") {
      const [w] = b.keys(), U = b.size === 1 ? r.sectors[w] : void 0;
      B.innerHTML = wi(U ?? bt(), t.factions);
    }
    m.querySelector("[data-hex-result]").textContent = `${b.size} selected`, m.querySelectorAll("form button[type=submit], [data-hex-reset]").forEach((w) => {
      w.disabled = !b.size;
    });
  }
  i.addEventListener("pointerup", _), i.addEventListener("pointercancel", _), i.addEventListener("lostpointercapture", _);
}
function xi(e, t) {
  return { ...e, sectors: Qi(e, t) };
}
function _a(e, t, n, i, s) {
  const { grid: r } = t.navigation;
  for (const c of e) {
    if (c.waypoints.length) {
      const p = En(c, c.from, c.to);
      c.navigationPoints = p.map((m) => `${m.x},${m.y}`).join(" ");
    }
    if (c.id !== s || !r.enabled && c.calculation === "manual") continue;
    let o = "Travel is unavailable for this course.";
    const d = vt(t, c.from, c.to, { routeId: c.id }, {
      player: i,
      objects: n,
      onUnavailable: (p) => {
        o = p;
      }
    });
    c.navigationEstimate = d ? [Ct(d), n && d.hex && "Estimates use saved orbit positions"].filter(Boolean).join(" · ") : o;
  }
}
function qa(e) {
  return e.visibility === "players";
}
function Ca(e, t) {
  return t && e.status === "undiscovered";
}
function Mi(e, t, n, i) {
  const s = n ? void 0 : t.get(e.factionId);
  return {
    factionId: (s == null ? void 0 : s.id) ?? "",
    factionName: (s == null ? void 0 : s.name) ?? (n || i ? "" : "Unaffiliated"),
    factionColor: !n && e.iconColor || (s == null ? void 0 : s.color) || "#58d8ff"
  };
}
function Aa(e, t) {
  return t === "planet" ? { station: "station", anomaly: "diamond", ruins: "diamond", unknown: "diamond" }[e] ?? t : t;
}
function $a(e, { playerMode: t = !1, selectedSystemId: n = null, selectedRouteId: i = null, factionsDisabled: s = !1 } = {}) {
  var J, N, B;
  t = t || !((J = game.user) != null && J.isGM);
  const r = ue(e), c = t ? r.systems.filter(qa) : r.systems, o = new Set(c.map((w) => w.id)), d = s ? [] : r.factions.filter((w) => !t || w.visibility === "players"), p = new Map(d.filter((w) => w.kind === "major").map((w) => [w.id, w])), m = c.map((w) => {
    const U = Ca(w, t), k = U ? "unknown" : w.type, v = U ? "diamond" : Aa(k, w.iconStyle), y = U ? "" : w.markerImage;
    return {
      ...w,
      navigation: xi(w.navigation, t),
      image: w.image,
      sceneIds: [...w.sceneIds],
      journalId: w.journalId,
      planetPreset: w.planetPreset,
      planetShape: w.planetShape,
      planetTexture: w.planetTexture,
      planetColor: w.planetColor,
      iconStyle: v,
      displayMarkerImage: y,
      hasCustomMarker: !!y,
      displayName: U ? "???" : w.name,
      displayDescription: U ? "Unresolved sensor contact. Details are not available." : w.description,
      displayType: k,
      displayStatus: U ? "undiscovered" : w.status,
      ...Mi(w, p, U, s),
      objects: w.objects.filter((q) => !t || Ot(w, q) === "players").map((q) => ({
        ...q,
        ...Mi(q, p, U || t && q.status === "undiscovered", s)
      })),
      obscured: U,
      isCurrent: w.id === r.currentSystemId,
      isSelected: w.id === n,
      gmOnly: w.visibility === "gm",
      animatedCelestial: !y && An.includes(v),
      hasAlert: ["danger", "locked"].includes(U ? "undiscovered" : w.status),
      alertLabel: w.status === "danger" ? "Hazard advisory" : w.status === "locked" ? "Restricted access" : "",
      hasJournal: !!(!U && w.journalId),
      hasScenes: !!(!U && w.sceneIds.length),
      showImage: !!(!U && w.image),
      canInspectSystem: !!We({ ...w, obscured: U })
    };
  }), h = m.filter((w) => !w.obscured), b = d.map((w) => {
    const U = h.find((Se) => Se.id === w.headquartersSystemId), { id: k, name: v, color: y, emblem: q, tagline: X, type: F, description: re, visibility: ae, kind: me, prominence: fe, reputation: be } = w;
    return {
      id: k,
      name: v,
      color: y,
      emblem: q,
      tagline: X,
      type: F,
      description: re,
      visibility: ae,
      kind: me,
      prominence: fe,
      reputation: be,
      prominencePercent: w.prominencePercent,
      reputationPercent: w.reputationPercent,
      systemProminencePercent: Object.fromEntries(h.filter((Se) => Object.hasOwn(w.systemProminencePercent, Se.id)).map((Se) => [Se.id, w.systemProminencePercent[Se.id]])),
      parentFactionId: p.has(w.parentFactionId) ? w.parentFactionId : "",
      systemProminence: Object.fromEntries(h.filter((Se) => Object.hasOwn(w.systemProminence, Se.id)).map((Se) => [Se.id, w.systemProminence[Se.id]])),
      gmNotes: t ? void 0 : w.gmNotes,
      headquarters: U ? { id: U.id, name: U.displayName } : null,
      controlledSystems: h.filter((Se) => Se.factionId === k).map((Se) => ({ id: Se.id, name: Se.displayName }))
    };
  }), A = r.routes.filter((w) => !t || w.visibility === "players").filter((w) => o.has(w.fromSystemId) && o.has(w.toSystemId)).map((w) => {
    const U = m.find((v) => v.id === w.fromSystemId), k = m.find((v) => v.id === w.toSystemId);
    return {
      ...w,
      from: U,
      to: k,
      fromName: (U == null ? void 0 : U.displayName) ?? w.fromSystemId,
      toName: (k == null ? void 0 : k.displayName) ?? w.toSystemId,
      isSelected: w.id === i,
      connectsCurrent: w.fromSystemId === r.currentSystemId || w.toSystemId === r.currentSystemId,
      gmOnly: w.visibility === "gm"
    };
  }), R = A.find((w) => w.id === i) ?? null, D = R ? null : m.find((w) => w.id === n) ?? null;
  D && (D.isSelected = !0);
  const $ = m.find((w) => w.id === r.currentSystemId) ?? (r.currentLocation.encounter ? null : m[0]) ?? null, _ = !r.currentLocation.encounter && D && $ && D.id !== $.id ? A.find((w) => w.fromSystemId === $.id && w.toSystemId === D.id || w.toSystemId === $.id && w.fromSystemId === D.id) : null;
  return D && (D.canTravel = !!_, D.travelRouteId = (_ == null ? void 0 : _.id) ?? "", D.isCurrent = D.id === ($ == null ? void 0 : $.id), D.isDestination = !!(_ && !D.isCurrent)), A.forEach((w) => {
    w.isActive = w.isSelected || w.id === (_ == null ? void 0 : _.id);
  }), {
    ...r,
    currentLocation: t && r.currentLocation.encounter ? { systemId: r.currentLocation.systemId, objectId: "", encounter: {
      x: r.currentLocation.encounter.x,
      y: r.currentLocation.encounter.y
    } } : r.currentLocation,
    navigation: xi(r.navigation, t),
    systems: m,
    routes: A,
    factions: b,
    selectedSystem: D,
    selectedRoute: R,
    currentSystem: $,
    selectedType: R ? "route" : D ? "system" : null,
    playerMode: t,
    isGM: ((N = game.user) == null ? void 0 : N.isGM) ?? !1,
    canEdit: ((B = game.user) == null ? void 0 : B.isGM) && !t
  };
}
function Oa(e) {
  var s;
  if (!e) return null;
  const t = ue(e), n = new Map(t.systems.map((r) => [r.id, r])), i = new Map(t.factions.map((r) => [r.id, r]));
  return {
    ...t,
    travelApprovalModeLabel: ((s = Tn.find((r) => r.value === t.travelApprovalMode)) == null ? void 0 : s.label) ?? "Unanimous agreement",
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
function Fa(e, t, n, i = "") {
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
      animatedCelestial: !c && An.includes(s.iconStyle),
      hasJournal: !!(!r && s.journalId),
      hasScenes: !!(!r && s.sceneIds.length),
      showImage: !!(!r && s.image),
      canInspectSystem: !!We({ ...s, obscured: r })
    };
  }) : [];
}
function Ra(e, t, n, i = "") {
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
const ja = ["hex-grid", "orbits", "territories", "routes"];
function Na(e) {
  var n, i;
  return (((i = (n = foundry.applications) == null ? void 0 : n.ux) == null ? void 0 : i.TextEditor) ?? globalThis.TextEditor).getDragEventData(e) ?? {};
}
async function Ts(e) {
  var r, c, o, d, p, m, h, b;
  const t = Na(e), n = globalThis.fromUuid, i = t.uuid && n ? await n(t.uuid) : null;
  if (["Scene", "JournalEntry"].includes(i == null ? void 0 : i.documentName)) return i;
  const s = String(t.sceneId || t.journalId || t.id || "");
  return s ? t.type === "Scene" ? ((c = (r = game.scenes) == null ? void 0 : r.get) == null ? void 0 : c.call(r, s)) ?? null : ["JournalEntry", "Journal"].includes(t.type) ? ((d = (o = game.journal) == null ? void 0 : o.get) == null ? void 0 : d.call(o, s)) ?? null : ((m = (p = game.scenes) == null ? void 0 : p.get) == null ? void 0 : m.call(p, s)) ?? ((b = (h = game.journal) == null ? void 0 : h.get) == null ? void 0 : b.call(h, s)) ?? null : null;
}
async function Da(e) {
  const t = await Ts(e);
  return (t == null ? void 0 : t.documentName) === "Scene" ? t : null;
}
function Ga(e) {
  var te;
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
    activateObjectEditorControls: b,
    revealSystemToPlayers: A,
    revealRouteToPlayers: R,
    hideSystemFromPlayers: D,
    setObjectVisibility: $,
    hideRouteFromPlayers: _,
    deleteSystem: J,
    deleteObject: N,
    deleteRoute: B,
    setCurrentSystem: w,
    setCurrentObject: U,
    requestTravelToSystem: k,
    requestTravelToObject: v,
    exportMap: y,
    initiateGMTravel: q,
    notifyInfo: X,
    notifyError: F,
    saveSystemPosition: re,
    saveObjectPosition: ae,
    savePlanetLocation: me,
    removePlanetLocation: fe,
    unlinkPlanetScene: be,
    clearMapView: Se
  } = e, Fe = /* @__PURE__ */ new Map();
  return te = class extends on() {
    constructor(f = {}) {
      var P, V;
      const l = f.mapId, g = !((P = game.user) != null && P.isGM) || f.playerMode === !0, E = (V = globalThis.window) == null ? void 0 : V.innerWidth, u = E >= 1e3 ? Math.min(1120, E - 340) : 1120;
      super({
        ...f,
        position: { width: u, height: Math.round(u * 760 / 1120), ...f.position },
        id: `galaxy-map-view-${g ? "player" : "gm"}-${l}`
      });
      de(this, "mapId");
      de(this, "playerMode");
      de(this, "selectedSystemId");
      de(this, "selectedRouteId");
      de(this, "activeSystemId");
      de(this, "selectedObjectId");
      de(this, "zoom");
      de(this, "_panInsetX", 0);
      de(this, "_panInsetY", 0);
      de(this, "panX");
      de(this, "panY");
      de(this, "_drag");
      de(this, "_contextTarget");
      de(this, "_boundContextClose");
      de(this, "externalFocus");
      de(this, "_externalFocusTimeout");
      de(this, "_pendingFocusZoom");
      de(this, "selectedFactionId", "");
      de(this, "hexTool", "");
      de(this, "hexScope", null);
      de(this, "hardContrast", !1);
      de(this, "planetSystemId", null);
      de(this, "_shownPlanetId", null);
      de(this, "planetStatic", !1);
      de(this, "_planetStaticViewKey", null);
      de(this, "_planetRenderer", null);
      de(this, "_planetGeneration", 0);
      de(this, "_planetReturnFocus", !1);
      de(this, "_bountyIntelCallout", null);
      de(this, "_planetLocationCallout", null);
      de(this, "creationPanel", null);
      de(this, "factionRegistry", !1);
      de(this, "factionPanelOpen", !1);
      de(this, "factionPanelTab", "prominence");
      de(this, "_selectionTimer", null);
      de(this, "_worldWidth", 0);
      de(this, "_worldHeight", 0);
      de(this, "_orbitClocks", /* @__PURE__ */ new Map());
      de(this, "_orbitLayer", null);
      de(this, "_viewportResizeObserver", null);
      de(this, "_viewportStage", null);
      de(this, "_baseWindowHeight", null);
      de(this, "_inspectorResize");
      this.mapId = l, this.playerMode = g, this.selectedSystemId = f.selectedSystemId ?? null, this.selectedRouteId = f.selectedRouteId ?? null, this.activeSystemId = f.activeSystemId ?? null, this.selectedObjectId = f.selectedObjectId ?? null, this.zoom = 1, this.panX = 0, this.panY = 0, this._drag = null, this._contextTarget = null, this._boundContextClose = null, this.externalFocus = null, this._externalFocusTimeout = null, this._pendingFocusZoom = null;
    }
    _orbitClock(f) {
      let l = this._orbitClocks.get(f);
      return l || this._orbitClocks.set(f, l = Bi()), l;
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
      const g = this._layerVisibilityKey(f, l), E = Fe.get(g);
      if (E !== void 0) return E;
      try {
        const u = globalThis.localStorage.getItem(g);
        if (u === "true" || u === "false") return u === "true";
      } catch {
      }
      return f !== "territories" || !!l;
    }
    _setLayerVisibility(f, l, g) {
      const E = this._layerVisibilityKey(f, l);
      try {
        globalThis.localStorage.setItem(E, String(g)), Fe.delete(E);
      } catch {
        Fe.set(E, g);
      }
    }
    async _prepareContext(f) {
      var Ae, Xe, ze, et, pt, Ft, Kn, Qn, ei, ti, ni, ii, si, ri, ai, oi;
      const l = await super._prepareContext(f), g = !Ve();
      g && (this.factionPanelOpen = !1, this.factionRegistry = !1, this.selectedFactionId = "", ((Ae = this.creationPanel) == null ? void 0 : Ae.kind) === "faction" && (this.creationPanel = null));
      const E = n(this.mapId), u = E ? i(E, {
        factionsDisabled: g,
        playerMode: this.playerMode,
        selectedSystemId: this.selectedSystemId,
        selectedRouteId: this.selectedRouteId
      }) : null, P = u == null ? void 0 : u.factions.find((se) => se.id === this.selectedFactionId), V = P ? {
        ...P,
        parentName: (Xe = u == null ? void 0 : u.factions.find((se) => se.id === P.parentFactionId)) == null ? void 0 : Xe.name
      } : null;
      V || (this.selectedFactionId = ""), u != null && u.systems && (u.systems = u.systems.map((se) => ({
        ...se,
        displayType: "system",
        animatedCelestial: !1,
        hasCustomMarker: !!se.displayMarkerImage
      })), u.selectedSystem && (u.selectedSystem = u.systems.find((se) => se.id === u.selectedSystem.id) ?? null)), u != null && u.systems && this.externalFocus && (u.systems = u.systems.map((se) => se.id === this.externalFocus.systemId ? { ...se, isExternalFocus: !0, externalFocus: this.externalFocus } : se), ((ze = u.selectedSystem) == null ? void 0 : ze.id) === this.externalFocus.systemId && (u.selectedSystem = u.systems.find((se) => se.id === this.externalFocus.systemId))), !this.activeSystemId && this.selectedSystemId && !(u != null && u.selectedSystem) && (this.selectedSystemId = null);
      const O = (u == null ? void 0 : u.systems) ?? [], G = O.find((se) => se.id === this.activeSystemId) ?? null;
      G && (u.backgroundImage = G.obscured ? "" : G.backgroundImage || "");
      const ee = Fa(G, u, this.playerMode, this.selectedObjectId);
      G && this.selectedObjectId && !ee.some((se) => se.id === this.selectedObjectId) && (this.selectedObjectId = null);
      const a = ee.find((se) => se.id === this.selectedObjectId) ?? null, x = Ra(G, ee, this.playerMode, this.selectedRouteId), j = x.find((se) => se.id === this.selectedRouteId) ?? null, W = ee.find((se) => se.isCurrent) ?? null, Y = a && W && a.id !== W.id ? x.find((se) => se.fromSystemId === W.id && se.toSystemId === a.id || se.toSystemId === W.id && se.fromSystemId === a.id) : null;
      a && (a.canTravel = !!Y, a.isDestination = !!(Y && !a.isCurrent), a.travelRouteId = (Y == null ? void 0 : Y.id) ?? ""), x.forEach((se) => {
        se.isActive = se.isSelected || se.id === (Y == null ? void 0 : Y.id);
      }), G && (u.systems = ee, u.routes = x, u.selectedSystem = j ? null : a, u.selectedRoute = j, u.currentSystem = W);
      const K = (et = G ?? u) == null ? void 0 : et.navigation, H = (G == null ? void 0 : G.id) ?? "";
      this.hexScope !== H && (this.hexScope = H, this.hexTool = "");
      const Q = ee.find((se) => se.id === this.planetSystemId) ?? (G ? null : u == null ? void 0 : u.systems.find((se) => se.id === this.planetSystemId)), ce = !this.playerMode || (E == null ? void 0 : E.visibility) === "players" ? We(Q) : null;
      ce || (this.planetSystemId = null);
      const oe = G && !ce && ee.some((se) => {
        var Ce;
        return (Ce = se.orbits) == null ? void 0 : Ce.length;
      }) ? Vt(
        ee,
        new Set(ee.filter((se) => se.obscured).map((se) => se.id))
      ) : null, pe = Q && ce ? `${Q.id}:${ce.preset}` : null;
      pe !== this._planetStaticViewKey && (this._planetStaticViewKey = pe, this.planetStatic = !!(pe && hr(ce == null ? void 0 : ce.preset)));
      const I = Q && ce ? this._preparePlanetLocations(Q, ce.shape) : [], S = Q ?? a, T = !!((pt = game.user) != null && pt.isGM && !this.playerMode && G && S), M = ((S == null ? void 0 : S.sceneIds) ?? []).map((se) => {
        var Ce, rt;
        return (rt = (Ce = game.scenes) == null ? void 0 : Ce.get) == null ? void 0 : rt.call(Ce, se);
      }).filter((se) => {
        var Ce, rt;
        return se && (((Ce = game.user) == null ? void 0 : Ce.isGM) || ((rt = se.testUserPermission) == null ? void 0 : rt.call(se, game.user, "OBSERVER")));
      }).map((se) => ({ id: se.id, uuid: se.uuid, name: se.name || "Linked Scene" })), L = S != null && S.journalId ? (Kn = (Ft = game.journal) == null ? void 0 : Ft.get) == null ? void 0 : Kn.call(Ft, S.journalId) : null, C = L && ((Qn = game.user) != null && Qn.isGM || (ei = L.testUserPermission) != null && ei.call(L, game.user, "OBSERVER")) ? { id: L.id, uuid: L.uuid, name: L.name || "Linked Journal" } : null, Z = this.creationPanel ? {
        ...this.creationPanel,
        ...this.creationPanel.data,
        kind: this.creationPanel.kind,
        entityKind: (ti = this.creationPanel.data) == null ? void 0 : ti.kind,
        factionScale: (ni = this.creationPanel.data) == null ? void 0 : ni.kind,
        isSystem: this.creationPanel.kind === "system",
        isEntity: this.creationPanel.kind === "entity",
        isRoute: this.creationPanel.kind === "route",
        isFaction: this.creationPanel.kind === "faction",
        isMap: this.creationPanel.kind === "map",
        hasSpatialSettings: ["map", "system", "entity"].includes(this.creationPanel.kind),
        mapTitle: (ii = this.creationPanel.data) == null ? void 0 : ii.title,
        title: this.creationPanel.kind === "map" ? "Edit Galaxy" : `${this.creationPanel.editId ? "Edit" : "Create"} ${{ system: "System", entity: "Location", route: "Route", faction: "Faction" }[this.creationPanel.kind]}`,
        submitLabel: this.creationPanel.editId ? "Save changes" : "Create",
        systemOptions: (G ? ee : (u == null ? void 0 : u.systems) ?? []).map((se) => ({ id: se.id, name: se.displayName || se.name })),
        orbitOptions: this.creationPanel.kind === "entity" ? ee.flatMap((se) => (se.orbits ?? []).flatMap((Ce, rt) => {
          const nr = { centerId: se.id, orbitId: Ce.id };
          if (!kn(ee, this.creationPanel.editId, nr)) return [];
          const Rt = this.creationPanel.data.orbit;
          return [{
            value: JSON.stringify([se.id, Ce.id]),
            label: `${se.name} · Orbit ${rt + 1} (${Ce.radius}%)`,
            selected: (Rt == null ? void 0 : Rt.centerId) === se.id && Rt.orbitId === Ce.id
          }];
        })) : [],
        missingFaction: !!(this.creationPanel.data.factionId && !(u != null && u.factions.some((se) => se.id === this.creationPanel.data.factionId))),
        missingHeadquarters: !!(this.creationPanel.data.headquartersSystemId && !O.some((se) => se.id === this.creationPanel.data.headquartersSystemId)),
        headquartersOptions: this.creationPanel.kind === "faction" ? O.map((se) => ({ id: se.id, name: se.name })) : [],
        factionOptions: ((u == null ? void 0 : u.factions) ?? []).filter((se) => se.kind === "major").map((se) => ({ id: se.id, name: se.name })),
        parentFactionOptions: ((u == null ? void 0 : u.factions) ?? []).filter((se) => se.kind === "major" && se.id !== this.creationPanel.editId)
      } : null, z = !!(K != null && K.grid.enabled && !ce && (!this.playerMode || !(G != null && G.obscured)));
      z || (this.hexTool = "");
      const ne = z && (!this.playerMode || K.grid.playersShow), le = ne && this._layerVisible("hex-grid", H), ve = Z || this.factionPanelOpen || this.factionRegistry ? "" : this.hexTool;
      u && _a(
        u.routes,
        G ?? u,
        G ? ee : void 0,
        this.playerMode,
        (si = u.selectedRoute) == null ? void 0 : si.id
      );
      const ge = this.factionPanelOpen && !ce && !Z && !this.factionRegistry, Ee = this._layerVisible("orbits", H), Ie = !g && this._layerVisible("territories", H), ie = Vr(K, (u == null ? void 0 : u.factions) ?? []), he = !ce && !Z && !this.factionRegistry && (V == null ? void 0 : V.kind) === "major" ? V.id : void 0, we = ge && !V && u ? this._prepareFactionPanel(u, G) : null, ke = Rn();
      return {
        ...l,
        shipMiniature: ke != null && ke.miniature ? { src: ke.miniature, rotation: ke.miniatureRotation } : null,
        travelFuel: this._prepareTravelFuel(E, u == null ? void 0 : u.selectedSystem, ke),
        immersiveLabel: u != null && u.canEdit && ((ri = e.immersive) != null && ri.find(this.mapId, G == null ? void 0 : G.id)) ? "Open Immersive Scene" : "Create Immersive Scene",
        map: u,
        factionsDisabled: g,
        factionDossier: V,
        showFactionPanel: ge,
        factionPanel: we,
        highlightedFactionId: he,
        systemView: !!(G && !ce),
        activeSystem: G,
        selectedObject: a,
        planetView: !!ce,
        planetSystem: Q,
        planetAppearance: ce,
        planetLocations: I,
        hasPlanetLocations: I.length > 0,
        canPlacePlanetLocations: T,
        linkedPlanetScenes: M,
        linkedPlanetJournal: C,
        creationPanel: Z,
        factionRegistry: this.factionRegistry,
        appearanceGuideMarkup: Z != null && Z.isEntity ? h(Z.planetShape || "sphere") : "",
        encounter: ((ai = u == null ? void 0 : u.currentLocation) == null ? void 0 : ai.systemId) === H ? u.currentLocation.encounter : null,
        hexEnabled: z,
        hexTool: ve,
        canShowGrid: ne,
        showGrid: le,
        hexAspect: z ? K.grid.aspect : null,
        hexLayerSettings: z ? {
          navigation: K,
          systemId: H,
          player: this.playerMode,
          tool: ve,
          showGrid: le,
          showTerritories: Ie && ie,
          highlightedFactionId: he,
          factions: u.factions
        } : null,
        showInspector: !!(ve || we || Z || this.factionRegistry || V || ce || u != null && u.selectedSystem || u != null && u.selectedRoute),
        territories: Ie && u && !ce && !ie ? ms(u.systems, u.factions, { cluster: !G }) : [],
        showTerritories: Ie,
        showRoutes: this._layerVisible("routes", H),
        orbitLayout: oe,
        hasOrbits: !!(oe != null && oe.rings.length),
        canPauseOrbits: !!((oe != null && oe.animated || Ee && (oe != null && oe.spinningBelts)) && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches),
        orbitsPaused: ((oi = this._orbitClocks.get(H)) == null ? void 0 : oi.paused) ?? !1,
        showOrbits: Ee,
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
      var x;
      const g = this.factionPanelTab === "reputation", E = g ? "reputation" : "prominence", { showLabels: u, showPercentages: P } = bi(E), V = wn(E);
      g || V.unshift({ id: "Unrated", label: "Unrated" });
      const O = /* @__PURE__ */ new Map();
      for (const j of f.factions) {
        const W = O.get(j.parentFactionId) ?? [];
        W.push(j), O.set(j.parentFactionId, W);
      }
      const G = (l == null ? void 0 : l.id) ?? "", ee = !!((x = game.user) != null && x.isGM && (g || !(l != null && l.obscured))), a = (O.get("") ?? []).flatMap((j) => [j, ...O.get(j.id) ?? []]).map((j) => {
        var H;
        const W = g ? j.reputation : G ? j.systemProminence[G] ?? "Unrated" : j.prominence, Y = ((H = V.find((Q) => Q.id === W)) == null ? void 0 : H.label) ?? "Unrated", K = g ? j.reputationPercent : G ? j.systemProminencePercent[G] : j.prominencePercent;
        return { ...j, ratingId: W, value: Y, percentage: K, hasPercentage: Lt(K) };
      });
      return {
        reputation: g,
        scale: E,
        title: xt[E].title,
        showLabels: u,
        showPercentages: P,
        choices: V,
        systemId: G,
        scope: (l == null ? void 0 : l.displayName) ?? f.title,
        canEdit: ee,
        canManage: f.canEdit,
        showRatingControls: ee && (u || f.canEdit),
        rows: a
      };
    }
    async _saveFactionPercentage(f, l, g, E) {
      var ee;
      const u = E ? "reputation" : "prominence";
      if (!((ee = game.user) != null && ee.isGM) || !Ve() || !bi(u).showPercentages) return;
      if (g !== null && !Lt(g)) {
        F(`Enter a whole ${u} percentage from 0 to 100.`);
        return;
      }
      const P = n(this.mapId);
      if (!P) return;
      const V = ue(P), O = V.factions.find((a) => a.id === f);
      if (!O || !E && l && !V.systems.some((a) => a.id === l)) {
        F("The faction or system is no longer on this map.");
        return;
      }
      let G = E ? { reputationPercent: g } : { prominencePercent: g };
      !E && l && (G = { systemProminencePercent: g === null ? Object.fromEntries(Object.entries(O.systemProminencePercent).filter(([x]) => x !== l)) : { ...O.systemProminencePercent, [l]: g } });
      try {
        await d(this.mapId, { id: f, ...G });
      } catch (a) {
        console.error(`Galaxy Map failed to save faction ${u} percentage`, a), F(`Could not save the ${u} percentage.`);
      }
    }
    async _saveFactionStanding(f, l, g, E) {
      var G;
      if (!((G = game.user) != null && G.isGM) || !Ve()) return !1;
      const u = E ? "reputation" : "prominence";
      if ((E || l !== "Unrated") && !wn(u).some((ee) => ee.id === l))
        return F(`That ${u} rating is no longer available.`), !1;
      const P = n(this.mapId);
      if (!P) return !1;
      const V = ue(P).factions.find((ee) => ee.id === f);
      if (!V)
        return F("That faction is no longer on this map."), !1;
      const O = E ? { reputation: l } : g ? { systemProminence: { ...V.systemProminence, [g]: l } } : { prominence: l };
      try {
        return !!await d(this.mapId, { id: f, ...O });
      } catch (ee) {
        console.error("Galaxy Map failed to save faction standing", ee), F("Could not save the faction change.");
      }
      return !1;
    }
    _onRender(f, l) {
      var E, u, P, V, O, G, ee;
      (E = this._orbitLayer) == null || E.dispose(), this._orbitLayer = null, (u = this._bountyIntelCallout) == null || u.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), super._onRender(f, l);
      const g = this.element;
      if (g) {
        const a = f.planetView ? this.planetSystemId : null;
        a && a !== this._shownPlanetId && Be("planetDetails"), this._shownPlanetId = a, this._attachPartListeners("main", g, l), (P = g.querySelector("[data-action=immersive]")) == null || P.addEventListener("click", () => e.immersive.open(this.mapId, this.activeSystemId || "", this)), (V = this._inspectorResize) == null || V.abort(), this._inspectorResize = new AbortController(), (O = window.addEventListener) == null || O.call(window, "resize", () => this._positionInspector(), { signal: this._inspectorResize.signal }), this._positionInspector(!0), this._observeViewport(g);
        const x = g.querySelector(".gmf-map-viewport");
        if (x && f.hasOrbits && (this._orbitLayer = ua(x, f.orbitLayout, {
          members: f.map.systems,
          factions: f.map.factions
        }, this._orbitClock(f.activeSystem.id))), f.hexLayerSettings) {
          const j = f.hexLayerSettings;
          ka(g, {
            ...j,
            edit: (W, Y) => o(this.mapId, j.systemId, Ze(j.navigation.grid), W, Y)
          });
        }
        if (this._applyViewportTransform(g), this._mountBountyIntelCallout(g), this.externalFocus && this._pendingFocusZoom !== null) {
          const j = ue(n(this.mapId)).systems.find((W) => W.id === this.externalFocus.systemId);
          j && this._centerOnSystem(j, g, this._pendingFocusZoom), this._pendingFocusZoom = null;
        }
        (G = e.immersive) == null || G.setPlanetView(this, !!f.planetView), f.planetView ? this._mountPlanetRenderer(g, f.planetAppearance) : this._planetReturnFocus && ((ee = g.querySelector("[data-action='inspect-system']")) == null || ee.focus(), this._planetReturnFocus = !1);
      }
    }
    _attachPartListeners(f, l, g) {
      var ee, a, x, j, W, Y, K, H, Q, ce, oe, pe, I, S, T, M, L, C, Z, z, ne, le, ve, ge, Ee, Ie;
      const E = (ee = l.matches) != null && ee.call(l, ".gmf-map-stage") ? l : (a = l.querySelector) == null ? void 0 : a.call(l, ".gmf-map-stage, .gmf-planet-stage");
      if ((E == null ? void 0 : E.dataset.gmfMapBound) === "true") return;
      E && (E.dataset.gmfMapBound = "true");
      const u = (x = E == null ? void 0 : E.matches) != null && x.call(E, ".gmf-map-stage") ? E : null;
      super._attachPartListeners(f, l, g), an(this, l), this._attachPlanetListeners(l), this._attachCreationPanel(l);
      const P = l.querySelector(".gmf-object-appearance-panel");
      P && (b(P), this._attachAppearancePreview(l));
      for (const ie of ja)
        (j = l.querySelector(`[data-action='toggle-${ie}']`)) == null || j.addEventListener("click", (he) => {
          const we = he.currentTarget;
          this._setLayerVisibility(ie, this.activeSystemId ?? "", we.getAttribute("aria-pressed") !== "true"), this.render({ force: !0 });
        });
      (W = l.querySelector("[data-action='toggle-faction-panel']")) == null || W.addEventListener("click", () => {
        this.factionPanelOpen = !this.factionPanelOpen, this.factionRegistry = !1, this.selectedFactionId = "", this.render({ force: !0 });
      }), l.querySelectorAll("[data-faction-panel-tab]").forEach((ie) => {
        ie.addEventListener("click", () => {
          this.factionPanelTab = ie.dataset.factionPanelTab ?? "prominence", this.render({ force: !0 });
        });
      });
      const V = l.querySelectorAll("[data-faction-rating]"), O = l.querySelectorAll(
        "[data-faction-rating], [data-faction-percentage] button[type='submit']"
      );
      V.forEach((ie) => {
        ie.addEventListener("click", async () => {
          const he = ie.closest("[data-faction-standing]"), we = ie.dataset.factionRating;
          if (!he || !we || ie.disabled) return;
          if (ie.getAttribute("aria-pressed") === "true") {
            he.open = !1;
            return;
          }
          const { factionStanding: ke = "", prominenceSystemId: Ae = "", reputation: Xe } = he.dataset;
          O.forEach((ze) => {
            ze.disabled = !0;
          });
          try {
            await this._saveFactionStanding(ke, we, Ae, Xe === "true") && (he.open = !1);
          } finally {
            O.forEach((ze) => {
              ze.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-faction-percentage]").forEach((ie) => {
        const he = ie.querySelector('input[type="number"]'), we = ie.querySelector('button[type="submit"]');
        !he || !we || ie.addEventListener("submit", async (ke) => {
          if (ke.preventDefault(), we.disabled || !ie.reportValidity()) return;
          const Ae = he.value === "" ? null : he.valueAsNumber, { factionPercentage: Xe = "", prominenceSystemId: ze = "", reputation: et } = ie.dataset;
          O.forEach((pt) => {
            pt.disabled = !0;
          });
          try {
            await this._saveFactionPercentage(Xe, ze, Ae, et === "true");
          } finally {
            O.forEach((pt) => {
              pt.disabled = !1;
            });
          }
        });
      }), l.querySelectorAll("[data-inspect-faction]").forEach((ie) => {
        ie.addEventListener("click", () => {
          this._selectionTimer && clearTimeout(this._selectionTimer), this.selectedFactionId = ie.dataset.inspectFaction ?? "", this.render({ force: !0 });
        });
      }), (Y = l.querySelector("[data-action='clear-faction']")) == null || Y.addEventListener("click", () => {
        this.selectedFactionId = "", this.render({ force: !0 });
      }), (K = l.querySelector("[data-action='add-route']")) == null || K.addEventListener("click", () => {
        const ie = this.activeSystemId ? this.selectedObjectId : this.selectedSystemId;
        ie && this._openCreationPanel("route", { fromSystemId: ie });
      }), (H = l.querySelector("[data-action='pause-orbits']")) == null || H.addEventListener("click", (ie) => {
        if (!this.activeSystemId || !this._orbitLayer) return;
        const he = this._orbitClock(this.activeSystemId);
        he.toggle();
        const we = ie.currentTarget;
        we.title = we.ariaLabel = he.paused ? "Resume orbits" : "Pause orbits", we.ariaPressed = String(he.paused), we.querySelector("i").className = he.paused ? "fa-solid fa-play" : "fa-solid fa-pause", this._orbitLayer.refresh();
      }), (Q = l.querySelector("[data-action='edit-orbits']")) == null || Q.addEventListener("click", () => {
        var ie;
        !this.playerMode && ((ie = game.user) != null && ie.isGM) && this.selectedObjectId && this._openEditPanel("entity", this.selectedObjectId, !0);
      }), (ce = l.querySelector("[data-action='continue-travel']")) == null || ce.addEventListener("click", () => e.continueTravel(this.mapId)), l.querySelectorAll("[data-hex-tool]").forEach((ie) => {
        ie.addEventListener("click", () => {
          var we;
          const he = ie.dataset.hexTool;
          he === "sector" && (this.playerMode || !((we = game.user) != null && we.isGM)) || (this.hexTool = this.hexTool === he ? "" : he, this.creationPanel = null, this.factionPanelOpen = !1, this.factionRegistry = !1, this.render({ force: !0 }));
        });
      }), (oe = l.querySelector("[data-action='edit-current-layer']")) == null || oe.addEventListener("click", () => {
        var ie;
        !((ie = game.user) != null && ie.isGM) || this.playerMode || (this.activeSystemId ? this._openEditPanel("system", this.activeSystemId) : this._openCreationPanel("map", ue(n(this.mapId)), this.mapId));
      }), (pe = l.querySelector("[data-action='toggle-hard-contrast']")) == null || pe.addEventListener("click", (ie) => {
        var we;
        this.hardContrast = !this.hardContrast;
        const he = (we = l.matches) != null && we.call(l, ".gmf-galaxy") ? l : l.querySelector(".gmf-galaxy");
        he == null || he.classList.toggle("is-hard-contrast", this.hardContrast), ie.currentTarget.setAttribute("aria-pressed", String(this.hardContrast));
      }), l.querySelectorAll(".gmf-system[data-system-id]").forEach((ie) => {
        var he, we;
        ie.addEventListener("click", (ke) => {
          if (ie.dataset.dragged === "true") {
            ie.dataset.dragged = "false";
            return;
          }
          ke.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = globalThis.setTimeout(() => {
            const Ae = this.activeSystemId ? this.selectedObjectId : this.selectedSystemId;
            ie.dataset.systemId !== Ae && Be("select"), this.selectedFactionId = "", this.activeSystemId ? this.selectedObjectId = ie.dataset.systemId : this.selectedSystemId = ie.dataset.systemId, this.selectedRouteId = null, this.render({ force: !0 });
          }, 180);
        }), ie.addEventListener("dblclick", (ke) => {
          var Xe;
          if (ke.preventDefault(), ke.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null, ie.dataset.obscured === "true") return;
          const Ae = ie.dataset.systemId;
          if (this.selectedFactionId = "", this.selectedRouteId = null, this.creationPanel = null, this.activeSystemId) {
            this.selectedObjectId = Ae;
            const ze = (Xe = ue(n(this.mapId)).systems.find((et) => et.id === this.activeSystemId)) == null ? void 0 : Xe.objects.find((et) => et.id === Ae);
            We(ze) && (this.planetSystemId = Ae);
          } else
            Be("enterSystem"), this.selectedSystemId = Ae, this.activeSystemId = Ae, this.selectedObjectId = null;
          this.render({ force: !0 });
        }), !this.playerMode && ((he = game.user) != null && he.isGM) && ((we = ie.querySelector("[data-resize-marker]")) == null || we.addEventListener("pointerdown", (ke) => this._startMarkerResize(ke, ie)), ie.addEventListener("pointerdown", (ke) => this._startSystemDrag(ke, l, ie)));
      }), this._mountBountyIntelCallout(l), l.querySelectorAll("[data-route-id]").forEach((ie) => {
        ie.addEventListener("click", (he) => {
          var we;
          if (he.stopPropagation(), this.selectedFactionId = "", this.playerMode && this.selectedRouteId !== ie.dataset.routeId && Be("plotRoute"), this.selectedRouteId = ie.dataset.routeId, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, !this.playerMode && ((we = game.user) != null && we.isGM)) {
            this._openEditPanel("route", ie.dataset.routeId);
            return;
          }
          this.render({ force: !0 });
        });
      }), u == null || u.addEventListener("wheel", (ie) => this._onWheelZoom(ie, l), { passive: !1 }), u == null || u.addEventListener("pointerdown", (ie) => this._startPan(ie, l)), u == null || u.addEventListener("contextmenu", (ie) => this._openContextMenu(ie, l), { capture: !0 }), l.querySelectorAll("[data-context-action]").forEach((ie) => {
        ie.addEventListener("click", (he) => this._handleContextAction(he, l));
      }), (I = l.querySelector("[data-action='open-journal']")) == null || I.addEventListener("click", () => this._openLinkedJournal()), (S = l.querySelector("[data-action='edit-system']")) == null || S.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._openEditPanel("entity", this.selectedObjectId) : this.selectedSystemId && this._openEditPanel("system", this.selectedSystemId);
      }), (T = l.querySelector("[data-action='open-system']")) == null || T.addEventListener("click", () => {
        !this.selectedSystemId || l.querySelector(".gmf-system.is-selected[data-obscured='true']") || (Be("enterSystem"), this.activeSystemId = this.selectedSystemId, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 }));
      }), (M = l.querySelector("[data-action='navigate-up']")) == null || M.addEventListener("click", () => {
        if (this.creationPanel = null, this.planetSystemId)
          this._disposePlanetRenderer(), this.planetSystemId = null, this._planetReturnFocus = !0;
        else if (this.activeSystemId)
          Be("returnGalaxy"), this.activeSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null;
        else return;
        this.render({ force: !0 });
      }), (L = l.querySelector("[data-action='reveal-system']")) == null || L.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? $(this.mapId, this.activeSystemId, this.selectedObjectId, "players") : this.selectedSystemId && A(this.mapId, this.selectedSystemId);
      }), (C = l.querySelector("[data-action='hide-system']")) == null || C.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? $(this.mapId, this.activeSystemId, this.selectedObjectId, "gm") : this.selectedSystemId && D(this.mapId, this.selectedSystemId, !0);
      }), (Z = l.querySelector("[data-action='delete-system']")) == null || Z.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? this._confirmDeleteObject(this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && this._confirmDeleteSystem(this.selectedSystemId);
      }), (z = l.querySelector("[data-action='set-current-system']")) == null || z.addEventListener("click", () => {
        this.activeSystemId && this.selectedObjectId ? U(this.mapId, this.activeSystemId, this.selectedObjectId) : this.selectedSystemId && w(this.mapId, this.selectedSystemId);
      }), (ne = l.querySelector("[data-action='travel-to-system']")) == null || ne.addEventListener("click", () => {
        this.selectedSystemId && (this.playerMode ? k(this.mapId, this.selectedSystemId) : this._travelToSystem(this.selectedSystemId, l));
      }), (le = l.querySelector("[data-action='travel-to-object']")) == null || le.addEventListener("click", () => {
        !this.activeSystemId || !this.selectedObjectId || (this.playerMode ? v(this.mapId, this.activeSystemId, this.selectedObjectId) : this._travelToObject(this.activeSystemId, this.selectedObjectId, l));
      }), (ve = l.querySelector("[data-action='edit-route']")) == null || ve.addEventListener("click", () => {
        this.selectedRouteId && this._openEditPanel("route", this.selectedRouteId);
      }), (ge = l.querySelector("[data-action='reveal-route']")) == null || ge.addEventListener("click", () => {
        this.selectedRouteId && R(this.mapId, this.selectedRouteId, this.activeSystemId ?? "");
      }), (Ee = l.querySelector("[data-action='hide-route']")) == null || Ee.addEventListener("click", () => {
        this.selectedRouteId && _(this.mapId, this.selectedRouteId, !0, this.activeSystemId ?? "");
      }), (Ie = l.querySelector("[data-action='delete-route']")) == null || Ie.addEventListener("click", () => {
        this.selectedRouteId && this._confirmDeleteRoute(this.selectedRouteId);
      });
    }
    _applyViewportTransform(f, l = !0, g) {
      var j, W, Y, K;
      const E = f.querySelector(".gmf-map-stage");
      if (!E || E !== this._viewportStage || !E.isConnected || !((j = this.element) != null && j.contains(E))) return;
      const u = f.querySelector(".gmf-map-viewport");
      if (!u) return;
      const P = g ?? E.getBoundingClientRect();
      if (!g || !this._worldWidth || !this._worldHeight) {
        const H = u.querySelector(".gmf-map-background");
        H && (this.zoom = Math.max(1, this.zoom));
        const Q = H != null && H.naturalWidth && (H != null && H.naturalHeight) ? H.naturalWidth / H.naturalHeight : null;
        Q ? this._adjustWindowToBackground(E, Q) : H || this._adjustWindowToBackground(E, null);
        const ce = Number((W = u.dataset) == null ? void 0 : W.hexAspect) || Q, oe = P.width / Math.max(1, P.height);
        ce && ce > oe ? (this._worldWidth = P.width, this._worldHeight = P.width / ce) : ce ? (this._worldHeight = P.height, this._worldWidth = P.height * ce) : (this._worldWidth = P.width, this._worldHeight = P.height), u.style.width = `${this._worldWidth}px`, u.style.height = `${this._worldHeight}px`, (Y = this._orbitLayer) == null || Y.setAspect(this._worldWidth / this._worldHeight), H && H.dataset.gmfWorldImageBound !== "true" && (H.dataset.gmfWorldImageBound = "true", H.addEventListener("load", () => this._applyViewportTransform(f), { once: !0 }));
      }
      const V = this._worldWidth * this.zoom, O = this._worldHeight * this.zoom, G = Math.max(0, (P.width - V) / 2), ee = Math.max(0, (P.height - O) / 2), a = Math.min(96, P.width * 0.22, P.height * 0.22), x = (H, Q, ce, oe = 0) => {
        const pe = l ? ce - oe : 0;
        return Pe(H + pe, Math.min(Q, 0) + ce - a, ce + a);
      };
      if (this.panX = x(this.panX, P.width - V, G, this._panInsetX), this.panY = x(this.panY, P.height - O, ee, this._panInsetY), this._panInsetX = G, this._panInsetY = ee, Ea(u, P.width, P.height, V, O, this.panX, this.panY), u.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`, u.dataset && u.dataset.gmfZoom !== String(this.zoom)) {
        u.dataset.gmfZoom = String(this.zoom);
        const H = String(1 / this.zoom);
        u.querySelectorAll(".gmf-waypoint, .gmf-encounter").forEach((Q) => {
          Q.style.setProperty("--gmf-inverse-zoom", H);
        });
      }
      (K = f.querySelector("[data-zoom-label]")) == null || K.replaceChildren(`${Math.round(this.zoom * 100)}%`);
    }
    setPosition(f = {}) {
      var g;
      const l = (g = super.setPosition) == null ? void 0 : g.call(this, f);
      return this._positionInspector(), l;
    }
    _positionInspector(f = !1) {
      const l = this.element, g = l == null ? void 0 : l.querySelector(".gmf-galaxy");
      if (!l || !(g != null && g.querySelector(".gmf-galaxy__content--inspector > .gmf-system-panel"))) return;
      const { left: E, right: u, width: P } = l.getBoundingClientRect(), O = (parseFloat(getComputedStyle(g).getPropertyValue("--gmf-inspector-width")) || 300) + 18, G = document.documentElement.clientWidth;
      u + O <= G ? g.dataset.inspectorSide = "right" : E >= O ? g.dataset.inspectorSide = "left" : f && P + O + 6 <= G ? this.setPosition({ left: Math.max(6, G - P - O) }) : g.dataset.inspectorSide = "below";
    }
    _adjustWindowToBackground(f, l) {
      const g = f.closest(".window-app, .application, .app");
      if (!g || !this.setPosition) return;
      const E = g.getBoundingClientRect();
      if (!l) {
        this._baseWindowHeight && Math.abs(E.height - this._baseWindowHeight) > 2 && this.setPosition({ height: Math.min(this._baseWindowHeight, window.innerHeight - 24) }), this._baseWindowHeight = null;
        return;
      }
      this._baseWindowHeight ?? (this._baseWindowHeight = E.height);
      const u = f.getBoundingClientRect(), P = Pe(u.width / l, 240, window.innerHeight - 96);
      if (Math.abs(u.height - P) <= 2) return;
      const V = Pe(E.height + P - u.height, 320, window.innerHeight - 24);
      this.setPosition({ height: Math.round(V) });
    }
    _observeViewport(f) {
      var g;
      (g = this._viewportResizeObserver) == null || g.disconnect();
      const l = f.querySelector(".gmf-map-stage");
      this._viewportStage = l, l && (this._viewportResizeObserver = new ResizeObserver(() => this._applyViewportTransform(f)), this._viewportResizeObserver.observe(l));
    }
    _setZoom(f, l) {
      const g = l.querySelector(".gmf-map-background") ? 1 : ln;
      this.zoom = Pe(f, g, dn), this._applyViewportTransform(l);
    }
    _mountBountyIntelCallout(f) {
      var E;
      if (this._bountyIntelCallout || f.querySelector(".gmf-intel-callout")) return;
      const l = (E = f.matches) != null && E.call(f, ".gmf-map-stage") ? f : f.querySelector(".gmf-map-stage"), g = f;
      !l || !g.querySelector("[data-intel-layer]") || (this._bountyIntelCallout = sa({
        root: g,
        stage: l,
        resolveItems: (u) => {
          var O;
          const P = ue(n(this.mapId)), V = this.activeSystemId ? (O = P.systems.find((G) => G.id === this.activeSystemId)) == null ? void 0 : O.objects.find((G) => G.id === u) : P.systems.find((G) => G.id === u);
          return V ? Zr(V) : [];
        },
        onOpen: (u) => Kr(u)
      }));
    }
    _attachPlanetListeners(f) {
      var l, g, E, u, P, V;
      (l = f.querySelector("[data-action='inspect-system']")) == null || l.addEventListener("click", () => {
        var G, ee;
        const O = n(this.mapId);
        if (!(this.playerMode && (O == null ? void 0 : O.visibility) !== "players")) {
          if (this.activeSystemId) {
            const x = (G = ue(O).systems.find((j) => j.id === this.activeSystemId)) == null ? void 0 : G.objects.find((j) => j.id === this.selectedObjectId);
            if (!We(x)) return;
            this.planetSystemId = this.selectedObjectId;
          } else {
            this.activeSystemId = this.selectedSystemId;
            const a = ue(O);
            this.selectedObjectId = ((ee = a.systems.find((x) => x.id === this.activeSystemId)) == null ? void 0 : ee.primaryObjectId) ?? null, this.planetSystemId = this.selectedObjectId;
          }
          this.render({ force: !0 });
        }
      }), (g = f.querySelector("[data-action='planet-pause']")) == null || g.addEventListener("click", () => {
        var O;
        return (O = this._planetRenderer) == null ? void 0 : O.setPaused(!this._planetRenderer.paused);
      }), (E = f.querySelector("[data-action='planet-zoom-in']")) == null || E.addEventListener("click", () => {
        var O;
        return (O = this._planetRenderer) == null ? void 0 : O.zoom(-0.25);
      }), (u = f.querySelector("[data-action='planet-zoom-out']")) == null || u.addEventListener("click", () => {
        var O;
        return (O = this._planetRenderer) == null ? void 0 : O.zoom(0.25);
      }), (P = f.querySelector("[data-action='planet-reset']")) == null || P.addEventListener("click", () => {
        var O;
        return (O = this._planetRenderer) == null ? void 0 : O.reset();
      }), (V = f.querySelector("[data-action='planet-static']")) == null || V.addEventListener("click", () => {
        this.planetStatic = !this.planetStatic, this.render({ force: !0 });
      }), this._attachPlanetLocationList(f), this._attachLinkedContentDrop(f);
    }
    _getPlanetObject() {
      var l;
      return ((l = ue(n(this.mapId)).systems.find((g) => g.id === this.activeSystemId)) == null ? void 0 : l.objects.find((g) => g.id === this.planetSystemId)) ?? null;
    }
    _preparePlanetLocations(f, l) {
      return ((f == null ? void 0 : f.planetLocations) ?? []).filter((g) => g.shape === l).map((g) => {
        var P, V, O, G, ee, a;
        const E = (V = (P = game.scenes) == null ? void 0 : P.get) == null ? void 0 : V.call(P, g.sceneId), u = !!(E && ((O = game.user) != null && O.isGM || (G = E.testUserPermission) != null && G.call(E, game.user, "OBSERVER")));
        return {
          ...g,
          name: E ? u || (ee = game.user) != null && ee.isGM ? E.name || "Linked Scene" : "Restricted location" : "Missing linked scene",
          accessible: u,
          missing: !E,
          canRemove: !!((a = game.user) != null && a.isGM && !this.playerMode)
        };
      });
    }
    _getPlanetLocationItem(f) {
      var g;
      const l = this._getPlanetObject();
      return this._preparePlanetLocations(l, (g = We(l)) == null ? void 0 : g.shape).find((E) => E.id === f) ?? null;
    }
    _attachPlanetLocationList(f) {
      var E;
      const l = this.element ?? f;
      f.querySelectorAll("[data-planet-scene-drag]").forEach((u) => u.addEventListener("dragstart", (P) => {
        P.dataTransfer && (P.dataTransfer.setData("text/plain", JSON.stringify({ type: "Scene", id: u.dataset.planetSceneDrag, uuid: u.dataset.planetSceneUuid })), P.dataTransfer.effectAllowed = "link");
      })), f.querySelectorAll("[data-unlink-planet-scene]").forEach((u) => u.addEventListener("click", async (P) => {
        var ee, a, x;
        P.preventDefault(), P.stopPropagation();
        const V = u.dataset.unlinkPlanetScene ?? "", O = this.planetSystemId || this.selectedObjectId;
        if (!V || !this.activeSystemId || !O) return;
        const G = ((x = (a = (ee = game.scenes) == null ? void 0 : ee.get) == null ? void 0 : a.call(ee, V)) == null ? void 0 : x.name) || "Scene";
        await be(this.mapId, this.activeSystemId, O, V) && X(`${G} unlinked from this location.`);
      })), f.querySelectorAll("[data-open-linked-scene]").forEach((u) => u.addEventListener("click", () => {
        var V, O, G;
        const P = (O = (V = game.scenes) == null ? void 0 : V.get) == null ? void 0 : O.call(V, u.dataset.openLinkedScene ?? "");
        P != null && P.view ? P.view() : (G = P == null ? void 0 : P.sheet) == null || G.render(!0);
      })), f.querySelectorAll("[data-open-planet-location]").forEach((u) => u.addEventListener("click", () => this._openPlanetLocation(u.dataset.openPlanetLocation ?? ""))), f.querySelectorAll("[data-remove-planet-location]").forEach((u) => u.addEventListener("click", () => this._removePlanetLocation(u.dataset.removePlanetLocation ?? "", f))), f.querySelectorAll("[data-planet-location-drag]").forEach((u) => {
        u.addEventListener("dragstart", (P) => {
          var O;
          if (!P.dataTransfer) return;
          const V = u.dataset.planetLocationDrag ?? "";
          P.dataTransfer.setData("application/x-gmf-surface-location", V), P.dataTransfer.setData("text/plain", JSON.stringify({ type: "GalaxySurfaceLocation", locationId: V })), P.dataTransfer.effectAllowed = "move", (O = l.querySelector("[data-planet-location-trash]")) == null || O.classList.add("is-armed");
        }), u.addEventListener("dragend", () => {
          var P;
          return (P = l.querySelector("[data-planet-location-trash]")) == null ? void 0 : P.classList.remove("is-armed", "is-dragover");
        });
      });
      const g = l.querySelector("[data-planet-location-trash]");
      (g == null ? void 0 : g.dataset.gmfTrashBound) !== "true" && (g && (g.dataset.gmfTrashBound = "true"), g == null || g.addEventListener("dragover", (u) => {
        var P;
        (P = u.dataTransfer) != null && P.types.includes("application/x-gmf-surface-location") && (u.preventDefault(), u.dataTransfer.dropEffect = "move", g.classList.add("is-dragover"));
      }), g == null || g.addEventListener("dragleave", () => g.classList.remove("is-dragover")), g == null || g.addEventListener("drop", (u) => {
        var V;
        u.preventDefault();
        const P = ((V = u.dataTransfer) == null ? void 0 : V.getData("application/x-gmf-surface-location")) ?? "";
        g.classList.remove("is-armed", "is-dragover"), P && this._removePlanetLocation(P, f);
      })), (E = f.querySelector("[data-clear-planet-locations]")) == null || E.addEventListener("click", () => this._clearPlanetLocations(f));
    }
    _attachLinkedContentDrop(f) {
      var g, E;
      const l = f.querySelector("[data-linked-content-drop]");
      !l || !((g = game.user) != null && g.isGM) || this.playerMode || (l.addEventListener("dragover", (u) => {
        u.preventDefault(), u.dataTransfer && (u.dataTransfer.dropEffect = "link"), l.classList.add("is-document-dragover");
      }), l.addEventListener("dragleave", (u) => {
        l.contains(u.relatedTarget) || l.classList.remove("is-document-dragover");
      }), l.addEventListener("drop", async (u) => {
        var G;
        u.preventDefault(), u.stopPropagation(), l.classList.remove("is-document-dragover");
        const P = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !P) return;
        const V = await Ts(u), O = (G = ue(n(this.mapId)).systems.find((ee) => ee.id === this.activeSystemId)) == null ? void 0 : G.objects.find((ee) => ee.id === P);
        if (!V || !O) {
          F("Drop a Foundry Scene or Journal here.");
          return;
        }
        if (V.documentName === "Scene") {
          const ee = [.../* @__PURE__ */ new Set([...O.sceneIds ?? [], V.id])];
          await r(this.mapId, this.activeSystemId, { ...O, sceneIds: ee }), X(`${V.name || "Scene"} linked to ${O.name}.`);
        } else if (V.documentName === "JournalEntry")
          await r(this.mapId, this.activeSystemId, { ...O, journalId: V.id }), X(`${V.name || "Journal"} linked to ${O.name}.`);
        else {
          F("Drop a Foundry Scene or Journal here.");
          return;
        }
      }), (E = f.querySelector("[data-unlink-linked-journal]")) == null || E.addEventListener("click", async (u) => {
        var O;
        u.preventDefault(), u.stopPropagation();
        const P = this.planetSystemId || this.selectedObjectId;
        if (!this.activeSystemId || !P) return;
        const V = (O = ue(n(this.mapId)).systems.find((G) => G.id === this.activeSystemId)) == null ? void 0 : O.objects.find((G) => G.id === P);
        V && await r(this.mapId, this.activeSystemId, { ...V, journalId: "" });
      }));
    }
    _openPlanetLocation(f) {
      var E, u, P;
      const l = this._getPlanetLocationItem(f), g = l ? (u = (E = game.scenes) == null ? void 0 : E.get) == null ? void 0 : u.call(E, l.sceneId) : null;
      if (!l || !g || !l.accessible) {
        F(l != null && l.missing ? "That location is unavailable." : "You do not have permission to view that scene.");
        return;
      }
      g.view ? g.view() : (P = g.sheet) == null || P.render(!0);
    }
    async _removePlanetLocation(f, l) {
      var E;
      if (!((E = game.user) != null && E.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const g = this._getPlanetLocationItem(f);
      !g || !await fe(this.mapId, this.activeSystemId, this.planetSystemId, f) || (this._syncPlanetLocations(l), X(`${g.name} removed from the surface.`));
    }
    async _clearPlanetLocations(f) {
      var E, u;
      if (!((E = game.user) != null && E.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const l = this._getPlanetObject(), g = this._preparePlanetLocations(l, (u = We(l)) == null ? void 0 : u.shape);
      for (const P of g) await fe(this.mapId, this.activeSystemId, this.planetSystemId, P.id);
      this._syncPlanetLocations(f), g.length && X(`Cleared ${g.length} surface location${g.length === 1 ? "" : "s"}.`);
    }
    async _placePlanetLocation(f, l, g) {
      var V;
      if (!((V = game.user) != null && V.isGM) || this.playerMode || !this.activeSystemId || !this.planetSystemId) return;
      const E = await Da(f);
      if (!E) {
        F("Drop a Foundry Scene onto the 3D surface.");
        return;
      }
      const u = this._getPlanetObject();
      if (!(u != null && u.sceneIds.includes(E.id))) {
        F(`Link ${E.name || "this scene"} to the object before placing it on the surface.`);
        return;
      }
      await me(this.mapId, this.activeSystemId, this.planetSystemId, { ...l, sceneId: E.id }) && (this._syncPlanetLocations(g), X(`${E.name || "Scene"} placed on the ${l.shape}. Drag it again to move it.`));
    }
    _syncPlanetLocations(f) {
      var P, V, O;
      const l = this.element ?? f, g = this._getPlanetObject(), E = this._preparePlanetLocations(g, (P = We(g)) == null ? void 0 : P.shape);
      (V = this._planetRenderer) == null || V.setLocations((g == null ? void 0 : g.planetLocations) ?? []);
      const u = l.querySelector("[data-planet-location-list]");
      u && (u.innerHTML = E.length ? E.map((G) => `
        <div class="gmf-planet-location-row ${G.accessible ? "" : "is-restricted"}" ${G.canRemove ? `draggable="true" data-planet-location-drag="${Te(G.id)}" title="Drag to the trash bin to remove"` : ""}>
          <button type="button" data-open-planet-location="${Te(G.id)}" ${G.accessible ? "" : "disabled"}><i class="fa-solid ${G.accessible ? "fa-location-dot" : "fa-lock"}"></i><span>${Te(G.name)}</span></button>
          ${G.canRemove ? `<button type="button" data-remove-planet-location="${Te(G.id)}" title="Remove location" aria-label="Remove ${Te(G.name)}"><i class="fa-solid fa-trash"></i></button>` : ""}
        </div>`).join("") : '<p class="gmf-planet-locations__empty">No surface locations placed.</p>', this._attachPlanetLocationList(u), (O = l.querySelector("[data-planet-location-removal]")) == null || O.toggleAttribute("hidden", E.length === 0));
    }
    refreshPlanetLocations(f, l) {
      this.activeSystemId !== f || this.planetSystemId !== l || this.element && this._syncPlanetLocations(this.element);
    }
    async focusSystem(f, l = {}) {
      var a;
      const g = ue(n(this.mapId));
      if (!g.systems.find((x) => x.id === f)) return !1;
      const u = i(g, {
        playerMode: this.playerMode,
        selectedSystemId: f,
        selectedRouteId: null
      });
      if (!((a = u == null ? void 0 : u.systems) != null && a.some((x) => x.id === f))) return !1;
      const P = String(l.focusId || f).slice(0, 80), V = ["distress", "warning", "objective", "custom"].includes(l.kind) ? l.kind : "custom", O = /^#[0-9a-f]{6}$/i.test(l.color ?? "") ? l.color : V === "distress" ? "#ff5c7a" : "#58d8ff", G = Pe(Number(l.duration) || 0, 0, 6e5), ee = Pe(Number(l.zoom) || 1.45, ln, dn);
      return this.externalFocus = {
        id: P,
        systemId: f,
        kind: V,
        color: O,
        label: String(l.label || (V === "distress" ? "Distress signal" : "Signal located")).slice(0, 120)
      }, this.selectedFactionId = "", this.selectedSystemId = f, this.planetSystemId = null, this.selectedRouteId = null, this._pendingFocusZoom = ee, this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, await this.render({ force: !0 }), this.bringToFront(), G > 0 && (this._externalFocusTimeout = globalThis.setTimeout(() => {
        var x;
        ((x = this.externalFocus) == null ? void 0 : x.id) === P && this.clearSystemFocus(P);
      }, G)), !0;
    }
    async focusLocation(f, l = "", g = {}) {
      const u = ue(n(this.mapId)).systems.find((V) => V.id === f), P = (u == null ? void 0 : u.objects.find((V) => V.id === l)) ?? (u == null ? void 0 : u.objects.find((V) => V.id === u.primaryObjectId));
      return !u || !P || this.playerMode && (u.visibility !== "players" || Ot(u, P) !== "players") ? !1 : (this.selectedFactionId = "", this.activeSystemId = u.id, this.selectedSystemId = u.id, this.selectedObjectId = P.id, this.selectedRouteId = null, this.planetSystemId = g.detail === !0 && We(P) ? P.id : null, await this.render({ force: !0 }), this.bringToFront(), !0);
    }
    clearSystemFocus(f = "") {
      return !this.externalFocus || f && this.externalFocus.id !== f ? !1 : (this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, this._pendingFocusZoom = null, this.externalFocus = null, this.rendered && this.render({ force: !0 }), !0);
    }
    _centerOnSystem(f, l, g) {
      const E = l.querySelector(".gmf-map-stage");
      if (!E) return;
      const u = E.getBoundingClientRect();
      this.zoom = g, this.panX = u.width / 2 - Number(f.x) / 100 * this._worldWidth * g, this.panY = u.height / 2 - Number(f.y) / 100 * this._worldHeight * g, this._applyViewportTransform(l, !1);
    }
    _onWheelZoom(f, l) {
      f.preventDefault();
      const g = l.querySelector(".gmf-map-stage");
      if (!g) return;
      const E = g.getBoundingClientRect(), u = this.zoom, P = l.querySelector(".gmf-map-background") ? 1 : ln, V = Pe(u * Math.exp(-f.deltaY * 15e-4), P, dn), O = f.clientX - E.left, G = f.clientY - E.top, ee = (O - this.panX) / u, a = (G - this.panY) / u;
      this.zoom = V, this.panX = O - ee * V, this.panY = G - a * V, this._applyViewportTransform(l, !1, E);
    }
    _startPan(f, l) {
      var j;
      const g = ((j = this.creationPanel) == null ? void 0 : j.kind) === "route", E = (this.hexTool || g) && f.button === 1;
      if (f.button !== 0 && !E || !E && f.target.closest("[data-system-id], [data-route-id], button, input")) return;
      f.preventDefault();
      const u = f.clientX, P = f.clientY, V = this.panX, O = this.panY, G = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      let ee = !1;
      const a = (W) => {
        ee = ee || Math.abs(W.clientX - u) > 3 || Math.abs(W.clientY - P) > 3, this.panX = V + W.clientX - u, this.panY = O + W.clientY - P, this._applyViewportTransform(l, !0, G);
      }, x = () => {
        window.removeEventListener("pointermove", a), window.removeEventListener("pointerup", x), window.removeEventListener("pointercancel", x), !(this.hexTool || g) && (ee || (this.selectedFactionId = "", this.selectedRouteId = null, this.activeSystemId ? this.selectedObjectId = null : this.selectedSystemId = null, this.render({ force: !0 })));
      };
      window.addEventListener("pointermove", a), window.addEventListener("pointerup", x, { once: !0 }), window.addEventListener("pointercancel", x, { once: !0 });
    }
    _startSystemDrag(f, l, g) {
      var H;
      if (f.button !== 0) return;
      f.preventDefault(), f.stopPropagation(), (H = g.setPointerCapture) == null || H.call(g, f.pointerId);
      const E = f.clientX, u = f.clientY, P = this._orbitLayer, V = g.dataset.systemId, O = this.activeSystemId;
      let G = this._pointerToMapPercent(f, l), ee = !1, a = null;
      const x = Array.from(l.querySelectorAll(`[data-route-from="${g.dataset.systemId}"]`)), j = Array.from(l.querySelectorAll(`[data-route-to="${g.dataset.systemId}"]`)), W = () => {
        P ? P.previewDrag(V, G) : (g.style.left = `${G.x}%`, g.style.top = `${G.y}%`, this._updateConnectedRoutes(x, j, G.x, G.y));
      }, Y = (Q) => {
        const ce = Math.abs(Q.clientX - E), oe = Math.abs(Q.clientY - u);
        !ee && ce <= 4 && oe <= 4 || (ee = !0, g.classList.add("is-dragging"), G = this._pointerToMapPercent(Q, l), g.dataset.dragged = "true", !a && (a = requestAnimationFrame(() => {
          a = null, W();
        })));
      }, K = async (Q) => {
        if (a && cancelAnimationFrame(a), g.classList.remove("is-dragging"), window.removeEventListener("pointermove", Y), window.removeEventListener("pointerup", K), window.removeEventListener("pointercancel", K), (Q == null ? void 0 : Q.type) === "pointercancel") {
          g.dataset.dragged = "false", P ? P.cancelDrag() : ee && this.render({ force: !0 });
          return;
        }
        if (!(g.isConnected === !1 || O !== this.activeSystemId) && ee) {
          W();
          const ce = P == null ? void 0 : P.finishDrag(V, G);
          if (O)
            try {
              await ae(this.mapId, O, V, G.x, G.y, ce) || this.render({ force: !0 });
            } catch {
              P == null || P.cancelDrag(), F("Could not save the location position."), this.render({ force: !0 });
            }
          else await re(this.mapId, g.dataset.systemId, G.x, G.y);
        }
      };
      window.addEventListener("pointermove", Y), window.addEventListener("pointerup", K, { once: !0 }), window.addEventListener("pointercancel", K, { once: !0 });
    }
    _startMarkerResize(f, l) {
      var a;
      if (f.button !== 0) return;
      f.preventDefault(), f.stopPropagation(), this._selectionTimer && clearTimeout(this._selectionTimer), this._selectionTimer = null;
      const g = Pe(Number(l.dataset.iconSize) || 28, 18, 56), E = l.getBoundingClientRect(), u = E.left + E.width / 2, P = E.top + E.height / 2, V = Math.hypot(f.clientX - u, f.clientY - P);
      let O = g;
      l.dataset.dragged = "true", l.classList.add("is-resizing"), (a = l.setPointerCapture) == null || a.call(l, f.pointerId);
      const G = (x) => {
        const j = Math.hypot(x.clientX - u, x.clientY - P);
        O = Pe(Math.round(g + (j - V) / Math.max(this.zoom, 0.01)), 18, 56), l.dataset.iconSize = String(O), l.style.setProperty("--gmf-system-size", `${O}px`);
      }, ee = async () => {
        if (l.classList.remove("is-resizing"), window.removeEventListener("pointermove", G), window.removeEventListener("pointerup", ee), window.removeEventListener("pointercancel", ee), globalThis.setTimeout(() => {
          l.dataset.dragged = "false";
        }, 0), O !== g)
          if (this.activeSystemId) {
            const x = ue(n(this.mapId)).systems.find((W) => W.id === this.activeSystemId), j = x == null ? void 0 : x.objects.find((W) => W.id === l.dataset.systemId);
            j && await r(this.mapId, this.activeSystemId, { ...j, iconSize: O });
          } else
            await s(this.mapId, { id: l.dataset.systemId, iconSize: O });
      };
      window.addEventListener("pointermove", G), window.addEventListener("pointerup", ee, { once: !0 }), window.addEventListener("pointercancel", ee, { once: !0 });
    }
    _pointerToMapPercent(f, l) {
      const E = l.querySelector(".gmf-map-stage").getBoundingClientRect();
      return {
        x: Pe((f.clientX - E.left - this.panX) / this.zoom / this._worldWidth * 100, 0, 100),
        y: Pe((f.clientY - E.top - this.panY) / this.zoom / this._worldHeight * 100, 0, 100)
      };
    }
    _updateConnectedRoutes(f, l, g, E) {
      const u = (P, V) => {
        const O = P.getAttribute("points");
        if (O) {
          const G = O.trim().split(/\s+/);
          G[V === 1 ? 0 : G.length - 1] = `${g},${E}`, P.setAttribute("points", G.join(" "));
        } else
          P.setAttribute("x" + V, String(g)), P.setAttribute("y" + V, String(E));
      };
      f.forEach((P) => u(P, 1)), l.forEach((P) => u(P, 2));
    }
    _openContextMenu(f, l) {
      var Y;
      if (!((Y = game.user) != null && Y.isGM) || this.playerMode || f.target.closest(".gmf-context-menu, .gmf-waypoint")) return;
      f.preventDefault(), f.stopPropagation();
      const g = f.target.closest("[data-route-id]"), E = f.target.closest("[data-system-id]"), u = this._pointerToMapPercent(f, l);
      this._contextTarget = g ? { type: "route", id: g.dataset.routeId, position: u } : E ? { type: "system", id: E.dataset.systemId, position: u } : { type: "stage", id: null, position: u };
      const P = l.querySelector("[data-gmf-context-menu]");
      if (!P) return;
      P.querySelectorAll("[data-context-show]").forEach((K) => {
        K.hidden = K.dataset.contextShow !== this._contextTarget.type;
      }), P.hidden = !1;
      const V = P.offsetWidth || 184, O = P.offsetHeight || 260, ee = l.querySelector(".gmf-map-stage").getBoundingClientRect(), a = f.clientX - ee.left, x = f.clientY - ee.top, j = Math.max(4, ee.width - V - 4), W = Math.max(4, ee.height - O - 4);
      P.style.left = `${Pe(a, 4, j)}px`, P.style.top = `${Pe(x, 4, W)}px`, this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = () => this._hideContextMenu(l), globalThis.setTimeout(() => document.addEventListener("click", this._boundContextClose, { once: !0 }), 0);
    }
    _hideContextMenu(f = null) {
      const l = f ?? this.element ?? null, g = l == null ? void 0 : l.querySelector("[data-gmf-context-menu]");
      g && (g.hidden = !0), this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = null;
    }
    async _handleContextAction(f, l) {
      f.preventDefault(), f.stopPropagation();
      const g = f.currentTarget.dataset.contextAction, E = this._contextTarget;
      this._hideContextMenu(l), E && (g === "add-system" ? this._openCreationPanel("system", { x: E.position.x, y: E.position.y }) : g === "add-entity" ? this.activeSystemId && this._openCreationPanel("entity", { x: E.position.x, y: E.position.y }) : g === "manage-factions" ? (this.creationPanel = null, this.factionRegistry = !0, this.render({ force: !0 })) : g === "add-faction" ? this._openCreationPanel("faction") : g === "edit-map-details" ? this._openCreationPanel("map", ue(n(this.mapId)), this.mapId) : g === "export-map" ? y(this.mapId) : g === "edit-system" ? this._openEditPanel("system", E.id) : g === "edit-entity" ? this.activeSystemId && this._openEditPanel("entity", E.id) : g === "add-route-from-marker" ? this._openCreationPanel("route", { fromSystemId: E.id }) : g === "reveal-system" ? await A(this.mapId, E.id) : g === "hide-system" ? await D(this.mapId, E.id, !0) : g === "delete-system" ? await this._confirmDeleteSystem(E.id) : g === "reveal-entity" ? this.activeSystemId && await $(this.mapId, this.activeSystemId, E.id, "players") : g === "hide-entity" ? this.activeSystemId && await $(this.mapId, this.activeSystemId, E.id, "gm") : g === "delete-entity" ? this.activeSystemId && await this._confirmDeleteObject(this.activeSystemId, E.id) : g === "edit-route" ? this._openEditPanel("route", E.id) : g === "reveal-route" ? await R(this.mapId, E.id, this.activeSystemId ?? "") : g === "hide-route" ? await _(this.mapId, E.id, !0, this.activeSystemId ?? "") : g === "delete-route" && await this._confirmDeleteRoute(E.id));
    }
    async _confirmDeleteSystem(f) {
      await Dialog.confirm({
        title: "Delete Star System",
        content: "<p>Delete this star system and any connected routes?</p>"
      }, ct) && await J(this.mapId, f);
    }
    async _confirmDeleteObject(f, l) {
      await Dialog.confirm({ title: "Delete Location", content: "<p>Delete this location and its linked content?</p>" }) && (await N(this.mapId, f, l), this.selectedObjectId = null);
    }
    _openCreationPanel(f, l = {}, g = null) {
      var O, G, ee, a;
      if (!((O = game.user) != null && O.isGM) || this.playerMode) return;
      const E = ue(n(this.mapId)), u = this.activeSystemId ? ((G = E.systems.find((x) => x.id === this.activeSystemId)) == null ? void 0 : G.objects) ?? [] : E.systems;
      if (f === "route" && u.length < 2) {
        F(this.activeSystemId ? "Create at least two locations before adding a route." : "Create at least two systems before adding a route.");
        return;
      }
      const P = l.fromSystemId || ((ee = u[0]) == null ? void 0 : ee.id) || "", V = f === "map" ? { title: "Galaxy Map", subtitle: "", description: "", backgroundImage: "", visibility: "players", travelApprovalMode: "unanimous" } : f === "system" ? { name: "New System", status: "known", visibility: "gm", description: "", markerImage: "", backgroundImage: "" } : f === "entity" ? {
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
        editId: g,
        data: {
          ...V,
          ...Oi(),
          ...Qt({}, f === "system"),
          ...l,
          x: Number.isFinite(Number(l.x)) ? Number(l.x) : 50,
          y: Number.isFinite(Number(l.y)) ? Number(l.y) : 50,
          fromSystemId: P,
          toSystemId: l.toSystemId || ((a = u.find((x) => x.id !== P)) == null ? void 0 : a.id) || ""
        }
      }, this.factionRegistry = !1, f === "faction" && this.selectedFactionId === g) {
        this.render({ force: !0 });
        return;
      }
      this.selectedFactionId = "", this.selectedSystemId = null, this.selectedObjectId = null, this.selectedRouteId = null, this.render({ force: !0 });
    }
    _openEditPanel(f, l, g = !1) {
      var P, V;
      const E = ue(n(this.mapId)), u = f === "system" ? E.systems.find((O) => O.id === l) : f === "entity" ? (P = E.systems.find((O) => O.id === this.activeSystemId)) == null ? void 0 : P.objects.find((O) => O.id === l) : f === "route" ? this.activeSystemId ? (V = E.systems.find((O) => O.id === this.activeSystemId)) == null ? void 0 : V.routes.find((O) => O.id === l) : E.routes.find((O) => O.id === l) : E.factions.find((O) => O.id === l);
      u && this._openCreationPanel(f, g ? { ...u, showOrbitEditor: g } : u, l);
    }
    openEditor(f, l = {}) {
      var g;
      return !((g = game.user) != null && g.isGM) || this.playerMode || f === "faction" && !Ve() ? !1 : (this._disposePlanetRenderer(), this.planetSystemId = null, f === "entity" ? (this.activeSystemId = l.systemId || this.activeSystemId, this.selectedSystemId = this.activeSystemId) : f === "route" ? this.activeSystemId = l.systemId || null : ["map", "system", "faction"].includes(f) && (this.activeSystemId = null), f === "map" ? this._openCreationPanel("map", ue(n(this.mapId)), this.mapId) : l.id ? this._openEditPanel(f, l.id) : this._openCreationPanel(f, l.defaults || {}), !0);
    }
    _attachCreationPanel(f) {
      var V, O, G, ee, a, x, j, W;
      (V = f.querySelector("[data-action='delete-edited-route']")) == null || V.addEventListener("click", () => {
        var K;
        const Y = this.creationPanel;
        (K = game.user) != null && K.isGM && !this.playerMode && (Y == null ? void 0 : Y.kind) === "route" && Y.editId && this._confirmDeleteRoute(Y.editId, Y);
      }), (O = f.querySelector("[data-action='cancel-panel-create']")) == null || O.addEventListener("click", () => {
        this.creationPanel = null, this.render({ force: !0 });
      }), (G = f.querySelector("[data-action='close-faction-registry']")) == null || G.addEventListener("click", () => {
        this.factionRegistry = !1, this.render({ force: !0 });
      }), (ee = f.querySelector("[data-action='add-inline-faction']")) == null || ee.addEventListener("click", () => this._openCreationPanel("faction")), f.querySelectorAll("[data-edit-inline-faction]").forEach((Y) => {
        Y.addEventListener("click", () => this._openEditPanel("faction", Y.dataset.editInlineFaction || ""));
      }), f.querySelectorAll("[data-delete-inline-faction]").forEach((Y) => {
        Y.addEventListener("click", async () => {
          await Dialog.confirm({ title: "Delete Faction", content: "<p>Delete this faction? Systems assigned to it become unaffiliated.</p>" }, ct) && (await m(this.mapId, Y.dataset.deleteInlineFaction), this.factionRegistry = !0, this.render({ force: !0 }));
        });
      });
      const l = f.querySelector("[data-panel-create-form]");
      if (!l) return;
      const g = l.querySelector('select[name="kind"]'), E = l.querySelector('select[name="parentFactionId"]');
      g && E && g.addEventListener("change", () => {
        E.disabled = g.value !== "minor";
      }), Fn(l);
      const u = fa(
        l,
        ((a = this.creationPanel) == null ? void 0 : a.data) ?? {},
        () => this.activeSystemId ? this._orbitClock(this.activeSystemId).time() : Ue()
      ), P = va(
        l,
        ((x = this.creationPanel) == null ? void 0 : x.data) ?? {},
        l.dataset.createKind === "system" && !((j = this.creationPanel) != null && j.editId)
      );
      if (l.dataset.createKind === "route") {
        const Y = ue(n(this.mapId)), K = this.activeSystemId ? Y.systems.find((H) => H.id === this.activeSystemId) : Y;
        Ia(l, ((W = this.creationPanel) == null ? void 0 : W.data) ?? {}, K, (K == null ? void 0 : K.objects) ?? Y.systems, !!this.activeSystemId, f);
      }
      l.addEventListener("submit", async (Y) => {
        Y.preventDefault();
        const K = l.dataset.createKind || "", H = Object.fromEntries(new FormData(l).entries());
        f.querySelectorAll('[form="gmf-panel-editor-form"][name]').forEach((S) => {
          S instanceof HTMLInputElement && ["checkbox", "radio"].includes(S.type) && !S.checked || (H[S.name] = S.value);
        }), K === "entity" && (Object.assign(H, u == null ? void 0 : u()), H.markerImage = H.useCustomMarker === "true" ? H.markerImage ?? "" : "", delete H.useCustomMarker);
        const Q = Number(H.x), ce = Number(H.y), oe = this.creationPanel, pe = (oe == null ? void 0 : oe.data) ?? {};
        if (oe != null && oe.editId && (H.id = oe.editId), P && !await P(H) || !l.isConnected) return;
        if (K === "route") {
          const S = Pt(H.routeWaypoints ?? "");
          if (!S) {
            F("Enter up to 32 waypoint pairs between 0 and 100.");
            return;
          }
          H.waypoints = S, delete H.routeWaypoints;
        }
        this.creationPanel = null;
        let I = null;
        if (K === "map") I = await p(this.mapId, { ...pe, ...H });
        else if (K === "system")
          delete H.x, delete H.y, I = await s(this.mapId, oe != null && oe.editId ? H : { ...H, x: Q, y: ce });
        else if (K === "entity" && this.activeSystemId) {
          const { orbit: S, orbits: T, ...M } = pe;
          if (I = await r(this.mapId, this.activeSystemId, { ...M, ...H, x: Q, y: ce }), !I) {
            this.creationPanel = oe;
            return;
          }
        } else if (K === "route") {
          if (!H.fromSystemId || !H.toSystemId || H.fromSystemId === H.toSystemId) {
            F(`Choose two different ${this.activeSystemId ? "locations" : "systems"} for the route.`), this._openCreationPanel("route", { ...pe, ...H }, (oe == null ? void 0 : oe.editId) ?? null);
            return;
          }
          I = await c(this.mapId, { ...pe, ...H }, this.activeSystemId ?? "");
        } else K === "faction" && (delete H.x, delete H.y, I = await d(this.mapId, H), this.factionRegistry = !!(I && !this.selectedFactionId && !this.factionPanelOpen));
        !I && ["map", "system", "faction", "route"].includes(K) && (this.creationPanel = { ...oe, data: { ...pe, ...H } }), I != null && I.id && (K === "system" && (this.selectedSystemId = I.id), K === "entity" && (this.selectedObjectId = I.id), K === "route" && (this.selectedRouteId = I.id)), this.render({ force: !0 });
      }), globalThis.setTimeout(() => {
        var Y;
        return (Y = l.querySelector("[autofocus]")) == null ? void 0 : Y.focus();
      }, 0);
    }
    _attachAppearancePreview(f) {
      const l = f.querySelector("[data-panel-marker-preview-system]"), g = f.querySelector("[data-panel-marker-preview-icon]"), E = f.querySelector("[data-panel-marker-preview-label]");
      if (!l) return;
      let u = 0;
      const P = ["name", "kind", "status", "iconStyle", "iconColor", "markerImage"].map((O) => f.querySelector(`[name="${O}"]`)), V = async () => {
        const O = (W, Y) => {
          var K;
          return ((K = f.querySelector(`[name="${W}"]`)) == null ? void 0 : K.value) || Y;
        }, G = O("kind", "planet"), ee = O("status", "known"), a = O("iconStyle", G), x = O("markerImage", "").trim();
        l.className = `gmf-system gmf-system--${G} gmf-icon--${a} gmf-status--${ee}${x ? " has-custom-marker" : ""}`, l.style.setProperty("--gmf-faction-color", O("iconColor", "#58d8ff")), l.style.setProperty("--gmf-system-size", "42px"), E && (E.textContent = O("name", "New Location"));
        const j = ++u;
        if (g && x) {
          const W = document.createElement("img");
          W.className = "gmf-custom-marker__image", W.src = x, W.alt = "", W.draggable = !1, g.replaceChildren(W);
        } else if (g && An.includes(a)) {
          const W = await globalThis.renderTemplate(`${t}/celestial-icon.hbs`, { system: { iconStyle: a } });
          j === u && (g.innerHTML = W);
        } else g && (g.innerHTML = '<span class="gmf-system__core"></span>');
      };
      P.forEach((O) => {
        O == null || O.addEventListener("input", V), O == null || O.addEventListener("change", V);
      }), V();
    }
    async _confirmDeleteRoute(f, l) {
      const g = this.activeSystemId ?? "";
      if (!await Dialog.confirm({
        title: "Delete Route",
        content: "<p>Delete this route?</p>"
      }, ct)) return;
      await B(this.mapId, f, g) && l && this.creationPanel === l && (this.creationPanel = null, this.render({ force: !0 }));
    }
    _submitHexTravel(f, l, g) {
      return this.playerMode ? f ? v(this.mapId, f, l, g) : k(this.mapId, l, g) : q(this.mapId, f, l, g);
    }
    _prepareTravelFuel(f, l, g) {
      if (!(g != null && g.fuel) || !(l != null && l.canTravel) || l.obscured) return null;
      const E = Ms(ue(f), this.activeSystemId ?? "", l.id, this.playerMode), u = E && vt(E.owner, E.from, E.to, { routeId: l.travelRouteId }, E);
      return u ? { text: ys(g, u), isShort: !!Jt(g, u) } : null;
    }
    async _travelToSystem(f, l) {
      return this._submitHexTravel("", f);
    }
    async _travelToObject(f, l, g) {
      return this._submitHexTravel(f, l);
    }
    _animateShipTravel(f, l, g, E) {
      var O, G;
      const u = Ue(), P = ((O = this._orbitLayer) == null ? void 0 : O.position(f.id, u)) ?? f, V = ((G = this._orbitLayer) == null ? void 0 : G.position(l.id, u + Yt)) ?? l;
      return ca(P, V, g, E);
    }
    getOrbitGeometry(f) {
      return this.playerMode || this.activeSystemId !== f || !this._orbitLayer ? null : {
        aspect: this._orbitLayer.aspect,
        motion: this._orbitLayer.motion,
        time: this._orbitClock(f).time()
      };
    }
    _openLinkedJournal() {
      var g, E;
      const f = this._getSelectedRawSystem();
      if (!(f != null && f.journalId)) return;
      const l = (g = game.journal) == null ? void 0 : g.get(f.journalId);
      if (!l) {
        F(`Journal "${f.journalId}" was not found.`);
        return;
      }
      (E = l.sheet) == null || E.render(!0);
    }
    _getSelectedRawSystem() {
      var l;
      const f = ue(n(this.mapId));
      return this.activeSystemId ? ((l = f.systems.find((g) => g.id === this.activeSystemId)) == null ? void 0 : l.objects.find((g) => g.id === this.selectedObjectId)) ?? null : f.systems.find((g) => g.id === this.selectedSystemId) ?? null;
    }
    async close(f = {}) {
      var l, g, E, u, P;
      return (l = this._inspectorResize) == null || l.abort(), (g = this._orbitLayer) == null || g.dispose(), this._orbitLayer = null, this._viewportStage = null, (E = this._bountyIntelCallout) == null || E.dispose(), this._bountyIntelCallout = null, this._disposePlanetRenderer(), this._hideContextMenu(), this._externalFocusTimeout && globalThis.clearTimeout(this._externalFocusTimeout), this._externalFocusTimeout = null, (u = this._viewportResizeObserver) == null || u.disconnect(), this._viewportResizeObserver = null, (P = e.immersive) == null || P.setPlanetView(this, !1), Se(this), super.close(f);
    }
    _disposePlanetRenderer() {
      var f, l;
      this._planetGeneration++, (f = this._planetLocationCallout) == null || f.dispose(), this._planetLocationCallout = null, (l = this._planetRenderer) == null || l.dispose(), this._planetRenderer = null;
    }
    _setPlanetFallback(f, l) {
      const g = f.querySelector(".gmf-planet-fallback");
      g && (g.style.backgroundImage = l.texture ? `url(${JSON.stringify(l.texture)})` : "none", g.style.backgroundColor = l.color);
      const E = f.querySelector("[data-planet-canvas]");
      E && (E.dataset.planetShape = l.shape, E.dataset.planetPreset = l.preset);
      const u = f.querySelector(".gmf-planet-stage");
      u == null || u.style.setProperty("--gmf-planet-color", l.color);
    }
    async _mountPlanetRenderer(f, l) {
      var V, O, G;
      const g = f.querySelector("[data-planet-canvas]");
      if (!g || !l) return;
      this._setPlanetFallback(f, l);
      const E = this._planetGeneration, u = f.querySelector("[data-action='planet-static']"), P = f.querySelectorAll("[data-planet-control]");
      if (u) {
        const ee = this.planetStatic ? "Enable 3D" : "Static view";
        u.setAttribute("title", ee), u.setAttribute("aria-label", ee), u.setAttribute("aria-pressed", String(this.planetStatic));
        const a = u.querySelector("i");
        a && (a.className = this.planetStatic ? "fa-solid fa-cube" : "fa-solid fa-image");
      }
      if (this.planetStatic) {
        P.forEach((ee) => ee.disabled = !0);
        return;
      }
      try {
        const { createPlanetRenderer: ee } = await import("./planet-renderer-CoKjDxoL.js").then((a) => a.H);
        if (E !== this._planetGeneration || !g.isConnected) return;
        P.forEach((a) => a.disabled = !1), this._planetRenderer = ee(g, {
          texture: l.texture,
          color: l.color,
          appearancePreset: l.preset,
          shape: l.shape,
          finish: l.finish,
          detailStrength: l.detailStrength,
          locations: ((V = this._getPlanetObject()) == null ? void 0 : V.planetLocations) ?? [],
          canPlaceLocations: !!((O = game.user) != null && O.isGM && !this.playerMode),
          onLocationDrop: (a, x) => void this._placePlanetLocation(a, x, f),
          onInvalidLocationDrop: () => F("Drop the scene directly onto the visible 3D surface."),
          onMarkerHover: (a) => {
            var j;
            const x = this._getPlanetLocationItem(a.id);
            x && ((j = this._planetLocationCallout) == null || j.show(x));
          },
          onMarkerLeave: () => {
            var a;
            return (a = this._planetLocationCallout) == null ? void 0 : a.scheduleHide();
          },
          onMarkerPosition: (a) => {
            var x;
            return (x = this._planetLocationCallout) == null ? void 0 : x.setAnchor(a);
          },
          onMarkerOpen: (a) => this._openPlanetLocation(a.id),
          onMarkerContextMenu: (G = game.user) != null && G.isGM && !this.playerMode ? (a) => void this._removePlanetLocation(a.id, f) : null,
          isVisible: () => !this.minimized,
          onPaused: (a) => {
            const x = f.querySelector("[data-action='planet-pause']");
            if (x) {
              const j = a ? "Resume rotation" : "Pause rotation";
              x.setAttribute("title", j), x.setAttribute("aria-label", j), x.setAttribute("aria-pressed", String(a));
              const W = x.querySelector("i");
              W && (W.className = a ? "fa-solid fa-play" : "fa-solid fa-pause");
            }
          },
          onStopped: () => {
            P.forEach((a) => a.disabled = !0);
          }
        }), this._planetLocationCallout = ra({ host: g });
      } catch {
        P.forEach((ee) => ee.disabled = !0);
      }
    }
  }, de(te, "DEFAULT_OPTIONS", {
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
  }), de(te, "PARTS", {
    main: {
      template: `${t}/galaxy-map.hbs`
    }
  }), te;
}
function za(e) {
  var r;
  const { templateRoot: t, getVisibleMaps: n, openMap: i, clearChooser: s } = e;
  return r = class extends on() {
    async _prepareContext(o) {
      return { ...await super._prepareContext(o), maps: n() };
    }
    _attachPartListeners(o, d, p) {
      super._attachPartListeners(o, d, p), an(this, d), d.querySelectorAll("[data-player-open-map]").forEach((m) => {
        m.addEventListener("click", () => {
          i(m.dataset.playerOpenMap, { playerMode: !0 }), this.close();
        });
      });
    }
    async close(o = {}) {
      return s(this), super.close(o);
    }
  }, de(r, "DEFAULT_OPTIONS", {
    id: "galaxy-map-player-chooser",
    classes: ["galaxy-map", "galaxy-map-framework", "gmf-manager-window", "gmf-map-chooser-window"],
    window: { title: "Choose Galaxy Map", icon: "fa-solid fa-satellite", resizable: !0 },
    position: { width: 480, height: 420 }
  }), de(r, "PARTS", { main: { template: `${t}/player-map-chooser.hbs` } }), r;
}
function Ba(e, t) {
  var r;
  const { setting: n, title: i, icon: s } = xt[t];
  return r = class extends on() {
    constructor() {
      super(...arguments);
      de(this, "draft", null);
    }
    async _prepareContext(d) {
      var h;
      const p = await super._prepareContext(d), m = !!((h = game.user) != null && h.isGM && Ve());
      return { ...p, canEdit: m, title: i, scale: t, ratings: m ? this.draft ?? wn(t) : [] };
    }
    _onRender(d, p) {
      var A;
      super._onRender(d, p);
      const h = this.element.querySelector("[data-faction-ratings]");
      if (!h) return;
      const b = () => Array.from(h.querySelectorAll("[data-rating-label]"), (R) => ({
        id: R.dataset.ratingLabel,
        label: R.value
      }));
      (A = h.querySelector("[data-add-rating]")) == null || A.addEventListener("click", () => {
        this.draft = [...b(), { id: Oe(t), label: "" }], this.render({ force: !0 });
      }), h.querySelectorAll("[data-remove-rating]").forEach((R) => {
        R.addEventListener("click", () => {
          this.draft = b().filter((D) => D.id !== R.dataset.removeRating), this.render({ force: !0 });
        });
      }), h.addEventListener("submit", async (R) => {
        var N;
        if (R.preventDefault(), !((N = game.user) != null && N.isGM) || !Ve()) return;
        const D = h.querySelector("[data-rating-status]"), $ = b().map(({ id: B, label: w }) => ({ id: B, label: w.trim() })), _ = $.map((B) => B.label.toLowerCase());
        if (_.includes("") || new Set(_).size !== $.length) {
          D.textContent = "Enter a unique name for each rating.";
          return;
        }
        if (t === "prominence" && _.includes("unrated")) {
          D.textContent = "Unrated is reserved for factions without a prominence rating.";
          return;
        }
        const J = h.querySelector("fieldset");
        if (!J.disabled) {
          J.disabled = !0, D.textContent = "Saving…";
          try {
            await game.settings.set(ye, n, { ratings: $ }), this.draft = null, D.textContent = `${i} ratings saved.`;
          } catch (B) {
            D.textContent = `Could not save ${t} ratings.`, console.error(`Galaxy Map failed to save ${t} ratings`, B);
          } finally {
            J.disabled = !1;
          }
        }
      });
    }
  }, de(r, "DEFAULT_OPTIONS", {
    id: `galaxy-map-${t}-settings`,
    window: { title: `${i} Ratings`, icon: s, resizable: !0 },
    position: { width: 520, height: 480 }
  }), de(r, "PARTS", {
    main: { template: `${e}/faction-rating-settings.hbs`, scrollable: [""] }
  }), r;
}
function Ha(e) {
  Fn(e), e.querySelectorAll("[data-use-custom-marker]").forEach((A) => {
    const R = (A.closest("form") ?? e).querySelector("[data-custom-marker-field]"), D = (R == null ? void 0 : R.querySelector('[name="markerImage"]')) ?? null, $ = (R == null ? void 0 : R.querySelectorAll("button")) ?? [], _ = () => {
      const J = A.checked;
      R == null || R.classList.toggle("is-disabled", !J), D && (D.disabled = !J), $.forEach((N) => {
        N.disabled = !J;
      }), !J && (D != null && D.value) && (D.value = "", D.dispatchEvent(new Event("input", { bubbles: !0 })), D.dispatchEvent(new Event("change", { bubbles: !0 })));
    };
    A.addEventListener("change", _), _();
  });
  const t = e.querySelector("[data-texture-upload-fields]"), n = e.querySelector('[name="planetTexture"]'), i = e.querySelector('[name="planetPreset"]'), s = e.querySelector('[name="planetShape"]'), r = e.querySelector('[name="planetFinish"]'), c = e.querySelector('[name="planetColor"]'), o = e.querySelector("[data-texture-guide]"), d = e.querySelector("[data-texture-guide-section]"), p = e.querySelectorAll("[data-texture-guide-preview]"), m = () => {
    if (!i || !s) return;
    const A = Gi(i.value, s.value);
    i.replaceChildren(...Di(s.value).map((R) => {
      const D = document.createElement("option");
      return D.value = R.value, D.textContent = R.label, D;
    })), i.value = A;
  }, h = () => {
    const A = (i == null ? void 0 : i.value) === "custom", R = (i == null ? void 0 : i.value) === "none";
    return t && (t.hidden = !A), d && (d.hidden = !A), n && (n.required = A), s && (s.disabled = R), r && (r.disabled = R), c && (c.disabled = (i == null ? void 0 : i.value) !== "color"), A;
  }, b = () => {
    var R;
    if (!o) return;
    const A = (R = n == null ? void 0 : n.value) == null ? void 0 : R.trim();
    A ? o.dataset.hasTexture = "true" : delete o.dataset.hasTexture, p.forEach((D) => {
      D.onerror = A ? () => {
        D.hidden = !0;
      } : null, D.hidden = !A, A ? D.src = A : D.removeAttribute("src");
    });
  };
  i == null || i.addEventListener("change", () => {
    !h() && (n != null && n.value) && (n.value = "", n.dispatchEvent(new Event("change", { bubbles: !0 })));
  }), n == null || n.addEventListener("change", b), s == null || s.addEventListener("change", () => {
    o && (o.dataset.shape = s.value), m(), h();
  }), m(), h(), b();
}
function Ua(e) {
  const { notifyError: t, notifyInfo: n, requireGM: i, refreshOpenApps: s, closeOpenMap: r, getOpenMapViews: c } = e, o = (I) => foundry.utils.deepClone(I), d = (I) => game.socket.emit($e, { action: "refresh", mapId: I });
  function p() {
    return o(game.settings.get(ye, zt) ?? {});
  }
  async function m(I) {
    return i("save galaxy map data") && await game.settings.set(ye, zt, I ?? {}), I;
  }
  function h(I) {
    var T;
    const S = (T = game.settings.get(ye, zt)) == null ? void 0 : T[I];
    return S ? o(S) : null;
  }
  async function b(I, S, { refresh: T = !0 } = {}) {
    return I[S] = ue(I[S]), await m(I), T && s(S), d(S), I[S];
  }
  async function A(I = {}) {
    if (!i("create galaxy maps")) return null;
    const S = p(), T = ue(I);
    return S[T.id] = T, await m(S), s(T.id), o(T);
  }
  async function R(I, S = {}) {
    if (!i("update galaxy maps")) return null;
    const T = p();
    if (!T[I])
      return t(`Map "${I}" was not found.`), null;
    const M = ue(T[I]), L = ue({ ...S, id: I, navigation: S.navigation ?? M.navigation });
    if (Ht(M.navigation, L.navigation)) {
      if (S.confirmedGridGeometry !== Ze(M.navigation.grid))
        return t("Confirm the geometry change in Edit Galaxy to reset its sectors."), null;
      L.navigation.sectors = {};
    }
    const C = new Map(M.systems.map((z) => [z.id, z.navigation])), Z = new Set((Array.isArray(S.systems) ? S.systems : []).filter((z) => z == null ? void 0 : z.navigation).map((z) => String(z.id)));
    for (const z of L.systems) {
      const ne = C.get(z.id);
      if (ne && (Z.has(z.id) || (z.navigation = ne), Ht(ne, z.navigation)))
        return t("Confirm the geometry change in Edit System to reset its sectors."), null;
    }
    return T[I] = L, await m(T), s(I), o(L);
  }
  function D(I, S) {
    var M;
    const T = Je({
      ...I,
      ...S.navigation,
      grid: { ...I.grid, ...(M = S.navigation) == null ? void 0 : M.grid },
      sectors: I.sectors
    });
    if (Ht(I, T)) {
      if (S.confirmedGridGeometry !== Ze(I.grid))
        return t("The grid geometry changed. Reopen the editor before resetting sectors."), null;
      T.sectors = {};
    }
    return T;
  }
  let $ = Promise.resolve();
  function _(I, S, T, M, L) {
    const C = $.then(() => J(I, S, T, M, L));
    return $ = C.catch(() => {
    }), C;
  }
  async function J(I, S, T, M, L) {
    var ne;
    if (!i("edit map sectors")) return null;
    const C = p();
    if (!C[I]) return null;
    const Z = ue(C[I]), z = (ne = S ? Z.systems.find((le) => le.id === S) : Z) == null ? void 0 : ne.navigation;
    if (!(z != null && z.grid.enabled) || Ze(z.grid) !== T)
      return t("The grid changed. Select the sectors again."), null;
    for (const le of M) {
      const ve = _n(le);
      if (!ve || !yt(ve, z.grid)) continue;
      const ge = Me(ve);
      L ? z.sectors[ge] = { ...z.sectors[ge], ...L } : delete z.sectors[ge];
    }
    return C[I] = Z, b(C, I);
  }
  async function N(I, S = {}) {
    const T = h(I);
    if (!i("update galaxy map metadata") || !T)
      return T || t(`Map "${I}" was not found.`), null;
    const M = D(Je(T.navigation), S);
    return M ? R(I, {
      ...T,
      navigation: M,
      confirmedGridGeometry: S.confirmedGridGeometry,
      title: S.title,
      subtitle: S.subtitle,
      description: S.description,
      ...Qt({ ...T, ...S }),
      sounds: S.sounds ?? T.sounds,
      backgroundImage: S.backgroundImage,
      visibility: S.visibility,
      travelApprovalMode: S.travelApprovalMode
    }) : null;
  }
  async function B(I) {
    if (!i("delete galaxy maps")) return !1;
    const S = p();
    return S[I] ? (delete S[I], await m(S), r(I), s(), !0) : !1;
  }
  async function w(I) {
    if (!i("duplicate galaxy maps")) return null;
    const S = h(I);
    if (!S)
      return t(`Map "${I}" was not found.`), null;
    const T = ue({ ...S, id: Oe("map"), title: `${S.title} Copy` }), M = p();
    return M[T.id] = T, await m(M), s(T.id), o(T);
  }
  async function U(I, S = {}) {
    var Ee;
    if (!i("save star systems")) return null;
    const T = p();
    if (!T[I])
      return t(`Map "${I}" was not found.`), null;
    const M = ue(T[I]), L = M.systems.find((Ie) => Ie.id === S.id);
    if (S.factionId && S.factionId !== (L == null ? void 0 : L.factionId) && !M.factions.some((Ie) => Ie.id === S.factionId))
      return t("Choose a faction on this galaxy map."), null;
    const C = S.objects ?? (L == null ? void 0 : L.objects) ?? [], Z = (L == null ? void 0 : L.primaryObjectId) || ((Ee = C[0]) == null ? void 0 : Ee.id), z = ["image", "sceneIds", "planetLocations", "journalId", "planetPreset", "planetShape", "planetFinish", "planetTexture", "planetColor"], ne = C.map((Ie) => Ie.id !== Z ? Ie : mi({
      ...Ie,
      ...Object.fromEntries(z.filter((ie) => S[ie] !== void 0).map((ie) => [ie, S[ie]]))
    })), le = D(Je(L == null ? void 0 : L.navigation, !L), S);
    if (!le) return null;
    const ve = rs({ ...L, ...S, navigation: le, objects: ne });
    L || Object.assign(ve, jt(ve, M.navigation.grid));
    const ge = M.systems.findIndex((Ie) => Ie.id === ve.id);
    return ge >= 0 ? M.systems[ge] = ve : M.systems.push(ve), T[I] = M, await b(T, I), o(ve);
  }
  async function k(I, S, T = {}) {
    var le, ve, ge;
    if (!i("save locations")) return null;
    const M = p(), L = M[I] ? ue(M[I]) : null, C = L == null ? void 0 : L.systems.find((Ee) => Ee.id === S);
    if (!L || !C) return null;
    const Z = C.objects.findIndex((Ee) => Ee.id === T.id), z = C.objects[Z], ne = mi({ orbits: z == null ? void 0 : z.orbits, orbit: z == null ? void 0 : z.orbit, ...T });
    if (ne.orbit && !kn(C.objects, ne.id, ne.orbit))
      return t("Choose an orbit that exists in this system and does not depend on this location."), null;
    if (z != null && z.orbit || (le = z == null ? void 0 : z.orbits) != null && le.length) {
      const Ee = v(I, S), Ie = Ee.time ?? Ue(), ie = Vt(C.objects).positions(Ee.aspect, Ie, Ee.motion);
      z.orbit && !ne.orbit && cn(ne, ie.get(ne.id)), z.orbit && ne.orbit && ne.orbit.epoch !== z.orbit.epoch && ne.orbit.centerId === z.orbit.centerId && ne.orbit.orbitId === z.orbit.orbitId && ne.orbit.angle === z.orbit.angle && (ne.orbit.angle = nn(z.orbit, Ie, Ee.motion));
      for (const he of C.objects)
        ((ve = he.orbit) == null ? void 0 : ve.centerId) === ne.id && !((ge = ne.orbits) != null && ge.some((we) => we.id === he.orbit.orbitId)) && cn(he, ie.get(he.id));
    }
    return !ne.orbit && (!z || z.x !== ne.x || z.y !== ne.y) && !(z != null && z.orbit) && Object.assign(ne, jt(ne, C.navigation.grid)), Z >= 0 ? C.objects[Z] = ne : C.objects.push(ne), C.primaryObjectId || (C.primaryObjectId = ne.id), M[I] = L, await b(M, I), o(ne);
  }
  function v(I, S) {
    var T;
    for (const M of c(I)) {
      const L = (T = M.getOrbitGeometry) == null ? void 0 : T.call(M, S);
      if (L) return L;
    }
    return { aspect: zi, motion: !0, time: Ue() };
  }
  function y(I, S, T) {
    const M = S.objects.filter((ne) => ne.orbit && (ne.id === T || ne.orbit.centerId === T));
    if (!M.length) return;
    const { aspect: L, motion: C, time: Z } = v(I, S.id), z = Vt(S.objects).positions(L, Z ?? Ue(), C);
    for (const ne of M) cn(ne, z.get(ne.id));
  }
  const q = (I, S, T) => {
    var M;
    for (const L of c(I)) (M = L.refreshPlanetLocations) == null || M.call(L, S, T);
  };
  async function X(I, S, T, M = {}) {
    var ve;
    if (!i("place surface locations")) return null;
    const L = p(), C = L[I] ? ue(L[I]) : null, Z = (ve = C == null ? void 0 : C.systems.find((ge) => ge.id === S)) == null ? void 0 : ve.objects.find((ge) => ge.id === T);
    if (!C || !Z) return null;
    const z = String(M.sceneId || "");
    if (!Z.sceneIds.includes(z))
      return t("Only scenes linked to this object can be placed on its surface."), null;
    const ne = ns(M), le = Z.planetLocations.findIndex((ge) => ge.sceneId === z && ge.shape === ne.shape);
    return le >= 0 && (ne.id = Z.planetLocations[le].id), le >= 0 ? Z.planetLocations[le] = ne : Z.planetLocations.push(ne), L[I] = ue(C), await m(L), q(I, S, T), game.socket.emit($e, { action: "planet-locations", mapId: I, systemId: S, objectId: T }), o(ne);
  }
  async function F(I, S, T, M) {
    var ne;
    if (!i("remove surface locations")) return !1;
    const L = p(), C = L[I] ? ue(L[I]) : null, Z = (ne = C == null ? void 0 : C.systems.find((le) => le.id === S)) == null ? void 0 : ne.objects.find((le) => le.id === T);
    if (!C || !Z) return !1;
    const z = Z.planetLocations.length;
    return Z.planetLocations = Z.planetLocations.filter((le) => le.id !== M), Z.planetLocations.length === z ? !1 : (L[I] = ue(C), await m(L), q(I, S, T), game.socket.emit($e, { action: "planet-locations", mapId: I, systemId: S, objectId: T }), !0);
  }
  async function re(I, S, T, M) {
    var C, Z;
    if (!i("unlink scenes from locations")) return !1;
    const L = (Z = (C = h(I)) == null ? void 0 : C.systems.find((z) => z.id === S)) == null ? void 0 : Z.objects.find((z) => z.id === T);
    return L != null && L.sceneIds.includes(M) ? !!await k(I, S, { ...L, sceneIds: L.sceneIds.filter((z) => z !== M) }) : !1;
  }
  async function ae(I, S, T) {
    var Z;
    if (!i("delete locations")) return !1;
    const M = p(), L = M[I] ? ue(M[I]) : null, C = L == null ? void 0 : L.systems.find((z) => z.id === S);
    return !L || !C ? !1 : (y(I, C, T), C.objects = C.objects.filter((z) => z.id !== T), C.primaryObjectId === T && (C.primaryObjectId = ((Z = C.objects[0]) == null ? void 0 : Z.id) ?? ""), L.currentLocation.objectId === T && (L.currentLocation.objectId = C.primaryObjectId), M[I] = L, await b(M, I), !0);
  }
  async function me(I, S, T) {
    var ne;
    if (!i("move locations")) return null;
    const M = p(), L = M[I] ? ue(M[I]) : null, C = L == null ? void 0 : L.systems.find((le) => le.objects.some((ve) => ve.id === S)), Z = L == null ? void 0 : L.systems.find((le) => le.id === T), z = C == null ? void 0 : C.objects.find((le) => le.id === S);
    return !L || !C || !Z || !z ? null : (C.id !== Z.id && y(I, C, S), C.objects = C.objects.filter((le) => le.id !== S), Z.objects.push(z), C.primaryObjectId === S && (C.primaryObjectId = ((ne = C.objects[0]) == null ? void 0 : ne.id) ?? ""), Z.primaryObjectId || (Z.primaryObjectId = S), L.currentLocation.objectId === S && (L.currentLocation.systemId = Z.id), M[I] = L, await b(M, I), o(z));
  }
  async function fe(I, S, T) {
    if (!i("set the arrival object")) return null;
    const M = p(), L = M[I] ? ue(M[I]) : null, C = L == null ? void 0 : L.systems.find((Z) => Z.id === S);
    return !L || !(C != null && C.objects.some((Z) => Z.id === T)) ? null : (C.primaryObjectId = T, L.currentLocation.systemId === S && !L.currentLocation.objectId && (L.currentLocation.objectId = T), M[I] = L, await b(M, I), o(C));
  }
  async function be(I, S, T, M, L, C) {
    var ve;
    if (!i("place locations")) return null;
    const Z = p(), z = Z[I] ? ue(Z[I]) : null, ne = z == null ? void 0 : z.systems.find((ge) => ge.id === S), le = ne == null ? void 0 : ne.objects.find((ge) => ge.id === T);
    if (!z || !ne || !le) return null;
    if (C) {
      if (((ve = le.orbit) == null ? void 0 : ve.centerId) !== C.centerId || le.orbit.orbitId !== C.orbitId) return null;
      le.orbit.angle = C.angle, le.orbit.epoch = v(I, S).time ?? Ue();
    } else
      le.x = Pe(Ne(M, le.x), 0, 100), le.y = Pe(Ne(L, le.y), 0, 100);
    return le.orbit || Object.assign(le, jt(le, Je(ne.navigation).grid)), Z[I] = z, await b(Z, I), o(le);
  }
  async function Se(I, S, T, M) {
    var z;
    if (!i("change object visibility")) return null;
    const L = p(), C = L[I] ? ue(L[I]) : null, Z = (z = C == null ? void 0 : C.systems.find((ne) => ne.id === S)) == null ? void 0 : z.objects.find((ne) => ne.id === T);
    return !C || !Z ? null : (Z.visibility = ts.includes(M) ? M : "inherit", Z.visibility === "players" && ["undiscovered", "locked"].includes(Z.status) && (Z.status = "known"), L[I] = C, await b(L, I), o(Z));
  }
  async function Fe(I, S) {
    var L;
    if (!i("delete star systems")) return !1;
    const T = p(), M = T[I];
    if (!M) return !1;
    M.systems = M.systems.filter((C) => C.id !== S), M.routes = M.routes.filter((C) => C.fromSystemId !== S && C.toSystemId !== S), M.currentSystemId === S && (M.currentSystemId = ((L = M.systems[0]) == null ? void 0 : L.id) ?? "");
    for (const C of M.factions ?? []) C.headquartersSystemId === S && (C.headquartersSystemId = "");
    return await b(T, I), !0;
  }
  async function te(I, S, T) {
    if (!i("pause travel")) return null;
    const M = p();
    return M[I] ? (M[I].currentLocation = { systemId: S, objectId: "", encounter: T }, M[I].currentSystemId = S, b(M, I)) : null;
  }
  async function Le(I, S) {
    if (!i("set current location")) return null;
    const T = p(), M = T[I] ? ue(T[I]) : null, L = M == null ? void 0 : M.systems.find((C) => C.id === S);
    return !M || !L ? (t(`System "${S}" was not found.`), null) : ((M.currentLocation.encounter || M.currentLocation.systemId !== S) && (M.currentLocation = { systemId: S, objectId: L.primaryObjectId }), M.currentSystemId = S, T[I] = M, await b(T, I), o(L));
  }
  async function De(I, S, T) {
    if (!i("set current location")) return null;
    const M = p(), L = M[I] ? ue(M[I]) : null, C = L == null ? void 0 : L.systems.find((z) => z.id === S), Z = C == null ? void 0 : C.objects.find((z) => z.id === T);
    return !L || !C || !Z ? null : (L.currentSystemId = S, L.currentLocation = { systemId: S, objectId: T }, M[I] = L, await b(M, I), o(Z));
  }
  async function f(I, S = {}, T = "") {
    var ne;
    if (!i("save routes")) return null;
    const M = p(), L = M[I], C = T ? (ne = L == null ? void 0 : L.systems) == null ? void 0 : ne.find((le) => le.id === T) : L;
    if (!L || !C)
      return t(T ? `System "${T}" was not found.` : `Map "${I}" was not found.`), null;
    Array.isArray(C.routes) || (C.routes = []);
    const Z = $n(S);
    if (!Z.fromSystemId || !Z.toSystemId || Z.fromSystemId === Z.toSystemId)
      return t("Routes require two different systems."), null;
    const z = C.routes.findIndex((le) => le.id === Z.id);
    return z >= 0 ? C.routes[z] = Z : C.routes.push(Z), await b(M, I), o(Z);
  }
  async function l(I, S, T = "") {
    var Z;
    if (!i("delete routes")) return !1;
    const M = p(), L = M[I], C = T ? (Z = L == null ? void 0 : L.systems) == null ? void 0 : Z.find((z) => z.id === T) : L;
    return C ? (C.routes = (C.routes ?? []).filter((z) => z.id !== S), await b(M, I), !0) : !1;
  }
  async function g(I, S = {}) {
    var Z;
    if (!i("save factions")) return null;
    const T = p();
    if (!T[I])
      return t(`Map "${I}" was not found.`), null;
    const M = ue(T[I]), L = M.factions.findIndex((z) => z.id === S.id), C = as({ ...M.factions[L], ...S });
    return C.parentFactionId && (C.parentFactionId === C.id || !M.factions.some((z) => z.id === C.parentFactionId && z.kind === "major")) ? (t("Choose a major faction on this galaxy map as the parent."), null) : C.headquartersSystemId && C.headquartersSystemId !== ((Z = M.factions[L]) == null ? void 0 : Z.headquartersSystemId) && !M.systems.some((z) => z.id === C.headquartersSystemId) ? (t("Choose a headquarters system on this galaxy map."), null) : (L >= 0 ? M.factions[L] = C : M.factions.push(C), T[I] = M, await b(T, I), o(C));
  }
  async function E(I, S) {
    if (!i("delete factions")) return !1;
    const T = p();
    if (!T[I]) return !1;
    const M = ue(T[I]);
    M.factions = M.factions.filter((L) => L.id !== S);
    for (const L of [M, ...M.systems])
      for (const C of Object.values(L.navigation.sectors))
        C.factionId === S && (C.factionId = "");
    for (const L of M.systems) {
      L.factionId === S && (L.factionId = "");
      for (const C of L.objects ?? []) C.factionId === S && (C.factionId = "");
    }
    return T[I] = M, await b(T, I), !0;
  }
  async function u(I, S, T, M, L = "") {
    var ve, ge, Ee, Ie;
    if (!i(`${M ? "hide" : "reveal"} ${{ faction: "factions", system: "star systems", route: "routes" }[S]}`)) return null;
    const Z = p(), z = Z[I], ne = L ? (ve = z == null ? void 0 : z.systems) == null ? void 0 : ve.find((ie) => ie.id === L) : z, le = S === "faction" ? (ge = z == null ? void 0 : z.factions) == null ? void 0 : ge.find((ie) => ie.id === T) : S === "system" ? (Ee = z == null ? void 0 : z.systems) == null ? void 0 : Ee.find((ie) => ie.id === T) : (Ie = ne == null ? void 0 : ne.routes) == null ? void 0 : Ie.find((ie) => ie.id === T);
    return !z || !le ? (t(`${S[0].toUpperCase()}${S.slice(1)} "${T}" was not found.`), null) : (le.visibility = M ? "gm" : "players", S === "system" && !M && ["undiscovered", "locked"].includes(le.status) && (le.status = "known"), await b(Z, I), o(le));
  }
  async function P(I, S, T = !0) {
    const M = await u(I, "faction", S, T);
    return M && n(`${M.name} ${T ? "hidden from" : "visible to"} players.`), M;
  }
  async function V(I, S, { notify: T = !0 } = {}) {
    var z;
    const M = h(I), L = (z = M == null ? void 0 : M.systems) == null ? void 0 : z.find((ne) => ne.id === S), C = L && (L.visibility !== "players" || ["undiscovered", "locked"].includes(L.status)), Z = await u(I, "system", S, !1);
    return Z ? (C && M.visibility === "players" && Be("revealSystem"), T && x(I, Z.id, !!(C && M.visibility === "players")), n(`${Z.name} revealed to players.`), Z) : null;
  }
  async function O(I, S, T = !0) {
    if (!T) return V(I, S);
    const M = await u(I, "system", S, !0);
    return M && n(`${M.name} hidden from players.`), M;
  }
  async function G(I, S, T = "") {
    const M = await u(I, "route", S, !1, T);
    return M && n("Route revealed to players."), M;
  }
  async function ee(I, S, T = !0, M = "") {
    const L = await u(I, "route", S, T, M);
    return L && n(`Route ${T ? "hidden from" : "visible to"} players.`), L;
  }
  async function a(I, S, T, M) {
    var z;
    if (!i("move star systems")) return null;
    const L = p(), C = L[I], Z = (z = C == null ? void 0 : C.systems) == null ? void 0 : z.find((ne) => ne.id === S);
    return Z ? (Z.x = Pe(Ne(T, Z.x), 0, 100), Z.y = Pe(Ne(M, Z.y), 0, 100), Object.assign(Z, jt(Z, Je(C.navigation).grid)), await b(L, I, { refresh: !1 }), o(Z)) : (t(`System "${S}" was not found.`), null);
  }
  function x(I, S, T = !1) {
    var L, C;
    if (!i("notify players about discoveries")) return;
    const M = (C = (L = h(I)) == null ? void 0 : L.systems) == null ? void 0 : C.find((Z) => Z.id === S);
    if (!M) {
      t(`System "${S}" was not found.`);
      return;
    }
    game.socket.emit($e, { action: "notify", mapId: I, systemId: S, playCue: T, message: `New System Discovered: ${M.name}` }), n(`Discovery notification sent: ${M.name}.`);
  }
  async function j(I, { replace: S = !1 } = {}) {
    if (!i("import galaxy maps")) return null;
    const T = p();
    let M = ue(I);
    return T[M.id] && !S && (M = ue({ ...M, id: Oe("map"), title: `${M.title} Import` })), T[M.id] = M, await m(T), s(M.id), n(`Imported ${M.title}.`), o(M);
  }
  function W(I) {
    if (!i("export galaxy maps")) return;
    const S = h(I);
    if (!S) {
      t(`Map "${I}" was not found.`);
      return;
    }
    Gr(`${Dr(S.title)}.json`, ue(S));
  }
  const Y = () => Object.values(p()).map(ue), K = (I, S) => o(ue(h(I)).systems.find((T) => T.id === String(S)) ?? null);
  function H(I, S) {
    const T = ue(h(I));
    for (const M of T.systems) {
      const L = M.objects.find((C) => C.id === String(S));
      if (L) return { systemId: M.id, object: o(L) };
    }
    return null;
  }
  const Q = (I, S) => {
    const T = ue(h(I)).systems.find((M) => M.id === String(S));
    return [...new Set((T == null ? void 0 : T.objects.flatMap((M) => M.sceneIds)) ?? [])];
  }, ce = (I, S) => {
    var T;
    return [...((T = H(I, S)) == null ? void 0 : T.object.sceneIds) ?? []];
  };
  function oe(I) {
    return Y().flatMap((S) => S.systems.flatMap((T) => T.objects.filter((M) => M.sceneIds.includes(String(I))).map((M) => ({ mapId: S.id, mapTitle: S.title, systemId: T.id, systemName: T.name, object: o(M) }))));
  }
  function pe(I) {
    return Y().flatMap((S) => S.systems.filter((T) => T.objects.some((M) => M.sceneIds.includes(String(I)))).map((T) => ({ mapId: S.id, mapTitle: S.title, system: o(T) })));
  }
  return {
    getMapStore: p,
    saveMapStore: m,
    getRawMap: h,
    createMap: A,
    updateMap: R,
    updateMapMetadata: N,
    deleteMap: B,
    duplicateMap: w,
    upsertSystem: U,
    upsertObject: k,
    savePlanetLocation: X,
    removePlanetLocation: F,
    unlinkPlanetScene: re,
    deleteObject: ae,
    moveObject: me,
    setPrimaryObject: fe,
    saveObjectPosition: be,
    setObjectVisibility: Se,
    deleteSystem: Fe,
    setCurrentSystem: Le,
    setCurrentObject: De,
    setEncounter: te,
    editSectors: _,
    upsertRoute: f,
    deleteRoute: l,
    upsertFaction: g,
    deleteFaction: E,
    hideFactionFromPlayers: P,
    saveSystemPosition: a,
    revealSystemToPlayers: V,
    hideSystemFromPlayers: O,
    revealRouteToPlayers: G,
    hideRouteFromPlayers: ee,
    notifySystemDiscovered: x,
    importMapData: j,
    exportMap: W,
    getMaps: Y,
    getSystem: K,
    getObject: H,
    getSceneIdsForSystem: Q,
    getSceneIdsForObject: ce,
    getObjectsForScene: oe,
    getSystemsForScene: pe,
    updateOpenPlanetLocations: q
  };
}
function Va(e, t) {
  return t.path.slice(1).map((n) => {
    const i = e.sectors[Me(n)];
    return [(i == null ? void 0 : i.encounterChance) ?? 0, (i == null ? void 0 : i.pauseOnEncounter) ?? !1, (i == null ? void 0 : i.macroEnabled) ?? !1, (i == null ? void 0 : i.macroUuid) ?? ""];
  });
}
function Ya(e, t, n) {
  for (let i = n + 1; i < t.path.length; i++) {
    const s = e.sectors[Me(t.path[i])];
    if (s != null && s.pauseOnEncounter && s.encounterChance > 0 && Math.random() * 100 < s.encounterChance) return i;
  }
  return 0;
}
function Ei(e, t, n, i) {
  if (!n && !i) return t.points;
  const s = (o) => wt(t.path[o], e.grid), r = [n ? s(n) : t.points[0]];
  let c = 0;
  for (const o of t.points.slice(1, -1)) {
    const d = Me(_t(o, e.grid));
    for (; c < t.path.length && Me(t.path[c]) !== d; ) c++;
    if (i && c >= i) break;
    (!n || c >= n) && r.push(o);
  }
  return r.push(i ? s(i) : t.points.at(-1)), r;
}
async function Xa(e, t, n, i, s, r = 0, c = 0) {
  const o = globalThis.fromUuid;
  for (let d = r + 1; d <= (c || t.path.length - 1); d++) {
    const p = t.path[d], m = Me(p), h = e.sectors[m];
    if (h && h.macroEnabled && h.macroUuid)
      try {
        const b = await (o == null ? void 0 : o(h.macroUuid));
        if ((b == null ? void 0 : b.documentName) !== "Macro") throw new Error("Missing Macro");
        await b.execute({ galaxyNavigation: {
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
      } catch (b) {
        console.warn("Galaxy Map | Sector macro failed", b), s(`The macro for sector ${m} could not run.`);
      }
  }
  t.hex && !c && i(`Journey complete · ${Ct(t)}`);
}
function Wa(e) {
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
  } = e, h = () => {
    var a;
    return ((a = e.getTravelShip) == null ? void 0 : a.call(e)) ?? null;
  }, b = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Set(), R = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map(), $ = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), J = /* @__PURE__ */ new Map();
  function N(a, x, j, W, Y) {
    const K = t(a);
    if (!K) return null;
    const H = ue(K);
    if (Y) {
      const ce = H.currentLocation.encounter;
      if ((ce == null ? void 0 : ce.requestId) !== Y.requestId || ce.step !== Y.step || H.currentLocation.systemId !== x) return null;
      H.currentSystemId = x || ce.origin, H.currentLocation = { systemId: H.currentSystemId, objectId: x ? ce.origin : "" };
    }
    const Q = Ms(H, x, j, W);
    return Q ? { ...Q, map: H } : null;
  }
  function B(a, x, j) {
    const W = (Y) => j && Y.status === "undiscovered" ? "???" : Y.name;
    return {
      travelScope: x ? "object" : "system",
      systemId: x,
      fromSystemId: x || a.from.id,
      toSystemId: x || a.to.id,
      fromObjectId: x ? a.from.id : "",
      toObjectId: x ? a.to.id : "",
      fromName: W(a.from),
      toName: W(a.to)
    };
  }
  function w(a, x) {
    const j = a.owner.routes.find((W) => xs(W, a.from.id, a.to.id) && (!x || W.visibility === "players"));
    return j ? { routeId: j.id } : { strategy: "direct", profileId: "default" };
  }
  function U(a, x, j, W) {
    const Y = N(a, x, j, !0);
    if (!Y)
      return o("The origin or travel destination is unavailable."), null;
    if (!p())
      return o("A GM must be online to approve player travel."), null;
    const K = W ?? w(Y, !0);
    let H = "No route is available to that destination.";
    const Q = vt(Y.owner, Y.from, Y.to, K, {
      ...Y,
      onUnavailable: (pe) => {
        H = pe;
      }
    });
    if (!Q)
      return o(H), null;
    const ce = Jt(h(), Q);
    if (ce)
      return o(ce), null;
    const oe = {
      action: "travel-request",
      requestId: Oe("travel"),
      mapId: a,
      ...B(Y, x, !0),
      requesterId: game.user.id,
      course: K,
      quote: ht(Q)
    };
    return game.socket.emit($e, oe), c(`Travel request sent: ${oe.fromName} to ${oe.toName}.`), oe;
  }
  function k(a, x, j) {
    return U(a, "", x, j);
  }
  function v(a, x, j, W) {
    return U(a, x, j, W);
  }
  function y(a, x) {
    var H, Q;
    if (!x) return;
    D.set(a, x);
    const j = (H = R.get(a)) == null ? void 0 : H.root;
    if (!j) return;
    const W = j.querySelector("[data-travel-progress-count]"), Y = j.querySelector("[data-travel-progress-pending]"), K = j.querySelector("[data-travel-progress-bar]");
    W && (W.textContent = `${x.acceptedCount} of ${x.requiredApprovals} approvals`), Y && (Y.textContent = (Q = x.pendingNames) != null && Q.length ? `Waiting for: ${x.pendingNames.join(", ")}` : "All votes received"), K && (K.style.width = `${Math.min(100, x.acceptedCount / Math.max(1, x.requiredApprovals) * 100)}%`);
  }
  function q(a) {
    var Q, ce, oe, pe, I, S;
    if (!(a != null && a.requestId) || a.requesterId === ((Q = game.user) == null ? void 0 : Q.id) || !((oe = a.voterIds) != null && oe.includes((ce = game.user) == null ? void 0 : ce.id)) || A.has(a.requestId)) return;
    A.add(a.requestId);
    let x = !1, j = !1, W = null;
    const Y = (T) => {
      if (x) return;
      x = !0;
      const M = {
        action: "travel-vote",
        requestId: a.requestId,
        mapId: a.mapId,
        userId: game.user.id,
        userName: game.user.name,
        accepted: T
      };
      game.socket.emit($e, M), V(M);
    }, K = ys(h(), {
      fuel: (m() ? (pe = b.get(a.requestId)) == null ? void 0 : pe.fullFuel : null) ?? a.fuel,
      fuelLabel: a.fuelLabel
    }), H = ((I = Tn.find((T) => T.value === a.approvalMode)) == null ? void 0 : I.label) ?? "Unanimous agreement";
    W = new Dialog({
      title: "Travel Request",
      content: `<section class="gmf-travel-request">
        <p><strong>${Te(a.requesterName)}</strong> wants to travel on <strong>${Te(a.mapTitle)}</strong>.</p>
        <p>${Te(a.fromName)} &rarr; ${Te(a.toName)}</p>
        <p class="gmf-travel-request__meta">${Te((m() ? (S = b.get(a.requestId)) == null ? void 0 : S.fullEstimate : null) ?? a.estimate)}
          ${a.systemId && a.hex ? " · Uses saved orbit positions" : ""}
          ${a.hex ? m() ? " · GM calculation" : " · Known sectors" : ""}</p>
        ${K ? `<p class="gmf-travel-request__meta">${Te(K)}</p>` : ""}
        <p class="gmf-travel-request__mode"><i class="fa-solid fa-users"></i> ${Te(H)}</p>
        <div class="gmf-travel-progress" data-travel-progress aria-live="polite">
          <div class="gmf-travel-progress__bar"><span data-travel-progress-bar></span></div>
          <strong data-travel-progress-count>Waiting for vote status…</strong><span data-travel-progress-pending></span>
        </div></section>`,
      render: (T) => {
        const M = fs(T), L = R.get(a.requestId);
        L && (L.root = M), y(a.requestId, D.get(a.requestId));
      },
      buttons: {
        accept: { icon: '<i class="fa-solid fa-check"></i>', label: "Accept", callback: () => Y(!0) },
        decline: { icon: '<i class="fa-solid fa-xmark"></i>', label: "Decline", callback: () => Y(!1) }
      },
      default: "accept",
      close: () => {
        R.delete(a.requestId), j || Y(!1);
      }
    }, { classes: ["galaxy-map", "gmf-crud-dialog"], width: 420, height: Math.max(320, Math.min(440, window.innerHeight - 80)) }), R.set(a.requestId, { root: null, resolve: () => {
      j = !0, x = !0, W == null || W.close();
    } }), W.render(!0);
  }
  const X = (a) => {
    var x;
    return !!(a != null && a.coordinatorId && a.coordinatorId === ((x = p()) == null ? void 0 : x.id));
  };
  function F(a) {
    const x = li(a);
    return {
      action: "travel-progress",
      requestId: a.requestId,
      mapId: a.mapId,
      requesterId: a.requesterId,
      approvalMode: a.approvalMode,
      acceptedCount: x.acceptedCount,
      declinedCount: x.declinedCount,
      requiredApprovals: x.required,
      participantCount: a.participantCount,
      pendingNames: x.pendingIds.map((j) => {
        var W;
        return ((W = a.voterNames) == null ? void 0 : W[j]) || "Navigator";
      }),
      coordinatorId: game.user.id
    };
  }
  function re(a) {
    const x = F(a);
    return y(a.requestId, x), game.socket.emit($e, x), x;
  }
  function ae(a) {
    var j, W, Y;
    if (!(a != null && a.requestId) || !X(a)) return;
    const x = D.get(a.requestId);
    if (y(a.requestId, a), a.requesterId === ((j = game.user) == null ? void 0 : j.id) && (!x || x.acceptedCount !== a.acceptedCount || x.declinedCount !== a.declinedCount)) {
      const K = (W = a.pendingNames) != null && W.length ? ` Waiting for ${a.pendingNames.join(", ")}.` : "";
      (Y = ui.notifications) == null || Y.info(`Travel vote: ${a.acceptedCount}/${a.requiredApprovals} approvals.${K}`);
    }
  }
  function me(a) {
    return !a || typeof a != "object" || a.routeId !== void 0 && (typeof a.routeId != "string" || a.routeId.length > 200) || a.profileId !== void 0 && (typeof a.profileId != "string" || a.profileId.length > 80) || a.strategy !== void 0 && !["direct", "shortest", "fuel", "fastest"].includes(a.strategy) ? null : { routeId: a.routeId, profileId: a.profileId, strategy: a.strategy, waypoints: a.waypoints };
  }
  function fe(a, x, j, W, Y, K) {
    const H = N(a, x, j, Y, K);
    if (!H || !W.routeId && !H.owner.navigation.grid.enabled) return null;
    const Q = vt(H.owner, H.from, H.to, W, H);
    if (!Q) return null;
    const ce = x ? H.owner.objects : void 0, oe = Y && Q.hex ? vt(H.owner, H.from, H.to, W, {
      objects: ce,
      approvedPath: W.routeId ? void 0 : Q.path
    }) : Q;
    if (!oe || oe.path.length !== Q.path.length || oe.path.some((T, M) => T.q !== Q.path[M].q || T.r !== Q.path[M].r)) return null;
    const pe = H.owner.navigation, I = JSON.stringify([
      H.from.id,
      H.from.visibility,
      H.to.visibility,
      H.to.primaryObjectId,
      H.map.travelApprovalMode,
      ht(Q),
      ht(oe),
      oe.hex ? Ze(pe.grid) : "",
      oe.points,
      Va(pe, oe)
    ]), S = JSON.stringify([Ze(pe.grid), oe.path.map(Me), oe.points]);
    return K && (K.itinerary !== S || !oe.path[K.step]) ? null : { scope: H, publicQuote: Q, actual: oe, navigation: pe, snapshot: I, itinerary: S };
  }
  function be(a, x, j) {
    return a.actual.fuel - fn(a.scope.owner, a.actual, x, j);
  }
  function Se(a, x, j, W) {
    const Y = h(), K = be(a, x, j);
    if (!gs(Y, K)) return null;
    const H = Jt(Y, { fuel: K, fuelLabel: a.actual.fuelLabel }), Q = W && (j || a.publicQuote.fuel !== a.actual.fuel);
    return { gmReason: H, reason: Q ? `${Y.name} does not have enough fuel for this trip.` : H };
  }
  function Fe(a) {
    if (!m() || typeof (a == null ? void 0 : a.requestId) != "string" || !a.requestId || a.requestId.length > 80 || b.has(a.requestId) || $.has(a.requestId)) return null;
    const x = d().find((Ie) => Ie.id === a.requesterId && !Ie.isGM);
    if (!x || typeof a.mapId != "string") return null;
    const j = a.travelScope === "object" ? a.systemId : "";
    if (a.travelScope === "object" && (typeof j != "string" || !j)) return null;
    const W = j ? a.toObjectId : a.toSystemId, Y = j ? a.fromObjectId : a.fromSystemId, K = me(a.course), H = K && fe(a.mapId, j, W, K, !0), Q = _.has(a.mapId) || [...b.values()].some((Ie) => Ie.mapId === a.mapId), ce = H && H.scope.from.id === Y && ht(H.publicQuote) !== a.quote;
    if (Q || !H || H.scope.from.id !== Y || ce)
      return P(
        { requestId: a.requestId, mapId: a.mapId },
        { reason: Q ? "Another journey is already pending on this map." : ce ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." }
      ), null;
    const oe = Se(H, K, 0, !0);
    if (oe)
      return P({ requestId: a.requestId, mapId: a.mapId }, oe), null;
    const { scope: pe, publicQuote: I, actual: S, snapshot: T } = H, M = gr(d(), x.id, p(), pe.map.travelApprovalMode), L = {
      action: "travel-ballot",
      requestId: a.requestId,
      mapId: pe.map.id,
      mapTitle: pe.map.title,
      ...B(pe, j, !0),
      requesterId: x.id,
      requesterName: x.name,
      coordinatorId: game.user.id,
      estimate: Ct(I),
      fullEstimate: Ct(S),
      hex: S.hex,
      fuel: I.fuel,
      fullFuel: S.fuel,
      fuelLabel: I.fuelLabel,
      ...M,
      accepted: /* @__PURE__ */ new Set(),
      declined: /* @__PURE__ */ new Set(),
      course: K,
      snapshot: T,
      player: !0,
      timeoutId: globalThis.setTimeout(() => {
        const Ie = b.get(a.requestId);
        Ie && P(Ie, { reason: "Travel request timed out." });
      }, Lr)
    };
    b.set(L.requestId, L), re(L);
    const { fullEstimate: C, fullFuel: Z, snapshot: z, timeoutId: ne, accepted: le, declined: ve, course: ge, ...Ee } = L;
    return Ee;
  }
  function te(a) {
    var H;
    const x = ue(t(a.mapId)), j = a.travelScope === "object", W = j ? x.systems.find((Q) => Q.id === a.systemId) : null, Y = j ? W == null ? void 0 : W.objects.find((Q) => Q.id === a.fromObjectId) : x.systems.find((Q) => Q.id === a.fromSystemId), K = j ? W == null ? void 0 : W.objects.find((Q) => Q.id === a.toObjectId) : x.systems.find((Q) => Q.id === a.toSystemId);
    if (!(!Y || !K) && !((a.stopping || a.resuming) && (!Array.isArray(a.points) || a.points.length < 2 || !a.points.every((Q) => Number.isFinite(Q == null ? void 0 : Q.x) && Number.isFinite(Q == null ? void 0 : Q.y))))) {
      try {
        (H = e.onAnimation) == null || H.call(e, a);
      } catch (Q) {
        console.warn("Galaxy Map | Immersive animation failed", Q);
      }
      s(a.mapId).forEach((Q) => {
        var oe;
        const ce = r(Q);
        if (ce) {
          if (j) {
            if (Q.activeSystemId !== W.id) return;
            Q.selectedObjectId = K.id;
          } else {
            if (Q.activeSystemId) return;
            Q.selectedSystemId = K.id;
          }
          Q.selectedRouteId = null, !(Q.playerMode && (x.visibility !== "players" || j && W.visibility !== "players" || (j ? [Y, K].some((pe) => Ot(W, pe) !== "players") : [Y, K].some((pe) => pe.visibility !== "players")))) && ((oe = Q._animateShipTravel) == null || oe.call(
            Q,
            a.resuming ? a.points[0] : Y,
            a.stopping ? a.points.at(-1) : K,
            ce,
            a.points
          ));
        }
      });
    }
  }
  function Le(a) {
    var x, j;
    !X(a) || a.coordinatorId === ((x = game.user) == null ? void 0 : x.id) || typeof a.mapId != "string" || typeof a.requestId != "string" || J.get(a.mapId) === a.requestId || (J.set(a.mapId, a.requestId), te(a), (j = e.onTravelCue) == null || j.call(e, a, "depart"));
  }
  function De(a) {
    var x, j;
    !X(a) || a.coordinatorId === ((x = game.user) == null ? void 0 : x.id) || !J.has(a.mapId) || J.get(a.mapId) !== a.requestId || (J.delete(a.mapId), (j = e.onTravelCue) == null || j.call(e, a, a.stopping ? "encounter" : "arrive"));
  }
  function f(a) {
    var x;
    b.delete(a.requestId), a.timeoutId && globalThis.clearTimeout(a.timeoutId), A.delete(a.requestId), (x = R.get(a.requestId)) == null || x.resolve(), R.delete(a.requestId), D.delete(a.requestId);
  }
  async function l(a) {
    var Q, ce, oe, pe, I;
    const x = a.systemId || "", j = x ? a.toObjectId : a.toSystemId, W = () => fe(a.mapId, x, j, a.course, a.player, a.resume), Y = W();
    if (_.has(a.mapId) || $.has(a.requestId) || !Y || Y.snapshot !== a.snapshot) {
      P(a, { reason: "That route changed or is no longer available. Choose a route and try again." });
      return;
    }
    const K = ((Q = a.resume) == null ? void 0 : Q.step) ?? 0, H = Se(Y, a.course, K, a.player);
    if (H) {
      P(a, H);
      return;
    }
    _.add(a.mapId), $.add(a.requestId), f(a);
    try {
      const S = Ya(Y.navigation, Y.actual, K), T = {
        resuming: !!K,
        stopping: !!S,
        action: "travel-animation",
        requestId: a.requestId,
        mapId: a.mapId,
        ...B(Y.scope, x, a.player),
        coordinatorId: game.user.id,
        routeId: a.course.routeId,
        points: Ei(Y.navigation, Y.actual, K, S)
      }, M = a.player ? Y.publicQuote : (ce = fe(a.mapId, x, j, a.course, !0, a.resume)) == null ? void 0 : ce.publicQuote, L = M && M.path.length === Y.actual.path.length && M.path.every((ge, Ee) => Me(ge) === Me(Y.actual.path[Ee]));
      L && game.socket.emit($e, {
        ...T,
        ...B(Y.scope, x, !0),
        points: Ei(Y.navigation, M, K, S)
      }), te(T), (oe = e.onTravelCue) == null || oe.call(e, T, "depart"), await new Promise((ge) => globalThis.setTimeout(ge, Yt));
      const C = W();
      if (!C || C.snapshot !== a.snapshot || !m()) {
        const ge = C && ht(Y.publicQuote) !== ht(C.publicQuote);
        P(a, { reason: ge ? "The travel estimate changed. Review it and try again." : "That route is no longer available. Choose a route and try again." });
        return;
      }
      const Z = Se(C, a.course, K, a.player);
      if (Z) {
        P(a, Z);
        return;
      }
      const z = ((pe = a.resume) == null ? void 0 : pe.requestId) ?? a.requestId, ne = C.scope.from.id, le = C.actual.path[S];
      if (!(S ? await e.setEncounter(a.mapId, x, {
        ...le,
        ...wt(le, C.navigation.grid),
        origin: ne,
        destination: j,
        step: S,
        requestId: z,
        course: a.course,
        player: a.player,
        itinerary: C.itinerary
      }) : a.travelScope === "object" ? await i(a.mapId, x, j) : await n(a.mapId, j))) throw new Error("Could not save the party location");
      await g(C, a.course, K, S), (I = e.onTravelCue) == null || I.call(e, T, S ? "encounter" : "arrive"), L && game.socket.emit($e, {
        action: "travel-result",
        mapId: T.mapId,
        requestId: T.requestId,
        systemId: x,
        coordinatorId: game.user.id,
        stopping: !!S
      }), a.player && game.socket.emit($e, { ...T, points: void 0, action: "travel-approved" }), c(S ? "Encounter! Travel paused. Choose Continue travel when ready." : `Arrived at ${a.toName}.`), await Xa(C.navigation, C.actual, {
        mapId: a.mapId,
        systemId: x,
        requestId: z,
        origin: ne,
        destination: j
      }, c, o, K, S);
    } catch (S) {
      console.error("Galaxy Map | Travel failed", S), P(a, { reason: "Travel could not be completed." });
    } finally {
      _.delete(a.mapId);
    }
  }
  async function g(a, x, j, W) {
    var Q;
    const { scope: Y, actual: K } = a, H = (W ? fn(Y.owner, K, x, W) : K.fuel) - fn(Y.owner, K, x, j);
    try {
      await ((Q = e.spendTravelFuel) == null ? void 0 : Q.call(e, H));
    } catch (ce) {
      console.error("Galaxy Map | Fuel could not be deducted", ce), o("The party arrived, but the ship's fuel could not be updated. Adjust it in HoloDock.");
    }
  }
  function E(a) {
    if (!m()) return o("The primary GM can continue travel.");
    if (_.has(a)) return o("The current travel step is still running.");
    const x = ue(t(a) ?? {}), { systemId: j, encounter: W } = x.currentLocation;
    if (!W) return;
    const Y = me(W.course), K = Y && fe(a, j, W.destination, Y, W.player, W);
    return K ? l({
      mapId: a,
      requestId: Oe("travel"),
      ...B(K.scope, j, W.player),
      course: Y,
      snapshot: K.snapshot,
      player: W.player,
      resume: W
    }) : o("The course changed or is blocked. Restore it or set a new party location.");
  }
  function u(a, x, j, W) {
    if (!m()) {
      o("The primary GM coordinates travel on this map.");
      return;
    }
    if (_.has(a) || [...b.values()].some((Q) => Q.mapId === a)) {
      o("Another journey is already pending on this map.");
      return;
    }
    const Y = N(a, x, j, !1);
    if (!Y) {
      o("The origin or travel destination is unavailable.");
      return;
    }
    const K = W ?? w(Y, !1), H = fe(a, x, j, K, !1);
    if (!H) {
      o("No available course to that destination.");
      return;
    }
    return l({
      mapId: a,
      requestId: Oe("travel"),
      ...B(Y, x, !1),
      course: K,
      snapshot: H.snapshot,
      player: !1
    });
  }
  function P(a, { voterName: x = "", reason: j = "", gmReason: W = "" } = {}) {
    f(a);
    const Y = j || `${x || "A participant"} declined the request.`, K = {
      action: "travel-declined",
      requestId: a.requestId,
      mapId: a.mapId,
      fromName: a.fromName,
      toName: a.toName,
      voterName: x,
      reason: Y,
      coordinatorId: game.user.id
    };
    a.player !== !1 && game.socket.emit($e, K), c(`Travel cancelled: ${W || Y}`);
  }
  function V(a) {
    if (!m() || !(a != null && a.requestId)) return;
    const x = b.get(a.requestId);
    if (!x || !x.voterIds.includes(a.userId) || x.accepted.has(a.userId) || x.declined.has(a.userId)) return;
    a.accepted ? x.accepted.add(a.userId) : x.declined.add(a.userId);
    const j = li(x);
    re(x), j.outcome === "approved" ? l(x) : j.outcome === "declined" && P(x, {
      voterName: a.userName,
      reason: x.approvalMode === "unanimous" ? `${a.userName || "A participant"} declined the unanimous request.` : "The remaining votes cannot reach a majority."
    });
  }
  function O(a) {
    var x;
    J.get(a.mapId) === a.requestId && J.delete(a.mapId), a.requestId && A.delete(a.requestId), (x = R.get(a.requestId)) == null || x.resolve(), R.delete(a.requestId), D.delete(a.requestId);
  }
  function G(a) {
    var x, j;
    !X(a) || a.coordinatorId === ((x = game.user) == null ? void 0 : x.id) || (O(a), (j = ui.notifications) == null || j.info(a.stopping ? "Encounter! Travel paused." : `Travel approved: ${a.fromName} to ${a.toName}.`));
  }
  function ee(a) {
    var x, j;
    !X(a) || a.coordinatorId === ((x = game.user) == null ? void 0 : x.id) || (O(a), (j = ui.notifications) == null || j.warn(`Travel cancelled: ${a.reason || `${a.voterName || "A participant"} declined.`}`));
  }
  return {
    isTravelling: (a) => _.has(a),
    requestTravelToSystem: k,
    requestTravelToObject: v,
    initiateGMTravel: u,
    continueTravel: E,
    promptForTravelRequest: q,
    isPrimaryGMMessage: X,
    handleTravelProgress: ae,
    trackTravelRequest: Fe,
    handleTravelAnimation: Le,
    handleTravelResult: De,
    handleTravelVote: V,
    handleTravelApproved: G,
    handleTravelDeclined: ee
  };
}
function Ja(e) {
  return `
    <div class="gmf-texture-guide" data-texture-guide data-shape="${Te(e)}">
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
const ut = /* @__PURE__ */ new Map();
let xe = null, gt = null;
function Pi(e) {
  return foundry.utils.deepClone(e);
}
function Ke(e) {
  var t;
  (t = ui.notifications) == null || t.error(`[Galaxy Map] ${e}`);
}
function ft(e) {
  var t;
  (t = ui.notifications) == null || t.info(`[Galaxy Map] ${e}`);
}
function jn(e = "change galaxy maps") {
  var t;
  return (t = game.user) != null && t.isGM ? !0 : (Ke(`Only a GM can ${e}.`), !1);
}
function Ls() {
  return game.users.filter((e) => e.active);
}
function ks() {
  return Ls().filter((e) => e.isGM).sort((e, t) => String(e.id).localeCompare(String(t.id)))[0] ?? null;
}
function _s() {
  var e, t;
  return !!((e = game.user) != null && e.isGM && ((t = ks()) == null ? void 0 : t.id) === game.user.id);
}
const {
  getMapStore: Ti,
  saveMapStore: Li,
  getRawMap: mt,
  createMap: qs,
  updateMap: Za,
  updateMapMetadata: Cs,
  deleteMap: As,
  duplicateMap: $s,
  upsertSystem: Os,
  upsertObject: Fs,
  savePlanetLocation: Rs,
  removePlanetLocation: js,
  unlinkPlanetScene: Ns,
  deleteObject: Nn,
  moveObject: Ka,
  setPrimaryObject: Qa,
  saveObjectPosition: Ds,
  setObjectVisibility: Gs,
  deleteSystem: Dn,
  setCurrentSystem: Gn,
  setCurrentObject: zn,
  setEncounter: eo,
  editSectors: to,
  upsertRoute: zs,
  deleteRoute: Bn,
  upsertFaction: Bs,
  deleteFaction: Hn,
  hideFactionFromPlayers: Hs,
  saveSystemPosition: Us,
  revealSystemToPlayers: Vs,
  hideSystemFromPlayers: Un,
  revealRouteToPlayers: Ys,
  hideRouteFromPlayers: Vn,
  importMapData: Xs,
  exportMap: Yn,
  getMaps: Mt,
  getSystem: no,
  getObject: io,
  getSceneIdsForSystem: so,
  getSceneIdsForObject: ro,
  getObjectsForScene: ao,
  getSystemsForScene: oo,
  updateOpenPlanetLocations: co
} = Ua({ notifyError: Ke, notifyInfo: ft, requireGM: jn, refreshOpenApps: St, closeOpenMap: Io, getOpenMapViews: At });
function Ws(e) {
  var n;
  const t = Js(e);
  return ((n = t == null ? void 0 : t.closest) == null ? void 0 : n.call(t, ".window-app, .application, .app")) ?? t;
}
function lo(e) {
  return e.map((t) => {
    var s, r;
    const n = Ws(t);
    if (!n) return null;
    const i = Number.parseInt(((r = (s = globalThis.getComputedStyle) == null ? void 0 : s.call(globalThis, n)) == null ? void 0 : r.zIndex) ?? "", 10);
    return { app: t, zIndex: n.style.zIndex || (Number.isFinite(i) ? String(i) : "") };
  }).filter(Boolean);
}
function pn(e) {
  for (const t of e) {
    const n = Ws(t.app);
    !(n != null && n.isConnected) || !t.zIndex || (n.style.zIndex = t.zIndex);
  }
}
async function St(e = null) {
  var r;
  It.refresh(e);
  const t = [...ut.entries()].filter(([c, o]) => (o == null ? void 0 : o.rendered) && (!e || c === e)).map(([, c]) => c);
  xe != null && xe.rendered && (!e || xe.mapId === e) && t.push(xe);
  const n = [Ye != null && Ye.rendered ? Ye : null, ...t].filter(Boolean), i = lo(n), s = n.map((c) => Promise.resolve(c.render({ force: !0 })));
  pn(i), await Promise.allSettled(s), pn(i), (r = globalThis.requestAnimationFrame) == null || r.call(globalThis, () => pn(i));
}
function At(e) {
  const t = [...ut.values()];
  return xe && t.push(xe), t.filter((n) => (n == null ? void 0 : n.rendered) && n.mapId === e);
}
function Js(e) {
  return e.element ?? null;
}
const {
  isTravelling: uo,
  requestTravelToSystem: Xn,
  requestTravelToObject: Wn,
  initiateGMTravel: Zs,
  continueTravel: Ks,
  promptForTravelRequest: ki,
  isPrimaryGMMessage: fo,
  handleTravelProgress: mo,
  trackTravelRequest: po,
  handleTravelAnimation: ho,
  handleTravelResult: go,
  handleTravelVote: yo,
  handleTravelApproved: bo,
  handleTravelDeclined: vo
} = Wa({
  onAnimation: (e) => It.travel(e),
  onTravelCue: (e, t) => {
    var i;
    const n = e.systemId || "";
    (e.coordinatorId === ((i = game.user) == null ? void 0 : i.id) || It.isViewing(e.mapId, n) || At(e.mapId).some((s) => s.rendered && (s.activeSystemId || "") === n)) && Be(t);
  },
  getRawMap: mt,
  setCurrentSystem: Gn,
  setCurrentObject: zn,
  setEncounter: eo,
  getOpenMapViews: At,
  getAppHtml: Js,
  getTravelShip: Rn,
  spendTravelFuel: oa,
  notifyInfo: ft,
  notifyError: Ke,
  getActiveUsers: Ls,
  getPrimaryGM: ks,
  isPrimaryGM: _s
});
function So() {
  const e = Mt().find(({ id: t, currentLocation: n }) => (n == null ? void 0 : n.encounter) || uo(t));
  return e ? { mapId: e.id, title: e.title } : null;
}
function Io(e) {
  const t = ut.get(e);
  t && t.close(), (xe == null ? void 0 : xe.mapId) === e && xe.close();
}
function Qe(e, t = {}) {
  var o;
  const n = mt(e);
  if (!n)
    return Ke(`Map "${e}" was not found.`), null;
  const i = !((o = game.user) != null && o.isGM) || t.playerMode === !0;
  if (i && n.visibility !== "players" && !t.broadcast)
    return Ke("That galaxy map is not visible to players."), null;
  const s = i ? `player:${e}` : e, r = i && (xe == null ? void 0 : xe.mapId) === e ? xe : ut.get(s);
  if (r != null && r.rendered)
    return r.bringToFront(), r;
  const c = new To({ mapId: e, playerMode: i });
  return i ? xe = c : ut.set(s, c), c.render({ force: !0 }), c;
}
async function wo(e, t, n = {}) {
  var s;
  if (!e || !t) return !1;
  const i = Qe(e, {
    playerMode: n.playerMode ?? !((s = game.user) != null && s.isGM),
    broadcast: n.broadcast === !0
  });
  return i != null && i.focusSystem ? i.focusSystem(t, n) : !1;
}
async function Qs(e, t = {}, n = {}) {
  var c, o;
  const i = String(t.systemId || ""), s = String(t.objectId || "");
  if (!e || !i) return !1;
  const r = Qe(e, { playerMode: n.playerMode ?? !((c = game.user) != null && c.isGM), broadcast: n.broadcast === !0 });
  return r ? s && r.focusLocation ? r.focusLocation(i, s, n) : (o = r.focusSystem) == null ? void 0 : o.call(r, i, n) : !1;
}
function xo(e, t = "") {
  var i;
  let n = !1;
  for (const s of At(e))
    n = ((i = s.clearSystemFocus) == null ? void 0 : i.call(s, t)) || n;
  return n;
}
function Jn() {
  return jn("open the map manager") ? (Ye || (Ye = new Eo()), Ye.render({ force: !0 }), Ye) : null;
}
function Zn() {
  const e = er();
  return e.length ? e.length === 1 ? Qe(e[0].id, { playerMode: !0 }) : (gt || (gt = new Po()), gt.render({ force: !0 }), gt) : (ft("No galaxy map is currently visible to players."), null);
}
function er() {
  return Mt().filter((e) => e.visibility === "players").sort((e, t) => e.title.localeCompare(t.title));
}
function Mo() {
  var t;
  const e = Mt().sort((n, i) => n.title.localeCompare(i.title));
  return (t = game.user) != null && t.isGM ? e.length === 1 ? Qe(e[0].id) : Jn() : Zn();
}
function tr(e) {
  if (jn("broadcast galaxy maps")) {
    if (!mt(e)) {
      Ke(`Map "${e}" was not found.`);
      return;
    }
    game.socket.emit($e, { action: "open", mapId: e }), ft("Map broadcast sent to players.");
  }
}
const Eo = Br({
  templateRoot: Re,
  getMaps: Mt,
  prepareMapForManager: Oa,
  getRawMap: mt,
  importMapData: Xs,
  exportMap: Yn,
  duplicateMap: $s,
  deleteMap: As,
  createMap: qs,
  deleteSystem: Dn,
  deleteObject: Nn,
  deleteRoute: Bn,
  deleteFaction: Hn,
  openMap: Qe,
  showMapToPlayers: tr,
  hideSystemFromPlayers: Un,
  hideRouteFromPlayers: Vn,
  hideFactionFromPlayers: Hs,
  notifyError: Ke,
  clearManagerApp: (e) => {
    Ye === e && (Ye = null);
  }
}), Po = za({
  templateRoot: Re,
  getVisibleMaps: er,
  openMap: Qe,
  clearChooser: (e) => {
    gt === e && (gt = null);
  }
}), It = fr({
  getRawMap: mt,
  getMaps: Mt,
  openMap: Qe,
  focusLocation: Qs,
  notifyError: Ke,
  initiateGMTravel: Zs,
  continueTravel: Ks,
  requestTravelToObject: Wn,
  requestTravelToSystem: Xn,
  closeDetails: async (e) => {
    for (const t of At(e)) t.planetSystemId && await t.close();
  }
}), To = Ga({
  immersive: It,
  templateRoot: Re,
  getRawMap: mt,
  prepareMapForDisplay: $a,
  upsertSystem: Os,
  upsertObject: Fs,
  upsertRoute: zs,
  editSectors: to,
  upsertFaction: Bs,
  updateMapMetadata: Cs,
  deleteFaction: Hn,
  getTextureGuideMarkup: Ja,
  activateObjectEditorControls: Ha,
  revealSystemToPlayers: Vs,
  revealRouteToPlayers: Ys,
  hideSystemFromPlayers: Un,
  setObjectVisibility: Gs,
  hideRouteFromPlayers: Vn,
  deleteSystem: Dn,
  deleteObject: Nn,
  deleteRoute: Bn,
  setCurrentSystem: Gn,
  setCurrentObject: zn,
  requestTravelToSystem: Xn,
  requestTravelToObject: Wn,
  initiateGMTravel: Zs,
  continueTravel: Ks,
  exportMap: Yn,
  notifyInfo: ft,
  notifyError: Ke,
  saveSystemPosition: Us,
  saveObjectPosition: Ds,
  savePlanetLocation: Rs,
  removePlanetLocation: js,
  unlinkPlanetScene: Ns,
  clearMapView: (e) => {
    e.playerMode && xe === e && (xe = null);
    for (const [t, n] of ut.entries())
      n === e && ut.delete(t);
  }
});
function Lo() {
  const e = game.modules.get("holosuite-core"), t = e != null && e.active ? e.api : null;
  return t != null && t.registerApp ? (t.registerApp({
    brandingInApp: !0,
    id: ye,
    title: "Galaxy Map",
    icon: "fa-solid fa-route",
    premium: !1,
    description: "Open cinematic campaign maps and navigation charts.",
    open: () => {
      var n;
      return (n = game.user) != null && n.isGM ? Jn() : Zn();
    }
  }), !0) : !1;
}
Hooks.once("init", async () => {
  cr(), game.settings.register(ye, _i, {
    name: "Enable Factions",
    hint: "Show faction controls, ratings, and territories on galaxy maps. Turning this off keeps existing faction data.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    requiresReload: !0,
    onChange: () => St()
  });
  for (const e of ["reputation", "prominence"]) {
    const { setting: t, title: n, icon: i, labelsSetting: s, percentagesSetting: r } = xt[e];
    for (const [c, o, d] of [[s, "Labels", !0], [r, "Percentages", !1]])
      game.settings.register(ye, c, {
        name: `Show ${n} ${o}`,
        hint: d ? `Show the named rating in the ${n} tab.` : `Show a bar and numeric percentage in the ${n} tab.`,
        scope: "world",
        config: Ve(),
        type: Boolean,
        default: d,
        onChange: () => St()
      });
    game.settings.register(ye, t, {
      scope: "world",
      config: !1,
      type: Object,
      default: { ratings: us(e) },
      onChange: () => St()
    }), Ve() && game.settings.registerMenu(ye, `faction${n}`, {
      name: `Faction ${n}`,
      label: `Edit ${n} Ratings`,
      hint: `Rename, add, or remove the ${e} ratings available on galaxy maps in this world.`,
      icon: i,
      type: Ba(Re, e),
      restricted: !0
    });
  }
  game.settings.register(ye, zt, {
    onChange: () => It.refresh(),
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(ye, Bt, {
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(ye, hn, {
    scope: "world",
    config: !1,
    type: Boolean,
    default: !1
  }), Handlebars.registerHelper("gmfEq", (e, t) => e === t), Handlebars.registerHelper("gmfJson", (e) => JSON.stringify(e, null, 2)), Handlebars.registerHelper("gmfPercent", (e) => `${Number(e).toFixed(3)}%`), Handlebars.registerHelper("gmfFallback", (e, t) => e || t), Hooks.on("renderDialog", (e, t) => {
    var s, r;
    const n = fs(t), i = ((s = n == null ? void 0 : n.closest) == null ? void 0 : s.call(n, ".window-app, .application, .app")) ?? n;
    (r = i == null ? void 0 : i.classList) != null && r.contains("galaxy-map") && Nr(e, t);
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
  It.install(), game.galaxyMap = {
    openMap: Qe,
    focusSystem: wo,
    focusLocation: Qs,
    clearSystemFocus: xo,
    openMapManager: Jn,
    openGalaxyMapFromSceneControls: Mo,
    openPlayerMapChooser: Zn,
    createMap: qs,
    getMaps: Mt,
    getSystem: no,
    getObject: io,
    getSceneIdsForSystem: so,
    getSystemsForScene: oo,
    getSceneIdsForObject: ro,
    getObjectsForScene: ao,
    showMapToPlayers: tr,
    updateMap: Za,
    updateMapMetadata: Cs,
    deleteMap: As,
    duplicateMap: $s,
    upsertSystem: Os,
    deleteSystem: Dn,
    upsertObject: Fs,
    deleteObject: Nn,
    moveObject: Ka,
    setPrimaryObject: Qa,
    upsertRoute: zs,
    deleteRoute: Bn,
    upsertFaction: Bs,
    deleteFaction: Hn,
    saveSystemPosition: Us,
    saveObjectPosition: Ds,
    savePlanetLocation: Rs,
    removePlanetLocation: js,
    unlinkPlanetScene: Ns,
    setCurrentSystem: Gn,
    setCurrentObject: zn,
    revealSystemToPlayers: Vs,
    revealRouteToPlayers: Ys,
    hideSystemFromPlayers: Un,
    setObjectVisibility: Gs,
    hideRouteFromPlayers: Vn,
    hideFactionFromPlayers: Hs,
    requestTravelToSystem: Xn,
    requestTravelToObject: Wn,
    getTripInProgress: So,
    importMapData: Xs,
    exportMap: Yn
  };
  const e = game.modules.get(ye);
  if (e && (e.api = game.galaxyMap), Lo(), Hooks.on("holodock.travelShipChanged", () => St()), _s()) {
    const t = Ti();
    try {
      await lr(Object.values(t));
    } catch (i) {
      console.warn("Galaxy Map | Could not migrate navigation sounds", i);
    }
    if (Object.values(t).some((i) => Number((i == null ? void 0 : i.schemaVersion) || 1) < it)) {
      const i = Pi(game.settings.get(ye, Bt) ?? {});
      Object.keys(i).length || await game.settings.set(ye, Bt, t);
      const s = Object.fromEntries(Object.entries(t).map(([r, c]) => [r, ue(c)]));
      await Li(s), ft('Your galaxy maps were updated to the new format. Everything from the old single map is now inside a system called "System 1", and a backup of the old data was kept.');
    }
    if (!game.settings.get(ye, hn)) {
      const i = Pi(game.settings.get(ye, Bt) ?? {}), s = Ti();
      let r = 0;
      for (const [c, o] of Object.entries(i)) {
        if (!s[c]) continue;
        const d = ue(s[c]);
        for (const p of (o == null ? void 0 : o.systems) ?? []) {
          const m = is(p == null ? void 0 : p.planetLocations);
          if (!m.length) continue;
          const h = d.systems.flatMap((b) => b.objects).find((b) => b.id === p.id || b.id === `${p.id}-object`);
          !h || h.planetLocations.length || (h.planetLocations = m.filter((b) => h.sceneIds.includes(b.sceneId)), r += h.planetLocations.length);
        }
        s[c] = ue(d);
      }
      r && (await Li(s), ft(`Restored ${r} surface location${r === 1 ? "" : "s"} that went missing in an earlier update.`)), await game.settings.set(ye, hn, !0);
    }
  }
  game.socket.on($e, (t = {}) => {
    var n, i, s, r, c;
    if (t.action === "travel-request") {
      const o = po(t);
      o && (game.socket.emit($e, o), ki(o));
      return;
    }
    if (t.action === "travel-ballot") {
      fo(t) && t.coordinatorId !== ((n = game.user) == null ? void 0 : n.id) && ki(t);
      return;
    }
    if (t.action === "travel-vote") {
      yo(t);
      return;
    }
    if (t.action === "travel-progress") {
      mo(t);
      return;
    }
    if (t.action === "travel-approved") {
      bo(t);
      return;
    }
    if (t.action === "travel-declined") {
      vo(t);
      return;
    }
    if (t.action === "travel-animation") {
      ho(t);
      return;
    }
    if (t.action === "travel-result") {
      go(t);
      return;
    }
    if (t.action === "planet-locations") {
      co(t.mapId, t.systemId, t.objectId);
      return;
    }
    if (t.action === "refresh") {
      (i = game.user) != null && i.isGM ? St(t.mapId) : (xe == null ? void 0 : xe.mapId) === t.mapId && xe.render({ force: !0 });
      return;
    }
    if (!((s = game.user) != null && s.isGM) && (t.action === "open" && t.mapId && (xe == null || xe.close(), Qe(t.mapId, { playerMode: !0, broadcast: !0 })), t.action === "notify")) {
      const o = t.playCue === !0 ? mt(t.mapId) : null;
      (o == null ? void 0 : o.visibility) === "players" && ((r = o.systems) != null && r.some((d) => d.id === t.systemId && d.visibility === "players")) && Be("revealSystem"), (c = ui.notifications) == null || c.info(t.message || "New system discovered."), (xe == null ? void 0 : xe.mapId) === t.mapId && xe.render({ force: !0 });
    }
  }), console.log(`${ye} | Ready. API available at game.galaxyMap.`);
});
export {
  xs as A,
  Yr as B,
  Ms as C,
  Fi as D,
  Vr as E,
  Et as G,
  Yt as T,
  Ve as a,
  la as b,
  da as c,
  ms as d,
  Bi as e,
  Vt as f,
  _o as g,
  Ct as h,
  ys as i,
  We as j,
  Rn as k,
  Ze as l,
  sn as m,
  Me as n,
  wr as o,
  nn as p,
  gn as q,
  Ue as r,
  _n as s,
  Be as t,
  $a as u,
  _a as v,
  Fa as w,
  Ra as x,
  ht as y,
  vt as z
};
