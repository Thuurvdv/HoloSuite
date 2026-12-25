import { G as Ye, E as ho, B as uo, s as Ie, o as po, n as Ze, m as fo, d as mo, C as go, A as yo, z as He, t as se, h as bo, i as _o, k as Fe, T as Be, q as qe, j as wo, p as Mo, c as vo, b as xo, u as Po, w as So, x as Eo, v as To, f as Do, g as Io, e as ko, a as ke, D as te, r as Oe, l as Oo, y as Co } from "./main-BDUrZPNZ.js";
import { m as Yt, d as Ut, n as le, A as ie, g as Ke, j as Ro, L as Lo, C as Ft, c as Ao, h as Ge, t as jo, p as No, w as zo, f as Ce, b as ne, F as Re, a as Uo, D as Yo, q as Zo, l as Ho, x as $, k as xt, G as Fo, y as Bo, z as qo, r as Ko, E as Go, i as Xe, I as Xo, O as Wo, v as Vo, S as Jo, e as Qo, M as vt, T as Mt, Q as Le, u as Ae, V as lt, R as $o, o as ts, P as es, B as os, W as ss, s as is } from "./planet-renderer-CoKjDxoL.js";
function Zt(e = Ye) {
  return {
    aspect: e,
    world: ({ x: t, y: o, elevation: i = 0 }) => ({ x: (t - 50) * e, y: i, z: o - 50 }),
    chart: ({ x: t, z: o }) => ({ x: t / e + 50, y: o + 50 })
  };
}
function ee(e, t, o, i) {
  const s = e.layout.positions(t, o, i), n = /* @__PURE__ */ new Map();
  for (const [c, a] of s) {
    const r = e.byId.get(c), g = e.layout.attachments.get(c), l = g && n.get(g.attachment.centerId), f = r.obscured ? 0 : r.elevation;
    if (!g || !l) n.set(c, { ...a, elevation: f });
    else {
      const y = s.get(g.attachment.centerId);
      n.set(c, We(l, a.x - y.x, a.y - y.y, r.inclination));
    }
  }
  return n;
}
function Bt(e) {
  return (e.kind === "star" ? 4.2 : e.kind === "moon" ? 1.65 : 2.85) * e.scale3d;
}
function ns(e, t, o) {
  const i = Zt(o);
  return e.markers.map((s) => ({
    ...i.world(t.get(s.id)),
    radius: s.obscured ? 2 : e.systemId ? Bt(s) * (s.iconStyle === "ringed" ? 1.7 : 1) : 2 * s.scale3d
  }));
}
function We(e, t, o, i) {
  const s = i * Math.PI / 180;
  return {
    x: e.x + t,
    y: e.y + o * Math.cos(s),
    elevation: (e.elevation ?? 0) + o * Math.sin(s)
  };
}
function ae(e, t, o, i) {
  const s = [e, ...t, o], n = [0];
  for (let r = 1; r < s.length; r++) n.push(n[r - 1] + Math.hypot(
    (s[r].x - s[r - 1].x) * i,
    s[r].y - s[r - 1].y
  ));
  const c = n.at(-1), a = e.elevation ?? 0;
  return s.map((r, g) => ({
    ...r,
    elevation: a + ((o.elevation ?? 0) - a) * (c ? n[g] / c : g / (s.length - 1))
  }));
}
function as(e) {
  return e.map((t, o) => [t, e[(o + 1) % e.length]]);
}
const rs = (e) => Math.round(e.x * 1e6) + "," + Math.round(e.y * 1e6);
function ls(e) {
  const t = [], o = new Map(e.map.factions.map((n) => [n.id, n])), i = /* @__PURE__ */ new Map(), s = e.owner.navigation;
  for (const n of Object.keys(s.sectors)) {
    const c = s.sectors[n].factionId;
    o.has(c) && Ie(n) && i.set(n, c);
  }
  for (const [n, c] of i) {
    const a = [n];
    i.delete(n);
    const r = [], g = /* @__PURE__ */ new Map();
    for (; a.length; ) {
      const m = Ie(a.pop());
      for (const w of po(m)) {
        const v = Ze(w);
        i.get(v) === c && (i.delete(v), a.push(v));
      }
      const p = fo(m, e.grid);
      r.push(p);
      for (const w of as(p)) {
        const v = w.map(rs).sort().join("/");
        g.delete(v) || g.set(v, w);
      }
    }
    const { name: l, color: f } = o.get(c), y = e.environment.thickness / 2, D = [...g.values()], M = D.reduce((m, [p]) => p.y < m.y ? p : m, D[0][0]);
    t.push({ name: l, color: f, caps: r, edges: D, bottom: -y, top: y, label: { ...M, elevation: y } });
  }
  return t;
}
function cs(e, t, o) {
  const i = e.markers.map((c) => ({ ...c, ...t.get(c.id), ...o == null ? void 0 : o.get(c.id) })), s = mo(i, e.map.factions, { cluster: !e.systemId }), n = ([c, a]) => ({ x: c, y: a });
  return s.filter((c) => c.visible).map((c) => {
    const a = new Set(c.members.map(([l, f]) => l + "," + f));
    let r = 1 / 0, g = -1 / 0;
    for (const l of i) {
      if (l.obscured || l.factionId !== c.id) continue;
      const f = Math.min(100, Math.max(0, l.x)) + "," + Math.min(100, Math.max(0, l.y));
      if (!a.has(f)) continue;
      const y = Math.max(e.environment.thickness / 2, e.systemId ? Bt(l) * 1.1 : 0);
      r = Math.min(r, l.elevation - y), g = Math.max(g, l.elevation + y);
    }
    return {
      name: c.name,
      color: c.color,
      caps: c.caps.map((l) => l.map(n)),
      edges: c.edges.map(([l, f]) => [n(l), n(f)]),
      bottom: r,
      top: g,
      label: { x: c.labelX, y: c.labelY, elevation: g }
    };
  });
}
function hs(e) {
  const t = new Yt(new Ut(), new le({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.055,
    side: Ke,
    depthWrite: !1,
    blending: ie,
    forceSinglePass: !0
  })), o = new Ro(new Ut(), new Lo({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.41,
    depthWrite: !1,
    blending: ie
  }));
  e.add(t, o);
  let i = null, s = /* @__PURE__ */ new Map(), n = 0, c = [], a = [];
  function r(l, f) {
    let y = l.geometry;
    if (!y.attributes.position || y.attributes.position.count < f) {
      y.dispose(), y = l.geometry = new Ut();
      const p = Math.max(128, 2 ** Math.ceil(Math.log2(f || 1)));
      for (const w of ["position", "color"]) y.setAttribute(
        w,
        new Ao(new Float32Array(p * 3), 3).setUsage(Ge)
      );
    }
    y.setDrawRange(0, f), l.frustumCulled = !1;
    const { position: D, color: M } = y.attributes;
    D.needsUpdate = M.needsUpdate = !0;
    let m = 0;
    return (p, w, v) => {
      D.setXYZ(m, (p.x - 50) * n, w, p.y - 50), M.setXYZ(m++, v.r, v.g, v.b);
    };
  }
  function g(l, f, y, D, M, m, p = !0) {
    if (t.visible = o.visible = D && !!l.map.factions.length, !t.visible) return;
    const w = ho(l.owner.navigation, l.map.factions);
    if (l === i && n === y && (w || !M || !uo(l.markers, s, f))) return;
    i = l, s = f, n = y;
    const v = !w && l.systemId && m !== void 0 ? l.layout.positions(y, m, p) : void 0;
    c = w ? ls(l) : cs(l, f, v);
    let d = 0, T = 0;
    for (const A of c) {
      for (const R of A.caps) d += (R.length - 2) * 6;
      d += A.edges.length * 6, T += A.edges.length * 6;
    }
    const P = r(t, d), _ = r(o, T), I = Zt(y);
    a = [];
    for (const { caps: A, edges: R, bottom: N, top: x, color: C } of c) {
      const b = new Ft(C), k = b.clone().multiplyScalar(0.14);
      for (const E of A) for (let j = 1; j < E.length - 1; j++)
        P(E[0], x, b), P(E[j], x, b), P(E[j + 1], x, b), P(E[0], N, b), P(E[j + 1], N, b), P(E[j], N, b);
      for (const [E, j] of R)
        P(E, N, b), P(j, N, b), P(E, x, b), P(j, N, b), P(j, x, b), P(E, x, b), _(E, x, b), _(j, x, b), _(E, N, b), _(j, N, b), _(E, x, k), _(E, N, k), a.push(I.world({ ...E, elevation: N }), I.world({ ...E, elevation: x }));
    }
  }
  return {
    update: g,
    get bounds() {
      return t.visible ? a : [];
    },
    get labels() {
      return t.visible ? c : [];
    },
    dispose() {
      for (const l of [t, o])
        l.geometry.dispose(), l.material.dispose(), e.remove(l);
    }
  };
}
function ds(e) {
  const t = {
    panorama: { value: null },
    brightness: { value: 1 },
    viewAspect: { value: 1 },
    bundled: { value: !1 }
  }, o = new jo({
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
  }), i = new Yt(new No(2, 2), o);
  return i.frustumCulled = !1, i.renderOrder = -100, e.add(i), {
    update(s, n, c, a) {
      t.bundled.value = a, i.visible = !!s, t.panorama.value = s ?? null, t.brightness.value = n, t.viewAspect.value = c;
    },
    dispose() {
      i.geometry.dispose(), o.dispose();
    }
  };
}
function J(e, t, o) {
  const i = document.createElement("button");
  i.type = "button", i.title = i.ariaLabel = t;
  const s = {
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
  if (s[t]) {
    const n = document.createElement("i");
    n.className = "fa-solid fa-" + s[t], n.ariaHidden = "true", i.append(n);
  }
  return ["Zoom in", "Zoom out", "Exit 3D"].includes(t) || Q(i, t === "↑ Galaxy" ? "Galaxy" : t, "span"), i.onclick = o, e.append(i), i;
}
function Q(e, t, o = "p") {
  const i = document.createElement(o);
  return i.textContent = t, e.append(i), i;
}
function re(e, t, o, i, s) {
  const n = document.createElement("select");
  return n.ariaLabel = t, Ht(n, o, i), n.onchange = () => s(n.value), e.append(n), n;
}
function Ht(e, t, o) {
  (t.length !== e.length || t.some(([i, s], n) => i !== e.options[n].value || s !== e.options[n].text)) && e.replaceChildren(...t.map(([i, s]) => new Option(s, i))), e.value !== o && (e.value = o);
}
function us(e, t, o) {
  const i = document.createElement("section");
  t.append(i);
  let s = {}, n = [], c = null, a = "", r = "";
  const g = re(i, "Route", [], "", (m) => {
    s.routeId = m, c && M(c, a, !0);
  }), l = Q(i, "", "div"), f = [
    J(i, "Travel", () => y()),
    J(i, "Request travel", () => y())
  ];
  i.hidden = !0;
  function y() {
    if (!c || !s.routeId || !n.length) return;
    const { map: m, systemId: p } = c, w = structuredClone(s);
    m.playerMode ? p ? e.requestTravelToObject(m.id, p, a, w) : e.requestTravelToSystem(m.id, a, w) : e.initiateGMTravel(m.id, p, a, w);
  }
  function D() {
    s = {}, n = [], c = null, i.hidden = !0;
  }
  function M(m, p, w = !1) {
    var k;
    n = [];
    const { map: v, systemId: d } = m, T = go(v, d, p, v.playerMode);
    if (!T) return D();
    const { owner: P, from: _, to: I } = T, A = P.navigation, R = m.routes.filter((E) => yo(E, _.id, I.id)).map((E) => [E.id, E.type + " · " + E.fromName + " → " + E.toName]);
    c = m, a = p, R.some(([E]) => E === s.routeId) || (s.routeId = (k = R[0]) == null ? void 0 : k[0]), i.hidden = !1, g.hidden = R.length <= 1, Ht(g, R, s.routeId ?? "");
    let N = "Travel is unavailable for this course.";
    const x = s.routeId && He(P, _, I, s, {
      ...T,
      onUnavailable: (E) => {
        N = E;
      }
    }), C = [];
    if (!R.length) C.push("No saved route.");
    else if (!x) C.push(N);
    else {
      n = x.points, w && se("plotRoute"), C.push(bo(x));
      const E = _o(Fe(), x);
      E && C.push(E), d && x.hex && C.push("Estimates use saved orbit positions."), v.playerMode && x.hex && C.push("Estimate uses known sectors.");
      for (const j of new Set(x.path.slice(1).map(Ze))) {
        const L = A.sectors[j];
        if (!L) continue;
        const q = [
          L.name,
          L.description,
          L.fuelMultiplier !== 1 && "fuel ×" + L.fuelMultiplier,
          L.timeMultiplier !== 1 && "time ×" + L.timeMultiplier,
          L.extraFuel && "+" + L.extraFuel + " fuel",
          L.extraHours && "+" + L.extraHours + " h",
          L.encounterChance && L.encounterChance + "% encounter"
        ].filter(Boolean);
        q.length && C.push(q.join(" · "));
      }
    }
    const b = JSON.stringify(C);
    if (r !== b) {
      r = b, l.replaceChildren();
      for (const E of C) Q(l, E);
    }
    f[0].hidden = !x || v.playerMode, f[1].hidden = !x || !v.playerMode, o();
  }
  return { show: M, reset: D, get preview() {
    return n;
  } };
}
function ps(e, t, o) {
  const i = [0];
  for (let s = 1; s < e.length; s++) i.push(i[s - 1] + Math.hypot(
    (e[s].x - e[s - 1].x) * t,
    e[s].y - e[s - 1].y
  ));
  return (s) => {
    const n = (s - o) / Be;
    if (n >= 1) return null;
    const c = i.at(-1);
    if (!c && e[0].elevation != null && e.at(-1).elevation != null) {
      const y = e[0].elevation;
      return { ...e[0], elevation: y + Math.max(0, n) * (e.at(-1).elevation - y) };
    }
    const a = Math.max(0, n) * c, r = i.findIndex((y) => y > a);
    if (r < 1) return e[0];
    const g = (a - i[r - 1]) / (i[r] - i[r - 1]), l = e[r - 1].elevation, f = e[r].elevation;
    return { ...l != null && f != null ? { elevation: l + (f - l) * g } : {}, x: e[r - 1].x + (e[r].x - e[r - 1].x) * g, y: e[r - 1].y + (e[r].y - e[r - 1].y) * g };
  };
}
function fs(e, t, o) {
  let i = 25, s;
  for (const n of e)
    for (const [c, a] of n.segments) {
      const r = a.x - c.x, g = a.y - c.y, l = r * r + g * g, f = l ? Math.max(0, Math.min(1, ((t - c.x) * r + (o - c.y) * g) / l)) : 0, y = (t - c.x - f * r) ** 2 + (o - c.y - f * g) ** 2;
      y <= i && (i = y, s = n.name);
    }
  return s;
}
function ms(e, t, o, i, s, n, c, a, r, g) {
  const l = [];
  function f(y, D, M, m = 1, p) {
    e.beginPath();
    let w;
    for (const v of y) {
      const d = s(v);
      if (d.z > 1 || d.z < -1) {
        w = void 0;
        continue;
      }
      w ? (e.lineTo(d.x, d.y), p == null || p.push([w, d])) : e.moveTo(d.x, d.y), w = d;
    }
    e.lineWidth = m, e.strokeStyle = D, e.globalAlpha = M, e.stroke();
  }
  if (e.save(), n.Labels) for (const y of r) {
    const D = s(y.label);
    D.z < -1 || D.z > 1 || (e.fillStyle = y.color, e.font = "600 11px Segoe UI", e.textAlign = "center", e.fillText(y.name, D.x, D.y - 7, 150));
  }
  if (n.Orbits) for (const y of t.guides) {
    const D = o.get(y.centerId), M = qe(y.radius, i);
    for (const m of y.profiles)
      f(Array.from({ length: 97 }, (p, w) => {
        const v = M.y * Math.sin(w * Math.PI / 48);
        return We(D, M.x * Math.cos(w * Math.PI / 48), v, m);
      }), a, 0.34);
  }
  if (n.Routes) {
    for (const M of t.routes) {
      const m = o.get(M.from.id), p = o.get(M.to.id), w = M.bends, v = { dangerous: "#ff667d", restricted: "#ffd166", smuggler: "#bb8aff", safe: "#62ffb6" }[M.type] || a, d = [];
      f(ae(m, w, p, i), v, 0.62, 1.5, d), l.push({ name: M.name, segments: d });
    }
    const y = o.get(t.current), D = o.get(g);
    c.length && y && D && f(ae(y, c.slice(1, -1), D, i), "#ffd166", 0.95, 2.4);
  }
  return e.restore(), l;
}
function gs(e, t, o, i) {
  t && (e.emissive.set(o), e.emissiveIntensity = 0.12), !(!t && !i) && (e.customProgramCacheKey = () => t ? "gmf-stellar" : "gmf-limb", e.onBeforeCompile = (s) => {
    const n = t ? "outgoingLight = totalEmissiveRadiance + diffuseColor.rgb * (1.22 - .52 * limb);" : "outgoingLight += vec3(.16,.47,.86) * (pow(limb, 3.) * .45 + pow(limb, 9.));";
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
      float limb = 1. - saturate(dot(normal, normalize(vViewPosition)));
      ${n}
      #include <opaque_fragment>`);
  });
}
function ys(e) {
  const t = new le({ color: e, side: Ke, transparent: !0, depthWrite: !1, forceSinglePass: !0 });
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
function bs() {
  const e = [], t = [];
  function o(s, n) {
    var r, g;
    const c = s.attributes.position, a = new Ft(n);
    for (let l = 0; l < (((r = s.index) == null ? void 0 : r.count) ?? c.count); l++) {
      const f = ((g = s.index) == null ? void 0 : g.getX(l)) ?? l;
      e.push(c.getX(f), c.getY(f), c.getZ(f)), t.push(a.r, a.g, a.b);
    }
    s.dispose();
  }
  o(new zo(0.68, 0.085, 8, 48).rotateX(Math.PI / 2), "#a2b3c6"), o(new Ce(0.21, 0.17, 1.25, 8), "#74889d");
  for (const s of [-1, 1])
    o(new ne(0.52, 0.09, 0.11).translate(s * 0.43, 0, 0), "#eef2ff"), o(new ne(0.36, 0.055, 0.86).translate(s * 0.93, 0, 0), "#389fbf"), o(new Ce(0.235, 0.235, 0.09, 8).translate(0, s * 0.46, 0), "#50eeff");
  const i = new Ut();
  return i.setAttribute("position", new Re(e, 3)), i.setAttribute("color", new Re(t, 3)), i.computeVertexNormals(), i;
}
function _s(e, t) {
  const o = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function c() {
    var p;
    const m = /* @__PURE__ */ new Map();
    for (const [w, { mesh: v, key: d }] of s)
      v.material.transparent || (m.has(d) || m.set(d, []), m.get(d).push(w));
    for (const [w, v] of n)
      ((p = m.get(w)) == null ? void 0 : p.length) !== v.count && (e.remove(v), v.dispose(), n.delete(w));
    for (const [w, v] of m) {
      const d = s.get(v[0]).mesh;
      if (v.length > 1 && !n.has(w)) {
        const T = new Xe(d.geometry, d.material, v.length);
        T.instanceMatrix.setUsage(Ge), n.set(w, T), e.add(T);
      }
      v.forEach((T, P) => {
        const _ = s.get(T).mesh;
        _.visible = v.length === 1, _.userData.index = P;
      });
    }
  }
  const a = /* @__PURE__ */ new Map(), r = new Uo(14477823, 2.1), g = new Yo(16775143, 2.65);
  g.position.set(-2, 4, 3);
  const l = Array.from({ length: 3 }, () => new Zo(16777215, 0, 85, 2));
  e.add(r, g, ...l);
  const f = [];
  function y(m, p) {
    const w = /* @__PURE__ */ new Set(), v = /* @__PURE__ */ new Set();
    f.length = 0;
    for (const d of m != null && m.systemId ? m.markers : []) {
      if (d.obscured) continue;
      const T = d.kind === "star", P = wo(d);
      if (T && f.length < l.length && (l[f.length].color.set((P == null ? void 0 : P.color) || d.iconColor || "#ffe2a4"), f.push(d.id)), !P || ["other", "anomaly"].includes(d.kind) && P.preset === "ice") continue;
      const _ = d.kind === "station" && P.preset === "ice" && P.shape === "sphere", { shape: I, texture: A, color: R, preset: N } = _ ? { ...P, shape: "station", texture: null, color: "#ffffff" } : P, x = p ? "holographic" : P.finish, C = JSON.stringify([I, A, R, N, x, T, d.kind, d.iconStyle, p]);
      w.add(d.id), v.add(C);
      const b = s.get(d.id);
      if (d.iconStyle === "ringed" && v.add(p ? "ring-holo" : "ring"), (b == null ? void 0 : b.key) === C) continue;
      b && e.remove(b.group);
      const k = new Fo();
      if (o.has(I) || o.set(I, _ ? bs() : Bo(I, !0)), !i.has(C)) {
        const L = qo(I, x);
        _ && (L.vertexColors = !0), L.isMeshStandardMaterial && N !== "black-hole" && gs(L, T, R, I === "sphere" && d.kind !== "moon"), i.set(C, L);
      }
      const E = new Yt(o.get(I), i.get(C));
      if (E.rotation.y = 0.5, k.add(E), d.iconStyle === "ringed") {
        o.has("ring") || o.set("ring", new Ko(1.19, 1.69, 128));
        const L = p ? "ring-holo" : "ring";
        i.has(L) || i.set(L, ys(p ? t : "#eee1cb"));
        const q = new Yt(o.get("ring"), i.get(L));
        q.rotation.x = -Math.PI / 2, k.add(q);
      }
      const j = T && N !== "black-hole" ? "sun" : N;
      if (j === "sun" || j === "black-hole") {
        a.has(j) || a.set(j, Go(j));
        const L = a.get(j).sprite.clone();
        j === "sun" && (L.material.blending = ie, L.position.set(0, 0, 0)), k.add(L);
      }
      e.add(k), s.set(d.id, { group: k, key: C, path: A || "", color: p ? t : R, mesh: E });
    }
    for (const [d, T] of s) w.has(d) || (e.remove(T.group), s.delete(d));
    for (const [d, T] of i) v.has(d) || (T.dispose(), i.delete(d));
    return c(), l.forEach((d, T) => {
      d.intensity = f[T] ? 330 : 0;
    }), [...s.values()].map((d) => d.path);
  }
  function D(m, p, w, v, d, T, P, _) {
    let I = !1;
    P.clear(), v.updateMatrixWorld();
    const A = new $(), R = new Ho(), N = d * 0.5 * v.projectionMatrix.elements[5];
    for (const x of m.markers) {
      const C = s.get(x.id);
      if (!C) continue;
      const { group: b, mesh: k, path: E, color: j } = C;
      b.position.copy(w(p.get(x.id)));
      const L = -A.copy(b.position).applyMatrix4(v.matrixWorldInverse).z, q = N / Math.max(0.01, L), nt = Math.max(7 / q, Bt(x));
      if (b.scale.setScalar(nt), b.rotation.z = xt.degToRad(x.axialTilt), k.rotation.y = 0.5 + xt.degToRad(_ * 1e-3 * x.rotationSpeed % 360), x.rotationSpeed && L > 0) {
        A.applyMatrix4(v.projectionMatrix);
        const W = 2 * nt * q / d;
        Math.abs(A.x) <= 1 + W * v.projectionMatrix.elements[0] / v.projectionMatrix.elements[5] && Math.abs(A.y) <= 1 + W && (I = !0);
      }
      P.set(x.id, nt * q);
      const tt = n.get(C.key);
      tt && (b.updateMatrix(), k.updateMatrix(), tt.setMatrixAt(k.userData.index, R.multiplyMatrices(b.matrix, k.matrix)));
      const at = k.material, dt = T(E) ?? null;
      at.map !== dt && (at.map = dt, at.needsUpdate = !0), at.color.set(dt ? "#ffffff" : j);
    }
    for (const x of n.values())
      x.instanceMatrix.needsUpdate = !0, x.computeBoundingSphere();
    return f.forEach((x, C) => l[C].position.copy(w(p.get(x)))), I;
  }
  function M() {
    n.forEach((m) => m.dispose()), o.forEach((m) => m.dispose()), i.forEach((m) => m.dispose()), a.forEach((m) => {
      m == null || m.texture.dispose(), m == null || m.material.dispose();
    }), l.forEach((m) => m.dispose());
  }
  return { sync: y, update: D, dispose: M };
}
function ws(e) {
  const t = new Xo(1, 0), o = new ne(1.6, 0.45, 0.8), i = new le(), s = new Wo();
  let n = [];
  function c() {
    for (const { mesh: a } of n)
      e.remove(a), a.dispose();
    n = [];
  }
  return {
    sync(a) {
      c();
      for (const r of (a == null ? void 0 : a.layout.rings) ?? []) {
        if (!r.belt) continue;
        const g = vo(r), l = new Xe(r.belt.kind === "asteroids" ? t : o, i, g.length), f = new Ft(xo(r.belt.kind));
        g.forEach((y, D) => l.setColorAt(D, f.clone().multiplyScalar(0.65 + y.size))), l.frustumCulled = !1, l.visible = !1, e.add(l), n.push({ centerId: r.centerId, settings: r.belt, radius: r.radius + r.belt.width / 2, particles: g, mesh: l });
      }
    },
    update(a, r, g, l, f, y) {
      const D = Math.min(1, r);
      for (const M of n) {
        const { centerId: m, particles: p, mesh: w, settings: v } = M, d = a.get(m);
        if (w.visible = l && !!d, !w.visible || !d) continue;
        const T = g(d);
        w.position.set(T.x, T.y, T.z), w.rotation.y = -xt.degToRad(Mo(v, f, y)), M.aspect !== r && (M.aspect = r, p.forEach((P, _) => {
          s.position.set(P.x * D, P.height, P.y * D), s.rotation.set(P.angle * 2, P.angle, P.angle / 2), s.scale.set(P.size, P.size * 0.8, P.size), s.updateMatrix(), w.setMatrixAt(_, s.matrix);
        }), w.instanceMatrix.needsUpdate = !0);
      }
    },
    bounds(a, r, g) {
      return n.flatMap(({ centerId: l, radius: f, mesh: y }) => {
        const D = a.get(l);
        if (!y.visible || !D) return [];
        const M = qe(f, r);
        return [
          g({ ...D, x: D.x - M.x, y: D.y - M.y }),
          g({ ...D, x: D.x + M.x, y: D.y + M.y })
        ];
      });
    },
    dispose() {
      c(), t.dispose(), o.dispose(), i.dispose();
    }
  };
}
function Ms(e, t) {
  const o = /* @__PURE__ */ new Map();
  function i(s) {
    var c;
    const n = new Set(s.filter(Boolean));
    for (const [a, r] of o) n.has(a) || (r.image.onload = r.image.onerror = null, (c = r.texture) == null || c.dispose(), o.delete(a));
    for (const a of n) if (!o.has(a)) {
      const r = new Image(), g = { image: r, pending: !0 };
      o.set(a, g), r.crossOrigin = "anonymous", r.onload = () => {
        if (o.get(a) !== g) return;
        g.pending = !1;
        const l = Math.min(1, t / Math.max(r.width, r.height));
        let f = r;
        l < 1 && (f = document.createElement("canvas"), f.width = Math.max(1, Math.round(r.width * l)), f.height = Math.max(1, Math.round(r.height * l)), f.getContext("2d").drawImage(r, 0, 0, f.width, f.height)), g.texture = new Vo(f), g.texture.colorSpace = Jo, g.texture.needsUpdate = !0, e();
      }, r.onerror = () => {
        g.pending = !1, e();
      }, r.src = a;
    }
  }
  return {
    sync: i,
    get: (s) => {
      var n;
      return (n = o.get(s)) == null ? void 0 : n.texture;
    },
    pending: (s) => {
      var n;
      return ((n = o.get(s)) == null ? void 0 : n.pending) === !0;
    },
    dispose: () => i([])
  };
}
function vs(e, t, o, i = !1) {
  var m;
  if (!e || o && e.visibility !== "players") return null;
  const s = Po(e, { playerMode: o, factionsDisabled: i }), n = t && s.systems.find((p) => p.id === t);
  if (t && (!n || n.obscured)) return null;
  const c = n || s, a = n ? So(n, s, o) : s.systems, r = n ? Eo(n, a, o) : s.routes;
  To(r, c, n ? a : void 0, o);
  for (const p of r) p.bends = p.waypoints;
  const g = Do(a, new Set(a.filter((p) => p.obscured).map((p) => p.id))), l = c.navigation.grid, f = new Map(a.map((p) => [p.id, p])), y = g.rings.map((p) => ({ ...p, profiles: /* @__PURE__ */ new Set() })), D = new Map(y.map((p) => [JSON.stringify([p.centerId, p.id]), p.profiles])), M = /* @__PURE__ */ new Set();
  for (const [p, { attachment: w, orbit: v }] of g.attachments) {
    (w.period > 0 || M.has(w.centerId)) && M.add(p);
    const { inclination: d } = f.get(p);
    (m = D.get(JSON.stringify([w.centerId, v.id]))) == null || m.add(d);
  }
  for (const { profiles: p } of y) p.size || p.add(0);
  return {
    owner: c,
    map: s,
    markers: a,
    byId: f,
    guides: y,
    moving: M,
    routes: r,
    layout: g,
    systemId: t,
    grid: l,
    environment: Io(s, n),
    aspect: (p) => l.enabled ? l.aspect : p || Ye,
    current: n ? s.currentSystemId === t ? s.currentLocation.objectId : "" : s.currentSystemId
  };
}
const je = { type: "change" }, ce = { type: "start" }, Ve = { type: "end" }, zt = new $o(), Ne = new ts(), xs = Math.cos(70 * xt.DEG2RAD), K = new $(), st = 2 * Math.PI, Y = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, oe = 1e-6;
class Ps extends Qo {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, o = null) {
    super(t, o), this.state = Y.NONE, this.target = new $(), this.cursor = new $(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: vt.ROTATE, MIDDLE: vt.DOLLY, RIGHT: vt.PAN }, this.touches = { ONE: Mt.ROTATE, TWO: Mt.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new $(), this._lastQuaternion = new Le(), this._lastTargetPosition = new $(), this._quat = new Le().setFromUnitVectors(t.up, new $(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new Ae(), this._sphericalDelta = new Ae(), this._scale = 1, this._panOffset = new $(), this._rotateStart = new lt(), this._rotateEnd = new lt(), this._rotateDelta = new lt(), this._panStart = new lt(), this._panEnd = new lt(), this._panDelta = new lt(), this._dollyStart = new lt(), this._dollyEnd = new lt(), this._dollyDelta = new lt(), this._dollyDirection = new $(), this._mouse = new lt(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = Es.bind(this), this._onPointerDown = Ss.bind(this), this._onPointerUp = Ts.bind(this), this._onContextMenu = Ls.bind(this), this._onMouseWheel = ks.bind(this), this._onKeyDown = Os.bind(this), this._onTouchStart = Cs.bind(this), this._onTouchMove = Rs.bind(this), this._onMouseDown = Ds.bind(this), this._onMouseMove = Is.bind(this), this._interceptControlDown = As.bind(this), this._interceptControlUp = js.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(je), this.update(), this.state = Y.NONE;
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
    K.copy(o).sub(this.target), K.applyQuaternion(this._quat), this._spherical.setFromVector3(K), this.autoRotate && this.state === Y.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, s = this.maxAzimuthAngle;
    isFinite(i) && isFinite(s) && (i < -Math.PI ? i += st : i > Math.PI && (i -= st), s < -Math.PI ? s += st : s > Math.PI && (s -= st), i <= s ? this._spherical.theta = Math.max(i, Math.min(s, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + s) / 2 ? Math.max(i, this._spherical.theta) : Math.min(s, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let n = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const c = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), n = c != this._spherical.radius;
    }
    if (K.setFromSpherical(this._spherical), K.applyQuaternion(this._quatInverse), o.copy(this.target).add(K), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let c = null;
      if (this.object.isPerspectiveCamera) {
        const a = K.length();
        c = this._clampDistance(a * this._scale);
        const r = a - c;
        this.object.position.addScaledVector(this._dollyDirection, r), this.object.updateMatrixWorld(), n = !!r;
      } else if (this.object.isOrthographicCamera) {
        const a = new $(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const r = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), n = r !== this.object.zoom;
        const g = new $(this._mouse.x, this._mouse.y, 0);
        g.unproject(this.object), this.object.position.sub(g).add(a), this.object.updateMatrixWorld(), c = K.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      c !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(c).add(this.object.position) : (zt.origin.copy(this.object.position), zt.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(zt.direction)) < xs ? this.object.lookAt(this.target) : (Ne.setFromNormalAndCoplanarPoint(this.object.up, this.target), zt.intersectPlane(Ne, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const c = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), c !== this.object.zoom && (this.object.updateProjectionMatrix(), n = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, n || this._lastPosition.distanceToSquared(this.object.position) > oe || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > oe || this._lastTargetPosition.distanceToSquared(this.target) > oe ? (this.dispatchEvent(je), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? st / 60 * this.autoRotateSpeed * t : st / 60 / 60 * this.autoRotateSpeed;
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
    K.setFromMatrixColumn(o, 0), K.multiplyScalar(-t), this._panOffset.add(K);
  }
  _panUp(t, o) {
    this.screenSpacePanning === !0 ? K.setFromMatrixColumn(o, 1) : (K.setFromMatrixColumn(o, 0), K.crossVectors(this.object.up, K)), K.multiplyScalar(t), this._panOffset.add(K);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, o) {
    const i = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const s = this.object.position;
      K.copy(s).sub(this.target);
      let n = K.length();
      n *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * n / i.clientHeight, this.object.matrix), this._panUp(2 * o * n / i.clientHeight, this.object.matrix);
    } else this.object.isOrthographicCamera ? (this._panLeft(t * (this.object.right - this.object.left) / this.object.zoom / i.clientWidth, this.object.matrix), this._panUp(o * (this.object.top - this.object.bottom) / this.object.zoom / i.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = !1);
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
    const i = this.domElement.getBoundingClientRect(), s = t - i.left, n = o - i.top, c = i.width, a = i.height;
    this._mouse.x = s / c * 2 - 1, this._mouse.y = -(n / a) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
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
    this._rotateLeft(st * this._rotateDelta.x / o.clientHeight), this._rotateUp(st * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(st * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), o = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-st * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), o = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(st * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), o = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-st * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), o = !0;
        break;
    }
    o && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const o = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + o.x), s = 0.5 * (t.pageY + o.y);
      this._rotateStart.set(i, s);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const o = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + o.x), s = 0.5 * (t.pageY + o.y);
      this._panStart.set(i, s);
    }
  }
  _handleTouchStartDolly(t) {
    const o = this._getSecondPointerPosition(t), i = t.pageX - o.x, s = t.pageY - o.y, n = Math.sqrt(i * i + s * s);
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
      const i = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + i.x), n = 0.5 * (t.pageY + i.y);
      this._rotateEnd.set(s, n);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const o = this.domElement;
    this._rotateLeft(st * this._rotateDelta.x / o.clientHeight), this._rotateUp(st * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const o = this._getSecondPointerPosition(t), i = 0.5 * (t.pageX + o.x), s = 0.5 * (t.pageY + o.y);
      this._panEnd.set(i, s);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const o = this._getSecondPointerPosition(t), i = t.pageX - o.x, s = t.pageY - o.y, n = Math.sqrt(i * i + s * s);
    this._dollyEnd.set(0, n), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const c = (t.pageX + o.x) * 0.5, a = (t.pageY + o.y) * 0.5;
    this._updateZoomParameters(c, a);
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
    o === void 0 && (o = new lt(), this._pointerPositions[t.pointerId] = o), o.set(t.pageX, t.pageY);
  }
  _getSecondPointerPosition(t) {
    const o = t.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[o];
  }
  //
  _customWheelEvent(t) {
    const o = t.deltaMode, i = {
      clientX: t.clientX,
      clientY: t.clientY,
      deltaY: t.deltaY
    };
    switch (o) {
      case 1:
        i.deltaY *= 16;
        break;
      case 2:
        i.deltaY *= 100;
        break;
    }
    return t.ctrlKey && !this._controlActive && (i.deltaY *= 10), i;
  }
}
function Ss(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function Es(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function Ts(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Ve), this.state = Y.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], o = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: o.x, pageY: o.y });
      break;
  }
}
function Ds(e) {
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
    case vt.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = Y.DOLLY;
      break;
    case vt.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = Y.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = Y.ROTATE;
      }
      break;
    case vt.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = Y.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = Y.PAN;
      }
      break;
    default:
      this.state = Y.NONE;
  }
  this.state !== Y.NONE && this.dispatchEvent(ce);
}
function Is(e) {
  switch (this.state) {
    case Y.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case Y.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case Y.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function ks(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== Y.NONE || (e.preventDefault(), this.dispatchEvent(ce), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(Ve));
}
function Os(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function Cs(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case Mt.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = Y.TOUCH_ROTATE;
          break;
        case Mt.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = Y.TOUCH_PAN;
          break;
        default:
          this.state = Y.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case Mt.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = Y.TOUCH_DOLLY_PAN;
          break;
        case Mt.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = Y.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = Y.NONE;
      }
      break;
    default:
      this.state = Y.NONE;
  }
  this.state !== Y.NONE && this.dispatchEvent(ce);
}
function Rs(e) {
  switch (this._trackPointer(e), this.state) {
    case Y.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case Y.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case Y.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case Y.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = Y.NONE;
  }
}
function Ls(e) {
  this.enabled !== !1 && e.preventDefault();
}
function As(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function js(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const kt = new $(0, 0.74, 1).normalize(), Ns = Math.tan(21 * Math.PI / 180);
function zs(e, t) {
  const o = new es(42, 1, 0.05, 5e4);
  let i = 1, s = 1, n = !0, c = [];
  const a = new Ps(o, e);
  let r, g = !1, l = 1, f = null;
  const y = () => o;
  function D() {
    g = !1, f = null, l = 1;
  }
  let M;
  a.screenSpacePanning = !0, a.minDistance = 2, a.maxDistance = 2e4, a.addEventListener("change", () => {
    g && !f && M && a.target.distanceToSquared(M) > 1e-4 && (g = !1), t();
  }), a.addEventListener("start", () => {
    n = !1, f = null;
  });
  function m(_) {
    a.enabled = !_, _ ? r ?? (r = performance.now()) : r !== void 0 && (f && (f.start += performance.now() - r), r = void 0);
  }
  function p() {
    D(), n = !0;
    const _ = new os(), I = new $();
    for (const b of c)
      _.expandByPoint(I.copy(b).addScalar(b.radius ?? 0)), _.expandByPoint(I.copy(b).subScalar(b.radius ?? 0));
    _.isEmpty() && (_.expandByPoint(I.set(50 * i, 0, 50)), _.expandByPoint(I.negate()));
    const A = _.getCenter(a.target), R = _.getSize(I).multiplyScalar(0.5), N = R.z * kt.z + R.y * kt.y, x = R.y * kt.z + R.z * kt.y, C = N + 1.35 * Math.max(11, x, R.x / s) / Ns;
    o.position.copy(A).addScaledVector(kt, C), o.updateProjectionMatrix(), a.update(), t();
  }
  function w(_, I, A) {
    s = _ / I, i = A, o.aspect = s, o.updateProjectionMatrix(), n && p(), t();
  }
  function v(_, I, A = !1) {
    D(), g = A, n = !1, M = new $().copy(_), f = {
      start: performance.now() - (I ? 430 : 0),
      from: a.target.clone(),
      to: M,
      distance: a.getDistance(),
      radius: Math.max(0.6, _.radius ?? 2)
    }, t();
  }
  function d(_) {
    n = !1, f = null, l = xt.clamp(l * _, 0.1, 10), t();
  }
  function T(_) {
    a.enabled && (_.preventDefault(), _.stopImmediatePropagation(), d(Math.exp(xt.clamp(_.deltaY * (_.deltaMode ? 0.05 : 16e-4), -0.45, 0.45))));
  }
  function P(_, I = !1) {
    if (!a.enabled) return !1;
    g && _ && (M == null || M.copy(_));
    const A = y().position.clone().sub(a.target);
    if (f) {
      const { start: N, from: x, to: C, distance: b, radius: k } = f, E = Math.min(1, (performance.now() - N) / 420), j = 1 - (1 - E) ** 3;
      a.target.lerpVectors(x, C, j), A.setLength(b + (k * 11 - b) * j), E === 1 && (f = null);
    } else if (g && M) a.target.copy(M);
    else if (l === 1) return !1;
    const R = I || Math.abs(l - 1) < 2e-3 ? l : Math.pow(l, 0.24);
    return l /= R, A.multiplyScalar(R), y().position.copy(a.target).add(A), y().updateProjectionMatrix(), a.update(), !!f || l !== 1;
  }
  return e.addEventListener("wheel", T, { capture: !0, passive: !1 }), p(), {
    camera: y,
    home: p,
    setPaused: m,
    resize: w,
    focus: v,
    tick: P,
    zoom: d,
    cancel: D,
    get following() {
      return g;
    },
    frame(_) {
      c = _, n && p();
    },
    snapshot: () => ({ position: y().position.clone(), target: a.target.clone(), pristine: n }),
    restore(_) {
      if (D(), _.pristine) return p();
      n = !1, a.target.copy(_.target), y().position.copy(_.position), y().updateProjectionMatrix(), a.update(), t();
    },
    dispose() {
      e.removeEventListener("wheel", T, !0), a.dispose();
    }
  };
}
function Us(e, t, o) {
  if (e.beginPath(), t === "station" || t === "artificial") e.rect(-o * 0.76, -o * 0.76, o * 1.52, o * 1.52);
  else if (t === "diamond" || t === "star") {
    const i = t === "star" ? 8 : 4;
    for (let s = 0; s < i; s++) {
      const n = s * Math.PI * 2 / i, c = i === 8 && s % 2 ? o * 0.38 : o;
      e.lineTo(Math.cos(n) * c, Math.sin(n) * c);
    }
    e.closePath();
  } else e.arc(0, 0, o * 0.78, 0, Math.PI * 2);
  e.stroke(), (t === "ringed" || t === "gas-giant" || t === "black-hole") && (e.beginPath(), e.ellipse(0, 0, o * 1.24, o * 0.34, -0.32, 0, Math.PI * 2), e.stroke()), ["black-hole", "void"].includes(t) || (e.beginPath(), e.arc(0, 0, o * 0.26, 0, Math.PI * 2), e.fill());
}
const Ys = 33;
function ze(e, t, o, i, s) {
  const n = Ys / Math.max(t.width, t.height, 1);
  e.save(), e.translate(o, i), e.rotate(s), e.shadowBlur = 10, e.shadowColor = "#58d8ff", e.drawImage(t, -t.width * n / 2, -t.height * n / 2, t.width * n, t.height * n), e.restore();
}
function Zs(e, t, o, i, s, n, c, a, r, g) {
  var w, v;
  const l = [], f = /* @__PURE__ */ new Map(), y = t.markers.length > 150, { clientWidth: D, clientHeight: M } = e.canvas, m = t.markers.flatMap((d) => {
    const T = i(o.get(d.id)), P = Math.max(9, a.get(d.id) ?? 16 * (d.obscured ? 1 : d.scale3d));
    return T.z < -1 || T.z > 1 || T.x < -P || T.y < -P || T.x > D + P || T.y > M + P ? [] : [{ m: d, ...T, radius: P }];
  }).sort((d, T) => T.z - d.z);
  e.save(), e.globalCompositeOperation = "destination-out", e.beginPath();
  for (const { m: d, x: T, y: P, radius: _ } of m) a.has(d.id) && (e.moveTo(T + _ * 0.92, P), e.arc(T, P, _ * 0.92, 0, Math.PI * 2));
  e.fill(), e.restore(), e.font = "600 13px Segoe UI, sans-serif", e.textAlign = "center";
  const p = [];
  for (const { m: d, x: T, y: P, pixels: _, radius: I } of m) {
    l.push({ x: T, y: P, id: d.id, radius: I + 5 });
    const A = d.id === t.current, R = s === d.id, N = g ? r : d.factionColor || r;
    if (e.save(), e.translate(T, P), e.strokeStyle = e.fillStyle = N, e.lineWidth = 1.7, e.shadowColor = N, (!y || A || R) && (e.shadowBlur = 8), a.has(d.id) && d.displayMarkerImage && !d.obscured) {
      const b = (w = c(d.displayMarkerImage)) == null ? void 0 : w.image;
      b && e.drawImage(b, I * 0.65, -I - 6, 18, 18);
    }
    if (!a.has(d.id)) {
      const b = (v = c(d.displayMarkerImage)) == null ? void 0 : v.image;
      b ? e.drawImage(b, -I, -I, 2 * I, 2 * I) : Us(e, d.obscured ? "diamond" : d.iconStyle, I);
    }
    A && (e.strokeStyle = "#62ffb6", e.beginPath(), e.arc(0, 0, I + 4, 0, Math.PI * 2), e.stroke());
    const x = I + 10;
    if (R) {
      e.strokeStyle = e.shadowColor = "#ffd166";
      const b = Math.min(20, x * 0.48);
      e.beginPath();
      for (const k of [-1, 1]) for (const E of [-1, 1])
        e.moveTo(k * x, E * (x - b)), e.lineTo(k * x, E * x), e.lineTo(k * (x - b), E * x);
      e.stroke();
    }
    e.restore();
    const C = R ? 2 : A ? 1 : 0;
    !C && (!n || _ < 1.15) || p.push({ priority: C, draw: () => {
      const b = (A ? "◆ " : "") + d.displayName, k = Math.min(85, e.measureText(b).width / 2) + 7, E = Math.max(k + 3, Math.min(D - k - 3, T)), j = [P + x + 14, P - x - 14], L = (tt) => {
        var dt;
        if (tt <= 12 || tt >= M - 12) return !1;
        const at = Math.floor(tt / 23);
        for (let W = at - 1; W <= at + 1; W++)
          if ((dt = f.get(W)) != null && dt.some((ut) => Math.abs(ut.x - E) < k + ut.half + 4 && Math.abs(ut.y - tt) < 23)) return !1;
        return !0;
      };
      let q = j.find(L);
      if (q === void 0 && !C) return;
      q ?? (q = Math.max(14, Math.min(M - 14, j[0])));
      const nt = Math.floor(q / 23);
      f.has(nt) || f.set(nt, []), f.get(nt).push({ x: E, y: q, half: k }), e.save(), e.globalAlpha = C ? 1 : Math.min(1, 0.38 + _ * 0.23), e.fillStyle = "#030c17cf", e.beginPath(), e.roundRect(E - k, q - 10, k * 2, 20, 4), e.fill(), e.fillStyle = R ? "#ffd166" : A ? "#62ffb6" : "#e7faff", e.fillText(b, E, q + 4, 170), e.restore();
    } });
  }
  return p.sort((d, T) => T.priority - d.priority).forEach((d) => d.draw()), l.reverse();
}
const Ue = -Math.PI / 2;
function Bs(e, t, o) {
  const i = document.createElement("canvas"), s = i.getContext("2d");
  if (!s) throw Error("The immersive HUD could not be initialized.");
  const n = s, c = new ss({ antialias: !0 }), a = c.domElement;
  a.ariaLabel = "Galaxy chart. Drag to orbit, right-drag to pan, scroll to zoom.";
  const r = document.createElement("nav");
  r.ariaLabel = "Immersive chart controls";
  const g = document.createElement("aside"), l = document.createElement("div");
  l.className = "gmf-route-tooltip", l.hidden = !0, e.append(a, i, r, g, l);
  const f = new is();
  f.background = new Ft("#03070b");
  const y = ds(f), D = new AbortController(), { signal: M } = D, m = matchMedia("(prefers-reduced-motion: reduce)"), p = !game.user.isGM, w = getComputedStyle(e).getPropertyValue("--hs-cyan").trim() || "#69e8ff", v = _s(f, w), d = hs(f), T = ws(f), P = /* @__PURE__ */ new Map();
  function _() {
    let h = P.get(U);
    return h || P.set(U, h = ko()), h;
  }
  const I = Q(g, "", "div"), A = us(o, g, X);
  let R = null, N = 0;
  const x = { Labels: !0, Routes: !0, Orbits: !0, Factions: !0 };
  let C = 0, b = 0, k = 0, E = 1, j, L, q = "", nt = "", tt = !1, at = !0, dt = !0, W = !1, ut = !1, u = null, ct = null, he = "", ht = !0, Pt = !1, U = t.systemId, B = "", qt, et = Zt(), Kt = [], Ot = [], G = /* @__PURE__ */ new Map();
  const Gt = /* @__PURE__ */ new Map(), rt = Ms(X, Math.min(4096, c.capabilities.maxTextureSize)), Z = zs(a, X), yt = new $();
  function Xt() {
    return !ut && !M.aborted && !document.hidden && dt && e.isConnected;
  }
  function X() {
    at = !0, clearTimeout(j), Xt() && !C && (C = requestAnimationFrame(ue));
  }
  function de() {
    o.fit(), b = e.clientWidth, k = e.clientHeight, !(!b || !k) && (E = Math.min(window.devicePixelRatio || 1, 1.75), c.setPixelRatio(E), c.setSize(b, k, !1), i.width = Math.round(b * E), i.height = Math.round(k * E), n.setTransform(E, 0, 0, E, 0, 0), Z.resize(b, k, et.aspect));
  }
  function bt(h) {
    const S = Z.camera();
    yt.copy(et.world(h)).applyMatrix4(S.matrixWorldInverse);
    const O = k * 0.5 * S.projectionMatrix.elements[5] / Math.max(0.01, -yt.z);
    return yt.applyMatrix4(S.projectionMatrix), { x: (1 + yt.x) * b / 2, y: (1 - yt.y) * k / 2, z: yt.z, pixels: O };
  }
  function ue() {
    var h, S;
    if (C = 0, !(!Xt() || !b || !k || !u))
      try {
        if (tt && rt.pending(nt) && L !== void 0) return;
        if (tt) {
          clearTimeout(L), L = void 0, tt = !1;
          const It = (h = rt.get(nt)) == null ? void 0 : h.image, ft = u.aspect(It && It.width / It.height);
          et.aspect !== ft && (et = Zt(ft), Z.resize(b, k, ft)), a.hidden = i.hidden = !1, mt.inert = !1, ht = !0;
        }
        const O = et.aspect;
        y.update(
          rt.get(u.environment.panorama) ?? rt.get(te),
          u.environment.brightness,
          b / k,
          !rt.get(u.environment.panorama) || u.environment.panorama === te
        );
        const H = Oe(), z = _(), F = !m.matches, V = F && !z.paused, it = u.layout.animated && V, Lt = x.Orbits && u.layout.spinningBelts && V, $t = z.time(H);
        (ht || Pt || it) && (G = ee(u, O, $t, F)), (ht || Pt || it || Lt) && T.update(G, O, et.world, x.Orbits, $t, F), d.update(u, G, O, x.Factions, ht || Pt || it, $t, !m.matches), Pt = !1, ht && (Z.frame([...ns(u, G, O), ...d.bounds, ...T.bounds(G, O, et.world)]), ht = !1);
        const Ee = Z.tick(G.has(B) ? et.world(G.get(B)) : void 0, m.matches);
        St.ariaPressed !== String(Z.following) && (St.ariaPressed = String(Z.following));
        const co = v.update(u, G, et.world, Z.camera(), k, rt.get, Gt, m.matches ? 0 : H);
        c.render(f, Z.camera());
        const Te = performance.now(), Dt = R == null ? void 0 : R.at(Te);
        if (at || Ee || it || R) {
          at = !1, n.clearRect(0, 0, b, k), Ot = ms(n, u, G, O, bt, x, A.preview, w, d.labels, B);
          const It = u.map.currentLocation.systemId === U && u.map.currentLocation.encounter, ft = Dt || It, At = ct && ((S = rt.get(ct.miniature)) == null ? void 0 : S.image), De = ((ct == null ? void 0 : ct.miniatureRotation) ?? 0) * Math.PI / 180;
          if (ft && At) {
            const ot = bt(ft), jt = Dt && R.at(Te + 16);
            if (jt) {
              const Nt = bt(jt);
              Math.hypot(Nt.x - ot.x, Nt.y - ot.y) > 0.01 && (N = Math.atan2(Nt.y - ot.y, Nt.x - ot.x) + Math.PI / 2);
            }
            Math.abs(ot.z) <= 1 && ze(n, At, ot.x, ot.y, De + (Dt ? N : Ue));
          } else if (ft) {
            const ot = bt(ft);
            n.save(), n.fillStyle = "#62ffb6", n.shadowBlur = 14, n.shadowColor = n.fillStyle, n.font = "24px sans-serif", n.textAlign = "center", n.fillText("◆", ot.x, ot.y + 7), n.restore();
          }
          if (Kt = Zs(n, u, G, bt, B, x.Labels, rt.get, Gt, w, W), At && !ft && G.has(u.current)) {
            const ot = bt(G.get(u.current)), jt = Math.max(9, Gt.get(u.current) ?? 16);
            Math.abs(ot.z) <= 1 && ze(n, At, ot.x, ot.y - jt - 25, De + Ue);
          }
          gt();
        }
        Dt || (R = null), Ee || Dt || Z.following && it ? X() : !C && !m.matches && (co || it || Lt) && (j = setTimeout(() => {
          Xt() && !C && (C = requestAnimationFrame(ue));
        }, 33));
      } catch (O) {
        console.error("Galaxy Map | Draw failed", O), o.fail();
      }
  }
  function pe(h) {
    const S = !!u && !!h && h !== B;
    A.reset(), Z.cancel(), B = h, Rt(S), S && !A.preview.length && se("select"), X();
  }
  function fe(h) {
    if (!u || h === U || h && (!u.byId.has(h) || u.byId.get(h).obscured)) return;
    se(h ? "enterSystem" : "returnGalaxy"), h && (qt = Z.snapshot()), A.reset();
    const S = U;
    U = h, B = h ? "" : S, Jt(), m.matches || e.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 220 }), !h && qt ? Z.restore(qt) : Z.home();
  }
  const Je = J(r, "↑ Galaxy", () => fe("")), _t = J(r, "Pause orbits", () => {
    _().toggle(), Pt = !0, Rt(), X();
  }), Qe = p ? Q(r, "Travel paused") : J(r, "Continue travel", () => o.continueTravel(t.mapId)), Wt = Q(r, "", "div"), $e = Q(Wt, "", "small"), me = re(Wt, "Select destination", [], "", pe);
  me.title = "Select a marker, including overlapping contacts";
  const mt = Q(r, "", "div");
  J(mt, "Zoom out", () => Z.zoom(1.33)), J(mt, "Zoom in", () => Z.zoom(0.75));
  function ge(h = !1) {
    const S = G.get(B), O = u == null ? void 0 : u.byId.get(B);
    O && S && Z.focus({ ...et.world(S), radius: O.obscured ? 2 : Bt(O) }, m.matches, h);
  }
  const to = J(mt, "Focus", () => ge()), St = J(mt, "Follow", () => {
    Z.following ? (Z.cancel(), X()) : ge(!0);
  }), wt = J(r, "Holographic", () => {
    W = !W, e.classList.toggle("is-holographic", W), v.sync(u, W), wt.title = wt.ariaLabel = W ? "Realistic" : "Holographic", wt.querySelector("span").textContent = wt.title, wt.querySelector("i").className = W ? "fa-solid fa-globe" : "fa-solid fa-wave-square", X();
  }), Et = document.createElement("details");
  Q(Et, "Layers", "summary");
  const eo = Q(Et, "", "div"), Vt = /* @__PURE__ */ new Map();
  for (const h of Object.keys(x)) {
    const S = document.createElement("label"), O = document.createElement("input");
    O.type = "checkbox", O.checked = x[h], O.onchange = () => {
      x[h] = O.checked, ht = h === "Factions" || h === "Orbits" || ht, h === "Orbits" && Me(), X();
    }, S.append(O, h), eo.append(S), Vt.set(h, S);
  }
  r.append(Et);
  const oo = J(r, p ? "2D map" : "2D editor", () => {
    U && B ? o.focusLocation(t.mapId, { systemId: U, objectId: B }, { playerMode: p }) : o.openMap(t.mapId);
  });
  J(r, "Exit 3D", o.exit);
  const ye = Q(I, "", "small"), be = Q(I, "", "h3"), _e = Q(I, ""), we = Q(I, ""), so = J(I, "Explore system", () => fe(B)), io = J(I, "Surface & landing sites", () => {
    o.focusLocation(t.mapId, { systemId: U, objectId: B }, { detail: !0, playerMode: p });
  }), no = Q(I, "This chart is unavailable. Check access with your GM."), Ct = re(I, "Replacement map", [], "", () => {
  }), ao = J(I, "Relink to galaxy", () => o.repair(Ct.value));
  function Me() {
    const h = u == null ? void 0 : u.layout;
    _t.hidden = !U || m.matches || !(h != null && h.animated || x.Orbits && (h != null && h.spinningBelts));
    const S = _().paused;
    _t.ariaPressed = String(S), _t.title = _t.ariaLabel = S ? "Resume orbits" : "Pause orbits", _t.querySelector("span").textContent = _t.title;
  }
  function Rt(h = !1) {
    Je.hidden = !U, Qe.hidden = !((u == null ? void 0 : u.map.currentLocation.systemId) === U && u.map.currentLocation.encounter), Wt.hidden = mt.hidden = wt.hidden = Et.hidden = oo.hidden = !u, Vt.get("Orbits").hidden = !U, Me(), Vt.get("Factions").hidden = !ke(), St.hidden = !(u != null && u.moving.has(B)) || m.matches, St.ariaPressed = String(Z.following), to.hidden = !B || !St.hidden;
    const S = u == null ? void 0 : u.byId.get(B);
    if (g.hidden = !!u && !S, ye.hidden = be.hidden = _e.hidden = !S, we.hidden = !(S != null && S.displayDescription), so.hidden = !S || !!U || S.obscured, io.hidden = !S || !U || !S.canInspectSystem || S.obscured, no.hidden = !!u, u) {
      const z = U ? u.owner.displayName : u.map.title;
      $e.textContent = z, Ht(me, [["", z], ...u.markers.map((F) => [F.id, F.displayName])], B), S && (ye.textContent = z, be.textContent = S.displayName, _e.textContent = [S.id === u.current && "Party location", U ? S.displayType : "System", S.displayStatus, S.factionName].filter(Boolean).join(" · "), we.textContent = S.displayDescription);
    }
    const O = !u && !p ? o.getMaps() : [];
    Ct.hidden = ao.hidden = !O.length, O.length && Ht(Ct, O.map((z) => [z.id, z.title]), Ct.value || t.mapId);
    const H = g.scrollTop;
    u && S ? A.show(u, B, h) : A.reset(), g.scrollTop = H;
  }
  function Jt() {
    const h = o.getRawMap(t.mapId), S = !ke();
    ct = Fe();
    const O = JSON.stringify([U, S, h, ct]);
    if (he === O) return;
    he = O, u = vs(h, U, p, S), u != null && u.markers.some((F) => F.id === B) || (B = "", A.reset(), Z.cancel()), !(u != null && u.moving.has(B)) && Z.following && Z.cancel(), ht = !0, R && R.signature !== Se(R.event) && (R = null), G = u ? ee(u, et.aspect, _().time(), !m.matches) : /* @__PURE__ */ new Map(), T.sync(u), Kt = [], Ot = [], l.hidden = !0;
    const H = v.sync(u, W);
    rt.sync(u ? [te, u.environment.panorama, (ct == null ? void 0 : ct.miniature) ?? "", u.grid.enabled ? "" : u.owner.backgroundImage, ...H, ...u.markers.map((F) => F.displayMarkerImage)] : []);
    const z = u ? JSON.stringify([U, u.grid.enabled ? u.grid.aspect : u.owner.backgroundImage]) : "";
    z !== q && (q = z, nt = u && !u.grid.enabled ? u.owner.backgroundImage : "", tt = !!u, clearTimeout(L), L = rt.pending(nt) ? setTimeout(() => {
      L = void 0, X();
    }, 500) : void 0), a.hidden = i.hidden = !u || tt && L !== void 0, mt.inert = tt, Rt(), X();
  }
  let Tt, pt;
  function ve(h) {
    const S = a.getBoundingClientRect();
    return Kt.filter((O) => Math.hypot(h.clientX - S.left - O.x, h.clientY - S.top - O.y) <= O.radius);
  }
  function gt() {
    const h = pt && !pt.buttons ? pt : void 0, S = !!h && ve(h).length > 0;
    if (a.classList.toggle("is-over-marker", S), !h || h.pointerType === "touch" || S || !x.Routes || !Ot.length) {
      l.hidden = !0;
      return;
    }
    const O = a.getBoundingClientRect(), H = h.clientX - O.left, z = h.clientY - O.top, F = H >= 0 && z >= 0 && H < b && z < k ? fs(Ot, H, z) : void 0;
    if (l.hidden = !F, F) {
      l.textContent !== F && (l.textContent = F), l.style.left = `${Math.max(0, Math.min(H + 12, b - l.offsetWidth - 4))}px`;
      const V = l.offsetHeight, it = z + 16 + V <= k ? z + 16 : z - V - 8;
      l.style.top = `${Math.max(0, it)}px`;
    }
  }
  a.addEventListener("pointerdown", (h) => {
    Tt = h.isPrimary && h.button === 0 ? h : void 0, pt = h, gt();
  }, { signal: M }), a.addEventListener("pointermove", (h) => {
    pt = h, gt();
  }, { signal: M }), a.addEventListener("pointerleave", () => {
    pt = void 0, gt();
  }, { signal: M }), a.addEventListener("pointercancel", () => {
    Tt = pt = void 0, gt();
  }, { signal: M }), a.addEventListener("pointerup", (h) => {
    var z;
    pt = h, gt();
    const S = Tt;
    if (Tt = void 0, !S || h.pointerId !== S.pointerId || Math.hypot(h.clientX - S.clientX, h.clientY - S.clientY) > 5) return;
    Et.open = !1;
    const O = ve(h), H = O.length ? (O.findIndex((F) => F.id === B) + 1) % O.length : 0;
    pe(((z = O[H]) == null ? void 0 : z.id) ?? "");
  }, { signal: M }), a.addEventListener("webglcontextlost", () => o.fail("context"), { signal: M }), e.addEventListener("wheel", (h) => h.stopPropagation(), { signal: M }), document.addEventListener("visibilitychange", X, { signal: M }), m.addEventListener("change", () => {
    Z.cancel(), m.matches && (R = null), ht = !0, Rt(), X();
  }, { signal: M });
  const Qt = new ResizeObserver(de), xe = new IntersectionObserver(([h]) => {
    dt = h.isIntersecting, X();
  });
  function Pe() {
    D.abort(), cancelAnimationFrame(C), clearTimeout(j), clearTimeout(L), Qt.disconnect(), xe.disconnect(), Z.dispose(), d.dispose(), T.dispose(), v.dispose(), rt.dispose(), y.dispose(), c.dispose(), c.forceContextLoss();
  }
  try {
    Qt.observe(o.view), o.sidebar && Qt.observe(o.sidebar), xe.observe(e), de(), Jt();
  } catch (h) {
    throw Pe(), h;
  }
  function Se(h) {
    if (!u || (h.systemId || "") !== U) return "";
    const S = U ? h.fromObjectId : h.fromSystemId, O = U ? h.toObjectId : h.toSystemId, H = u.byId.get(S), z = u.byId.get(O), F = u.map.currentLocation.encounter;
    if (!H || !z || (h.resuming ? !F : S !== u.current)) return "";
    const V = h.routeId && u.routes.find((Lt) => Lt.id === h.routeId), it = V && He(u.owner, H, z, { routeId: V.id }, {
      objects: U ? u.markers : void 0,
      player: p
    });
    return h.routeId && !it ? "" : JSON.stringify([
      H.x,
      H.y,
      z.x,
      z.y,
      F == null ? void 0 : F.requestId,
      u.grid.enabled && Oo(u.grid),
      it && [Co(it), it.points]
    ]);
  }
  function ro(h) {
    if (!u || m.matches || (h.systemId || "") !== U) return;
    const S = U ? h.fromObjectId : h.fromSystemId, O = U ? h.toObjectId : h.toSystemId, H = h.points;
    if (!G.has(S) || !G.has(O) || !Array.isArray(H) || H.length < 2 || !H.every((V) => Number.isFinite(V == null ? void 0 : V.x) && Number.isFinite(V == null ? void 0 : V.y))) return;
    const z = Se(h);
    if (!z) return;
    const F = h.stopping ? H.at(-1) : ee(u, et.aspect, _().time(Oe() + Be), !0).get(O);
    R = {
      event: h,
      signature: z,
      at: ps(ae(h.resuming ? H[0] : G.get(S), H.slice(1, -1), F, et.aspect), et.aspect, performance.now())
    }, X();
  }
  function lo(h) {
    ut === h || M.aborted || (ut = e.inert = h, Z.setPaused(h), ut ? (cancelAnimationFrame(C), clearTimeout(j), C = 0, Tt = pt = void 0, gt()) : X());
  }
  return {
    refresh: Jt,
    travel: ro,
    dispose: Pe,
    setPaused: lo,
    isViewing: (h) => !!u && !ut && h === U
  };
}
export {
  Bs as mount
};
