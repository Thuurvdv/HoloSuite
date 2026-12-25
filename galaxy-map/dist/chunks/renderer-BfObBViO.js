import { G as ke, B as $e, z as to, q as Me, m as eo, l as Oe, k as oo, d as so, A as io, y as no, x as Ce, r as Wt, h as ao, T as Le, n as Re, i as ro, o as lo, c as co, b as ho, s as uo, u as po, v as fo, t as mo, f as go, g as yo, e as bo, a as ve, D as Kt, p as xe, j as _o, w as wo } from "./main-CpUyfsqN.js";
import { m as Ct, d as Ot, n as te, A as Vt, g as Ae, j as Mo, L as vo, C as At, c as xo, h as je, t as Po, p as So, w as Eo, f as Pe, b as Jt, F as Se, a as To, D as Do, q as Io, l as ko, x as $, k as _t, G as Oo, y as Co, z as Lo, r as Ro, E as Ao, i as Ne, I as jo, O as No, v as zo, S as Uo, e as Yo, M as bt, T as yt, Q as Ee, u as Te, V as nt, R as Zo, o as Fo, P as Ho, B as qo, W as Bo, s as Ko } from "./planet-renderer-B4fWpxmq.js";
function Lt(e = ke) {
  return {
    aspect: e,
    world: ({ x: t, y: o, elevation: i = 0 }) => ({ x: (t - 50) * e, y: i, z: o - 50 }),
    chart: ({ x: t, z: o }) => ({ x: t / e + 50, y: o + 50 })
  };
}
function Gt(e, t, o, i) {
  const s = e.layout.positions(t, o, i), n = /* @__PURE__ */ new Map();
  for (const [c, a] of s) {
    const r = e.byId.get(c), g = e.layout.attachments.get(c), l = g && n.get(g.attachment.centerId), f = r.obscured ? 0 : r.elevation;
    if (!g || !l) n.set(c, { ...a, elevation: f });
    else {
      const y = s.get(g.attachment.centerId);
      n.set(c, ze(l, a.x - y.x, a.y - y.y, r.inclination));
    }
  }
  return n;
}
function jt(e) {
  return (e.kind === "star" ? 4.2 : e.kind === "moon" ? 1.65 : 2.85) * e.scale3d;
}
function Go(e, t, o) {
  const i = Lt(o);
  return e.markers.map((s) => ({
    ...i.world(t.get(s.id)),
    radius: s.obscured ? 2 : e.systemId ? jt(s) * (s.iconStyle === "ringed" ? 1.7 : 1) : 2 * s.scale3d
  }));
}
function ze(e, t, o, i) {
  const s = i * Math.PI / 180;
  return {
    x: e.x + t,
    y: e.y + o * Math.cos(s),
    elevation: (e.elevation ?? 0) + o * Math.sin(s)
  };
}
function Qt(e, t, o, i) {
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
function Xo(e) {
  return e.map((t, o) => [t, e[(o + 1) % e.length]]);
}
const Wo = (e) => Math.round(e.x * 1e6) + "," + Math.round(e.y * 1e6);
function Vo(e) {
  const t = [], o = new Map(e.map.factions.map((n) => [n.id, n])), i = /* @__PURE__ */ new Map(), s = e.owner.navigation;
  for (const n of Object.keys(s.sectors)) {
    const c = s.sectors[n].factionId;
    o.has(c) && Me(n) && i.set(n, c);
  }
  for (const [n, c] of i) {
    const a = [n];
    i.delete(n);
    const r = [], g = /* @__PURE__ */ new Map();
    for (; a.length; ) {
      const m = Me(a.pop());
      for (const M of eo(m)) {
        const x = Oe(M);
        i.get(x) === c && (i.delete(x), a.push(x));
      }
      const p = oo(m, e.grid);
      r.push(p);
      for (const M of Xo(p)) {
        const x = M.map(Wo).sort().join("/");
        g.delete(x) || g.set(x, M);
      }
    }
    const { name: l, color: f } = o.get(c), y = e.environment.thickness / 2, D = [...g.values()], v = D.reduce((m, [p]) => p.y < m.y ? p : m, D[0][0]);
    t.push({ name: l, color: f, caps: r, edges: D, bottom: -y, top: y, label: { ...v, elevation: y } });
  }
  return t;
}
function Jo(e, t, o) {
  const i = e.markers.map((c) => ({ ...c, ...t.get(c.id), ...o == null ? void 0 : o.get(c.id) })), s = so(i, e.map.factions, { cluster: !e.systemId }), n = ([c, a]) => ({ x: c, y: a });
  return s.filter((c) => c.visible).map((c) => {
    const a = new Set(c.members.map(([l, f]) => l + "," + f));
    let r = 1 / 0, g = -1 / 0;
    for (const l of i) {
      if (l.obscured || l.factionId !== c.id) continue;
      const f = Math.min(100, Math.max(0, l.x)) + "," + Math.min(100, Math.max(0, l.y));
      if (!a.has(f)) continue;
      const y = Math.max(e.environment.thickness / 2, e.systemId ? jt(l) * 1.1 : 0);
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
function Qo(e) {
  const t = new Ct(new Ot(), new te({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.055,
    side: Ae,
    depthWrite: !1,
    blending: Vt,
    forceSinglePass: !0
  })), o = new Mo(new Ot(), new vo({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.41,
    depthWrite: !1,
    blending: Vt
  }));
  e.add(t, o);
  let i = null, s = /* @__PURE__ */ new Map(), n = 0, c = [], a = [];
  function r(l, f) {
    let y = l.geometry;
    if (!y.attributes.position || y.attributes.position.count < f) {
      y.dispose(), y = l.geometry = new Ot();
      const p = Math.max(128, 2 ** Math.ceil(Math.log2(f || 1)));
      for (const M of ["position", "color"]) y.setAttribute(
        M,
        new xo(new Float32Array(p * 3), 3).setUsage(je)
      );
    }
    y.setDrawRange(0, f), l.frustumCulled = !1;
    const { position: D, color: v } = y.attributes;
    D.needsUpdate = v.needsUpdate = !0;
    let m = 0;
    return (p, M, x) => {
      D.setXYZ(m, (p.x - 50) * n, M, p.y - 50), v.setXYZ(m++, x.r, x.g, x.b);
    };
  }
  function g(l, f, y, D, v, m, p = !0) {
    if (t.visible = o.visible = D && !!l.map.factions.length, !t.visible) return;
    const M = $e(l.owner.navigation, l.map.factions);
    if (l === i && n === y && (M || !v || !to(l.markers, s, f))) return;
    i = l, s = f, n = y;
    const x = !M && l.systemId && m !== void 0 ? l.layout.positions(y, m, p) : void 0;
    c = M ? Vo(l) : Jo(l, f, x);
    let d = 0, E = 0;
    for (const L of c) {
      for (const C of L.caps) d += (C.length - 2) * 6;
      d += L.edges.length * 6, E += L.edges.length * 6;
    }
    const P = r(t, d), w = r(o, E), k = Lt(y);
    a = [];
    for (const { caps: L, edges: C, bottom: R, top: S, color: O } of c) {
      const b = new At(O), j = b.clone().multiplyScalar(0.14);
      for (const T of L) for (let I = 1; I < T.length - 1; I++)
        P(T[0], S, b), P(T[I], S, b), P(T[I + 1], S, b), P(T[0], R, b), P(T[I + 1], R, b), P(T[I], R, b);
      for (const [T, I] of C)
        P(T, R, b), P(I, R, b), P(T, S, b), P(I, R, b), P(I, S, b), P(T, S, b), w(T, S, b), w(I, S, b), w(T, R, b), w(I, R, b), w(T, S, j), w(T, R, j), a.push(k.world({ ...T, elevation: R }), k.world({ ...T, elevation: S }));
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
function $o(e) {
  const t = {
    panorama: { value: null },
    brightness: { value: 1 },
    viewAspect: { value: 1 },
    bundled: { value: !1 }
  }, o = new Po({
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
  }), i = new Ct(new So(2, 2), o);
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
function $t(e, t, o, i, s) {
  const n = document.createElement("select");
  return n.ariaLabel = t, Rt(n, o, i), n.onchange = () => s(n.value), e.append(n), n;
}
function Rt(e, t, o) {
  (t.length !== e.length || t.some(([i, s], n) => i !== e.options[n].value || s !== e.options[n].text)) && e.replaceChildren(...t.map(([i, s]) => new Option(s, i))), e.value !== o && (e.value = o);
}
function ts(e, t, o) {
  const i = document.createElement("section");
  t.append(i);
  let s = {}, n = [], c = null, a = "", r = "";
  const g = $t(i, "Route", [], "", (m) => {
    s.routeId = m, c && v(c, a, !0);
  }), l = Q(i, "", "div"), f = [
    J(i, "Travel", () => y()),
    J(i, "Request travel", () => y())
  ];
  i.hidden = !0;
  function y() {
    if (!c || !s.routeId || !n.length) return;
    const { map: m, systemId: p } = c, M = structuredClone(s);
    m.playerMode ? p ? e.requestTravelToObject(m.id, p, a, M) : e.requestTravelToSystem(m.id, a, M) : e.initiateGMTravel(m.id, p, a, M);
  }
  function D() {
    s = {}, n = [], c = null, i.hidden = !0;
  }
  function v(m, p, M = !1) {
    var j;
    n = [];
    const { map: x, systemId: d } = m, E = io(x, d, p, x.playerMode);
    if (!E) return D();
    const { owner: P, from: w, to: k } = E, L = P.navigation, C = m.routes.filter((T) => no(T, w.id, k.id)).map((T) => [T.id, T.type + " · " + T.fromName + " → " + T.toName]);
    c = m, a = p, C.some(([T]) => T === s.routeId) || (s.routeId = (j = C[0]) == null ? void 0 : j[0]), i.hidden = !1, g.hidden = C.length <= 1, Rt(g, C, s.routeId ?? "");
    let R = "Travel is unavailable for this course.";
    const S = s.routeId && Ce(P, w, k, s, {
      ...E,
      onUnavailable: (T) => {
        R = T;
      }
    }), O = [];
    if (!C.length) O.push("No saved route.");
    else if (!S) O.push(R);
    else {
      n = S.points, M && Wt("plotRoute"), O.push(ao(S)), d && S.hex && O.push("Estimates use saved orbit positions."), x.playerMode && S.hex && O.push("Estimate uses known sectors.");
      for (const T of new Set(S.path.slice(1).map(Oe))) {
        const I = L.sectors[T];
        if (!I) continue;
        const F = [
          I.name,
          I.description,
          I.fuelMultiplier !== 1 && "fuel ×" + I.fuelMultiplier,
          I.timeMultiplier !== 1 && "time ×" + I.timeMultiplier,
          I.extraFuel && "+" + I.extraFuel + " fuel",
          I.extraHours && "+" + I.extraHours + " h",
          I.encounterChance && I.encounterChance + "% encounter"
        ].filter(Boolean);
        F.length && O.push(F.join(" · "));
      }
    }
    const b = JSON.stringify(O);
    if (r !== b) {
      r = b, l.replaceChildren();
      for (const T of O) Q(l, T);
    }
    f[0].hidden = !S || x.playerMode, f[1].hidden = !S || !x.playerMode, o();
  }
  return { show: v, reset: D, get preview() {
    return n;
  } };
}
function es(e, t, o) {
  const i = [0];
  for (let s = 1; s < e.length; s++) i.push(i[s - 1] + Math.hypot(
    (e[s].x - e[s - 1].x) * t,
    e[s].y - e[s - 1].y
  ));
  return (s) => {
    const n = (s - o) / Le;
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
function os(e, t, o) {
  let i = 25, s;
  for (const n of e)
    for (const [c, a] of n.segments) {
      const r = a.x - c.x, g = a.y - c.y, l = r * r + g * g, f = l ? Math.max(0, Math.min(1, ((t - c.x) * r + (o - c.y) * g) / l)) : 0, y = (t - c.x - f * r) ** 2 + (o - c.y - f * g) ** 2;
      y <= i && (i = y, s = n.name);
    }
  return s;
}
function ss(e, t, o, i, s, n, c, a, r, g) {
  const l = [];
  function f(y, D, v, m = 1, p) {
    e.beginPath();
    let M;
    for (const x of y) {
      const d = s(x);
      if (d.z > 1 || d.z < -1) {
        M = void 0;
        continue;
      }
      M ? (e.lineTo(d.x, d.y), p == null || p.push([M, d])) : e.moveTo(d.x, d.y), M = d;
    }
    e.lineWidth = m, e.strokeStyle = D, e.globalAlpha = v, e.stroke();
  }
  if (e.save(), n.Labels) for (const y of r) {
    const D = s(y.label);
    D.z < -1 || D.z > 1 || (e.fillStyle = y.color, e.font = "600 11px Segoe UI", e.textAlign = "center", e.fillText(y.name, D.x, D.y - 7, 150));
  }
  if (n.Orbits) for (const y of t.guides) {
    const D = o.get(y.centerId), v = Re(y.radius, i);
    for (const m of y.profiles)
      f(Array.from({ length: 97 }, (p, M) => {
        const x = v.y * Math.sin(M * Math.PI / 48);
        return ze(D, v.x * Math.cos(M * Math.PI / 48), x, m);
      }), a, 0.34);
  }
  if (n.Routes) {
    for (const v of t.routes) {
      const m = o.get(v.from.id), p = o.get(v.to.id), M = v.bends, x = { dangerous: "#ff667d", restricted: "#ffd166", smuggler: "#bb8aff", safe: "#62ffb6" }[v.type] || a, d = [];
      f(Qt(m, M, p, i), x, 0.62, 1.5, d), l.push({ name: v.name, segments: d });
    }
    const y = o.get(t.current), D = o.get(g);
    c.length && y && D && f(Qt(y, c.slice(1, -1), D, i), "#ffd166", 0.95, 2.4);
  }
  return e.restore(), l;
}
function is(e, t, o, i) {
  t && (e.emissive.set(o), e.emissiveIntensity = 0.12), !(!t && !i) && (e.customProgramCacheKey = () => t ? "gmf-stellar" : "gmf-limb", e.onBeforeCompile = (s) => {
    const n = t ? "outgoingLight = totalEmissiveRadiance + diffuseColor.rgb * (1.22 - .52 * limb);" : "outgoingLight += vec3(.16,.47,.86) * (pow(limb, 3.) * .45 + pow(limb, 9.));";
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
      float limb = 1. - saturate(dot(normal, normalize(vViewPosition)));
      ${n}
      #include <opaque_fragment>`);
  });
}
function ns(e) {
  const t = new te({ color: e, side: Ae, transparent: !0, depthWrite: !1, forceSinglePass: !0 });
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
function as() {
  const e = [], t = [];
  function o(s, n) {
    var r, g;
    const c = s.attributes.position, a = new At(n);
    for (let l = 0; l < (((r = s.index) == null ? void 0 : r.count) ?? c.count); l++) {
      const f = ((g = s.index) == null ? void 0 : g.getX(l)) ?? l;
      e.push(c.getX(f), c.getY(f), c.getZ(f)), t.push(a.r, a.g, a.b);
    }
    s.dispose();
  }
  o(new Eo(0.68, 0.085, 8, 48).rotateX(Math.PI / 2), "#a2b3c6"), o(new Pe(0.21, 0.17, 1.25, 8), "#74889d");
  for (const s of [-1, 1])
    o(new Jt(0.52, 0.09, 0.11).translate(s * 0.43, 0, 0), "#eef2ff"), o(new Jt(0.36, 0.055, 0.86).translate(s * 0.93, 0, 0), "#389fbf"), o(new Pe(0.235, 0.235, 0.09, 8).translate(0, s * 0.46, 0), "#50eeff");
  const i = new Ot();
  return i.setAttribute("position", new Se(e, 3)), i.setAttribute("color", new Se(t, 3)), i.computeVertexNormals(), i;
}
function rs(e, t) {
  const o = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  function c() {
    var p;
    const m = /* @__PURE__ */ new Map();
    for (const [M, { mesh: x, key: d }] of s)
      x.material.transparent || (m.has(d) || m.set(d, []), m.get(d).push(M));
    for (const [M, x] of n)
      ((p = m.get(M)) == null ? void 0 : p.length) !== x.count && (e.remove(x), x.dispose(), n.delete(M));
    for (const [M, x] of m) {
      const d = s.get(x[0]).mesh;
      if (x.length > 1 && !n.has(M)) {
        const E = new Ne(d.geometry, d.material, x.length);
        E.instanceMatrix.setUsage(je), n.set(M, E), e.add(E);
      }
      x.forEach((E, P) => {
        const w = s.get(E).mesh;
        w.visible = x.length === 1, w.userData.index = P;
      });
    }
  }
  const a = /* @__PURE__ */ new Map(), r = new To(14477823, 2.1), g = new Do(16775143, 2.65);
  g.position.set(-2, 4, 3);
  const l = Array.from({ length: 3 }, () => new Io(16777215, 0, 85, 2));
  e.add(r, g, ...l);
  const f = [];
  function y(m, p) {
    const M = /* @__PURE__ */ new Set(), x = /* @__PURE__ */ new Set();
    f.length = 0;
    for (const d of m != null && m.systemId ? m.markers : []) {
      if (d.obscured) continue;
      const E = d.kind === "star", P = ro(d);
      if (E && f.length < l.length && (l[f.length].color.set((P == null ? void 0 : P.color) || d.iconColor || "#ffe2a4"), f.push(d.id)), !P || ["other", "anomaly"].includes(d.kind) && P.preset === "ice") continue;
      const w = d.kind === "station" && P.preset === "ice" && P.shape === "sphere", { shape: k, texture: L, color: C, preset: R } = w ? { ...P, shape: "station", texture: null, color: "#ffffff" } : P, S = p ? "holographic" : P.finish, O = JSON.stringify([k, L, C, R, S, E, d.kind, d.iconStyle, p]);
      M.add(d.id), x.add(O);
      const b = s.get(d.id);
      if (d.iconStyle === "ringed" && x.add(p ? "ring-holo" : "ring"), (b == null ? void 0 : b.key) === O) continue;
      b && e.remove(b.group);
      const j = new Oo();
      if (o.has(k) || o.set(k, w ? as() : Co(k, !0)), !i.has(O)) {
        const F = Lo(k, S);
        w && (F.vertexColors = !0), F.isMeshStandardMaterial && R !== "black-hole" && is(F, E, C, k === "sphere" && d.kind !== "moon"), i.set(O, F);
      }
      const T = new Ct(o.get(k), i.get(O));
      if (T.rotation.y = 0.5, j.add(T), d.iconStyle === "ringed") {
        o.has("ring") || o.set("ring", new Ro(1.19, 1.69, 128));
        const F = p ? "ring-holo" : "ring";
        i.has(F) || i.set(F, ns(p ? t : "#eee1cb"));
        const G = new Ct(o.get("ring"), i.get(F));
        G.rotation.x = -Math.PI / 2, j.add(G);
      }
      const I = E && R !== "black-hole" ? "sun" : R;
      if (I === "sun" || I === "black-hole") {
        a.has(I) || a.set(I, Ao(I));
        const F = a.get(I).sprite.clone();
        I === "sun" && (F.material.blending = Vt, F.position.set(0, 0, 0)), j.add(F);
      }
      e.add(j), s.set(d.id, { group: j, key: O, path: L || "", color: p ? t : C, mesh: T });
    }
    for (const [d, E] of s) M.has(d) || (e.remove(E.group), s.delete(d));
    for (const [d, E] of i) x.has(d) || (E.dispose(), i.delete(d));
    return c(), l.forEach((d, E) => {
      d.intensity = f[E] ? 330 : 0;
    }), [...s.values()].map((d) => d.path);
  }
  function D(m, p, M, x, d, E, P, w) {
    let k = !1;
    P.clear(), x.updateMatrixWorld();
    const L = new $(), C = new ko(), R = d * 0.5 * x.projectionMatrix.elements[5];
    for (const S of m.markers) {
      const O = s.get(S.id);
      if (!O) continue;
      const { group: b, mesh: j, path: T, color: I } = O;
      b.position.copy(M(p.get(S.id)));
      const F = -L.copy(b.position).applyMatrix4(x.matrixWorldInverse).z, G = R / Math.max(0.01, F), tt = Math.max(7 / G, jt(S));
      if (b.scale.setScalar(tt), b.rotation.z = _t.degToRad(S.axialTilt), j.rotation.y = 0.5 + _t.degToRad(w * 1e-3 * S.rotationSpeed % 360), S.rotationSpeed && F > 0) {
        L.applyMatrix4(x.projectionMatrix);
        const st = 2 * tt * G / d;
        Math.abs(L.x) <= 1 + st * x.projectionMatrix.elements[0] / x.projectionMatrix.elements[5] && Math.abs(L.y) <= 1 + st && (k = !0);
      }
      P.set(S.id, tt * G);
      const it = n.get(O.key);
      it && (b.updateMatrix(), j.updateMatrix(), it.setMatrixAt(j.userData.index, C.multiplyMatrices(b.matrix, j.matrix)));
      const at = j.material, W = E(T) ?? null;
      at.map !== W && (at.map = W, at.needsUpdate = !0), at.color.set(W ? "#ffffff" : I);
    }
    for (const S of n.values())
      S.instanceMatrix.needsUpdate = !0, S.computeBoundingSphere();
    return f.forEach((S, O) => l[O].position.copy(M(p.get(S)))), k;
  }
  function v() {
    n.forEach((m) => m.dispose()), o.forEach((m) => m.dispose()), i.forEach((m) => m.dispose()), a.forEach((m) => {
      m == null || m.texture.dispose(), m == null || m.material.dispose();
    }), l.forEach((m) => m.dispose());
  }
  return { sync: y, update: D, dispose: v };
}
function ls(e) {
  const t = new jo(1, 0), o = new Jt(1.6, 0.45, 0.8), i = new te(), s = new No();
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
        const g = co(r), l = new Ne(r.belt.kind === "asteroids" ? t : o, i, g.length), f = new At(ho(r.belt.kind));
        g.forEach((y, D) => l.setColorAt(D, f.clone().multiplyScalar(0.65 + y.size))), l.frustumCulled = !1, l.visible = !1, e.add(l), n.push({ centerId: r.centerId, settings: r.belt, radius: r.radius + r.belt.width / 2, particles: g, mesh: l });
      }
    },
    update(a, r, g, l, f, y) {
      const D = Math.min(1, r);
      for (const v of n) {
        const { centerId: m, particles: p, mesh: M, settings: x } = v, d = a.get(m);
        if (M.visible = l && !!d, !M.visible || !d) continue;
        const E = g(d);
        M.position.set(E.x, E.y, E.z), M.rotation.y = -_t.degToRad(lo(x, f, y)), v.aspect !== r && (v.aspect = r, p.forEach((P, w) => {
          s.position.set(P.x * D, P.height, P.y * D), s.rotation.set(P.angle * 2, P.angle, P.angle / 2), s.scale.set(P.size, P.size * 0.8, P.size), s.updateMatrix(), M.setMatrixAt(w, s.matrix);
        }), M.instanceMatrix.needsUpdate = !0);
      }
    },
    bounds(a, r, g) {
      return n.flatMap(({ centerId: l, radius: f, mesh: y }) => {
        const D = a.get(l);
        if (!y.visible || !D) return [];
        const v = Re(f, r);
        return [
          g({ ...D, x: D.x - v.x, y: D.y - v.y }),
          g({ ...D, x: D.x + v.x, y: D.y + v.y })
        ];
      });
    },
    dispose() {
      c(), t.dispose(), o.dispose(), i.dispose();
    }
  };
}
function cs(e, t) {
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
        l < 1 && (f = document.createElement("canvas"), f.width = Math.max(1, Math.round(r.width * l)), f.height = Math.max(1, Math.round(r.height * l)), f.getContext("2d").drawImage(r, 0, 0, f.width, f.height)), g.texture = new zo(f), g.texture.colorSpace = Uo, g.texture.needsUpdate = !0, e();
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
function hs(e, t, o, i = !1) {
  var m;
  if (!e || o && e.visibility !== "players") return null;
  const s = uo(e, { playerMode: o, factionsDisabled: i }), n = t && s.systems.find((p) => p.id === t);
  if (t && (!n || n.obscured)) return null;
  const c = n || s, a = n ? po(n, s, o) : s.systems, r = n ? fo(n, a, o) : s.routes;
  mo(r, c, n ? a : void 0, o);
  for (const p of r) p.bends = p.waypoints;
  const g = go(a, new Set(a.filter((p) => p.obscured).map((p) => p.id))), l = c.navigation.grid, f = new Map(a.map((p) => [p.id, p])), y = g.rings.map((p) => ({ ...p, profiles: /* @__PURE__ */ new Set() })), D = new Map(y.map((p) => [JSON.stringify([p.centerId, p.id]), p.profiles])), v = /* @__PURE__ */ new Set();
  for (const [p, { attachment: M, orbit: x }] of g.attachments) {
    (M.period > 0 || v.has(M.centerId)) && v.add(p);
    const { inclination: d } = f.get(p);
    (m = D.get(JSON.stringify([M.centerId, x.id]))) == null || m.add(d);
  }
  for (const { profiles: p } of y) p.size || p.add(0);
  return {
    owner: c,
    map: s,
    markers: a,
    byId: f,
    guides: y,
    moving: v,
    routes: r,
    layout: g,
    systemId: t,
    grid: l,
    environment: yo(s, n),
    aspect: (p) => l.enabled ? l.aspect : p || ke,
    current: n ? s.currentSystemId === t ? s.currentLocation.objectId : "" : s.currentSystemId
  };
}
const De = { type: "change" }, ee = { type: "start" }, Ue = { type: "end" }, kt = new Zo(), Ie = new Fo(), ds = Math.cos(70 * _t.DEG2RAD), K = new $(), ot = 2 * Math.PI, U = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, Xt = 1e-6;
class us extends Yo {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, o = null) {
    super(t, o), this.state = U.NONE, this.target = new $(), this.cursor = new $(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: bt.ROTATE, MIDDLE: bt.DOLLY, RIGHT: bt.PAN }, this.touches = { ONE: yt.ROTATE, TWO: yt.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._cursorStyle = "auto", this._domElementKeyEvents = null, this._lastPosition = new $(), this._lastQuaternion = new Ee(), this._lastTargetPosition = new $(), this._quat = new Ee().setFromUnitVectors(t.up, new $(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new Te(), this._sphericalDelta = new Te(), this._scale = 1, this._panOffset = new $(), this._rotateStart = new nt(), this._rotateEnd = new nt(), this._rotateDelta = new nt(), this._panStart = new nt(), this._panEnd = new nt(), this._panDelta = new nt(), this._dollyStart = new nt(), this._dollyEnd = new nt(), this._dollyDelta = new nt(), this._dollyDirection = new $(), this._mouse = new nt(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = fs.bind(this), this._onPointerDown = ps.bind(this), this._onPointerUp = ms.bind(this), this._onContextMenu = vs.bind(this), this._onMouseWheel = bs.bind(this), this._onKeyDown = _s.bind(this), this._onTouchStart = ws.bind(this), this._onTouchMove = Ms.bind(this), this._onMouseDown = gs.bind(this), this._onMouseMove = ys.bind(this), this._interceptControlDown = xs.bind(this), this._interceptControlUp = Ps.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(De), this.update(), this.state = U.NONE;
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
    K.copy(o).sub(this.target), K.applyQuaternion(this._quat), this._spherical.setFromVector3(K), this.autoRotate && this.state === U.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, s = this.maxAzimuthAngle;
    isFinite(i) && isFinite(s) && (i < -Math.PI ? i += ot : i > Math.PI && (i -= ot), s < -Math.PI ? s += ot : s > Math.PI && (s -= ot), i <= s ? this._spherical.theta = Math.max(i, Math.min(s, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + s) / 2 ? Math.max(i, this._spherical.theta) : Math.min(s, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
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
      c !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(c).add(this.object.position) : (kt.origin.copy(this.object.position), kt.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(kt.direction)) < ds ? this.object.lookAt(this.target) : (Ie.setFromNormalAndCoplanarPoint(this.object.up, this.target), kt.intersectPlane(Ie, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const c = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), c !== this.object.zoom && (this.object.updateProjectionMatrix(), n = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, n || this._lastPosition.distanceToSquared(this.object.position) > Xt || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > Xt || this._lastTargetPosition.distanceToSquared(this.target) > Xt ? (this.dispatchEvent(De), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? ot / 60 * this.autoRotateSpeed * t : ot / 60 / 60 * this.autoRotateSpeed;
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
    this._rotateLeft(ot * this._rotateDelta.x / o.clientHeight), this._rotateUp(ot * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(ot * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), o = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-ot * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), o = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(ot * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), o = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-ot * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), o = !0;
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
    this._rotateLeft(ot * this._rotateDelta.x / o.clientHeight), this._rotateUp(ot * this._rotateDelta.y / o.clientHeight), this._rotateStart.copy(this._rotateEnd);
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
    o === void 0 && (o = new nt(), this._pointerPositions[t.pointerId] = o), o.set(t.pageX, t.pageY);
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
function ps(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e), this._cursorStyle === "grab" && (this.domElement.style.cursor = "grabbing")));
}
function fs(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function ms(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove), this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Ue), this.state = U.NONE, this._cursorStyle === "grab" && (this.domElement.style.cursor = "grab");
      break;
    case 1:
      const t = this._pointers[0], o = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: o.x, pageY: o.y });
      break;
  }
}
function gs(e) {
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
    case bt.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = U.DOLLY;
      break;
    case bt.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = U.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = U.ROTATE;
      }
      break;
    case bt.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = U.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = U.PAN;
      }
      break;
    default:
      this.state = U.NONE;
  }
  this.state !== U.NONE && this.dispatchEvent(ee);
}
function ys(e) {
  switch (this.state) {
    case U.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case U.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case U.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function bs(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== U.NONE || (e.preventDefault(), this.dispatchEvent(ee), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(Ue));
}
function _s(e) {
  this.enabled !== !1 && this._handleKeyDown(e);
}
function ws(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case yt.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = U.TOUCH_ROTATE;
          break;
        case yt.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = U.TOUCH_PAN;
          break;
        default:
          this.state = U.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case yt.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = U.TOUCH_DOLLY_PAN;
          break;
        case yt.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = U.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = U.NONE;
      }
      break;
    default:
      this.state = U.NONE;
  }
  this.state !== U.NONE && this.dispatchEvent(ee);
}
function Ms(e) {
  switch (this._trackPointer(e), this.state) {
    case U.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case U.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case U.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case U.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = U.NONE;
  }
}
function vs(e) {
  this.enabled !== !1 && e.preventDefault();
}
function xs(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function Ps(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
const Et = new $(0, 0.74, 1).normalize(), Ss = Math.tan(21 * Math.PI / 180);
function Es(e, t) {
  const o = new Ho(42, 1, 0.05, 5e4);
  let i = 1, s = 1, n = !0, c = [];
  const a = new us(o, e);
  let r, g = !1, l = 1, f = null;
  const y = () => o;
  function D() {
    g = !1, f = null, l = 1;
  }
  let v;
  a.screenSpacePanning = !0, a.minDistance = 2, a.maxDistance = 2e4, a.addEventListener("change", () => {
    g && !f && v && a.target.distanceToSquared(v) > 1e-4 && (g = !1), t();
  }), a.addEventListener("start", () => {
    n = !1, f = null;
  });
  function m(w) {
    a.enabled = !w, w ? r ?? (r = performance.now()) : r !== void 0 && (f && (f.start += performance.now() - r), r = void 0);
  }
  function p() {
    D(), n = !0;
    const w = new qo(), k = new $();
    for (const b of c)
      w.expandByPoint(k.copy(b).addScalar(b.radius ?? 0)), w.expandByPoint(k.copy(b).subScalar(b.radius ?? 0));
    w.isEmpty() && (w.expandByPoint(k.set(50 * i, 0, 50)), w.expandByPoint(k.negate()));
    const L = w.getCenter(a.target), C = w.getSize(k).multiplyScalar(0.5), R = C.z * Et.z + C.y * Et.y, S = C.y * Et.z + C.z * Et.y, O = R + 1.35 * Math.max(11, S, C.x / s) / Ss;
    o.position.copy(L).addScaledVector(Et, O), o.updateProjectionMatrix(), a.update(), t();
  }
  function M(w, k, L) {
    s = w / k, i = L, o.aspect = s, o.updateProjectionMatrix(), n && p(), t();
  }
  function x(w, k, L = !1) {
    D(), g = L, n = !1, v = new $().copy(w), f = {
      start: performance.now() - (k ? 430 : 0),
      from: a.target.clone(),
      to: v,
      distance: a.getDistance(),
      radius: Math.max(0.6, w.radius ?? 2)
    }, t();
  }
  function d(w) {
    n = !1, f = null, l = _t.clamp(l * w, 0.1, 10), t();
  }
  function E(w) {
    a.enabled && (w.preventDefault(), w.stopImmediatePropagation(), d(Math.exp(_t.clamp(w.deltaY * (w.deltaMode ? 0.05 : 16e-4), -0.45, 0.45))));
  }
  function P(w, k = !1) {
    if (!a.enabled) return !1;
    g && w && (v == null || v.copy(w));
    const L = y().position.clone().sub(a.target);
    if (f) {
      const { start: R, from: S, to: O, distance: b, radius: j } = f, T = Math.min(1, (performance.now() - R) / 420), I = 1 - (1 - T) ** 3;
      a.target.lerpVectors(S, O, I), L.setLength(b + (j * 11 - b) * I), T === 1 && (f = null);
    } else if (g && v) a.target.copy(v);
    else if (l === 1) return !1;
    const C = k || Math.abs(l - 1) < 2e-3 ? l : Math.pow(l, 0.24);
    return l /= C, L.multiplyScalar(C), y().position.copy(a.target).add(L), y().updateProjectionMatrix(), a.update(), !!f || l !== 1;
  }
  return e.addEventListener("wheel", E, { capture: !0, passive: !1 }), p(), {
    camera: y,
    home: p,
    setPaused: m,
    resize: M,
    focus: x,
    tick: P,
    zoom: d,
    cancel: D,
    get following() {
      return g;
    },
    frame(w) {
      c = w, n && p();
    },
    snapshot: () => ({ position: y().position.clone(), target: a.target.clone(), pristine: n }),
    restore(w) {
      if (D(), w.pristine) return p();
      n = !1, a.target.copy(w.target), y().position.copy(w.position), y().updateProjectionMatrix(), a.update(), t();
    },
    dispose() {
      e.removeEventListener("wheel", E, !0), a.dispose();
    }
  };
}
function Ts(e, t, o) {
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
function Ds(e, t, o, i, s, n, c, a, r, g) {
  var M, x;
  const l = [], f = /* @__PURE__ */ new Map(), y = t.markers.length > 150, { clientWidth: D, clientHeight: v } = e.canvas, m = t.markers.flatMap((d) => {
    const E = i(o.get(d.id)), P = Math.max(9, a.get(d.id) ?? 16 * (d.obscured ? 1 : d.scale3d));
    return E.z < -1 || E.z > 1 || E.x < -P || E.y < -P || E.x > D + P || E.y > v + P ? [] : [{ m: d, ...E, radius: P }];
  }).sort((d, E) => E.z - d.z);
  e.save(), e.globalCompositeOperation = "destination-out", e.beginPath();
  for (const { m: d, x: E, y: P, radius: w } of m) a.has(d.id) && (e.moveTo(E + w * 0.92, P), e.arc(E, P, w * 0.92, 0, Math.PI * 2));
  e.fill(), e.restore(), e.font = "600 13px Segoe UI, sans-serif", e.textAlign = "center";
  const p = [];
  for (const { m: d, x: E, y: P, pixels: w, radius: k } of m) {
    l.push({ x: E, y: P, id: d.id, radius: k + 5 });
    const L = d.id === t.current, C = s === d.id, R = g ? r : d.factionColor || r;
    if (e.save(), e.translate(E, P), e.strokeStyle = e.fillStyle = R, e.lineWidth = 1.7, e.shadowColor = R, (!y || L || C) && (e.shadowBlur = 8), a.has(d.id) && d.displayMarkerImage && !d.obscured) {
      const b = (M = c(d.displayMarkerImage)) == null ? void 0 : M.image;
      b && e.drawImage(b, k * 0.65, -k - 6, 18, 18);
    }
    if (!a.has(d.id)) {
      const b = (x = c(d.displayMarkerImage)) == null ? void 0 : x.image;
      b ? e.drawImage(b, -k, -k, 2 * k, 2 * k) : Ts(e, d.obscured ? "diamond" : d.iconStyle, k);
    }
    L && (e.strokeStyle = "#62ffb6", e.beginPath(), e.arc(0, 0, k + 4, 0, Math.PI * 2), e.stroke());
    const S = k + 10;
    if (C) {
      e.strokeStyle = e.shadowColor = "#ffd166";
      const b = Math.min(20, S * 0.48);
      e.beginPath();
      for (const j of [-1, 1]) for (const T of [-1, 1])
        e.moveTo(j * S, T * (S - b)), e.lineTo(j * S, T * S), e.lineTo(j * (S - b), T * S);
      e.stroke();
    }
    e.restore();
    const O = C ? 2 : L ? 1 : 0;
    !O && (!n || w < 1.15) || p.push({ priority: O, draw: () => {
      const b = (L ? "◆ " : "") + d.displayName, j = Math.min(85, e.measureText(b).width / 2) + 7, T = Math.max(j + 3, Math.min(D - j - 3, E)), I = [P + S + 14, P - S - 14], F = (it) => {
        var W;
        if (it <= 12 || it >= v - 12) return !1;
        const at = Math.floor(it / 23);
        for (let st = at - 1; st <= at + 1; st++)
          if ((W = f.get(st)) != null && W.some((u) => Math.abs(u.x - T) < j + u.half + 4 && Math.abs(u.y - it) < 23)) return !1;
        return !0;
      };
      let G = I.find(F);
      if (G === void 0 && !O) return;
      G ?? (G = Math.max(14, Math.min(v - 14, I[0])));
      const tt = Math.floor(G / 23);
      f.has(tt) || f.set(tt, []), f.get(tt).push({ x: T, y: G, half: j }), e.save(), e.globalAlpha = O ? 1 : Math.min(1, 0.38 + w * 0.23), e.fillStyle = "#030c17cf", e.beginPath(), e.roundRect(T - j, G - 10, j * 2, 20, 4), e.fill(), e.fillStyle = C ? "#ffd166" : L ? "#62ffb6" : "#e7faff", e.fillText(b, T, G + 4, 170), e.restore();
    } });
  }
  return p.sort((d, E) => E.priority - d.priority).forEach((d) => d.draw()), l.reverse();
}
function Os(e, t, o) {
  const i = document.createElement("canvas"), s = i.getContext("2d");
  if (!s) throw Error("The immersive HUD could not be initialized.");
  const n = s, c = new Bo({ antialias: !0 }), a = c.domElement;
  a.ariaLabel = "Galaxy chart. Drag to orbit, right-drag to pan, scroll to zoom.";
  const r = document.createElement("nav");
  r.ariaLabel = "Immersive chart controls";
  const g = document.createElement("aside"), l = document.createElement("div");
  l.className = "gmf-route-tooltip", l.hidden = !0, e.append(a, i, r, g, l);
  const f = new Ko();
  f.background = new At("#03070b");
  const y = $o(f), D = new AbortController(), { signal: v } = D, m = matchMedia("(prefers-reduced-motion: reduce)"), p = !game.user.isGM, M = getComputedStyle(e).getPropertyValue("--hs-cyan").trim() || "#69e8ff", x = rs(f, M), d = Qo(f), E = ls(f), P = /* @__PURE__ */ new Map();
  function w() {
    let h = P.get(z);
    return h || P.set(z, h = bo()), h;
  }
  const k = Q(g, "", "div"), L = ts(o, g, X);
  let C = null;
  const R = { Labels: !0, Routes: !0, Orbits: !0, Factions: !0 };
  let S = 0, O = 0, b = 0, j = 1, T, I, F = "", G = "", tt = !1, it = !0, at = !0, W = !1, st = !1, u = null, oe = "", rt = !0, wt = !1, z = t.systemId, q = "", Nt, et = Lt(), zt = [], Tt = [], V = /* @__PURE__ */ new Map();
  const se = /* @__PURE__ */ new Map(), lt = cs(X, Math.min(4096, c.capabilities.maxTextureSize)), Y = Es(a, X), pt = new $();
  function Ut() {
    return !st && !v.aborted && !document.hidden && at && e.isConnected;
  }
  function X() {
    it = !0, clearTimeout(T), Ut() && !S && (S = requestAnimationFrame(ne));
  }
  function ie() {
    o.fit(), O = e.clientWidth, b = e.clientHeight, !(!O || !b) && (j = Math.min(window.devicePixelRatio || 1, 1.75), c.setPixelRatio(j), c.setSize(O, b, !1), i.width = Math.round(O * j), i.height = Math.round(b * j), n.setTransform(j, 0, 0, j, 0, 0), Y.resize(O, b, et.aspect));
  }
  function Yt(h) {
    const _ = Y.camera();
    pt.copy(et.world(h)).applyMatrix4(_.matrixWorldInverse);
    const A = b * 0.5 * _.projectionMatrix.elements[5] / Math.max(0.01, -pt.z);
    return pt.applyMatrix4(_.projectionMatrix), { x: (1 + pt.x) * O / 2, y: (1 - pt.y) * b / 2, z: pt.z, pixels: A };
  }
  function ne() {
    var h;
    if (S = 0, !(!Ut() || !O || !b || !u))
      try {
        if (tt && lt.pending(G) && I !== void 0) return;
        if (tt) {
          clearTimeout(I), I = void 0, tt = !1;
          const St = (h = lt.get(G)) == null ? void 0 : h.image, gt = u.aspect(St && St.width / St.height);
          et.aspect !== gt && (et = Lt(gt), Y.resize(O, b, gt)), a.hidden = i.hidden = !1, dt.inert = !1, rt = !0;
        }
        const _ = et.aspect;
        y.update(
          lt.get(u.environment.panorama) ?? lt.get(Kt),
          u.environment.brightness,
          O / b,
          !lt.get(u.environment.panorama) || u.environment.panorama === Kt
        );
        const A = xe(), Z = w(), N = !m.matches, H = N && !Z.paused, B = u.layout.animated && H, ht = R.Orbits && u.layout.spinningBelts && H, Pt = Z.time(A);
        (rt || wt || B) && (V = Gt(u, _, Pt, N)), (rt || wt || B || ht) && E.update(V, _, et.world, R.Orbits, Pt, N), d.update(u, V, _, R.Factions, rt || wt || B, Pt, !m.matches), wt = !1, rt && (Y.frame([...Go(u, V, _), ...d.bounds, ...E.bounds(V, _, et.world)]), rt = !1);
        const _e = Y.tick(V.has(q) ? et.world(V.get(q)) : void 0, m.matches);
        Mt.ariaPressed !== String(Y.following) && (Mt.ariaPressed = String(Y.following));
        const Qe = x.update(u, V, et.world, Y.camera(), b, lt.get, se, m.matches ? 0 : A);
        c.render(f, Y.camera());
        const Bt = C == null ? void 0 : C.at(performance.now());
        if (it || _e || B || C) {
          it = !1, n.clearRect(0, 0, O, b), Tt = ss(n, u, V, _, Yt, R, L.preview, M, d.labels, q);
          const St = u.map.currentLocation.systemId === z && u.map.currentLocation.encounter, gt = Bt || St;
          if (gt) {
            const we = Yt(gt);
            n.save(), n.fillStyle = "#62ffb6", n.shadowBlur = 14, n.shadowColor = n.fillStyle, n.font = "24px sans-serif", n.textAlign = "center", n.fillText("◆", we.x, we.y + 7), n.restore();
          }
          zt = Ds(n, u, V, Yt, q, R.Labels, lt.get, se, M, W), ut();
        }
        Bt || (C = null), _e || Bt || Y.following && B ? X() : !S && !m.matches && (Qe || B || ht) && (T = setTimeout(() => {
          Ut() && !S && (S = requestAnimationFrame(ne));
        }, 33));
      } catch (_) {
        console.error("Galaxy Map | Draw failed", _), o.fail();
      }
  }
  function ae(h) {
    const _ = !!u && !!h && h !== q;
    L.reset(), Y.cancel(), q = h, It(_), _ && !L.preview.length && Wt("select"), X();
  }
  function re(h) {
    if (!u || h === z || h && (!u.byId.has(h) || u.byId.get(h).obscured)) return;
    Wt(h ? "enterSystem" : "returnGalaxy"), h && (Nt = Y.snapshot()), L.reset();
    const _ = z;
    z = h, q = h ? "" : _, Ht(), m.matches || e.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 220 }), !h && Nt ? Y.restore(Nt) : Y.home();
  }
  const Ye = J(r, "↑ Galaxy", () => re("")), ft = J(r, "Pause orbits", () => {
    w().toggle(), wt = !0, It(), X();
  }), Ze = p ? Q(r, "Travel paused") : J(r, "Continue travel", () => o.continueTravel(t.mapId)), Zt = Q(r, "", "div"), Fe = Q(Zt, "", "small"), le = $t(Zt, "Select destination", [], "", ae);
  le.title = "Select a marker, including overlapping contacts";
  const dt = Q(r, "", "div");
  J(dt, "Zoom out", () => Y.zoom(1.33)), J(dt, "Zoom in", () => Y.zoom(0.75));
  function ce(h = !1) {
    const _ = V.get(q), A = u == null ? void 0 : u.byId.get(q);
    A && _ && Y.focus({ ...et.world(_), radius: A.obscured ? 2 : jt(A) }, m.matches, h);
  }
  const He = J(dt, "Focus", () => ce()), Mt = J(dt, "Follow", () => {
    Y.following ? (Y.cancel(), X()) : ce(!0);
  }), mt = J(r, "Holographic", () => {
    W = !W, e.classList.toggle("is-holographic", W), x.sync(u, W), mt.title = mt.ariaLabel = W ? "Realistic" : "Holographic", mt.querySelector("span").textContent = mt.title, mt.querySelector("i").className = W ? "fa-solid fa-globe" : "fa-solid fa-wave-square", X();
  }), vt = document.createElement("details");
  Q(vt, "Layers", "summary");
  const qe = Q(vt, "", "div"), Ft = /* @__PURE__ */ new Map();
  for (const h of Object.keys(R)) {
    const _ = document.createElement("label"), A = document.createElement("input");
    A.type = "checkbox", A.checked = R[h], A.onchange = () => {
      R[h] = A.checked, rt = h === "Factions" || h === "Orbits" || rt, h === "Orbits" && fe(), X();
    }, _.append(A, h), qe.append(_), Ft.set(h, _);
  }
  r.append(vt);
  const Be = J(r, p ? "2D map" : "2D editor", () => {
    z && q ? o.focusLocation(t.mapId, { systemId: z, objectId: q }, { playerMode: p }) : o.openMap(t.mapId);
  });
  J(r, "Exit 3D", o.exit);
  const he = Q(k, "", "small"), de = Q(k, "", "h3"), ue = Q(k, ""), pe = Q(k, ""), Ke = J(k, "Explore system", () => re(q)), Ge = J(k, "Surface & landing sites", () => {
    o.focusLocation(t.mapId, { systemId: z, objectId: q }, { detail: !0, playerMode: p });
  }), Xe = Q(k, "This chart is unavailable. Check access with your GM."), Dt = $t(k, "Replacement map", [], "", () => {
  }), We = J(k, "Relink to galaxy", () => o.repair(Dt.value));
  function fe() {
    const h = u == null ? void 0 : u.layout;
    ft.hidden = !z || m.matches || !(h != null && h.animated || R.Orbits && (h != null && h.spinningBelts));
    const _ = w().paused;
    ft.ariaPressed = String(_), ft.title = ft.ariaLabel = _ ? "Resume orbits" : "Pause orbits", ft.querySelector("span").textContent = ft.title;
  }
  function It(h = !1) {
    Ye.hidden = !z, Ze.hidden = !((u == null ? void 0 : u.map.currentLocation.systemId) === z && u.map.currentLocation.encounter), Zt.hidden = dt.hidden = mt.hidden = vt.hidden = Be.hidden = !u, Ft.get("Orbits").hidden = !z, fe(), Ft.get("Factions").hidden = !ve(), Mt.hidden = !(u != null && u.moving.has(q)) || m.matches, Mt.ariaPressed = String(Y.following), He.hidden = !q || !Mt.hidden;
    const _ = u == null ? void 0 : u.byId.get(q);
    if (g.hidden = !!u && !_, he.hidden = de.hidden = ue.hidden = !_, pe.hidden = !(_ != null && _.displayDescription), Ke.hidden = !_ || !!z || _.obscured, Ge.hidden = !_ || !z || !_.canInspectSystem || _.obscured, Xe.hidden = !!u, u) {
      const N = z ? u.owner.displayName : u.map.title;
      Fe.textContent = N, Rt(le, [["", N], ...u.markers.map((H) => [H.id, H.displayName])], q), _ && (he.textContent = N, de.textContent = _.displayName, ue.textContent = [_.id === u.current && "Party location", z ? _.displayType : "System", _.displayStatus, _.factionName].filter(Boolean).join(" · "), pe.textContent = _.displayDescription);
    }
    const A = !u && !p ? o.getMaps() : [];
    Dt.hidden = We.hidden = !A.length, A.length && Rt(Dt, A.map((N) => [N.id, N.title]), Dt.value || t.mapId);
    const Z = g.scrollTop;
    u && _ ? L.show(u, q, h) : L.reset(), g.scrollTop = Z;
  }
  function Ht() {
    const h = o.getRawMap(t.mapId), _ = !ve(), A = JSON.stringify([z, _, h]);
    if (oe === A) return;
    oe = A, u = hs(h, z, p, _), u != null && u.markers.some((H) => H.id === q) || (q = "", L.reset(), Y.cancel()), !(u != null && u.moving.has(q)) && Y.following && Y.cancel(), rt = !0, C && C.signature !== be(C.event) && (C = null), V = u ? Gt(u, et.aspect, w().time(), !m.matches) : /* @__PURE__ */ new Map(), E.sync(u), zt = [], Tt = [], l.hidden = !0;
    const Z = x.sync(u, W);
    lt.sync(u ? [Kt, u.environment.panorama, u.grid.enabled ? "" : u.owner.backgroundImage, ...Z, ...u.markers.map((H) => H.displayMarkerImage)] : []);
    const N = u ? JSON.stringify([z, u.grid.enabled ? u.grid.aspect : u.owner.backgroundImage]) : "";
    N !== F && (F = N, G = u && !u.grid.enabled ? u.owner.backgroundImage : "", tt = !!u, clearTimeout(I), I = lt.pending(G) ? setTimeout(() => {
      I = void 0, X();
    }, 500) : void 0), a.hidden = i.hidden = !u || tt && I !== void 0, dt.inert = tt, It(), X();
  }
  let xt, ct;
  function me(h) {
    const _ = a.getBoundingClientRect();
    return zt.filter((A) => Math.hypot(h.clientX - _.left - A.x, h.clientY - _.top - A.y) <= A.radius);
  }
  function ut() {
    const h = ct && !ct.buttons ? ct : void 0, _ = !!h && me(h).length > 0;
    if (a.classList.toggle("is-over-marker", _), !h || h.pointerType === "touch" || _ || !R.Routes || !Tt.length) {
      l.hidden = !0;
      return;
    }
    const A = a.getBoundingClientRect(), Z = h.clientX - A.left, N = h.clientY - A.top, H = Z >= 0 && N >= 0 && Z < O && N < b ? os(Tt, Z, N) : void 0;
    if (l.hidden = !H, H) {
      l.textContent !== H && (l.textContent = H), l.style.left = `${Math.max(0, Math.min(Z + 12, O - l.offsetWidth - 4))}px`;
      const B = l.offsetHeight, ht = N + 16 + B <= b ? N + 16 : N - B - 8;
      l.style.top = `${Math.max(0, ht)}px`;
    }
  }
  a.addEventListener("pointerdown", (h) => {
    xt = h.isPrimary && h.button === 0 ? h : void 0, ct = h, ut();
  }, { signal: v }), a.addEventListener("pointermove", (h) => {
    ct = h, ut();
  }, { signal: v }), a.addEventListener("pointerleave", () => {
    ct = void 0, ut();
  }, { signal: v }), a.addEventListener("pointercancel", () => {
    xt = ct = void 0, ut();
  }, { signal: v }), a.addEventListener("pointerup", (h) => {
    var N;
    ct = h, ut();
    const _ = xt;
    if (xt = void 0, !_ || h.pointerId !== _.pointerId || Math.hypot(h.clientX - _.clientX, h.clientY - _.clientY) > 5) return;
    vt.open = !1;
    const A = me(h), Z = A.length ? (A.findIndex((H) => H.id === q) + 1) % A.length : 0;
    ae(((N = A[Z]) == null ? void 0 : N.id) ?? "");
  }, { signal: v }), a.addEventListener("webglcontextlost", () => o.fail("context"), { signal: v }), e.addEventListener("wheel", (h) => h.stopPropagation(), { signal: v }), document.addEventListener("visibilitychange", X, { signal: v }), m.addEventListener("change", () => {
    Y.cancel(), m.matches && (C = null), rt = !0, It(), X();
  }, { signal: v });
  const qt = new ResizeObserver(ie), ge = new IntersectionObserver(([h]) => {
    at = h.isIntersecting, X();
  });
  function ye() {
    D.abort(), cancelAnimationFrame(S), clearTimeout(T), clearTimeout(I), qt.disconnect(), ge.disconnect(), Y.dispose(), d.dispose(), E.dispose(), x.dispose(), lt.dispose(), y.dispose(), c.dispose(), c.forceContextLoss();
  }
  try {
    qt.observe(o.view), o.sidebar && qt.observe(o.sidebar), ge.observe(e), ie(), Ht();
  } catch (h) {
    throw ye(), h;
  }
  function be(h) {
    if (!u || (h.systemId || "") !== z) return "";
    const _ = z ? h.fromObjectId : h.fromSystemId, A = z ? h.toObjectId : h.toSystemId, Z = u.byId.get(_), N = u.byId.get(A), H = u.map.currentLocation.encounter;
    if (!Z || !N || (h.resuming ? !H : _ !== u.current)) return "";
    const B = h.routeId && u.routes.find((Pt) => Pt.id === h.routeId), ht = B && Ce(u.owner, Z, N, { routeId: B.id }, {
      objects: z ? u.markers : void 0,
      player: p
    });
    return h.routeId && !ht ? "" : JSON.stringify([
      Z.x,
      Z.y,
      N.x,
      N.y,
      H == null ? void 0 : H.requestId,
      u.grid.enabled && _o(u.grid),
      ht && [wo(ht), ht.points]
    ]);
  }
  function Ve(h) {
    if (!u || m.matches || (h.systemId || "") !== z) return;
    const _ = z ? h.fromObjectId : h.fromSystemId, A = z ? h.toObjectId : h.toSystemId, Z = h.points;
    if (!V.has(_) || !V.has(A) || !Array.isArray(Z) || Z.length < 2 || !Z.every((B) => Number.isFinite(B == null ? void 0 : B.x) && Number.isFinite(B == null ? void 0 : B.y))) return;
    const N = be(h);
    if (!N) return;
    const H = h.stopping ? Z.at(-1) : Gt(u, et.aspect, w().time(xe() + Le), !0).get(A);
    C = {
      event: h,
      signature: N,
      at: es(Qt(h.resuming ? Z[0] : V.get(_), Z.slice(1, -1), H, et.aspect), et.aspect, performance.now())
    }, X();
  }
  function Je(h) {
    st === h || v.aborted || (st = e.inert = h, Y.setPaused(h), st ? (cancelAnimationFrame(S), clearTimeout(T), S = 0, xt = ct = void 0, ut()) : X());
  }
  return {
    refresh: Ht,
    travel: Ve,
    dispose: ye,
    setPaused: Je,
    isViewing: (h) => !!u && !st && h === z
  };
}
export {
  Os as mount
};
