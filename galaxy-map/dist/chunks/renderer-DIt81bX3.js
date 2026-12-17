import { G as ge, v as ze, p as re, j as Ue, i as ye, h as Ye, b as Ze, u as Fe, t as He, s as be, f as Ke, T as _e, o as qe, g as Be, l as Ge, n as Xe, q as We, m as Ve, c as Je, e as Qe, a as le, k as jt, D as Nt, d as $e, r as to } from "./main-C7pN6WV3.js";
import { l as St, d as vt, m as we, A as Yt, g as Me, i as eo, L as oo, C as Ht, c as io, h as ve, s as so, o as no, v as ao, f as ce, b as he, F as de, a as ro, D as lo, p as co, k as ho, w as W, j as _t, G as uo, x as po, y as fo, q as mo, z as go, I as yo, u as bo, S as _o, e as wo, M as pt, T as ut, Q as ue, t as pe, V as it, R as Mo, n as vo, P as So, B as Po, W as Eo, r as xo } from "./planet-renderer-Csx0Lpwv.js";
function Pt(e = ge) {
  return {
    aspect: e,
    world: ({ x: t, y: o, elevation: s = 0 }) => ({ x: (t - 50) * e, y: s, z: o - 50 }),
    chart: ({ x: t, z: o }) => ({ x: t / e + 50, y: o + 50 })
  };
}
function zt(e, t, o, s) {
  const i = e.layout.positions(t, o, s), n = /* @__PURE__ */ new Map();
  for (const [u, a] of i) {
    const r = e.byId.get(u), c = e.layout.attachments.get(u), b = c && n.get(c.attachment.centerId), p = r.obscured ? 0 : r.elevation;
    if (!c || !b) n.set(u, { ...a, elevation: p });
    else {
      const P = i.get(c.attachment.centerId);
      n.set(u, Se(b, a.x - P.x, a.y - P.y, r.inclination));
    }
  }
  return n;
}
function xt(e) {
  return (e.kind === "star" ? 4.2 : e.kind === "moon" ? 1.65 : 2.85) * e.scale3d;
}
function To(e, t, o) {
  const s = Pt(o);
  return e.markers.map((i) => ({
    ...s.world(t.get(i.id)),
    radius: i.obscured ? 2 : e.systemId ? xt(i) * (i.iconStyle === "ringed" ? 1.7 : 1) : 2 * i.scale3d
  }));
}
function Se(e, t, o, s) {
  const i = s * Math.PI / 180;
  return {
    x: e.x + t,
    y: e.y + o * Math.cos(i),
    elevation: (e.elevation ?? 0) + o * Math.sin(i)
  };
}
function Zt(e, t, o, s) {
  const i = [e, ...t, o], n = [0];
  for (let r = 1; r < i.length; r++) n.push(n[r - 1] + Math.hypot(
    (i[r].x - i[r - 1].x) * s,
    i[r].y - i[r - 1].y
  ));
  const u = n.at(-1), a = e.elevation ?? 0;
  return i.map((r, c) => ({
    ...r,
    elevation: a + ((o.elevation ?? 0) - a) * (u ? n[c] / u : c / (i.length - 1))
  }));
}
function Pe(e) {
  return e.map((t, o) => [t, e[(o + 1) % e.length]]);
}
const Do = (e) => Math.round(e.x * 1e6) + "," + Math.round(e.y * 1e6);
function Io(e) {
  const t = [], o = new Map(e.map.factions.map((n) => [n.id, n])), s = /* @__PURE__ */ new Map(), i = e.owner.navigation;
  for (const n of Object.keys(i.sectors)) {
    const u = i.sectors[n].factionId;
    o.has(u) && re(n) && s.set(n, u);
  }
  for (const [n, u] of s) {
    const a = [n];
    s.delete(n);
    const r = [], c = /* @__PURE__ */ new Map();
    for (; a.length; ) {
      const m = re(a.pop());
      for (const g of Ue(m)) {
        const S = ye(g);
        s.get(S) === u && (s.delete(S), a.push(S));
      }
      const f = Ye(m, e.grid);
      r.push(f);
      for (const g of Pe(f)) {
        const S = g.map(Do).sort().join("/");
        c.delete(S) || c.set(S, g);
      }
    }
    const { name: b, color: p } = o.get(u), P = e.environment.thickness / 2, D = [...c.values()], x = D.reduce((m, [f]) => f.y < m.y ? f : m, D[0][0]);
    t.push({ name: b, color: p, caps: r, edges: D, bottom: -P, top: P, label: { ...x, elevation: P } });
  }
  return t;
}
function ko(e, t) {
  const o = e.markers.map((i) => ({ ...i, ...t.get(i.id) }));
  return Ze(o, e.map.factions, { cluster: !e.systemId }).map((i) => {
    const n = i.hull.map(([c, b]) => ({ x: c, y: b })), u = new Set(i.members.map(([c, b]) => c + "," + b));
    let a = 1 / 0, r = -1 / 0;
    for (const c of o) {
      if (c.obscured || c.factionId !== i.id) continue;
      const b = Math.min(100, Math.max(0, c.x)) + "," + Math.min(100, Math.max(0, c.y));
      if (!u.has(b)) continue;
      const p = Math.max(e.environment.thickness / 2, e.systemId ? xt(c) * 1.1 : 0);
      a = Math.min(a, c.elevation - p), r = Math.max(r, c.elevation + p);
    }
    return {
      name: i.name,
      color: i.color,
      caps: [n],
      edges: Pe(n),
      bottom: a,
      top: r,
      label: { x: i.labelX, y: i.labelY, elevation: r }
    };
  });
}
function Lo(e) {
  const t = new St(new vt(), new we({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.055,
    side: Me,
    depthWrite: !1,
    blending: Yt,
    forceSinglePass: !0
  })), o = new eo(new vt(), new oo({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.41,
    depthWrite: !1,
    blending: Yt
  }));
  e.add(t, o);
  let s = null, i = 0, n = [], u = [];
  function a(c, b) {
    let p = c.geometry;
    if (!p.attributes.position || p.attributes.position.count < b) {
      p.dispose(), p = c.geometry = new vt();
      const m = Math.max(128, 2 ** Math.ceil(Math.log2(b || 1)));
      for (const f of ["position", "color"]) p.setAttribute(
        f,
        new io(new Float32Array(m * 3), 3).setUsage(ve)
      );
    }
    p.setDrawRange(0, b), c.frustumCulled = !1;
    const { position: P, color: D } = p.attributes;
    P.needsUpdate = D.needsUpdate = !0;
    let x = 0;
    return (m, f, g) => {
      P.setXYZ(x, (m.x - 50) * i, f, m.y - 50), D.setXYZ(x++, g.r, g.g, g.b);
    };
  }
  function r(c, b, p, P, D) {
    if (t.visible = o.visible = P && !!c.map.factions.length, !t.visible) return;
    const x = ze(c.owner.navigation, c.map.factions);
    if (c === s && i === p && (x || !D)) return;
    s = c, i = p, n = x ? Io(c) : ko(c, b);
    let m = 0, f = 0;
    for (const w of n) {
      for (const E of w.caps) m += (E.length - 2) * 6;
      m += w.edges.length * 6, f += w.edges.length * 6;
    }
    const g = a(t, m), S = a(o, f), h = Pt(p);
    u = [];
    for (const { caps: w, edges: E, bottom: y, top: M, color: k } of n) {
      const v = new Ht(k), A = v.clone().multiplyScalar(0.14);
      for (const _ of w) for (let T = 1; T < _.length - 1; T++)
        g(_[0], M, v), g(_[T], M, v), g(_[T + 1], M, v), g(_[0], y, v), g(_[T + 1], y, v), g(_[T], y, v);
      for (const [_, T] of E)
        g(_, y, v), g(T, y, v), g(_, M, v), g(T, y, v), g(T, M, v), g(_, M, v), S(_, M, v), S(T, M, v), S(_, y, v), S(T, y, v), S(_, M, A), S(_, y, A), u.push(h.world({ ..._, elevation: y }), h.world({ ..._, elevation: M }));
    }
  }
  return {
    update: r,
    get bounds() {
      return t.visible ? u : [];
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
function Oo(e) {
  const t = {
    panorama: { value: null },
    brightness: { value: 1 },
    viewAspect: { value: 1 },
    bundled: { value: !1 }
  }, o = new so({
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
  }), s = new St(new no(2, 2), o);
  return s.frustumCulled = !1, s.renderOrder = -100, e.add(s), {
    update(i, n, u, a) {
      t.bundled.value = a, s.visible = !!i, t.panorama.value = i ?? null, t.brightness.value = n, t.viewAspect.value = u;
    },
    dispose() {
      s.geometry.dispose(), o.dispose();
    }
  };
}
function Q(e, t, o) {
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
  return ["Zoom in", "Zoom out", "Exit 3D"].includes(t) || X(s, t === "↑ Galaxy" ? "Galaxy" : t, "span"), s.onclick = o, e.append(s), s;
}
function X(e, t, o = "p") {
  const s = document.createElement(o);
  return s.textContent = t, e.append(s), s;
}
function Ft(e, t, o, s, i) {
  const n = document.createElement("select");
  return n.ariaLabel = t, Et(n, o, s), n.onchange = () => i(n.value), e.append(n), n;
}
function Et(e, t, o) {
  (t.length !== e.length || t.some(([s, i], n) => s !== e.options[n].value || i !== e.options[n].text)) && e.replaceChildren(...t.map(([s, i]) => new Option(i, s))), e.value !== o && (e.value = o);
}
function Ro(e, t, o) {
  const s = document.createElement("section");
  t.append(s);
  let i = {}, n = [], u = null, a = "", r = "";
  const c = Ft(s, "Route", [], "", (m) => {
    i.routeId = m, u && x(u, a);
  }), b = X(s, "", "div"), p = [
    Q(s, "Travel", () => P()),
    Q(s, "Request travel", () => P())
  ];
  s.hidden = !0;
  function P() {
    if (!u || !i.routeId || !n.length) return;
    const { map: m, systemId: f } = u, g = structuredClone(i);
    m.playerMode ? f ? e.requestTravelToObject(m.id, f, a, g) : e.requestTravelToSystem(m.id, a, g) : e.initiateGMTravel(m.id, f, a, g);
  }
  function D() {
    i = {}, n = [], u = null, s.hidden = !0;
  }
  function x(m, f) {
    var O;
    n = [];
    const { map: g, systemId: S } = m, h = Fe(g, S, f, g.playerMode);
    if (!h) return D();
    const { owner: w, from: E, to: y } = h, M = w.navigation, k = m.routes.filter((I) => He(I, E.id, y.id)).map((I) => [I.id, I.type + " · " + I.fromName + " → " + I.toName]);
    u = m, a = f, k.some(([I]) => I === i.routeId) || (i.routeId = (O = k[0]) == null ? void 0 : O[0]), s.hidden = !1, c.hidden = k.length <= 1, Et(c, k, i.routeId ?? "");
    let v = "Travel is unavailable for this course.";
    const A = i.routeId && be(w, E, y, i, {
      ...h,
      onUnavailable: (I) => {
        v = I;
      }
    }), _ = [];
    if (!k.length) _.push("No saved route.");
    else if (!A) _.push(v);
    else {
      n = A.points, _.push(Ke(A)), S && A.hex && _.push("Estimates use saved orbit positions."), g.playerMode && A.hex && _.push("Estimate uses known sectors.");
      for (const I of new Set(A.path.slice(1).map(ye))) {
        const R = M.sectors[I];
        if (!R) continue;
        const Z = [
          R.name,
          R.description,
          R.fuelMultiplier !== 1 && "fuel ×" + R.fuelMultiplier,
          R.timeMultiplier !== 1 && "time ×" + R.timeMultiplier,
          R.extraFuel && "+" + R.extraFuel + " fuel",
          R.extraHours && "+" + R.extraHours + " h",
          R.encounterChance && R.encounterChance + "% encounter"
        ].filter(Boolean);
        Z.length && _.push(Z.join(" · "));
      }
    }
    const T = JSON.stringify(_);
    if (r !== T) {
      r = T, b.replaceChildren();
      for (const I of _) X(b, I);
    }
    p[0].hidden = !A || g.playerMode, p[1].hidden = !A || !g.playerMode, o();
  }
  return { show: x, reset: D, get preview() {
    return n;
  } };
}
function Co(e, t, o) {
  const s = [0];
  for (let i = 1; i < e.length; i++) s.push(s[i - 1] + Math.hypot(
    (e[i].x - e[i - 1].x) * t,
    e[i].y - e[i - 1].y
  ));
  return (i) => {
    const n = (i - o) / _e;
    if (n >= 1) return null;
    const u = s.at(-1);
    if (!u && e[0].elevation != null && e.at(-1).elevation != null) {
      const P = e[0].elevation;
      return { ...e[0], elevation: P + Math.max(0, n) * (e.at(-1).elevation - P) };
    }
    const a = Math.max(0, n) * u, r = s.findIndex((P) => P > a);
    if (r < 1) return e[0];
    const c = (a - s[r - 1]) / (s[r] - s[r - 1]), b = e[r - 1].elevation, p = e[r].elevation;
    return { ...b != null && p != null ? { elevation: b + (p - b) * c } : {}, x: e[r - 1].x + (e[r].x - e[r - 1].x) * c, y: e[r - 1].y + (e[r].y - e[r - 1].y) * c };
  };
}
function Ao(e, t, o, s, i, n, u, a, r, c) {
  function b(p, P, D, x = 1) {
    e.beginPath();
    let m = !1;
    for (const f of p) {
      const g = i(f);
      if (g.z > 1 || g.z < -1) {
        m = !1;
        continue;
      }
      m ? e.lineTo(g.x, g.y) : e.moveTo(g.x, g.y), m = !0;
    }
    e.lineWidth = x, e.strokeStyle = P, e.globalAlpha = D, e.stroke();
  }
  if (e.save(), n.Labels) for (const p of r) {
    const P = i(p.label);
    P.z < -1 || P.z > 1 || (e.fillStyle = p.color, e.font = "600 11px Segoe UI", e.textAlign = "center", e.fillText(p.name, P.x, P.y - 7, 150));
  }
  if (n.Orbits) for (const p of t.guides) {
    const P = o.get(p.centerId), D = qe(p.radius, s);
    for (const x of p.profiles)
      b(Array.from({ length: 97 }, (m, f) => {
        const g = D.y * Math.sin(f * Math.PI / 48);
        return Se(P, D.x * Math.cos(f * Math.PI / 48), g, x);
      }), a, 0.34);
  }
  if (n.Routes) {
    for (const D of t.routes) {
      const x = o.get(D.from.id), m = o.get(D.to.id), f = D.bends, g = { dangerous: "#ff667d", restricted: "#ffd166", smuggler: "#bb8aff", safe: "#62ffb6" }[D.type] || a;
      b(Zt(x, f, m, s), g, 0.62, 1.5);
    }
    const p = o.get(t.current), P = o.get(c);
    u.length && p && P && b(Zt(p, u.slice(1, -1), P, s), "#ffd166", 0.95, 2.4);
  }
  e.restore();
}
function jo(e, t, o, s) {
  t && (e.emissive.set(o), e.emissiveIntensity = 0.12), !(!t && !s) && (e.customProgramCacheKey = () => t ? "gmf-stellar" : "gmf-limb", e.onBeforeCompile = (i) => {
    const n = t ? "outgoingLight = totalEmissiveRadiance + diffuseColor.rgb * (1.22 - .52 * limb);" : "outgoingLight += vec3(.16,.47,.86) * (pow(limb, 3.) * .45 + pow(limb, 9.));";
    i.fragmentShader = i.fragmentShader.replace("#include <opaque_fragment>", `
      float limb = 1. - saturate(dot(normal, normalize(vViewPosition)));
      ${n}
      #include <opaque_fragment>`);
  });
}
function No(e) {
  const t = new we({ color: e, side: Me, transparent: !0, depthWrite: !1, forceSinglePass: !0 });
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
function zo() {
  const e = [], t = [];
  function o(i, n) {
    var r, c;
    const u = i.attributes.position, a = new Ht(n);
    for (let b = 0; b < (((r = i.index) == null ? void 0 : r.count) ?? u.count); b++) {
      const p = ((c = i.index) == null ? void 0 : c.getX(b)) ?? b;
      e.push(u.getX(p), u.getY(p), u.getZ(p)), t.push(a.r, a.g, a.b);
    }
    i.dispose();
  }
  o(new ao(0.68, 0.085, 8, 48).rotateX(Math.PI / 2), "#a2b3c6"), o(new ce(0.21, 0.17, 1.25, 8), "#74889d");
  for (const i of [-1, 1])
    o(new he(0.52, 0.09, 0.11).translate(i * 0.43, 0, 0), "#eef2ff"), o(new he(0.36, 0.055, 0.86).translate(i * 0.93, 0, 0), "#389fbf"), o(new ce(0.235, 0.235, 0.09, 8).translate(0, i * 0.46, 0), "#50eeff");
  const s = new vt();
  return s.setAttribute("position", new de(e, 3)), s.setAttribute("color", new de(t, 3)), s.computeVertexNormals(), s;
}
function Uo(e, t) {
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function u() {
    var f;
    const m = /* @__PURE__ */ new Map();
    for (const [g, { mesh: S, key: h }] of i)
      S.material.transparent || (m.has(h) || m.set(h, []), m.get(h).push(g));
    for (const [g, S] of n)
      ((f = m.get(g)) == null ? void 0 : f.length) !== S.count && (e.remove(S), S.dispose(), n.delete(g));
    for (const [g, S] of m) {
      const h = i.get(S[0]).mesh;
      if (S.length > 1 && !n.has(g)) {
        const w = new yo(h.geometry, h.material, S.length);
        w.instanceMatrix.setUsage(ve), n.set(g, w), e.add(w);
      }
      S.forEach((w, E) => {
        const y = i.get(w).mesh;
        y.visible = S.length === 1, y.userData.index = E;
      });
    }
  }
  const a = /* @__PURE__ */ new Map(), r = new ro(14477823, 2.1), c = new lo(16775143, 2.65);
  c.position.set(-2, 4, 3);
  const b = Array.from({ length: 3 }, () => new co(16777215, 0, 85, 2));
  e.add(r, c, ...b);
  const p = [];
  function P(m, f) {
    const g = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Set();
    p.length = 0;
    for (const h of m != null && m.systemId ? m.markers : []) {
      if (h.obscured) continue;
      const w = h.kind === "star", E = Be(h);
      if (w && p.length < b.length && (b[p.length].color.set((E == null ? void 0 : E.color) || h.iconColor || "#ffe2a4"), p.push(h.id)), !E || ["other", "anomaly"].includes(h.kind) && E.preset === "ice") continue;
      const y = h.kind === "station" && E.preset === "ice" && E.shape === "sphere", { shape: M, texture: k, color: v, preset: A } = y ? { ...E, shape: "station", texture: null, color: "#ffffff" } : E, _ = f ? "holographic" : E.finish, T = JSON.stringify([M, k, v, A, _, w, h.kind, h.iconStyle, f]);
      g.add(h.id), S.add(T);
      const O = i.get(h.id);
      if (h.iconStyle === "ringed" && S.add(f ? "ring-holo" : "ring"), (O == null ? void 0 : O.key) === T) continue;
      O && e.remove(O.group);
      const I = new uo();
      if (o.has(M) || o.set(M, y ? zo() : po(M, !0)), !s.has(T)) {
        const H = fo(M, _);
        y && (H.vertexColors = !0), H.isMeshStandardMaterial && A !== "black-hole" && jo(H, w, v, M === "sphere" && h.kind !== "moon"), s.set(T, H);
      }
      const R = new St(o.get(M), s.get(T));
      if (R.rotation.y = 0.5, I.add(R), h.iconStyle === "ringed") {
        o.has("ring") || o.set("ring", new mo(1.19, 1.69, 128));
        const H = f ? "ring-holo" : "ring";
        s.has(H) || s.set(H, No(f ? t : "#eee1cb"));
        const F = new St(o.get("ring"), s.get(H));
        F.rotation.x = -Math.PI / 2, I.add(F);
      }
      const Z = w && A !== "black-hole" ? "sun" : A;
      if (Z === "sun" || Z === "black-hole") {
        a.has(Z) || a.set(Z, go(Z));
        const H = a.get(Z).sprite.clone();
        Z === "sun" && (H.material.blending = Yt, H.position.set(0, 0, 0)), I.add(H);
      }
      e.add(I), i.set(h.id, { group: I, key: T, path: k || "", color: f ? t : v, mesh: R });
    }
    for (const [h, w] of i) g.has(h) || (e.remove(w.group), i.delete(h));
    for (const [h, w] of s) S.has(h) || (w.dispose(), s.delete(h));
    return u(), b.forEach((h, w) => {
      h.intensity = p[w] ? 330 : 0;
    }), [...i.values()].map((h) => h.path);
  }
  function D(m, f, g, S, h, w, E, y) {
    let M = !1;
    E.clear(), S.updateMatrixWorld();
    const k = new W(), v = new ho(), A = h * 0.5 * S.projectionMatrix.elements[5];
    for (const _ of m.markers) {
      const T = i.get(_.id);
      if (!T) continue;
      const { group: O, mesh: I, path: R, color: Z } = T;
      O.position.copy(g(f.get(_.id)));
      const H = -k.copy(O.position).applyMatrix4(S.matrixWorldInverse).z, F = A / Math.max(0.01, H), et = Math.max(7 / F, xt(_));
      if (O.scale.setScalar(et), O.rotation.z = _t.degToRad(_.axialTilt), I.rotation.y = 0.5 + _t.degToRad(y * 1e-3 * _.rotationSpeed % 360), _.rotationSpeed && H > 0) {
        k.applyMatrix4(S.projectionMatrix);
        const j = 2 * et * F / h;
        Math.abs(k.x) <= 1 + j * S.projectionMatrix.elements[0] / S.projectionMatrix.elements[5] && Math.abs(k.y) <= 1 + j && (M = !0);
      }
      E.set(_.id, et * F);
      const d = n.get(T.key);
      d && (O.updateMatrix(), I.updateMatrix(), d.setMatrixAt(I.userData.index, v.multiplyMatrices(O.matrix, I.matrix)));
      const st = I.material, B = w(R) ?? null;
      st.map !== B && (st.map = B, st.needsUpdate = !0), st.color.set(B ? "#ffffff" : Z);
    }
    for (const _ of n.values())
      _.instanceMatrix.needsUpdate = !0, _.computeBoundingSphere();
    return p.forEach((_, T) => b[T].position.copy(g(f.get(_)))), M;
  }
  function x() {
    n.forEach((m) => m.dispose()), o.forEach((m) => m.dispose()), s.forEach((m) => m.dispose()), a.forEach((m) => {
      m == null || m.texture.dispose(), m == null || m.material.dispose();
    }), b.forEach((m) => m.dispose());
  }
  return { sync: P, update: D, dispose: x };
}
function Yo(e, t) {
  const o = /* @__PURE__ */ new Map();
  function s(i) {
    var u;
    const n = new Set(i.filter(Boolean));
    for (const [a, r] of o) n.has(a) || (r.image.onload = r.image.onerror = null, (u = r.texture) == null || u.dispose(), o.delete(a));
    for (const a of n) if (!o.has(a)) {
      const r = new Image(), c = { image: r, pending: !0 };
      o.set(a, c), r.crossOrigin = "anonymous", r.onload = () => {
        if (o.get(a) !== c) return;
        c.pending = !1;
        const b = Math.min(1, t / Math.max(r.width, r.height));
        let p = r;
        b < 1 && (p = document.createElement("canvas"), p.width = Math.max(1, Math.round(r.width * b)), p.height = Math.max(1, Math.round(r.height * b)), p.getContext("2d").drawImage(r, 0, 0, p.width, p.height)), c.texture = new bo(p), c.texture.colorSpace = _o, c.texture.needsUpdate = !0, e();
      }, r.onerror = () => {
        c.pending = !1, e();
      }, r.src = a;
    }
  }
  return {
    sync: s,
    get: (i) => {
      var n;
      return (n = o.get(i)) == null ? void 0 : n.texture;
    },
    pending: (i) => {
      var n;
      return ((n = o.get(i)) == null ? void 0 : n.pending) === !0;
    },
    dispose: () => s([])
  };
}
function Zo(e, t, o, s = !1) {
  var m;
  if (!e || o && e.visibility !== "players") return null;
  const i = Ge(e, { playerMode: o, factionsDisabled: s }), n = t && i.systems.find((f) => f.id === t);
  if (t && (!n || n.obscured)) return null;
  const u = n || i, a = n ? Xe(n, i, o) : i.systems, r = n ? We(n, a, o) : i.routes;
  Ve(r, u, n ? a : void 0, o);
  for (const f of r) f.bends = f.waypoints;
  const c = Je(a, new Set(a.filter((f) => f.obscured).map((f) => f.id))), b = u.navigation.grid, p = new Map(a.map((f) => [f.id, f])), P = c.rings.map((f) => ({ ...f, profiles: /* @__PURE__ */ new Set() })), D = new Map(P.map((f) => [JSON.stringify([f.centerId, f.id]), f.profiles])), x = /* @__PURE__ */ new Set();
  for (const [f, { attachment: g, orbit: S }] of c.attachments) {
    (g.period > 0 || x.has(g.centerId)) && x.add(f);
    const { inclination: h } = p.get(f);
    (m = D.get(JSON.stringify([g.centerId, S.id]))) == null || m.add(h);
  }
  for (const { profiles: f } of P) f.size || f.add(0);
  return {
    owner: u,
    map: i,
    markers: a,
    byId: p,
    guides: P,
    moving: x,
    routes: r,
    layout: c,
    systemId: t,
    grid: b,
    environment: Qe(i, n),
    aspect: (f) => b.enabled ? b.aspect : f || ge,
    current: n ? i.currentSystemId === t ? i.currentLocation.objectId : "" : i.currentSystemId
  };
}
const fe = { type: "change" }, Kt = { type: "start" }, Ee = { type: "end" }, Mt = new Mo(), me = new vo(), Fo = Math.cos(70 * _t.DEG2RAD), q = new W(), J = 2 * Math.PI, z = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, Ut = 1e-6;
class Ho extends wo {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, o = null) {
    super(t, o), this.state = z.NONE, this.target = new W(), this.cursor = new W(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: pt.ROTATE, MIDDLE: pt.DOLLY, RIGHT: pt.PAN }, this.touches = { ONE: ut.ROTATE, TWO: ut.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new W(), this._lastQuaternion = new ue(), this._lastTargetPosition = new W(), this._quat = new ue().setFromUnitVectors(t.up, new W(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new pe(), this._sphericalDelta = new pe(), this._scale = 1, this._panOffset = new W(), this._rotateStart = new it(), this._rotateEnd = new it(), this._rotateDelta = new it(), this._panStart = new it(), this._panEnd = new it(), this._panDelta = new it(), this._dollyStart = new it(), this._dollyEnd = new it(), this._dollyDelta = new it(), this._dollyDirection = new W(), this._mouse = new it(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = qo.bind(this), this._onPointerDown = Ko.bind(this), this._onPointerUp = Bo.bind(this), this._onContextMenu = $o.bind(this), this._onMouseWheel = Wo.bind(this), this._onKeyDown = Vo.bind(this), this._onTouchStart = Jo.bind(this), this._onTouchMove = Qo.bind(this), this._onMouseDown = Go.bind(this), this._onMouseMove = Xo.bind(this), this._interceptControlDown = ti.bind(this), this._interceptControlUp = ei.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(fe), this.update(), this.state = z.NONE;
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
    q.copy(o).sub(this.target), q.applyQuaternion(this._quat), this._spherical.setFromVector3(q), this.autoRotate && this.state === z.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let s = this.minAzimuthAngle, i = this.maxAzimuthAngle;
    isFinite(s) && isFinite(i) && (s < -Math.PI ? s += J : s > Math.PI && (s -= J), i < -Math.PI ? i += J : i > Math.PI && (i -= J), s <= i ? this._spherical.theta = Math.max(s, Math.min(i, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (s + i) / 2 ? Math.max(s, this._spherical.theta) : Math.min(i, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let n = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const u = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), n = u != this._spherical.radius;
    }
    if (q.setFromSpherical(this._spherical), q.applyQuaternion(this._quatInverse), o.copy(this.target).add(q), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let u = null;
      if (this.object.isPerspectiveCamera) {
        const a = q.length();
        u = this._clampDistance(a * this._scale);
        const r = a - u;
        this.object.position.addScaledVector(this._dollyDirection, r), this.object.updateMatrixWorld(), n = !!r;
      } else if (this.object.isOrthographicCamera) {
        const a = new W(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const r = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), n = r !== this.object.zoom;
        const c = new W(this._mouse.x, this._mouse.y, 0);
        c.unproject(this.object), this.object.position.sub(c).add(a), this.object.updateMatrixWorld(), u = q.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      u !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(u).add(this.object.position) : (Mt.origin.copy(this.object.position), Mt.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(Mt.direction)) < Fo ? this.object.lookAt(this.target) : (me.setFromNormalAndCoplanarPoint(this.object.up, this.target), Mt.intersectPlane(me, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const u = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), u !== this.object.zoom && (this.object.updateProjectionMatrix(), n = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, n || this._lastPosition.distanceToSquared(this.object.position) > Ut || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > Ut || this._lastTargetPosition.distanceToSquared(this.target) > Ut ? (this.dispatchEvent(fe), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? J / 60 * this.autoRotateSpeed * t : J / 60 / 60 * this.autoRotateSpeed;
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
    q.setFromMatrixColumn(o, 0), q.multiplyScalar(-t), this._panOffset.add(q);
  }
  _panUp(t, o) {
    this.screenSpacePanning === !0 ? q.setFromMatrixColumn(o, 1) : (q.setFromMatrixColumn(o, 0), q.crossVectors(this.object.up, q)), q.multiplyScalar(t), this._panOffset.add(q);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, o) {
    const s = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const i = this.object.position;
      q.copy(i).sub(this.target);
      let n = q.length();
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
    const s = this.domElement.getBoundingClientRect(), i = t - s.left, n = o - s.top, u = s.width, a = s.height;
    this._mouse.x = i / u * 2 - 1, this._mouse.y = -(n / a) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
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
    this._rotateLeft(J * this._rotateDelta.x / o.clientHeight), this._rotateUp(J * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(J * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), o = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-J * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), o = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(J * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), o = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-J * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), o = !0;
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
    this._rotateLeft(J * this._rotateDelta.x / o.clientHeight), this._rotateUp(J * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd);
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
    const u = (t.pageX + o.x) * 0.5, a = (t.pageY + o.y) * 0.5;
    this._updateZoomParameters(u, a);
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
    o === void 0 && (o = new it(), this._pointerPositions[t.pointerId] = o), o.set(t.pageX, t.pageY);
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
function Ko(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function qo(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function Bo(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Ee), this.state = z.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], o = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: o.x, pageY: o.y });
      break;
  }
}
function Go(e) {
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
    case pt.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = z.DOLLY;
      break;
    case pt.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = z.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = z.ROTATE;
      }
      break;
    case pt.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = z.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = z.PAN;
      }
      break;
    default:
      this.state = z.NONE;
  }
  this.state !== z.NONE && this.dispatchEvent(Kt);
}
function Xo(e) {
  switch (this.state) {
    case z.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case z.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case z.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function Wo(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== z.NONE || (e.preventDefault(), this.dispatchEvent(Kt), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(Ee));
}
function Vo(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function Jo(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case ut.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = z.TOUCH_ROTATE;
          break;
        case ut.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = z.TOUCH_PAN;
          break;
        default:
          this.state = z.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case ut.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = z.TOUCH_DOLLY_PAN;
          break;
        case ut.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = z.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = z.NONE;
      }
      break;
    default:
      this.state = z.NONE;
  }
  this.state !== z.NONE && this.dispatchEvent(Kt);
}
function Qo(e) {
  switch (this._trackPointer(e), this.state) {
    case z.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case z.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case z.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case z.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = z.NONE;
  }
}
function $o(e) {
  this.enabled !== !1 && e.preventDefault();
}
function ti(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function ei(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const bt = new W(0, 0.74, 1).normalize(), oi = Math.tan(21 * Math.PI / 180);
function ii(e, t) {
  const o = new So(42, 1, 0.05, 5e4);
  let s = 1, i = 1, n = !0, u = [];
  const a = new Ho(o, e);
  let r, c = !1, b = 1, p = null;
  const P = () => o;
  function D() {
    c = !1, p = null, b = 1;
  }
  let x;
  a.screenSpacePanning = !0, a.minDistance = 2, a.maxDistance = 2e4, a.addEventListener("change", () => {
    c && !p && x && a.target.distanceToSquared(x) > 1e-4 && (c = !1), t();
  }), a.addEventListener("start", () => {
    n = !1, p = null;
  });
  function m(y) {
    a.enabled = !y, y ? r ?? (r = performance.now()) : r !== void 0 && (p && (p.start += performance.now() - r), r = void 0);
  }
  function f() {
    D(), n = !0;
    const y = new Po(), M = new W();
    for (const O of u)
      y.expandByPoint(M.copy(O).addScalar(O.radius ?? 0)), y.expandByPoint(M.copy(O).subScalar(O.radius ?? 0));
    y.isEmpty() && (y.expandByPoint(M.set(50 * s, 0, 50)), y.expandByPoint(M.negate()));
    const k = y.getCenter(a.target), v = y.getSize(M).multiplyScalar(0.5), A = v.z * bt.z + v.y * bt.y, _ = v.y * bt.z + v.z * bt.y, T = A + 1.35 * Math.max(11, _, v.x / i) / oi;
    o.position.copy(k).addScaledVector(bt, T), o.updateProjectionMatrix(), a.update(), t();
  }
  function g(y, M, k) {
    i = y / M, s = k, o.aspect = i, o.updateProjectionMatrix(), n && f(), t();
  }
  function S(y, M, k = !1) {
    D(), c = k, n = !1, x = new W().copy(y), p = {
      start: performance.now() - (M ? 430 : 0),
      from: a.target.clone(),
      to: x,
      distance: a.getDistance(),
      radius: Math.max(0.6, y.radius ?? 2)
    }, t();
  }
  function h(y) {
    n = !1, p = null, b = _t.clamp(b * y, 0.1, 10), t();
  }
  function w(y) {
    a.enabled && (y.preventDefault(), y.stopImmediatePropagation(), h(Math.exp(_t.clamp(y.deltaY * (y.deltaMode ? 0.05 : 16e-4), -0.45, 0.45))));
  }
  function E(y, M = !1) {
    if (!a.enabled) return !1;
    c && y && (x == null || x.copy(y));
    const k = P().position.clone().sub(a.target);
    if (p) {
      const { start: A, from: _, to: T, distance: O, radius: I } = p, R = Math.min(1, (performance.now() - A) / 420), Z = 1 - (1 - R) ** 3;
      a.target.lerpVectors(_, T, Z), k.setLength(O + (I * 11 - O) * Z), R === 1 && (p = null);
    } else if (c && x) a.target.copy(x);
    else if (b === 1) return !1;
    const v = M || Math.abs(b - 1) < 2e-3 ? b : Math.pow(b, 0.24);
    return b /= v, k.multiplyScalar(v), P().position.copy(a.target).add(k), P().updateProjectionMatrix(), a.update(), !!p || b !== 1;
  }
  return e.addEventListener("wheel", w, { capture: !0, passive: !1 }), f(), {
    camera: P,
    home: f,
    setPaused: m,
    resize: g,
    focus: S,
    tick: E,
    zoom: h,
    cancel: D,
    get following() {
      return c;
    },
    frame(y) {
      u = y, n && f();
    },
    snapshot: () => ({ position: P().position.clone(), target: a.target.clone(), pristine: n }),
    restore(y) {
      if (D(), y.pristine) return f();
      n = !1, a.target.copy(y.target), P().position.copy(y.position), P().updateProjectionMatrix(), a.update(), t();
    },
    dispose() {
      e.removeEventListener("wheel", w, !0), a.dispose();
    }
  };
}
function si(e, t, o) {
  if (e.beginPath(), t === "station" || t === "artificial") e.rect(-o * 0.76, -o * 0.76, o * 1.52, o * 1.52);
  else if (t === "diamond" || t === "star") {
    const s = t === "star" ? 8 : 4;
    for (let i = 0; i < s; i++) {
      const n = i * Math.PI * 2 / s, u = s === 8 && i % 2 ? o * 0.38 : o;
      e.lineTo(Math.cos(n) * u, Math.sin(n) * u);
    }
    e.closePath();
  } else e.arc(0, 0, o * 0.78, 0, Math.PI * 2);
  e.stroke(), (t === "ringed" || t === "gas-giant" || t === "black-hole") && (e.beginPath(), e.ellipse(0, 0, o * 1.24, o * 0.34, -0.32, 0, Math.PI * 2), e.stroke()), ["black-hole", "void"].includes(t) || (e.beginPath(), e.arc(0, 0, o * 0.26, 0, Math.PI * 2), e.fill());
}
function ni(e, t, o, s, i, n, u, a, r, c) {
  var g, S;
  const b = [], p = /* @__PURE__ */ new Map(), P = t.markers.length > 150, { clientWidth: D, clientHeight: x } = e.canvas, m = t.markers.flatMap((h) => {
    const w = s(o.get(h.id)), E = Math.max(9, a.get(h.id) ?? 16 * (h.obscured ? 1 : h.scale3d));
    return w.z < -1 || w.z > 1 || w.x < -E || w.y < -E || w.x > D + E || w.y > x + E ? [] : [{ m: h, ...w, radius: E }];
  }).sort((h, w) => w.z - h.z);
  e.save(), e.globalCompositeOperation = "destination-out", e.beginPath();
  for (const { m: h, x: w, y: E, radius: y } of m) a.has(h.id) && (e.moveTo(w + y * 0.92, E), e.arc(w, E, y * 0.92, 0, Math.PI * 2));
  e.fill(), e.restore(), e.font = "600 13px Segoe UI, sans-serif", e.textAlign = "center";
  const f = [];
  for (const { m: h, x: w, y: E, pixels: y, radius: M } of m) {
    b.push({ x: w, y: E, id: h.id, radius: M + 5 });
    const k = h.id === t.current, v = i === h.id, A = c ? r : h.factionColor || r;
    if (e.save(), e.translate(w, E), e.strokeStyle = e.fillStyle = A, e.lineWidth = 1.7, e.shadowColor = A, (!P || k || v) && (e.shadowBlur = 8), a.has(h.id) && h.displayMarkerImage && !h.obscured) {
      const O = (g = u(h.displayMarkerImage)) == null ? void 0 : g.image;
      O && e.drawImage(O, M * 0.65, -M - 6, 18, 18);
    }
    if (!a.has(h.id)) {
      const O = (S = u(h.displayMarkerImage)) == null ? void 0 : S.image;
      O ? e.drawImage(O, -M, -M, 2 * M, 2 * M) : si(e, h.obscured ? "diamond" : h.iconStyle, M);
    }
    k && (e.strokeStyle = "#62ffb6", e.beginPath(), e.arc(0, 0, M + 4, 0, Math.PI * 2), e.stroke());
    const _ = M + 10;
    if (v) {
      e.strokeStyle = e.shadowColor = "#ffd166";
      const O = Math.min(20, _ * 0.48);
      e.beginPath();
      for (const I of [-1, 1]) for (const R of [-1, 1])
        e.moveTo(I * _, R * (_ - O)), e.lineTo(I * _, R * _), e.lineTo(I * (_ - O), R * _);
      e.stroke();
    }
    e.restore();
    const T = v ? 2 : k ? 1 : 0;
    !T && (!n || y < 1.15) || f.push({ priority: T, draw: () => {
      const O = (k ? "◆ " : "") + h.displayName, I = Math.min(85, e.measureText(O).width / 2) + 7, R = Math.max(I + 3, Math.min(D - I - 3, w)), Z = [E + _ + 14, E - _ - 14], H = (d) => {
        var B;
        if (d <= 12 || d >= x - 12) return !1;
        const st = Math.floor(d / 23);
        for (let j = st - 1; j <= st + 1; j++)
          if ((B = p.get(j)) != null && B.some((Y) => Math.abs(Y.x - R) < I + Y.half + 4 && Math.abs(Y.y - d) < 23)) return !1;
        return !0;
      };
      let F = Z.find(H);
      if (F === void 0 && !T) return;
      F ?? (F = Math.max(14, Math.min(x - 14, Z[0])));
      const et = Math.floor(F / 23);
      p.has(et) || p.set(et, []), p.get(et).push({ x: R, y: F, half: I }), e.save(), e.globalAlpha = T ? 1 : Math.min(1, 0.38 + y * 0.23), e.fillStyle = "#030c17cf", e.beginPath(), e.roundRect(R - I, F - 10, I * 2, 20, 4), e.fill(), e.fillStyle = v ? "#ffd166" : k ? "#62ffb6" : "#e7faff", e.fillText(O, R, F + 4, 170), e.restore();
    } });
  }
  return f.sort((h, w) => w.priority - h.priority).forEach((h) => h.draw()), b.reverse();
}
function li(e, t, o) {
  const s = document.createElement("canvas"), i = s.getContext("2d");
  if (!i) throw Error("The immersive HUD could not be initialized.");
  const n = i, u = new Eo({ antialias: !0 }), a = u.domElement;
  a.ariaLabel = "Galaxy chart. Drag to orbit, right-drag to pan, scroll to zoom.";
  const r = document.createElement("nav");
  r.ariaLabel = "Immersive chart controls";
  const c = document.createElement("aside");
  e.append(a, s, r, c);
  const b = new xo();
  b.background = new Ht("#03070b");
  const p = Oo(b), P = new AbortController(), { signal: D } = P, x = matchMedia("(prefers-reduced-motion: reduce)"), m = !game.user.isGM, f = getComputedStyle(e).getPropertyValue("--hs-cyan").trim() || "#69e8ff", g = Uo(b, f), S = Lo(b), h = X(c, "", "div"), w = Ro(o, c, G);
  let E = null;
  const y = { Labels: !0, Routes: !0, Orbits: !0, Factions: !0 };
  let M = 0, k = 0, v = 0, A = 1, _, T, O = "", I = "", R = !1, Z = !0, H = !0, F = !1, et = !1, d = null, st = "", B = !0, j = t.systemId, Y = "", Tt, ot = Pt(), Dt = [], $ = /* @__PURE__ */ new Map();
  const qt = /* @__PURE__ */ new Map(), nt = Yo(G, Math.min(4096, u.capabilities.maxTextureSize)), U = ii(a, G), ht = new W();
  function It() {
    return !et && !D.aborted && !document.hidden && H && e.isConnected;
  }
  function G() {
    Z = !0, clearTimeout(_), It() && !M && (M = requestAnimationFrame(Gt));
  }
  function Bt() {
    o.fit(), k = e.clientWidth, v = e.clientHeight, !(!k || !v) && (A = Math.min(window.devicePixelRatio || 1, 1.75), u.setPixelRatio(A), u.setSize(k, v, !1), s.width = Math.round(k * A), s.height = Math.round(v * A), n.setTransform(A, 0, 0, A, 0, 0), U.resize(k, v, ot.aspect));
  }
  function kt(l) {
    const L = U.camera();
    ht.copy(ot.world(l)).applyMatrix4(L.matrixWorldInverse);
    const C = v * 0.5 * L.projectionMatrix.elements[5] / Math.max(0.01, -ht.z);
    return ht.applyMatrix4(L.projectionMatrix), { x: (1 + ht.x) * k / 2, y: (1 - ht.y) * v / 2, z: ht.z, pixels: C };
  }
  function Gt() {
    var l;
    if (M = 0, !(!It() || !k || !v || !d))
      try {
        if (R && nt.pending(I) && T !== void 0) return;
        if (R) {
          clearTimeout(T), T = void 0, R = !1;
          const at = (l = nt.get(I)) == null ? void 0 : l.image, rt = d.aspect(at && at.width / at.height);
          ot.aspect !== rt && (ot = Pt(rt), U.resize(k, v, rt)), a.hidden = s.hidden = !1, lt.inert = !1, B = !0;
        }
        const L = ot.aspect;
        p.update(
          nt.get(d.environment.panorama) ?? nt.get(Nt),
          d.environment.brightness,
          k / v,
          !nt.get(d.environment.panorama) || d.environment.panorama === Nt
        );
        const C = jt(), N = d.layout.animated && !x.matches;
        (B || N) && ($ = zt(d, L, C, N)), S.update(d, $, L, y.Factions, B || N), B && (U.frame([...To(d, $, L), ...S.bounds]), B = !1);
        const K = U.tick($.has(Y) ? ot.world($.get(Y)) : void 0, x.matches);
        ft.ariaPressed !== String(U.following) && (ft.ariaPressed = String(U.following));
        const V = g.update(d, $, ot.world, U.camera(), v, nt.get, qt, x.matches ? 0 : C);
        u.render(b, U.camera());
        const tt = E == null ? void 0 : E.at(performance.now());
        if (Z || K || N || E) {
          Z = !1, n.clearRect(0, 0, k, v), Ao(n, d, $, L, kt, y, w.preview, f, S.labels, Y);
          const at = d.map.currentLocation.systemId === j && d.map.currentLocation.encounter, rt = tt || at;
          if (rt) {
            const ae = kt(rt);
            n.save(), n.fillStyle = "#62ffb6", n.shadowBlur = 14, n.shadowColor = n.fillStyle, n.font = "24px sans-serif", n.textAlign = "center", n.fillText("◆", ae.x, ae.y + 7), n.restore();
          }
          Dt = ni(n, d, $, kt, Y, y.Labels, nt.get, qt, f, F), yt();
        }
        tt || (E = null), K || tt || U.following && N ? G() : !M && !x.matches && (V || N) && (_ = setTimeout(() => {
          It() && !M && (M = requestAnimationFrame(Gt));
        }, 33));
      } catch (L) {
        console.error("Galaxy Map | Draw failed", L), o.fail();
      }
  }
  function Xt(l) {
    w.reset(), U.cancel(), Y = l, Rt(), G();
  }
  function Wt(l) {
    l && (Tt = U.snapshot()), w.reset();
    const L = j;
    j = l, Y = l ? "" : L, Ct(), x.matches || e.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 220 }), !l && Tt ? U.restore(Tt) : U.home();
  }
  const xe = Q(r, "↑ Galaxy", () => Wt("")), Te = m ? X(r, "Travel paused") : Q(r, "Continue travel", () => o.continueTravel(t.mapId)), Lt = X(r, "", "div"), De = X(Lt, "", "small"), Vt = Ft(Lt, "Select destination", [], "", Xt);
  Vt.title = "Select a marker, including overlapping contacts";
  const lt = X(r, "", "div");
  Q(lt, "Zoom out", () => U.zoom(1.33)), Q(lt, "Zoom in", () => U.zoom(0.75));
  function Jt(l = !1) {
    const L = $.get(Y), C = d == null ? void 0 : d.byId.get(Y);
    C && L && U.focus({ ...ot.world(L), radius: C.obscured ? 2 : xt(C) }, x.matches, l);
  }
  const Ie = Q(lt, "Focus", () => Jt()), ft = Q(lt, "Follow", () => {
    U.following ? (U.cancel(), G()) : Jt(!0);
  }), dt = Q(r, "Holographic", () => {
    F = !F, e.classList.toggle("is-holographic", F), g.sync(d, F), dt.title = dt.ariaLabel = F ? "Realistic" : "Holographic", dt.querySelector("span").textContent = dt.title, dt.querySelector("i").className = F ? "fa-solid fa-globe" : "fa-solid fa-wave-square", G();
  }), mt = document.createElement("details");
  X(mt, "Layers", "summary");
  const ke = X(mt, "", "div"), Ot = /* @__PURE__ */ new Map();
  for (const l of Object.keys(y)) {
    const L = document.createElement("label"), C = document.createElement("input");
    C.type = "checkbox", C.checked = y[l], C.onchange = () => {
      y[l] = C.checked, B = l === "Factions" || B, G();
    }, L.append(C, l), ke.append(L), Ot.set(l, L);
  }
  r.append(mt);
  const Le = Q(r, m ? "2D map" : "2D editor", () => {
    j && Y ? o.focusLocation(t.mapId, { systemId: j, objectId: Y }, { playerMode: m }) : o.openMap(t.mapId);
  });
  Q(r, "Exit 3D", o.exit);
  const Qt = X(h, "", "small"), $t = X(h, "", "h3"), te = X(h, ""), ee = X(h, ""), Oe = Q(h, "Explore system", () => Wt(Y)), Re = Q(h, "Surface & landing sites", () => {
    o.focusLocation(t.mapId, { systemId: j, objectId: Y }, { detail: !0, playerMode: m });
  }), Ce = X(h, "This chart is unavailable. Check access with your GM."), wt = Ft(h, "Replacement map", [], "", () => {
  }), Ae = Q(h, "Relink to galaxy", () => o.repair(wt.value));
  function Rt() {
    xe.hidden = !j, Te.hidden = !((d == null ? void 0 : d.map.currentLocation.systemId) === j && d.map.currentLocation.encounter), Lt.hidden = lt.hidden = dt.hidden = mt.hidden = Le.hidden = !d, Ot.get("Orbits").hidden = !j, Ot.get("Factions").hidden = !le(), ft.hidden = !(d != null && d.moving.has(Y)) || x.matches, ft.ariaPressed = String(U.following), Ie.hidden = !Y || !ft.hidden;
    const l = d == null ? void 0 : d.byId.get(Y);
    if (c.hidden = !!d && !l, Qt.hidden = $t.hidden = te.hidden = !l, ee.hidden = !(l != null && l.displayDescription), Oe.hidden = !l || !!j || l.obscured, Re.hidden = !l || !j || !l.canInspectSystem || l.obscured, Ce.hidden = !!d, d) {
      const N = j ? d.owner.displayName : d.map.title;
      De.textContent = N, Et(Vt, [["", N], ...d.markers.map((K) => [K.id, K.displayName])], Y), l && (Qt.textContent = N, $t.textContent = l.displayName, te.textContent = [l.id === d.current && "Party location", j ? l.displayType : "System", l.displayStatus, l.factionName].filter(Boolean).join(" · "), ee.textContent = l.displayDescription);
    }
    const L = !d && !m ? o.getMaps() : [];
    wt.hidden = Ae.hidden = !L.length, L.length && Et(wt, L.map((N) => [N.id, N.title]), wt.value || t.mapId);
    const C = c.scrollTop;
    d && l ? w.show(d, Y) : w.reset(), c.scrollTop = C;
  }
  function Ct() {
    const l = o.getRawMap(t.mapId), L = !le(), C = JSON.stringify([j, L, l]);
    if (st === C) return;
    st = C, d = Zo(l, j, m, L), d != null && d.markers.some((V) => V.id === Y) || (Y = "", w.reset(), U.cancel()), !(d != null && d.moving.has(Y)) && U.following && U.cancel(), B = !0, E && E.signature !== ne(E.event) && (E = null), $ = d ? zt(d, ot.aspect, jt(), !x.matches) : /* @__PURE__ */ new Map(), Dt = [];
    const N = g.sync(d, F);
    nt.sync(d ? [Nt, d.environment.panorama, d.grid.enabled ? "" : d.owner.backgroundImage, ...N, ...d.markers.map((V) => V.displayMarkerImage)] : []);
    const K = d ? JSON.stringify([j, d.grid.enabled ? d.grid.aspect : d.owner.backgroundImage]) : "";
    K !== O && (O = K, I = d && !d.grid.enabled ? d.owner.backgroundImage : "", R = !!d, clearTimeout(T), T = nt.pending(I) ? setTimeout(() => {
      T = void 0, G();
    }, 500) : void 0), a.hidden = s.hidden = !d || R && T !== void 0, lt.inert = R, Rt(), G();
  }
  let gt, ct;
  function oe(l) {
    const L = a.getBoundingClientRect();
    return Dt.filter((C) => Math.hypot(l.clientX - L.left - C.x, l.clientY - L.top - C.y) <= C.radius);
  }
  function yt() {
    a.classList.toggle("is-over-marker", !!ct && !ct.buttons && oe(ct).length > 0);
  }
  a.addEventListener("pointerdown", (l) => {
    gt = l.isPrimary && l.button === 0 ? l : void 0;
  }, { signal: D }), a.addEventListener("pointermove", (l) => {
    ct = l, yt();
  }, { signal: D }), a.addEventListener("pointerleave", () => {
    ct = void 0, yt();
  }, { signal: D }), a.addEventListener("pointercancel", () => {
    gt = ct = void 0, yt();
  }, { signal: D }), a.addEventListener("pointerup", (l) => {
    var K;
    ct = l, yt();
    const L = gt;
    if (gt = void 0, !L || l.pointerId !== L.pointerId || Math.hypot(l.clientX - L.clientX, l.clientY - L.clientY) > 5) return;
    mt.open = !1;
    const C = oe(l), N = C.length ? (C.findIndex((V) => V.id === Y) + 1) % C.length : 0;
    Xt(((K = C[N]) == null ? void 0 : K.id) ?? "");
  }, { signal: D }), a.addEventListener("webglcontextlost", () => o.fail("context"), { signal: D }), e.addEventListener("wheel", (l) => l.stopPropagation(), { signal: D }), document.addEventListener("visibilitychange", G, { signal: D }), x.addEventListener("change", () => {
    U.cancel(), x.matches && (E = null), B = !0, Rt(), G();
  }, { signal: D });
  const At = new ResizeObserver(Bt), ie = new IntersectionObserver(([l]) => {
    H = l.isIntersecting, G();
  });
  function se() {
    P.abort(), cancelAnimationFrame(M), clearTimeout(_), clearTimeout(T), At.disconnect(), ie.disconnect(), U.dispose(), S.dispose(), g.dispose(), nt.dispose(), p.dispose(), u.dispose(), u.forceContextLoss();
  }
  try {
    At.observe(o.view), o.sidebar && At.observe(o.sidebar), ie.observe(e), Bt(), Ct();
  } catch (l) {
    throw se(), l;
  }
  function ne(l) {
    if (!d || (l.systemId || "") !== j) return "";
    const L = j ? l.fromObjectId : l.fromSystemId, C = j ? l.toObjectId : l.toSystemId, N = d.byId.get(L), K = d.byId.get(C), V = d.map.currentLocation.encounter;
    if (!N || !K || (l.resuming ? !V : L !== d.current)) return "";
    const tt = l.routeId && d.routes.find((rt) => rt.id === l.routeId), at = tt && be(d.owner, N, K, { routeId: tt.id }, {
      objects: j ? d.markers : void 0,
      player: m
    });
    return l.routeId && !at ? "" : JSON.stringify([
      N.x,
      N.y,
      K.x,
      K.y,
      V == null ? void 0 : V.requestId,
      d.grid.enabled && $e(d.grid),
      at && [to(at), at.points]
    ]);
  }
  function je(l) {
    if (!d || x.matches || (l.systemId || "") !== j) return;
    const L = j ? l.fromObjectId : l.fromSystemId, C = j ? l.toObjectId : l.toSystemId, N = l.points;
    if (!$.has(L) || !$.has(C) || !Array.isArray(N) || N.length < 2 || !N.every((tt) => Number.isFinite(tt == null ? void 0 : tt.x) && Number.isFinite(tt == null ? void 0 : tt.y))) return;
    const K = ne(l);
    if (!K) return;
    const V = l.stopping ? N.at(-1) : zt(d, ot.aspect, jt() + _e, !0).get(C);
    E = {
      event: l,
      signature: K,
      at: Co(Zt(l.resuming ? N[0] : $.get(L), N.slice(1, -1), V, ot.aspect), ot.aspect, performance.now())
    }, G();
  }
  function Ne(l) {
    et === l || D.aborted || (et = e.inert = l, U.setPaused(l), et ? (cancelAnimationFrame(M), clearTimeout(_), M = 0, gt = void 0) : G());
  }
  return { refresh: Ct, travel: je, dispose: se, setPaused: Ne };
}
export {
  li as mount
};
