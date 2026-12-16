import { G as Ht, u as ee, p as At, i as oe, d as Kt, h as ie, b as se, T as Bt, t as ne, r as ae, q as re, f as le, o as ce, g as he, k as de, m as ue, n as pe, l as fe, c as me, e as ge, a as Ct, j as wt, D as Mt } from "./main-CmcDlImV.js";
import { l as ft, d as pt, m as Gt, A as Et, g as Xt, i as ye, L as _e, C as Tt, c as be, h as Wt, s as we, o as Me, v as ve, f as jt, b as Nt, F as zt, a as Pe, D as Ee, p as Se, k as xe, w as W, j as dt, G as Te, x as De, y as ke, q as Ie, z as Le, I as Re, u as Oe, S as Ae, e as Ce, M as lt, T as rt, Q as Yt, t as Ut, V as tt, R as je, n as Ne, P as ze, B as Ye, W as Ue, r as Ze } from "./planet-renderer-Csx0Lpwv.js";
function mt(e = Ht) {
  return {
    aspect: e,
    world: ({ x: t, y: o, elevation: s = 0 }) => ({ x: (t - 50) * e, y: s, z: o - 50 }),
    chart: ({ x: t, z: o }) => ({ x: t / e + 50, y: o + 50 })
  };
}
function vt(e, t, o, s) {
  const i = e.layout.positions(t, o, s), n = /* @__PURE__ */ new Map();
  for (const [h, a] of i) {
    const r = e.byId.get(h), c = e.layout.attachments.get(h), y = c && n.get(c.attachment.centerId), d = r.obscured ? 0 : r.elevation;
    if (!c || !y) n.set(h, { ...a, elevation: d });
    else {
      const w = i.get(c.attachment.centerId);
      n.set(h, qt(y, a.x - w.x, a.y - w.y, r.inclination));
    }
  }
  return n;
}
function gt(e) {
  return (e.kind === "star" ? 4.2 : e.kind === "moon" ? 1.65 : 2.85) * e.scale3d;
}
function Fe(e, t, o) {
  const s = mt(o);
  return e.markers.map((i) => ({
    ...s.world(t.get(i.id)),
    radius: i.obscured ? 2 : e.systemId ? gt(i) * (i.iconStyle === "ringed" ? 1.7 : 1) : 2 * i.scale3d
  }));
}
function qt(e, t, o, s) {
  const i = s * Math.PI / 180;
  return {
    x: e.x + t,
    y: e.y + o * Math.cos(i),
    elevation: (e.elevation ?? 0) + o * Math.sin(i)
  };
}
function St(e, t, o, s) {
  const i = [e, ...t, o], n = [0];
  for (let r = 1; r < i.length; r++) n.push(n[r - 1] + Math.hypot(
    (i[r].x - i[r - 1].x) * s,
    i[r].y - i[r - 1].y
  ));
  const h = n.at(-1), a = e.elevation ?? 0;
  return i.map((r, c) => ({
    ...r,
    elevation: a + ((o.elevation ?? 0) - a) * (h ? n[c] / h : c / (i.length - 1))
  }));
}
function Vt(e) {
  return e.map((t, o) => [t, e[(o + 1) % e.length]]);
}
const He = (e) => Math.round(e.x * 1e6) + "," + Math.round(e.y * 1e6);
function Ke(e) {
  const t = [], o = new Map(e.map.factions.map((n) => [n.id, n])), s = /* @__PURE__ */ new Map(), i = e.owner.navigation;
  for (const n of Object.keys(i.sectors)) {
    const h = i.sectors[n].factionId;
    o.has(h) && At(n) && s.set(n, h);
  }
  for (const [n, h] of s) {
    const a = [n];
    s.delete(n);
    const r = [], c = /* @__PURE__ */ new Map();
    for (; a.length; ) {
      const _ = At(a.pop());
      for (const m of oe(_)) {
        const f = Kt(m);
        s.get(f) === h && (s.delete(f), a.push(f));
      }
      const u = ie(_, e.grid);
      r.push(u);
      for (const m of Vt(u)) {
        const f = m.map(He).sort().join("/");
        c.delete(f) || c.set(f, m);
      }
    }
    const { name: y, color: d } = o.get(h), w = e.environment.thickness / 2, E = [...c.values()], x = E.reduce((_, [u]) => u.y < _.y ? u : _, E[0][0]);
    t.push({ name: y, color: d, caps: r, edges: E, bottom: -w, top: w, label: { ...x, elevation: w } });
  }
  return t;
}
function Be(e, t) {
  const o = e.markers.map((i) => ({ ...i, ...t.get(i.id) }));
  return se(o, e.map.factions, { cluster: !e.systemId }).map((i) => {
    const n = i.hull.map(([c, y]) => ({ x: c, y })), h = new Set(i.members.map(([c, y]) => c + "," + y));
    let a = 1 / 0, r = -1 / 0;
    for (const c of o) {
      if (c.obscured || c.factionId !== i.id) continue;
      const y = Math.min(100, Math.max(0, c.x)) + "," + Math.min(100, Math.max(0, c.y));
      if (!h.has(y)) continue;
      const d = Math.max(e.environment.thickness / 2, e.systemId ? gt(c) * 1.1 : 0);
      a = Math.min(a, c.elevation - d), r = Math.max(r, c.elevation + d);
    }
    return {
      name: i.name,
      color: i.color,
      caps: [n],
      edges: Vt(n),
      bottom: a,
      top: r,
      label: { x: i.labelX, y: i.labelY, elevation: r }
    };
  });
}
function Ge(e) {
  const t = new ft(new pt(), new Gt({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.055,
    side: Xt,
    depthWrite: !1,
    blending: Et,
    forceSinglePass: !0
  })), o = new ye(new pt(), new _e({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.41,
    depthWrite: !1,
    blending: Et
  }));
  e.add(t, o);
  let s = null, i = 0, n = [], h = [];
  function a(c, y) {
    let d = c.geometry;
    if (!d.attributes.position || d.attributes.position.count < y) {
      d.dispose(), d = c.geometry = new pt();
      const _ = Math.max(128, 2 ** Math.ceil(Math.log2(y || 1)));
      for (const u of ["position", "color"]) d.setAttribute(
        u,
        new be(new Float32Array(_ * 3), 3).setUsage(Wt)
      );
    }
    d.setDrawRange(0, y), c.frustumCulled = !1;
    const { position: w, color: E } = d.attributes;
    w.needsUpdate = E.needsUpdate = !0;
    let x = 0;
    return (_, u, m) => {
      w.setXYZ(x, (_.x - 50) * i, u, _.y - 50), E.setXYZ(x++, m.r, m.g, m.b);
    };
  }
  function r(c, y, d, w, E) {
    if (t.visible = o.visible = w && !!c.map.factions.length, !t.visible) return;
    const x = ee(c.owner.navigation, c.map.factions);
    if (c === s && i === d && (x || !E)) return;
    s = c, i = d, n = x ? Ke(c) : Be(c, y);
    let _ = 0, u = 0;
    for (const P of n) {
      for (const S of P.caps) _ += (S.length - 2) * 6;
      _ += P.edges.length * 6, u += P.edges.length * 6;
    }
    const m = a(t, _), f = a(o, u), p = mt(d);
    h = [];
    for (const { caps: P, edges: S, bottom: g, top: b, color: R } of n) {
      const T = new Tt(R), N = T.clone().multiplyScalar(0.14);
      for (const M of P) for (let l = 1; l < M.length - 1; l++)
        m(M[0], b, T), m(M[l], b, T), m(M[l + 1], b, T), m(M[0], g, T), m(M[l + 1], g, T), m(M[l], g, T);
      for (const [M, l] of S)
        m(M, g, T), m(l, g, T), m(M, b, T), m(l, g, T), m(l, b, T), m(M, b, T), f(M, b, T), f(l, b, T), f(M, g, T), f(l, g, T), f(M, b, N), f(M, g, N), h.push(p.world({ ...M, elevation: g }), p.world({ ...M, elevation: b }));
    }
  }
  return {
    update: r,
    get bounds() {
      return t.visible ? h : [];
    },
    get labels() {
      return t.visible ? n : [];
    },
    dispose() {
      for (const c of [t, o])
        c.geometry.dispose(), c.material.dispose(), e.remove(c);
    }
  };
}
function Xe(e) {
  const t = {
    panorama: { value: null },
    brightness: { value: 1 },
    viewAspect: { value: 1 },
    bundled: { value: !1 }
  }, o = new we({
    uniforms: t,
    depthTest: !1,
    depthWrite: !1,
    vertexShader: `
      varying vec2 screen;
      void main() {
        screen = position.xy;
        gl_Position = vec4(screen, 1., 1.);
      }`,
    fragmentShader: `
      uniform bool bundled;
      uniform sampler2D panorama;
      uniform float brightness, viewAspect;
      varying vec2 screen;
      void main() {
        vec3 ray = normalize(vec3(screen * vec2(viewAspect, 1.) * (bundled ? .82 : .383864), -1.));
        vec3 direction = ray * mat3(viewMatrix);
        if (bundled) direction.yz = mat2(.8660254,.5,-.5,.8660254)*direction.yz;
        vec2 uv = vec2(atan(direction.z, direction.x) * 0.15915494 + .5,
                       asin(clamp(direction.y, -1., 1.)) * 0.31830989 + .5);
        vec3 space = texture2D(panorama, uv).rgb;
        gl_FragColor = vec4(space * brightness, 1.);
        #include <colorspace_fragment>
      }`
  }), s = new ft(new Me(2, 2), o);
  return s.frustumCulled = !1, s.renderOrder = -100, e.add(s), {
    update(i, n, h, a) {
      t.bundled.value = a, s.visible = !!i, t.panorama.value = i ?? null, t.brightness.value = n, t.viewAspect.value = h;
    },
    dispose() {
      s.geometry.dispose(), o.dispose();
    }
  };
}
function J(e, t, o) {
  const s = document.createElement("button");
  s.type = "button", s.title = s.ariaLabel = t;
  const i = {
    "↑ Galaxy": "arrow-left",
    Focus: "crosshairs",
    Follow: "satellite",
    Holographic: "wave-square",
    Realistic: "globe",
    "2D editor": "pen-to-square",
    "2D map": "map",
    "Exit 3D": "right-from-bracket",
    "Explore system": "shuttle-space",
    "Surface & landing sites": "location-dot",
    Travel: "rocket",
    "Request travel": "rocket",
    "Zoom in": "plus",
    "Zoom out": "minus"
  };
  if (i[t]) {
    const n = document.createElement("i");
    n.className = "fa-solid fa-" + i[t], n.ariaHidden = "true", s.append(n);
  }
  return ["Zoom in", "Zoom out", "Exit 3D"].includes(t) || H(s, t === "↑ Galaxy" ? "Galaxy" : t, "span"), s.onclick = o, e.append(s), s;
}
function H(e, t, o = "p") {
  const s = document.createElement(o);
  return s.textContent = t, e.append(s), s;
}
function xt(e, t, o, s, i) {
  const n = document.createElement("select");
  n.ariaLabel = t;
  for (const [h, a] of o) n.add(new Option(a, h));
  return n.value = s, n.onchange = () => i(n.value), e.append(n), n;
}
function We(e, t) {
  let o = {}, s = [];
  function i() {
    o = {}, s = [];
  }
  function n(h, a, r) {
    s = [];
    const { map: c, systemId: y } = a, d = ne(c, y, r, c.playerMode);
    if (!d) return i();
    const { owner: w, from: E, to: x } = d, _ = w.navigation, u = a.routes.filter((p) => ae(p, E.id, x.id)).map((p) => [p.id, p.type + " · " + p.fromName + " → " + p.toName]);
    if (!u.length)
      return H(h, "No saved route."), i();
    u.some(([p]) => p === o.routeId) || (o.routeId = u[0][0]);
    const m = document.createElement("section");
    h.append(m);
    function f() {
      m.replaceChildren(), u.length > 1 && xt(m, "Route", u, o.routeId, (P) => {
        o.routeId = P, f();
      });
      const p = re(w, E, x, o, d);
      if (s = (p == null ? void 0 : p.points) ?? [], t(), !p) {
        H(m, "Check the selected ship and look for blocked sectors.");
        return;
      }
      H(m, le(p)), y && p.hex && H(m, "Estimates use saved orbit positions."), c.playerMode && p.hex && H(m, "Estimate uses known sectors.");
      for (const P of new Set(p.path.slice(1).map(Kt))) {
        const S = _.sectors[P];
        if (!S) continue;
        const g = [
          S.name,
          S.description,
          S.fuelMultiplier !== 1 && "fuel ×" + S.fuelMultiplier,
          S.timeMultiplier !== 1 && "time ×" + S.timeMultiplier,
          S.extraFuel && "+" + S.extraFuel + " fuel",
          S.extraHours && "+" + S.extraHours + " h",
          S.encounterChance && S.encounterChance + "% encounter"
        ].filter(Boolean);
        g.length && H(m, g.join(" · "));
      }
      J(m, c.playerMode ? "Request travel" : "Travel", () => {
        const P = structuredClone(o);
        c.playerMode ? y ? e.requestTravelToObject(c.id, y, r, P) : e.requestTravelToSystem(c.id, r, P) : e.initiateGMTravel(c.id, y, r, P);
      });
    }
    f();
  }
  return { show: n, reset: i, get preview() {
    return s;
  } };
}
function qe(e, t, o) {
  const s = [0];
  for (let i = 1; i < e.length; i++) s.push(s[i - 1] + Math.hypot(
    (e[i].x - e[i - 1].x) * t,
    e[i].y - e[i - 1].y
  ));
  return (i) => {
    const n = (i - o) / Bt;
    if (n >= 1) return null;
    const h = s.at(-1);
    if (!h && e[0].elevation != null && e.at(-1).elevation != null) {
      const w = e[0].elevation;
      return { ...e[0], elevation: w + Math.max(0, n) * (e.at(-1).elevation - w) };
    }
    const a = Math.max(0, n) * h, r = s.findIndex((w) => w > a);
    if (r < 1) return e[0];
    const c = (a - s[r - 1]) / (s[r] - s[r - 1]), y = e[r - 1].elevation, d = e[r].elevation;
    return { ...y != null && d != null ? { elevation: y + (d - y) * c } : {}, x: e[r - 1].x + (e[r].x - e[r - 1].x) * c, y: e[r - 1].y + (e[r].y - e[r - 1].y) * c };
  };
}
function Ve(e, t, o, s, i, n, h, a, r, c) {
  function y(d, w, E, x = 1) {
    e.beginPath();
    let _ = !1;
    for (const u of d) {
      const m = i(u);
      if (m.z > 1 || m.z < -1) {
        _ = !1;
        continue;
      }
      _ ? e.lineTo(m.x, m.y) : e.moveTo(m.x, m.y), _ = !0;
    }
    e.lineWidth = x, e.strokeStyle = w, e.globalAlpha = E, e.stroke();
  }
  if (e.save(), n.Labels) for (const d of r) {
    const w = i(d.label);
    w.z < -1 || w.z > 1 || (e.fillStyle = d.color, e.font = "600 11px Segoe UI", e.textAlign = "center", e.fillText(d.name, w.x, w.y - 7, 150));
  }
  if (n.Orbits) for (const d of t.guides) {
    const w = o.get(d.centerId), E = ce(d.radius, s);
    for (const x of d.profiles)
      y(Array.from({ length: 97 }, (_, u) => {
        const m = E.y * Math.sin(u * Math.PI / 48);
        return qt(w, E.x * Math.cos(u * Math.PI / 48), m, x);
      }), a, 0.34);
  }
  if (n.Routes) {
    for (const E of t.routes) {
      const x = o.get(E.from.id), _ = o.get(E.to.id), u = E.bends, m = { dangerous: "#ff667d", restricted: "#ffd166", smuggler: "#bb8aff", safe: "#62ffb6" }[E.type] || a;
      y(St(x, u, _, s), m, 0.62, 1.5);
    }
    const d = o.get(t.current), w = o.get(c);
    h.length && d && w && y(St(d, h.slice(1, -1), w, s), "#ffd166", 0.95, 2.4);
  }
  e.restore();
}
function Qe(e, t, o, s) {
  t && (e.emissive.set(o), e.emissiveIntensity = 0.12), !(!t && !s) && (e.customProgramCacheKey = () => t ? "gmf-stellar" : "gmf-limb", e.onBeforeCompile = (i) => {
    const n = t ? "outgoingLight = totalEmissiveRadiance + diffuseColor.rgb * (1.22 - .52 * limb);" : "outgoingLight += vec3(.16,.47,.86) * (pow(limb, 3.) * .45 + pow(limb, 9.));";
    i.fragmentShader = i.fragmentShader.replace("#include <opaque_fragment>", `
      float limb = 1. - saturate(dot(normal, normalize(vViewPosition)));
      ${n}
      #include <opaque_fragment>`);
  });
}
function Je(e) {
  const t = new Gt({ color: e, side: Xt, transparent: !0, depthWrite: !1, forceSinglePass: !0 });
  return t.onBeforeCompile = (o) => {
    o.vertexShader = `varying float radial;
` + o.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
 radial = (length(position.xy)-1.19)/.5;`
    ), o.fragmentShader = `varying float radial;
` + o.fragmentShader.replace("#include <opaque_fragment>", `
      float band = .38 + .13*cos(radial*56.) + .09*sin(radial*127.);
      float gap = smoothstep(.018,.035,abs(radial-.72));
      diffuseColor.a *= band * gap * smoothstep(0.,.12,radial) * (1.-smoothstep(.88,1.,radial));
      #include <opaque_fragment>`);
  }, t;
}
function $e() {
  const e = [], t = [];
  function o(i, n) {
    var r, c;
    const h = i.attributes.position, a = new Tt(n);
    for (let y = 0; y < (((r = i.index) == null ? void 0 : r.count) ?? h.count); y++) {
      const d = ((c = i.index) == null ? void 0 : c.getX(y)) ?? y;
      e.push(h.getX(d), h.getY(d), h.getZ(d)), t.push(a.r, a.g, a.b);
    }
    i.dispose();
  }
  o(new ve(0.68, 0.085, 8, 48).rotateX(Math.PI / 2), "#a2b3c6"), o(new jt(0.21, 0.17, 1.25, 8), "#74889d");
  for (const i of [-1, 1])
    o(new Nt(0.52, 0.09, 0.11).translate(i * 0.43, 0, 0), "#eef2ff"), o(new Nt(0.36, 0.055, 0.86).translate(i * 0.93, 0, 0), "#389fbf"), o(new jt(0.235, 0.235, 0.09, 8).translate(0, i * 0.46, 0), "#50eeff");
  const s = new pt();
  return s.setAttribute("position", new zt(e, 3)), s.setAttribute("color", new zt(t, 3)), s.computeVertexNormals(), s;
}
function to(e, t) {
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function h() {
    var u;
    const _ = /* @__PURE__ */ new Map();
    for (const [m, { mesh: f, key: p }] of i)
      f.material.transparent || (_.has(p) || _.set(p, []), _.get(p).push(m));
    for (const [m, f] of n)
      ((u = _.get(m)) == null ? void 0 : u.length) !== f.count && (e.remove(f), f.dispose(), n.delete(m));
    for (const [m, f] of _) {
      const p = i.get(f[0]).mesh;
      if (f.length > 1 && !n.has(m)) {
        const P = new Re(p.geometry, p.material, f.length);
        P.instanceMatrix.setUsage(Wt), n.set(m, P), e.add(P);
      }
      f.forEach((P, S) => {
        const g = i.get(P).mesh;
        g.visible = f.length === 1, g.userData.index = S;
      });
    }
  }
  const a = /* @__PURE__ */ new Map(), r = new Pe(14477823, 2.1), c = new Ee(16775143, 2.65);
  c.position.set(-2, 4, 3);
  const y = Array.from({ length: 3 }, () => new Se(16777215, 0, 85, 2));
  e.add(r, c, ...y);
  const d = [];
  function w(_, u) {
    const m = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
    d.length = 0;
    for (const p of _ != null && _.systemId ? _.markers : []) {
      if (p.obscured) continue;
      const P = p.kind === "star", S = he(p);
      if (P && d.length < y.length && (y[d.length].color.set((S == null ? void 0 : S.color) || p.iconColor || "#ffe2a4"), d.push(p.id)), !S || ["other", "anomaly"].includes(p.kind) && S.preset === "ice") continue;
      const g = p.kind === "station" && S.preset === "ice" && S.shape === "sphere", { shape: b, texture: R, color: T, preset: N } = g ? { ...S, shape: "station", texture: null, color: "#ffffff" } : S, M = u ? "holographic" : S.finish, l = JSON.stringify([b, R, T, N, M, P, p.kind, p.iconStyle, u]);
      m.add(p.id), f.add(l);
      const k = i.get(p.id);
      if (p.iconStyle === "ringed" && f.add(u ? "ring-holo" : "ring"), (k == null ? void 0 : k.key) === l) continue;
      k && e.remove(k.group);
      const L = new Te();
      if (o.has(b) || o.set(b, g ? $e() : De(b, !0)), !s.has(l)) {
        const Y = ke(b, M);
        g && (Y.vertexColors = !0), Y.isMeshStandardMaterial && N !== "black-hole" && Qe(Y, P, T, b === "sphere" && p.kind !== "moon"), s.set(l, Y);
      }
      const D = new ft(o.get(b), s.get(l));
      if (D.rotation.y = 0.5, L.add(D), p.iconStyle === "ringed") {
        o.has("ring") || o.set("ring", new Ie(1.19, 1.69, 128));
        const Y = u ? "ring-holo" : "ring";
        s.has(Y) || s.set(Y, Je(u ? t : "#eee1cb"));
        const j = new ft(o.get("ring"), s.get(Y));
        j.rotation.x = -Math.PI / 2, L.add(j);
      }
      const I = P && N !== "black-hole" ? "sun" : N;
      if (I === "sun" || I === "black-hole") {
        a.has(I) || a.set(I, Le(I));
        const Y = a.get(I).sprite.clone();
        I === "sun" && (Y.material.blending = Et, Y.position.set(0, 0, 0)), L.add(Y);
      }
      e.add(L), i.set(p.id, { group: L, key: l, path: R || "", color: u ? t : T, mesh: D });
    }
    for (const [p, P] of i) m.has(p) || (e.remove(P.group), i.delete(p));
    for (const [p, P] of s) f.has(p) || (P.dispose(), s.delete(p));
    return h(), y.forEach((p, P) => {
      p.intensity = d[P] ? 330 : 0;
    }), [...i.values()].map((p) => p.path);
  }
  function E(_, u, m, f, p, P, S, g) {
    let b = !1;
    S.clear(), f.updateMatrixWorld();
    const R = new W(), T = new xe(), N = p * 0.5 * f.projectionMatrix.elements[5];
    for (const M of _.markers) {
      const l = i.get(M.id);
      if (!l) continue;
      const { group: k, mesh: L, path: D, color: I } = l;
      k.position.copy(m(u.get(M.id)));
      const Y = -R.copy(k.position).applyMatrix4(f.matrixWorldInverse).z, j = N / Math.max(0.01, Y), $ = Math.max(7 / j, gt(M));
      if (k.scale.setScalar($), k.rotation.z = dt.degToRad(M.axialTilt), L.rotation.y = 0.5 + dt.degToRad(g * 1e-3 * M.rotationSpeed % 360), M.rotationSpeed && Y > 0) {
        R.applyMatrix4(f.projectionMatrix);
        const O = 2 * $ * j / p;
        Math.abs(R.x) <= 1 + O * f.projectionMatrix.elements[0] / f.projectionMatrix.elements[5] && Math.abs(R.y) <= 1 + O && (b = !0);
      }
      S.set(M.id, $ * j);
      const U = n.get(l.key);
      U && (k.updateMatrix(), L.updateMatrix(), U.setMatrixAt(L.userData.index, T.multiplyMatrices(k.matrix, L.matrix)));
      const et = L.material, G = P(D) ?? null;
      et.map !== G && (et.map = G, et.needsUpdate = !0), et.color.set(G ? "#ffffff" : I);
    }
    for (const M of n.values())
      M.instanceMatrix.needsUpdate = !0, M.computeBoundingSphere();
    return d.forEach((M, l) => y[l].position.copy(m(u.get(M)))), b;
  }
  function x() {
    n.forEach((_) => _.dispose()), o.forEach((_) => _.dispose()), s.forEach((_) => _.dispose()), a.forEach((_) => {
      _ == null || _.texture.dispose(), _ == null || _.material.dispose();
    }), y.forEach((_) => _.dispose());
  }
  return { sync: w, update: E, dispose: x };
}
function eo(e, t) {
  const o = /* @__PURE__ */ new Map();
  function s(i) {
    var h;
    const n = new Set(i.filter(Boolean));
    for (const [a, r] of o) n.has(a) || (r.image.onload = r.image.onerror = null, (h = r.texture) == null || h.dispose(), o.delete(a));
    for (const a of n) if (!o.has(a)) {
      const r = new Image(), c = { image: r };
      o.set(a, c), r.crossOrigin = "anonymous", r.onload = () => {
        if (o.get(a) !== c) return;
        const y = Math.min(1, t / Math.max(r.width, r.height));
        let d = r;
        y < 1 && (d = document.createElement("canvas"), d.width = Math.max(1, Math.round(r.width * y)), d.height = Math.max(1, Math.round(r.height * y)), d.getContext("2d").drawImage(r, 0, 0, d.width, d.height)), c.texture = new Oe(d), c.texture.colorSpace = Ae, c.texture.needsUpdate = !0, e();
      }, r.src = a;
    }
  }
  return { sync: s, get: (i) => {
    var n;
    return (n = o.get(i)) == null ? void 0 : n.texture;
  }, dispose: () => s([]) };
}
function oo(e, t, o, s = !1) {
  var _;
  if (!e || o && e.visibility !== "players") return null;
  const i = de(e, { playerMode: o, factionsDisabled: s }), n = t && i.systems.find((u) => u.id === t);
  if (t && (!n || n.obscured)) return null;
  const h = n || i, a = n ? ue(n, i, o) : i.systems, r = n ? pe(n, a, o) : i.routes;
  fe(r, h, n ? a : void 0, o);
  for (const u of r) u.bends = u.waypoints;
  const c = me(a, new Set(a.filter((u) => u.obscured).map((u) => u.id))), y = h.navigation.grid, d = new Map(a.map((u) => [u.id, u])), w = c.rings.map((u) => ({ ...u, profiles: /* @__PURE__ */ new Set() })), E = new Map(w.map((u) => [JSON.stringify([u.centerId, u.id]), u.profiles])), x = /* @__PURE__ */ new Set();
  for (const [u, { attachment: m, orbit: f }] of c.attachments) {
    (m.period > 0 || x.has(m.centerId)) && x.add(u);
    const { inclination: p } = d.get(u);
    (_ = E.get(JSON.stringify([m.centerId, f.id]))) == null || _.add(p);
  }
  for (const { profiles: u } of w) u.size || u.add(0);
  return {
    owner: h,
    map: i,
    markers: a,
    byId: d,
    guides: w,
    moving: x,
    routes: r,
    layout: c,
    systemId: t,
    grid: y,
    environment: ge(i, n),
    aspect: (u) => y.enabled ? y.aspect : u || Ht,
    current: n ? i.currentSystemId === t ? i.currentLocation.objectId : "" : i.currentSystemId
  };
}
const Zt = { type: "change" }, Dt = { type: "start" }, Qt = { type: "end" }, ut = new je(), Ft = new Ne(), io = Math.cos(70 * dt.DEG2RAD), F = new W(), V = 2 * Math.PI, C = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, Pt = 1e-6;
class so extends Ce {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, o = null) {
    super(t, o), this.state = C.NONE, this.target = new W(), this.cursor = new W(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: lt.ROTATE, MIDDLE: lt.DOLLY, RIGHT: lt.PAN }, this.touches = { ONE: rt.ROTATE, TWO: rt.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new W(), this._lastQuaternion = new Yt(), this._lastTargetPosition = new W(), this._quat = new Yt().setFromUnitVectors(t.up, new W(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new Ut(), this._sphericalDelta = new Ut(), this._scale = 1, this._panOffset = new W(), this._rotateStart = new tt(), this._rotateEnd = new tt(), this._rotateDelta = new tt(), this._panStart = new tt(), this._panEnd = new tt(), this._panDelta = new tt(), this._dollyStart = new tt(), this._dollyEnd = new tt(), this._dollyDelta = new tt(), this._dollyDirection = new W(), this._mouse = new tt(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = ao.bind(this), this._onPointerDown = no.bind(this), this._onPointerUp = ro.bind(this), this._onContextMenu = mo.bind(this), this._onMouseWheel = ho.bind(this), this._onKeyDown = uo.bind(this), this._onTouchStart = po.bind(this), this._onTouchMove = fo.bind(this), this._onMouseDown = lo.bind(this), this._onMouseMove = co.bind(this), this._interceptControlDown = go.bind(this), this._interceptControlUp = yo.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
  }
  /**
   * Defines the visual representation of the cursor.
   *
   * @type {('auto'|'grab')}
   * @default 'auto'
   */
  set cursorStyle(t) {
    this._cursorStyle = t, t === "grab" ? this.domElement.style.cursor = "grab" : this.domElement.style.cursor = "auto";
  }
  get cursorStyle() {
    return this._cursorStyle;
  }
  connect(t) {
    super.connect(t), this.domElement.addEventListener("pointerdown", this._onPointerDown), this.domElement.addEventListener("pointercancel", this._onPointerUp), this.domElement.addEventListener("contextmenu", this._onContextMenu), this.domElement.addEventListener("wheel", this._onMouseWheel, { passive: !1 }), this.domElement.getRootNode().addEventListener("keydown", this._interceptControlDown, { passive: !0, capture: !0 }), this.domElement.style.touchAction = "none";
  }
  disconnect() {
    this.domElement.removeEventListener("pointerdown", this._onPointerDown), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.domElement.removeEventListener("pointercancel", this._onPointerUp), this.domElement.removeEventListener("wheel", this._onMouseWheel), this.domElement.removeEventListener("contextmenu", this._onContextMenu), this.stopListenToKeyEvents(), this.domElement.getRootNode().removeEventListener("keydown", this._interceptControlDown, { capture: !0 }), this.domElement.style.touchAction = "";
  }
  dispose() {
    this.disconnect();
  }
  /**
   * Get the current vertical rotation, in radians.
   *
   * @return {number} The current vertical rotation, in radians.
   */
  getPolarAngle() {
    return this._spherical.phi;
  }
  /**
   * Get the current horizontal rotation, in radians.
   *
   * @return {number} The current horizontal rotation, in radians.
   */
  getAzimuthalAngle() {
    return this._spherical.theta;
  }
  /**
   * Returns the distance from the camera to the target.
   *
   * @return {number} The distance from the camera to the target.
   */
  getDistance() {
    return this.object.position.distanceTo(this.target);
  }
  /**
   * Adds key event listeners to the given DOM element.
   * `window` is a recommended argument for using this method.
   *
   * @param {HTMLElement} domElement - The DOM element
   */
  listenToKeyEvents(t) {
    t.addEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = t;
  }
  /**
   * Removes the key event listener previously defined with `listenToKeyEvents()`.
   */
  stopListenToKeyEvents() {
    this._domElementKeyEvents !== null && (this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = null);
  }
  /**
   * Save the current state of the controls. This can later be recovered with `reset()`.
   */
  saveState() {
    this.target0.copy(this.target), this.position0.copy(this.object.position), this.zoom0 = this.object.zoom;
  }
  /**
   * Reset the controls to their state from either the last time the `saveState()`
   * was called, or the initial state.
   */
  reset() {
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(Zt), this.update(), this.state = C.NONE;
  }
  /**
   * Programmatically pan the camera.
   *
   * @param {number} deltaX - The horizontal pan amount in pixels.
   * @param {number} deltaY - The vertical pan amount in pixels.
   */
  pan(t, o) {
    this._pan(t, o), this.update();
  }
  /**
   * Programmatically dolly in (zoom in for perspective camera).
   *
   * @param {number} dollyScale - The dolly scale factor.
   */
  dollyIn(t) {
    this._dollyIn(t), this.update();
  }
  /**
   * Programmatically dolly out (zoom out for perspective camera).
   *
   * @param {number} dollyScale - The dolly scale factor.
   */
  dollyOut(t) {
    this._dollyOut(t), this.update();
  }
  /**
   * Programmatically rotate the camera left (around the vertical axis).
   *
   * @param {number} angle - The rotation angle in radians.
   */
  rotateLeft(t) {
    this._rotateLeft(t), this.update();
  }
  /**
   * Programmatically rotate the camera up (around the horizontal axis).
   *
   * @param {number} angle - The rotation angle in radians.
   */
  rotateUp(t) {
    this._rotateUp(t), this.update();
  }
  update(t = null) {
    const o = this.object.position;
    F.copy(o).sub(this.target), F.applyQuaternion(this._quat), this._spherical.setFromVector3(F), this.autoRotate && this.state === C.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let s = this.minAzimuthAngle, i = this.maxAzimuthAngle;
    isFinite(s) && isFinite(i) && (s < -Math.PI ? s += V : s > Math.PI && (s -= V), i < -Math.PI ? i += V : i > Math.PI && (i -= V), s <= i ? this._spherical.theta = Math.max(s, Math.min(i, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (s + i) / 2 ? Math.max(s, this._spherical.theta) : Math.min(i, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let n = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const h = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), n = h != this._spherical.radius;
    }
    if (F.setFromSpherical(this._spherical), F.applyQuaternion(this._quatInverse), o.copy(this.target).add(F), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let h = null;
      if (this.object.isPerspectiveCamera) {
        const a = F.length();
        h = this._clampDistance(a * this._scale);
        const r = a - h;
        this.object.position.addScaledVector(this._dollyDirection, r), this.object.updateMatrixWorld(), n = !!r;
      } else if (this.object.isOrthographicCamera) {
        const a = new W(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const r = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), n = r !== this.object.zoom;
        const c = new W(this._mouse.x, this._mouse.y, 0);
        c.unproject(this.object), this.object.position.sub(c).add(a), this.object.updateMatrixWorld(), h = F.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      h !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(h).add(this.object.position) : (ut.origin.copy(this.object.position), ut.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(ut.direction)) < io ? this.object.lookAt(this.target) : (Ft.setFromNormalAndCoplanarPoint(this.object.up, this.target), ut.intersectPlane(Ft, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const h = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), h !== this.object.zoom && (this.object.updateProjectionMatrix(), n = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, n || this._lastPosition.distanceToSquared(this.object.position) > Pt || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > Pt || this._lastTargetPosition.distanceToSquared(this.target) > Pt ? (this.dispatchEvent(Zt), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? V / 60 * this.autoRotateSpeed * t : V / 60 / 60 * this.autoRotateSpeed;
  }
  _getZoomScale(t) {
    const o = Math.abs(t * 0.01);
    return Math.pow(0.95, this.zoomSpeed * o);
  }
  _rotateLeft(t) {
    this._sphericalDelta.theta -= t;
  }
  _rotateUp(t) {
    this._sphericalDelta.phi -= t;
  }
  _panLeft(t, o) {
    F.setFromMatrixColumn(o, 0), F.multiplyScalar(-t), this._panOffset.add(F);
  }
  _panUp(t, o) {
    this.screenSpacePanning === !0 ? F.setFromMatrixColumn(o, 1) : (F.setFromMatrixColumn(o, 0), F.crossVectors(this.object.up, F)), F.multiplyScalar(t), this._panOffset.add(F);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, o) {
    const s = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const i = this.object.position;
      F.copy(i).sub(this.target);
      let n = F.length();
      n *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * n / s.clientHeight, this.object.matrix), this._panUp(2 * o * n / s.clientHeight, this.object.matrix);
    } else this.object.isOrthographicCamera ? (this._panLeft(t * (this.object.right - this.object.left) / this.object.zoom / s.clientWidth, this.object.matrix), this._panUp(o * (this.object.top - this.object.bottom) / this.object.zoom / s.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = !1);
  }
  _dollyOut(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale /= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _dollyIn(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale *= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _updateZoomParameters(t, o) {
    if (!this.zoomToCursor)
      return;
    this._performCursorZoom = !0;
    const s = this.domElement.getBoundingClientRect(), i = t - s.left, n = o - s.top, h = s.width, a = s.height;
    this._mouse.x = i / h * 2 - 1, this._mouse.y = -(n / a) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
  }
  _clampDistance(t) {
    return Math.max(this.minDistance, Math.min(this.maxDistance, t));
  }
  //
  // event callbacks - update the object state
  //
  _handleMouseDownRotate(t) {
    this._rotateStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownDolly(t) {
    this._updateZoomParameters(t.clientX, t.clientX), this._dollyStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownPan(t) {
    this._panStart.set(t.clientX, t.clientY);
  }
  _handleMouseMoveRotate(t) {
    this._rotateEnd.set(t.clientX, t.clientY), this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const o = this.domElement;
    this._rotateLeft(V * this._rotateDelta.x / o.clientHeight), this._rotateUp(V * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
  }
  _handleMouseMoveDolly(t) {
    this._dollyEnd.set(t.clientX, t.clientY), this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart), this._dollyDelta.y > 0 ? this._dollyOut(this._getZoomScale(this._dollyDelta.y)) : this._dollyDelta.y < 0 && this._dollyIn(this._getZoomScale(this._dollyDelta.y)), this._dollyStart.copy(this._dollyEnd), this.update();
  }
  _handleMouseMovePan(t) {
    this._panEnd.set(t.clientX, t.clientY), this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd), this.update();
  }
  _handleMouseWheel(t) {
    this._updateZoomParameters(t.clientX, t.clientY), t.deltaY < 0 ? this._dollyIn(this._getZoomScale(t.deltaY)) : t.deltaY > 0 && this._dollyOut(this._getZoomScale(t.deltaY)), this.update();
  }
  _handleKeyDown(t) {
    let o = !1;
    switch (t.code) {
      case this.keys.UP:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(V * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), o = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-V * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), o = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(V * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), o = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-V * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), o = !0;
        break;
    }
    o && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const o = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + o.x), i = 0.5 * (t.pageY + o.y);
      this._rotateStart.set(s, i);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const o = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + o.x), i = 0.5 * (t.pageY + o.y);
      this._panStart.set(s, i);
    }
  }
  _handleTouchStartDolly(t) {
    const o = this._getSecondPointerPosition(t), s = t.pageX - o.x, i = t.pageY - o.y, n = Math.sqrt(s * s + i * i);
    this._dollyStart.set(0, n);
  }
  _handleTouchStartDollyPan(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enablePan && this._handleTouchStartPan(t);
  }
  _handleTouchStartDollyRotate(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enableRotate && this._handleTouchStartRotate(t);
  }
  _handleTouchMoveRotate(t) {
    if (this._pointers.length == 1)
      this._rotateEnd.set(t.pageX, t.pageY);
    else {
      const s = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + s.x), n = 0.5 * (t.pageY + s.y);
      this._rotateEnd.set(i, n);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const o = this.domElement;
    this._rotateLeft(V * this._rotateDelta.x / o.clientHeight), this._rotateUp(V * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const o = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + o.x), i = 0.5 * (t.pageY + o.y);
      this._panEnd.set(s, i);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const o = this._getSecondPointerPosition(t), s = t.pageX - o.x, i = t.pageY - o.y, n = Math.sqrt(s * s + i * i);
    this._dollyEnd.set(0, n), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const h = (t.pageX + o.x) * 0.5, a = (t.pageY + o.y) * 0.5;
    this._updateZoomParameters(h, a);
  }
  _handleTouchMoveDollyPan(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enablePan && this._handleTouchMovePan(t);
  }
  _handleTouchMoveDollyRotate(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enableRotate && this._handleTouchMoveRotate(t);
  }
  // pointers
  _addPointer(t) {
    this._pointers.push(t.pointerId);
  }
  _removePointer(t) {
    delete this._pointerPositions[t.pointerId];
    for (let o = 0; o < this._pointers.length; o++)
      if (this._pointers[o] == t.pointerId) {
        this._pointers.splice(o, 1);
        return;
      }
  }
  _isTrackingPointer(t) {
    for (let o = 0; o < this._pointers.length; o++)
      if (this._pointers[o] == t.pointerId) return !0;
    return !1;
  }
  _trackPointer(t) {
    let o = this._pointerPositions[t.pointerId];
    o === void 0 && (o = new tt(), this._pointerPositions[t.pointerId] = o), o.set(t.pageX, t.pageY);
  }
  _getSecondPointerPosition(t) {
    const o = t.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[o];
  }
  //
  _customWheelEvent(t) {
    const o = t.deltaMode, s = {
      clientX: t.clientX,
      clientY: t.clientY,
      deltaY: t.deltaY
    };
    switch (o) {
      case 1:
        s.deltaY *= 16;
        break;
      case 2:
        s.deltaY *= 100;
        break;
    }
    return t.ctrlKey && !this._controlActive && (s.deltaY *= 10), s;
  }
}
function no(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function ao(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function ro(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Qt), this.state = C.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], o = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: o.x, pageY: o.y });
      break;
  }
}
function lo(e) {
  let t;
  switch (e.button) {
    case 0:
      t = this.mouseButtons.LEFT;
      break;
    case 1:
      t = this.mouseButtons.MIDDLE;
      break;
    case 2:
      t = this.mouseButtons.RIGHT;
      break;
    default:
      t = -1;
  }
  switch (t) {
    case lt.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = C.DOLLY;
      break;
    case lt.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = C.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = C.ROTATE;
      }
      break;
    case lt.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = C.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = C.PAN;
      }
      break;
    default:
      this.state = C.NONE;
  }
  this.state !== C.NONE && this.dispatchEvent(Dt);
}
function co(e) {
  switch (this.state) {
    case C.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case C.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case C.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function ho(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== C.NONE || (e.preventDefault(), this.dispatchEvent(Dt), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(Qt));
}
function uo(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function po(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case rt.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = C.TOUCH_ROTATE;
          break;
        case rt.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = C.TOUCH_PAN;
          break;
        default:
          this.state = C.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case rt.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = C.TOUCH_DOLLY_PAN;
          break;
        case rt.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = C.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = C.NONE;
      }
      break;
    default:
      this.state = C.NONE;
  }
  this.state !== C.NONE && this.dispatchEvent(Dt);
}
function fo(e) {
  switch (this._trackPointer(e), this.state) {
    case C.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case C.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case C.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case C.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = C.NONE;
  }
}
function mo(e) {
  this.enabled !== !1 && e.preventDefault();
}
function go(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function yo(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const ht = new W(0, 0.74, 1).normalize(), _o = Math.tan(21 * Math.PI / 180);
function bo(e, t) {
  const o = new ze(42, 1, 0.05, 5e4);
  let s = 1, i = 1, n = !0, h = [];
  const a = new so(o, e);
  let r, c = !1, y = 1, d = null;
  const w = () => o;
  function E() {
    c = !1, d = null, y = 1;
  }
  let x;
  a.screenSpacePanning = !0, a.minDistance = 2, a.maxDistance = 2e4, a.addEventListener("change", () => {
    c && !d && x && a.target.distanceToSquared(x) > 1e-4 && (c = !1), t();
  }), a.addEventListener("start", () => {
    n = !1, d = null;
  });
  function _(g) {
    a.enabled = !g, g ? r ?? (r = performance.now()) : r !== void 0 && (d && (d.start += performance.now() - r), r = void 0);
  }
  function u() {
    E(), n = !0;
    const g = new Ye(), b = new W();
    for (const k of h)
      g.expandByPoint(b.copy(k).addScalar(k.radius ?? 0)), g.expandByPoint(b.copy(k).subScalar(k.radius ?? 0));
    g.isEmpty() && (g.expandByPoint(b.set(50 * s, 0, 50)), g.expandByPoint(b.negate()));
    const R = g.getCenter(a.target), T = g.getSize(b).multiplyScalar(0.5), N = T.z * ht.z + T.y * ht.y, M = T.y * ht.z + T.z * ht.y, l = N + 1.35 * Math.max(11, M, T.x / i) / _o;
    o.position.copy(R).addScaledVector(ht, l), o.updateProjectionMatrix(), a.update(), t();
  }
  function m(g, b, R) {
    i = g / b, s = R, o.aspect = i, o.updateProjectionMatrix(), n && u(), t();
  }
  function f(g, b, R = !1) {
    E(), c = R, n = !1, x = new W().copy(g), d = {
      start: performance.now() - (b ? 430 : 0),
      from: a.target.clone(),
      to: x,
      distance: a.getDistance(),
      radius: Math.max(0.6, g.radius ?? 2)
    }, t();
  }
  function p(g) {
    n = !1, d = null, y = dt.clamp(y * g, 0.1, 10), t();
  }
  function P(g) {
    a.enabled && (g.preventDefault(), g.stopImmediatePropagation(), p(Math.exp(dt.clamp(g.deltaY * (g.deltaMode ? 0.05 : 16e-4), -0.45, 0.45))));
  }
  function S(g, b = !1) {
    if (!a.enabled) return !1;
    c && g && (x == null || x.copy(g));
    const R = w().position.clone().sub(a.target);
    if (d) {
      const { start: N, from: M, to: l, distance: k, radius: L } = d, D = Math.min(1, (performance.now() - N) / 420), I = 1 - (1 - D) ** 3;
      a.target.lerpVectors(M, l, I), R.setLength(k + (L * 11 - k) * I), D === 1 && (d = null);
    } else if (c && x) a.target.copy(x);
    else if (y === 1) return !1;
    const T = b || Math.abs(y - 1) < 2e-3 ? y : Math.pow(y, 0.24);
    return y /= T, R.multiplyScalar(T), w().position.copy(a.target).add(R), w().updateProjectionMatrix(), a.update(), !!d || y !== 1;
  }
  return e.addEventListener("wheel", P, { capture: !0, passive: !1 }), u(), {
    camera: w,
    home: u,
    setPaused: _,
    resize: m,
    focus: f,
    tick: S,
    zoom: p,
    cancel: E,
    get following() {
      return c;
    },
    frame(g) {
      h = g, n && u();
    },
    snapshot: () => ({ position: w().position.clone(), target: a.target.clone(), pristine: n }),
    restore(g) {
      if (E(), g.pristine) return u();
      n = !1, a.target.copy(g.target), w().position.copy(g.position), w().updateProjectionMatrix(), a.update(), t();
    },
    dispose() {
      e.removeEventListener("wheel", P, !0), a.dispose();
    }
  };
}
function wo(e, t, o) {
  if (e.beginPath(), t === "station" || t === "artificial") e.rect(-o * 0.76, -o * 0.76, o * 1.52, o * 1.52);
  else if (t === "diamond" || t === "star") {
    const s = t === "star" ? 8 : 4;
    for (let i = 0; i < s; i++) {
      const n = i * Math.PI * 2 / s, h = s === 8 && i % 2 ? o * 0.38 : o;
      e.lineTo(Math.cos(n) * h, Math.sin(n) * h);
    }
    e.closePath();
  } else e.arc(0, 0, o * 0.78, 0, Math.PI * 2);
  e.stroke(), (t === "ringed" || t === "gas-giant" || t === "black-hole") && (e.beginPath(), e.ellipse(0, 0, o * 1.24, o * 0.34, -0.32, 0, Math.PI * 2), e.stroke()), ["black-hole", "void"].includes(t) || (e.beginPath(), e.arc(0, 0, o * 0.26, 0, Math.PI * 2), e.fill());
}
function Mo(e, t, o, s, i, n, h, a, r, c) {
  var u, m;
  const y = [], d = /* @__PURE__ */ new Map(), w = t.markers.length > 150, { clientWidth: E, clientHeight: x } = e.canvas;
  e.font = "600 13px Segoe UI, sans-serif", e.textAlign = "center";
  const _ = [];
  for (const f of t.markers) {
    const { x: p, y: P, z: S, pixels: g } = s(o.get(f.id)), b = Math.max(9, a.get(f.id) ?? 16 * (f.obscured ? 1 : f.scale3d));
    if (S < -1 || S > 1 || p < -b || P < -b || p > E + b || P > x + b) continue;
    y.push({ x: p, y: P, id: f.id, radius: b + 5 });
    const R = f.id === t.current, T = i === f.id, N = c ? r : f.factionColor || r;
    if (e.save(), e.translate(p, P), a.has(f.id) && (e.globalCompositeOperation = "destination-out", e.beginPath(), e.arc(0, 0, b * 0.92, 0, Math.PI * 2), e.fill(), e.globalCompositeOperation = "source-over"), e.strokeStyle = e.fillStyle = N, e.lineWidth = 1.7, e.shadowColor = N, (!w || R || T) && (e.shadowBlur = 8), a.has(f.id) && f.displayMarkerImage && !f.obscured) {
      const k = (u = h(f.displayMarkerImage)) == null ? void 0 : u.image;
      k && e.drawImage(k, b * 0.65, -b - 6, 18, 18);
    }
    if (!a.has(f.id)) {
      const k = (m = h(f.displayMarkerImage)) == null ? void 0 : m.image;
      k ? e.drawImage(k, -b, -b, 2 * b, 2 * b) : wo(e, f.obscured ? "diamond" : f.iconStyle, b);
    }
    R && (e.strokeStyle = "#62ffb6", e.beginPath(), e.arc(0, 0, b + 4, 0, Math.PI * 2), e.stroke());
    const M = b + 10;
    if (T) {
      e.strokeStyle = e.shadowColor = "#ffd166";
      const k = Math.min(20, M * 0.48);
      e.beginPath();
      for (const L of [-1, 1]) for (const D of [-1, 1])
        e.moveTo(L * M, D * (M - k)), e.lineTo(L * M, D * M), e.lineTo(L * (M - k), D * M);
      e.stroke();
    }
    e.restore();
    const l = T ? 2 : R ? 1 : 0;
    !l && (!n || g < 1.15) || _.push({ priority: l, draw: () => {
      const k = (R ? "◆ " : "") + f.displayName, L = Math.min(85, e.measureText(k).width / 2) + 7, D = Math.max(L + 3, Math.min(E - L - 3, p)), I = [P + M + 14, P - M - 14], Y = (U) => {
        var G;
        if (U <= 12 || U >= x - 12) return !1;
        const et = Math.floor(U / 23);
        for (let O = et - 1; O <= et + 1; O++)
          if ((G = d.get(O)) != null && G.some((ot) => Math.abs(ot.x - D) < L + ot.half + 4 && Math.abs(ot.y - U) < 23)) return !1;
        return !0;
      };
      let j = I.find(Y);
      if (j === void 0 && !l) return;
      j ?? (j = Math.max(14, Math.min(x - 14, I[0])));
      const $ = Math.floor(j / 23);
      d.has($) || d.set($, []), d.get($).push({ x: D, y: j, half: L }), e.save(), e.globalAlpha = l ? 1 : Math.min(1, 0.38 + g * 0.23), e.fillStyle = "#030c17cf", e.beginPath(), e.roundRect(D - L, j - 10, L * 2, 20, 4), e.fill(), e.fillStyle = T ? "#ffd166" : R ? "#62ffb6" : "#e7faff", e.fillText(k, D, j + 4, 170), e.restore();
    } });
  }
  return _.sort((f, p) => p.priority - f.priority).forEach((f) => f.draw()), y;
}
function Eo(e, t, o) {
  const s = new Ue({ antialias: !0 }), i = s.domElement;
  i.ariaLabel = "Galaxy chart. Drag to orbit, right-drag to pan, scroll to zoom.";
  const n = document.createElement("canvas"), h = n.getContext("2d"), a = document.createElement("nav");
  a.ariaLabel = "Immersive chart controls";
  const r = document.createElement("aside");
  e.append(i, n, a, r);
  const c = new Ze();
  c.background = new Tt("#03070b");
  const y = Xe(c), d = new AbortController(), { signal: w } = d, E = matchMedia("(prefers-reduced-motion: reduce)"), x = !game.user.isGM, _ = getComputedStyle(e).getPropertyValue("--hs-cyan").trim() || "#69e8ff", u = to(c, _), m = Ge(c), f = We(o, X);
  let p = null;
  const P = { Labels: !0, Routes: !0, Orbits: !0, Factions: !0 };
  let S = 0, g = 0, b = 0, R = 1, T = !0, N = !1, M = !1, l = null, k = "", L = !0, D = t.systemId, I = "", Y, j = mt(), $ = [], U = /* @__PURE__ */ new Map();
  const et = /* @__PURE__ */ new Map(), G = eo(X, Math.min(4096, s.capabilities.maxTextureSize)), O = bo(i, X), ot = new W();
  function X() {
    !M && !S && !w.aborted && !document.hidden && T && e.isConnected && (S = requestAnimationFrame(Jt));
  }
  function kt() {
    o.fit(), g = e.clientWidth, b = e.clientHeight, !(!g || !b) && (R = Math.min(window.devicePixelRatio || 1, 1.75), s.setPixelRatio(R), s.setSize(g, b, !1), n.width = Math.round(g * R), n.height = Math.round(b * R), h.setTransform(R, 0, 0, R, 0, 0), O.resize(g, b, j.aspect));
  }
  let nt;
  function yt(v) {
    const A = O.camera();
    ot.copy(j.world(v)).applyMatrix4(A.matrixWorldInverse);
    const Z = b * 0.5 * A.projectionMatrix.elements[5] / Math.max(0.01, -ot.z);
    return ot.applyMatrix4(A.projectionMatrix), { x: (1 + ot.x) * g / 2, y: (1 - ot.y) * b / 2, z: ot.z, pixels: Z };
  }
  function Jt() {
    if (S = 0, !(M || !g || !b || !T || document.hidden || !e.isConnected || !l))
      try {
        const v = G.get(l.owner.backgroundImage), A = l.aspect(v && v.image.width / v.image.height);
        j.aspect !== A && (j = mt(A), L = !0, O.resize(g, b, A)), y.update(
          G.get(l.environment.panorama) ?? G.get(Mt),
          l.environment.brightness,
          g / b,
          !G.get(l.environment.panorama) || l.environment.panorama === Mt
        );
        const Z = wt();
        (L || l.layout.animated) && (U = vt(l, A, Z, !E.matches)), m.update(l, U, A, P.Factions, L || l.layout.animated && !E.matches), L && (O.frame([...Fe(l, U, A), ...m.bounds]), L = !1);
        const K = O.tick(U.has(I) ? j.world(U.get(I)) : void 0, E.matches);
        nt && nt.ariaPressed !== String(O.following) && (nt.ariaPressed = String(O.following));
        const q = u.update(l, U, j.world, O.camera(), b, G.get, et, E.matches ? 0 : Z);
        s.render(c, O.camera()), h.clearRect(0, 0, g, b), Ve(h, l, U, A, yt, P, f.preview, _, m.labels, I);
        const Q = l.map.currentLocation.systemId === D && l.map.currentLocation.encounter, z = p == null ? void 0 : p(performance.now()), B = z || Q;
        if (B) {
          const st = yt(B);
          h.save(), h.fillStyle = "#62ffb6", h.shadowBlur = 14, h.shadowColor = h.fillStyle, h.font = "24px sans-serif", h.textAlign = "center", h.fillText("◆", st.x, st.y + 7), h.restore();
        }
        z ? X() : p = null, $ = Mo(h, l, U, yt, I, P.Labels, G.get, et, _, N), (K || (q || l.layout.animated) && !E.matches) && X();
      } catch (v) {
        console.error("Galaxy Map | Draw failed", v), o.fail();
      }
  }
  function It(v) {
    f.reset(), O.cancel(), I = v, ct(), X();
  }
  function Lt(v) {
    v && (Y = O.snapshot()), f.reset();
    const A = D;
    D = v, I = v ? "" : A, _t(), E.matches || e.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 220 }), !v && Y ? O.restore(Y) : O.home(), ct();
  }
  function ct() {
    if (nt = void 0, a.replaceChildren(), r.replaceChildren(), D && J(a, "↑ Galaxy", () => Lt("")), l) {
      let v = function(B = !1) {
        const st = U.get(I), it = l == null ? void 0 : l.byId.get(I);
        it && st && O.focus({ ...j.world(st), radius: it.obscured ? 2 : gt(it) }, E.matches, B);
      };
      l.map.currentLocation.systemId === D && l.map.currentLocation.encounter && (x ? H(a, "Travel paused") : J(a, "Continue travel", () => o.continueTravel(l.map.id)));
      const A = H(a, "", "div");
      H(A, D ? l.owner.displayName : l.map.title, "small");
      const Z = xt(A, "Select destination", [
        ["", D ? l.owner.displayName : l.map.title],
        ...l.markers.map((B) => [B.id, B.displayName])
      ], I, It);
      Z.title = "Select a marker, including overlapping contacts";
      const K = H(a, "", "div");
      J(K, "Zoom out", () => O.zoom(1.33)), J(K, "Zoom in", () => O.zoom(0.75)), l.moving.has(I) && !E.matches ? (nt = J(K, "Follow", () => {
        O.following ? (O.cancel(), X()) : v(!0);
      }), nt.ariaPressed = String(O.following)) : I && J(K, "Focus", () => v()), J(a, N ? "Realistic" : "Holographic", () => {
        N = !N, e.classList.toggle("is-holographic", N), u.sync(l, N), ct(), X();
      });
      const q = document.createElement("details");
      H(q, "Layers", "summary");
      const Q = H(q, "", "div");
      for (const B of Object.keys(P)) {
        if (B === "Orbits" && !D || B === "Factions" && !Ct()) continue;
        const st = document.createElement("label"), it = document.createElement("input");
        it.type = "checkbox", it.checked = P[B], it.onchange = () => {
          P[B] = it.checked, L = B === "Factions" || L, X();
        }, st.append(it, B), Q.append(st);
      }
      a.append(q);
      const z = l.markers.find((B) => B.id === I);
      z && (H(r, D ? l.owner.displayName : l.map.title, "small"), H(r, z.displayName, "h3"), H(r, [z.id === l.current && "Party location", D ? z.displayType : "System", z.displayStatus, z.factionName].filter(Boolean).join(" · ")), z.displayDescription && H(r, z.displayDescription), !D && !z.obscured && J(r, "Explore system", () => Lt(z.id)), D && z.canInspectSystem && !z.obscured && J(r, "Surface & landing sites", () => {
        o.focusLocation(t.mapId, { systemId: D, objectId: z.id }, { detail: !0, playerMode: x });
      }), f.show(r, l, I)), J(a, x ? "2D map" : "2D editor", () => {
        D && I ? o.focusLocation(t.mapId, { systemId: D, objectId: I }, { playerMode: x }) : o.openMap(t.mapId);
      });
    } else if (H(r, "This chart is unavailable. Check access with your GM."), !x) {
      const v = o.getMaps();
      if (v.length) {
        const A = xt(r, "Replacement map", v.map((Z) => [Z.id, Z.title]), t.mapId, () => {
        });
        J(r, "Relink to galaxy", () => o.repair(A.value));
      }
    }
    J(a, "Exit 3D", o.exit);
  }
  function _t() {
    const v = o.getRawMap(t.mapId), A = !Ct(), Z = JSON.stringify([D, A, v]);
    if (k === Z && l) return;
    k = Z, l = oo(v, D, x, A), l != null && l.markers.some((q) => q.id === I) || (I = "", f.reset(), O.cancel()), !(l != null && l.moving.has(I)) && O.following && O.cancel(), L = !0, p = null, U = l ? vt(l, j.aspect, wt(), !E.matches) : /* @__PURE__ */ new Map(), $ = [];
    const K = u.sync(l, N);
    G.sync(l ? [Mt, l.environment.panorama, l.grid.enabled ? "" : l.owner.backgroundImage, ...K, ...l.markers.map((q) => q.displayMarkerImage)] : []), i.hidden = n.hidden = !l, ct(), X();
  }
  let at;
  i.addEventListener("pointerdown", (v) => {
    at = v.isPrimary && v.button === 0 ? v : void 0;
  }, { signal: w }), i.addEventListener("pointerup", (v) => {
    var q, Q;
    if ((q = a.querySelector("details")) == null || q.removeAttribute("open"), !at || v.pointerId !== at.pointerId || Math.hypot(v.clientX - at.clientX, v.clientY - at.clientY) > 5) return;
    const A = i.getBoundingClientRect(), Z = $.filter((z) => Math.hypot(v.clientX - A.left - z.x, v.clientY - A.top - z.y) <= z.radius), K = Z.length ? (Z.findIndex((z) => z.id === I) + 1) % Z.length : 0;
    It(((Q = Z[K]) == null ? void 0 : Q.id) ?? "");
  }, { signal: w }), i.addEventListener("webglcontextlost", o.fail, { signal: w }), e.addEventListener("wheel", (v) => v.stopPropagation(), { signal: w }), document.addEventListener("visibilitychange", X, { signal: w }), E.addEventListener("change", () => {
    O.cancel(), ct(), X();
  }, { signal: w });
  const bt = new ResizeObserver(kt), Rt = new IntersectionObserver(([v]) => {
    T = v.isIntersecting, X();
  });
  function Ot() {
    d.abort(), cancelAnimationFrame(S), bt.disconnect(), Rt.disconnect(), O.dispose(), m.dispose(), u.dispose(), G.dispose(), y.dispose(), s.dispose(), s.forceContextLoss();
  }
  try {
    bt.observe(o.view), o.sidebar && bt.observe(o.sidebar), Rt.observe(e), kt(), _t();
  } catch (v) {
    throw Ot(), v;
  }
  function $t(v) {
    if (!l || E.matches || (v.systemId || "") !== D) return;
    const A = D ? v.fromObjectId : v.fromSystemId, Z = D ? v.toObjectId : v.toSystemId, K = v.points;
    if ((v.resuming ? !l.map.currentLocation.encounter : A !== l.current) || !U.has(A) || !U.has(Z) || !Array.isArray(K) || K.length < 2 || !K.every((Q) => Number.isFinite(Q == null ? void 0 : Q.x) && Number.isFinite(Q == null ? void 0 : Q.y))) return;
    const q = v.stopping ? K.at(-1) : vt(l, j.aspect, wt() + Bt, !0).get(Z);
    p = qe(St(v.resuming ? K[0] : U.get(A), K.slice(1, -1), q, j.aspect), j.aspect, performance.now()), X();
  }
  function te(v) {
    M === v || w.aborted || (M = e.inert = v, O.setPaused(v), M ? (cancelAnimationFrame(S), S = 0, at = void 0) : X());
  }
  return { refresh: _t, travel: $t, dispose: Ot, setPaused: te };
}
export {
  Eo as mount
};
