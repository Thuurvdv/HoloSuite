var ht = Object.defineProperty;
var ft = (t, n, r) => n in t ? ht(t, n, { enumerable: !0, configurable: !0, writable: !0, value: r }) : t[n] = r;
var E = (t, n, r) => ft(t, typeof n != "symbol" ? n + "" : n, r);
const Ae = ["unknown", "exact", "approximate"], Ke = ["confirmed", "unverified", "disputed"], Je = "Case minutes";
function Le(t) {
  if (typeof t != "number" && (typeof t != "string" || !t.trim())) return null;
  const n = Number(t);
  return Number.isFinite(n) && Math.abs(n) <= 1e12 ? n : null;
}
function De(t) {
  const n = Ae.includes(t == null ? void 0 : t.precision) ? t.precision : "unknown", r = n === "unknown" ? null : Le(t == null ? void 0 : t.start), c = Le(t == null ? void 0 : t.end);
  return {
    precision: n,
    domain: typeof (t == null ? void 0 : t.domain) == "string" && t.domain.trim() ? t.domain.trim().slice(0, 100) : Je,
    start: r,
    end: r !== null && c !== null && c >= r ? c : null
  };
}
function Ze(t) {
  if (t == null) return !0;
  if (!Ae.includes(t.precision)) return !1;
  const n = (c) => c != null && c !== "", r = De(t);
  return (!n(t.start) || r.start !== null) && (!n(t.end) || r.end !== null);
}
function Te(t) {
  return Ke.includes(t) ? t : "";
}
function pt(t, n) {
  if (!/^[+-]?\d+$/.test(t.trim()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(n)) return null;
  const [r, c] = n.split(":").map(Number);
  return Le(Number(t) * 1440 + r * 60 + c);
}
function mt(t) {
  const n = {
    precision: t("precision"),
    domain: t("timeDomain"),
    start: t("timeStart"),
    end: t("timeEnd")
  };
  if (t("timeEntry") === "clock") {
    for (const [r, c, p] of [["start", "timeDay", "timeClock"], ["end", "timeEndDay", "timeEndClock"]]) {
      const b = t(c), g = t(p);
      if (n[r] = b || g ? pt(b, g) : "", n[r] === null) return { error: "Enter an explicit day and a valid 24-hour time for each clock entry." };
    }
    n.domain = Je;
  }
  return Ze(n) ? { timing: De(n) } : { error: "Use exact or approximate timing for coordinates. Enter a finite start and an optional end at or after the start." };
}
function Qe(t) {
  return t.start === null ? "" : `${t.end === null ? String(t.start) : `${t.start}–${t.end}`} min · ${t.domain}`;
}
const et = ["open", "cold", "solved", "classified"], ce = ["gm", "players"], tt = ["database", "noir", "fantasy"], $e = ["physical", "digital", "biological", "magical", "weapon", "document", "testimony", "other"], Be = ["unknown", "relevant", "red_herring", "confirmed"], Pe = ["unknown", "cleared", "person_of_interest", "prime_suspect", "arrested", "dead"], qe = ["link", "supports", "contradicts", "location", "timeline", "identity"], it = ["smooth", "straight"], Oe = ["solid", "dashed", "dotted"], Ne = ["cyan", "green", "red", "amber", "violet", "orange", "white"], Fe = ["evidence", "suspects", "locations", "timeline", "connections"], nt = ["evidence", "suspects", "locations", "timeline", "connections"], Xe = 220, gt = 246, yt = 5200, bt = 3600, Me = 0.05, ke = 1.8;
function X(t = {}, { forceNewId: n = !1 } = {}) {
  return {
    id: n ? G() : t.id || G(),
    title: String(t.title || "Untitled Case"),
    subtitle: String(t.subtitle || ""),
    status: W(t.status, et, "open"),
    description: String(t.description || ""),
    image: String(t.image || ""),
    visibility: W(t.visibility, ce, "players"),
    evidence: ue(t.evidence, Ve),
    suspects: ue(t.suspects, He),
    locations: ue(t.locations, Re),
    timeline: ue(t.timeline, ze),
    connections: ue(t.connections, we),
    boardLayout: Q(t.boardLayout)
  };
}
function Ve(t = {}) {
  return {
    id: t.id || G(),
    title: String(t.title || "Untitled Evidence"),
    type: W(t.type, $e, "other"),
    description: String(t.description || ""),
    image: String(t.image || ""),
    status: W(t.status, Be, "unknown"),
    visibility: W(t.visibility, ce, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function He(t = {}) {
  return {
    id: t.id || G(),
    name: String(t.name || "Unknown Suspect"),
    alias: String(t.alias || ""),
    image: String(t.image || ""),
    motive: String(t.motive || ""),
    alibi: String(t.alibi || ""),
    status: W(t.status, Pe, "unknown"),
    visibility: W(t.visibility, ce, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function Re(t = {}) {
  return {
    id: t.id || G(),
    name: String(t.name || "Unknown Location"),
    sceneId: String(t.sceneId || ""),
    image: String(t.image || ""),
    description: String(t.description || ""),
    visibility: W(t.visibility, ce, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function ze(t = {}) {
  return {
    id: t.id || G(),
    time: String(t.time || ""),
    title: String(t.title || "Timeline Event"),
    description: String(t.description || ""),
    linkedItemIds: Array.isArray(t.linkedItemIds) ? t.linkedItemIds.map(String) : [],
    ...t.timing ? { timing: De(t.timing) } : {},
    ...Te(t.reliability) ? { reliability: Te(t.reliability) } : {},
    visibility: W(t.visibility, ce, "players"),
    hidden: !!t.hidden
  };
}
function we(t = {}) {
  return {
    id: t.id || G(),
    fromId: String(t.fromId || ""),
    toId: String(t.toId || ""),
    label: String(t.label || ""),
    type: W(t.type, qe, "link"),
    style: W(t.style, Oe, "solid"),
    color: W(t.color, Ne, Ct(t.type)),
    visibility: W(t.visibility, ce, "players")
  };
}
function Q(t = {}) {
  var n, r, c;
  return {
    theme: W(t.theme, tt, "database"),
    connectorShape: W(t.connectorShape, it, "smooth"),
    view: {
      x: Number((n = t.view) == null ? void 0 : n.x) || 0,
      y: Number((r = t.view) == null ? void 0 : r.y) || 0,
      scale: he(Number((c = t.view) == null ? void 0 : c.scale) || 1, Me, ke)
    },
    cards: Object.fromEntries(Object.entries(t.cards ?? {}).map(([p, b]) => [p, {
      x: Number(b == null ? void 0 : b.x) || 0,
      y: Number(b == null ? void 0 : b.y) || 0
    }]))
  };
}
function _t(t, n = "players", r = G(), c) {
  return t === "evidence" ? Ve({ id: r, visibility: n }) : t === "suspects" ? He({ id: r, visibility: n }) : t === "locations" ? Re({ id: r, visibility: n }) : t === "timeline" ? ze({ id: r, visibility: n }) : we({ id: r, visibility: n, color: st(c) });
}
function st(t) {
  return t === "noir" ? "red" : "cyan";
}
function ue(t, n) {
  return Array.isArray(t) ? t.map((r) => n(r)) : [];
}
function W(t, n, r) {
  return n.includes(t) ? t : r;
}
function G() {
  var t;
  return foundry.utils.randomID ? foundry.utils.randomID() : ((t = crypto.randomUUID) == null ? void 0 : t.call(crypto)) ?? Math.random().toString(36).slice(2, 12);
}
function Ct(t) {
  return t === "supports" ? "green" : t === "contradicts" ? "red" : t === "location" ? "amber" : t === "timeline" ? "violet" : t === "identity" ? "orange" : "cyan";
}
function he(t, n, r) {
  return Math.min(r, Math.max(n, t));
}
const H = "csi-toolkit", O = "CSI Toolkit", ye = `module.${H}`, ot = `modules/${H}/templates/board-inspector.hbs`, rt = `modules/${H}/templates/timeline-content.hbs`, wt = [
  ot,
  rt,
  `modules/${H}/templates/timeline-workspace.hbs`,
  `modules/${H}/templates/timeline-event.hbs`,
  `modules/${H}/templates/case-manager.hbs`,
  `modules/${H}/templates/case-browser.hbs`,
  `modules/${H}/templates/case-board.hbs`,
  `modules/${H}/templates/item-card.hbs`,
  `modules/${H}/templates/board-item-editor.hbs`
], ie = Fe.filter((t) => t !== "connections");
function U(t) {
  return t.visibility !== "gm" && !t.hidden;
}
function It(t, n, r, c) {
  const p = t.flatMap((L, q) => c || U(L) ? [q] : []), b = p.findIndex((L) => t[L].id === n), g = r === "up" ? -1 : r === "down" ? 1 : 0, I = p[b + g];
  if (b < 0 || !g || I === void 0) return !1;
  const M = p[b];
  return [t[M], t[I]] = [t[I], t[M]], !0;
}
function Ee(t, n) {
  const r = t[n];
  return Array.isArray(r) ? r : [];
}
function at(t, n, r = !1) {
  return t.visibility === "gm" || !r && n === "timeline" && t.hidden;
}
function Ie(t, n = !1) {
  return new Set(ie.flatMap((r) => Ee(t, r).filter((c) => c && at(c, r, n)).map((c) => c.id)));
}
function Ce(t, n) {
  return t.visibility === "gm" || n.has(t.fromId) || n.has(t.toId);
}
function Se(t, { keepHiddenTimeline: n = !1 } = {}) {
  var b;
  const r = Ie(t, n);
  for (const g of ie)
    t[g] = Ee(t, g).filter((I) => I && !r.has(I.id));
  const c = new Set(r);
  if (!n)
    for (const g of ie)
      for (const I of t[g]) I.hidden && c.add(I.id);
  for (const g of t.timeline)
    Array.isArray(g.linkedItemIds) && (g.linkedItemIds = g.linkedItemIds.filter((I) => !c.has(I)));
  t.connections = Ee(t, "connections").filter((g) => g && !Ce(g, r));
  const p = (b = t.boardLayout) == null ? void 0 : b.cards;
  if (p) for (const g of r) delete p[g];
}
function vt(t, n) {
  if (!n) return !1;
  const r = Ie(n), c = new Set(n.connections.filter((p) => Ce(p, r)).map((p) => p.id));
  return ie.every((p) => Array.isArray(t[p]) && t[p].every((b) => b && !r.has(b.id) && !at(b, p) && (p !== "timeline" || Ze(b.timing)))) && Array.isArray(t.connections) && t.connections.every((p) => p && !c.has(p.id) && !Ce(p, r));
}
function ct(t, n) {
  for (const r of Ie(n))
    Object.hasOwn(n.boardLayout.cards, r) ? t[r] = n.boardLayout.cards[r] : delete t[r];
}
function St(t, n) {
  var I;
  const r = Ie(n), c = new Set(ie.flatMap((M) => n[M].filter((L) => !U(L)).map((L) => L.id))), p = new Map(n.timeline.map((M) => [M.id, M]));
  for (const M of t.timeline) {
    const L = ((I = p.get(M.id)) == null ? void 0 : I.linkedItemIds.filter((q) => c.has(q))) ?? [];
    M.linkedItemIds = [...M.linkedItemIds.filter((q) => !c.has(q)), ...L];
  }
  for (const M of ie)
    n[M].forEach((L, q) => {
      r.has(L.id) && t[M].splice(q, 0, L);
    });
  ct(t.boardLayout.cards, n);
  const b = new Set(ie.flatMap((M) => t[M].map((L) => L.id))), g = new Set(ie.flatMap((M) => n[M].map((L) => L.id)).filter((M) => !b.has(M)));
  for (const M of t.timeline)
    M.linkedItemIds = M.linkedItemIds.filter((L) => !g.has(L));
  n.connections.forEach((M, L) => {
    Ce(M, r) && b.has(M.fromId) && b.has(M.toId) && t.connections.splice(L, 0, M);
  });
}
const be = /* @__PURE__ */ new Map();
function Lt(t, n, r) {
  const c = (p) => "csi-toolkit.timeline-note:" + JSON.stringify([t, n, r, p]);
  return {
    visibility: "Private to you on this browser",
    read(p) {
      const b = c(p);
      if (be.has(b)) return { value: be.get(b), saved: !1 };
      try {
        return { value: localStorage.getItem(b) ?? "", saved: !0 };
      } catch {
        return { value: "", saved: !1 };
      }
    },
    write(p, b) {
      const g = c(p);
      try {
        return b ? localStorage.setItem(g, b) : localStorage.removeItem(g), be.delete(g), !0;
      } catch {
        return be.set(g, b), !1;
      }
    }
  };
}
function Tt(t, n, r, c) {
  return c ? Math.max(0, Math.min(c - 1, Math.round((t - n) / Math.max(1, r)))) : -1;
}
function Mt(t, n, r) {
  const c = n.trim().toLocaleLowerCase();
  return t.filter((p) => p.title.toLocaleLowerCase().includes(c) && (!r || (p.reliability || "unspecified") === r));
}
class kt {
  constructor() {
    E(this, "query", "");
    E(this, "reliability", "");
    E(this, "options", null);
    E(this, "listeners", null);
    E(this, "resize", null);
    E(this, "viewport");
    E(this, "world");
    E(this, "note");
    E(this, "events", []);
    E(this, "slots", []);
    E(this, "buttons", []);
    E(this, "active", -1);
  }
  mount(n) {
    var p, b;
    this.unmount(), this.options = n, this.listeners = new AbortController();
    const { signal: r } = this.listeners, { root: c } = n;
    this.viewport = c.querySelector("[data-timeline-viewport]"), this.world = c.querySelector("[data-timeline-world]"), this.note = c.querySelector("[data-timeline-note]"), this.text("[data-timeline-note-visibility]", n.notes.visibility), this.bindFilters(r), this.viewport.addEventListener("scroll", () => this.updateFromScroll(), { passive: !0, signal: r }), this.viewport.addEventListener("wheel", (g) => {
      if (g.ctrlKey || !g.deltaY || Math.abs(g.deltaX) >= Math.abs(g.deltaY)) return;
      const I = g.deltaMode === 1 ? 16 : g.deltaMode === 2 ? this.viewport.clientWidth : 1;
      this.viewport.scrollLeft += g.deltaY * I, g.preventDefault();
    }, { passive: !1, signal: r }), this.viewport.addEventListener("keydown", (g) => {
      var L;
      const I = g.target.closest("[data-timeline-event-id]");
      if (g.target !== this.viewport && !I) return;
      const M = {
        ArrowLeft: this.active - 1,
        ArrowRight: this.active + 1,
        Home: 0,
        End: this.events.length - 1
      };
      Object.hasOwn(M, g.key) && (g.preventDefault(), this.goTo(M[g.key], "scroll"), I && ((L = this.buttons[this.active]) == null || L.focus({ preventScroll: !0 })));
    }, { signal: r }), this.world.addEventListener("click", (g) => {
      const I = g.target.closest("[data-timeline-event-id]");
      I && this.goTo(this.buttons.indexOf(I), "inspect");
    }, { signal: r }), (p = c.querySelector("[data-timeline-previous]")) == null || p.addEventListener("click", () => this.goTo(this.active - 1, "scroll"), { signal: r }), (b = c.querySelector("[data-timeline-next]")) == null || b.addEventListener("click", () => this.goTo(this.active + 1, "scroll"), { signal: r }), this.note.addEventListener("input", () => {
      const g = this.events[this.active];
      if (!g) return;
      const I = n.notes.write(g.id, this.note.value);
      this.text("[data-timeline-note-status]", I ? "Saved" : "Could not save your note on this browser.");
    }, { signal: r }), this.bindDrag(r), this.rebuild(n.selectedId), this.resize = new ResizeObserver(() => {
      this.syncDrawerTop(), this.centerActive();
    }), this.resize.observe(this.viewport), this.syncDrawerTop();
  }
  unmount() {
    var n, r;
    (n = this.listeners) == null || n.abort(), (r = this.resize) == null || r.disconnect(), this.options = null;
  }
  locate(n) {
    var r, c;
    (r = this.options) != null && r.events.some((p) => p.id === n) && (this.events.some((p) => p.id === n) || this.clearFilters(n), this.goTo(this.events.findIndex((p) => p.id === n), "locate"), (c = this.buttons[this.active]) == null || c.focus({ preventScroll: !0 }));
  }
  bindFilters(n) {
    var b;
    const { root: r } = this.options, c = r.querySelector("[data-timeline-search]"), p = r.querySelector("[data-timeline-reliability]");
    if (!c || !p) {
      this.query = this.reliability = "";
      return;
    }
    c.value = this.query, p.value = this.reliability, c.addEventListener("input", () => {
      this.query = c.value, this.rebuild();
    }, { signal: n }), p.addEventListener("change", () => {
      this.reliability = p.value, this.rebuild();
    }, { signal: n }), (b = r.querySelector("[data-timeline-clear]")) == null || b.addEventListener("click", () => {
      this.clearFilters(), c.focus();
    }, { signal: n });
  }
  clearFilters(n) {
    const { root: r } = this.options, c = r.querySelector("[data-timeline-search]"), p = r.querySelector("[data-timeline-reliability]");
    c && (c.value = ""), p && (p.value = ""), this.query = this.reliability = "", this.rebuild(n);
  }
  bindDrag(n) {
    let r = null;
    this.viewport.addEventListener("pointerdown", (c) => {
      c.pointerType !== "mouse" || c.button !== 0 || !c.isPrimary || c.target.closest("button, .csi-timeline-empty") || c.clientY >= this.viewport.getBoundingClientRect().top + this.viewport.clientHeight || (r = { pointerId: c.pointerId, x: c.clientX, start: this.viewport.scrollLeft }, this.viewport.setPointerCapture(c.pointerId), this.viewport.classList.add("is-panning"));
    }, { signal: n }), this.viewport.addEventListener("pointermove", (c) => {
      (r == null ? void 0 : r.pointerId) === c.pointerId && (this.viewport.scrollLeft = r.start + r.x - c.clientX);
    }, { signal: n });
    for (const c of ["pointerup", "pointercancel", "lostpointercapture"])
      this.viewport.addEventListener(c, () => {
        r = null, this.viewport.classList.remove("is-panning");
      }, { signal: n });
    n.addEventListener("abort", () => {
      r && this.viewport.hasPointerCapture(r.pointerId) && this.viewport.releasePointerCapture(r.pointerId);
    }, { once: !0 });
  }
  rebuild(n = ((r) => (r = this.events[this.active]) == null ? void 0 : r.id)() ?? null) {
    var I, M;
    const { root: c, events: p, render: b } = this.options;
    this.events = Mt(p, this.query, this.reliability), this.world.innerHTML = b({ events: this.events }), this.world.hidden = this.events.length === 0, this.slots = Array.from(this.world.querySelectorAll(".csi-timeline-slot")), this.buttons = Array.from(this.world.querySelectorAll("[data-timeline-event-id]"));
    const g = c.querySelector("[data-timeline-clear]");
    g && (g.hidden = !this.query && !this.reliability), c.querySelector("[data-timeline-empty]").hidden = this.events.length > 0, this.text("[data-timeline-empty-text]", p.length ? "No events match these filters." : "No timeline events have been recorded."), (M = (I = c.closest(".csi-board-shell")) == null ? void 0 : I.querySelector("[data-timeline-count]")) == null || M.replaceChildren(
      this.events.length + (this.events.length === 1 ? " event" : " events")
    ), this.active = -1, this.goTo(this.events.findIndex((L) => L.id === n), "scroll", !0);
  }
  goTo(n, r, c = !1) {
    n = this.events.length ? Math.max(0, Math.min(this.events.length - 1, n)) : -1, this.setActive(n, r, c), this.centerActive();
  }
  setActive(n, r, c = !1) {
    var g;
    const p = this.active;
    if (p !== n || c) {
      this.active = n;
      for (const I of [p, n]) {
        const M = this.buttons[I];
        M && (M.setAttribute("aria-pressed", String(I === n)), M.tabIndex = I === n ? 0 : -1);
      }
      this.showNote();
    }
    const b = this.events[n];
    b && (p !== n || c || r !== "scroll") && ((g = this.options) == null || g.select(b.id, r));
  }
  showNote() {
    const n = this.events[this.active];
    this.text("[data-timeline-note-title]", (n == null ? void 0 : n.title) ?? "No event selected"), this.text("[data-timeline-note-time]", (n == null ? void 0 : n.time) ?? "");
    const r = this.options.root.querySelector("[data-timeline-note-description]");
    r.textContent = (n == null ? void 0 : n.description) ?? "", r.hidden = !(n != null && n.description), this.text("[data-timeline-position]", n ? this.active + 1 + " / " + this.events.length : "0 / 0");
    const c = n ? this.options.notes.read(n.id) : null;
    this.text("[data-timeline-note-status]", (c == null ? void 0 : c.saved) === !1 ? "Note storage is unavailable on this browser." : ""), this.note.disabled = !n, this.note.value = (c == null ? void 0 : c.value) ?? "", this.note.setAttribute("aria-label", n ? "Notes for " + n.title : "Event notes"), this.options.root.querySelector("[data-timeline-previous]").disabled = this.active <= 0, this.options.root.querySelector("[data-timeline-next]").disabled = this.active >= this.events.length - 1;
  }
  centerActive() {
    const n = this.slots[this.active];
    n && (this.viewport.scrollLeft = this.slotCenter(n) - this.viewport.clientWidth / 2);
  }
  updateFromScroll() {
    const [n, r] = this.slots;
    if (!n) return;
    const c = this.slotCenter(n), p = r ? this.slotCenter(r) - c : 1, b = this.viewport.scrollLeft + this.viewport.clientWidth / 2;
    this.setActive(Tt(b, c, p, this.slots.length), "scroll");
  }
  slotCenter(n) {
    return n.offsetLeft + n.offsetWidth / 2;
  }
  syncDrawerTop() {
    var c;
    const n = (c = this.options) == null ? void 0 : c.root.closest(".csi-board-layout");
    if (!n) return;
    const r = this.viewport.getBoundingClientRect().top - n.getBoundingClientRect().top;
    n.style.setProperty("--csi-timeline-drawer-top", Math.ceil(r) + "px");
  }
  text(n, r) {
    this.options.root.querySelector(n).textContent = r;
  }
}
function Et(t) {
  return { ...t, time: t.time || (t.timing ? Qe(t.timing) : "") };
}
const xe = "enableTimelineView", lt = "toggleTimelineFilterBar";
function xt(t) {
  game.settings.register(H, "cases", {
    name: "CSI Toolkit Cases",
    hint: "Stores all investigation cases for this world.",
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(H, xe, {
    name: "Enable Timeline View",
    hint: "Show the dedicated Timeline view in the case window. Timeline cards and the Case File on the Board remain available.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    onChange: t
  }), game.settings.register(H, lt, {
    name: "Toggle Filter Bar",
    hint: "Show event search and the reliability filter in the dedicated Timeline view.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !1,
    onChange: t
  });
}
function At(t) {
  const {
    WorkstationWindow: n,
    moduleId: r,
    CSIBoardItemEditor: c,
    getCase: p,
    prepareBoardData: b,
    openCaseManager: g,
    canUserEditBoard: I,
    publishSharedLayout: M,
    requestLayoutPublish: L,
    deleteBoardItem: q,
    saveCase: Y,
    defaultBoardPosition: K,
    getRectEdgeAnchor: j,
    isFinitePoint: S,
    clearBoardApp: $
  } = t;
  return class extends n {
    constructor(e, i = {}) {
      super(i);
      E(this, "caseId");
      E(this, "playerMode");
      E(this, "_drag");
      E(this, "_pan");
      E(this, "_localLayout");
      E(this, "_layoutDraft");
      E(this, "_pendingConnection");
      E(this, "_contextBoardPosition");
      E(this, "_boundContextClose");
      E(this, "_dimmedKinds");
      E(this, "_boundDragMove");
      E(this, "_boundDragEnd");
      E(this, "_boundPanMove");
      E(this, "_boundPanEnd");
      E(this, "_boardData");
      E(this, "_selectedCardId", null);
      E(this, "_selectedConnectionId", null);
      E(this, "_dossierOpen", null);
      E(this, "_inspectorOpen", !1);
      E(this, "_preferredPanel", "dossier");
      E(this, "_panelScroll", {});
      E(this, "_closing", null);
      E(this, "_reopenAfterClose", !1);
      E(this, "_panelObserver", null);
      E(this, "_boardToolsListeners", null);
      E(this, "_connectionFrame", null);
      E(this, "_dragMoved", !1);
      E(this, "_caseView", "board");
      E(this, "_timeline", new kt());
      E(this, "_focusAfterView", null);
      E(this, "_locateAfterView", null);
      this.caseId = e, this.playerMode = !!i.playerMode, this._drag = null, this._pan = null, this._localLayout = null, this._layoutDraft = null, this._pendingConnection = null, this._contextBoardPosition = null, this._boundContextClose = null, this._dimmedKinds = /* @__PURE__ */ new Set();
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        title: "CSI Toolkit Case Board",
        template: `modules/${r}/templates/case-board.hbs`,
        classes: ["csi-toolkit", "csi-case-board-window"],
        width: 1220,
        height: 840,
        resizable: !0
      });
    }
    get id() {
      return `csi-case-board-${this.caseId}-${this.playerMode ? "player" : "gm"}`;
    }
    async getData() {
      var f, y;
      const e = game.settings.get(r, xe);
      !e && this._caseView === "timeline" && (this._caseView = "board");
      const i = this._caseView === "timeline", l = b(this.caseId, { playerMode: this.playerMode, layoutOverride: this._localLayout, timelineView: i });
      this._boardData = l;
      const d = this._getInspectorData();
      return this._selectedCardId && !d.card && (this._selectedCardId = null, this._inspectorOpen = !1), this._pendingConnection && !((f = l.cards) != null && f.some((C) => C.id === this._pendingConnection.fromId)) && (this._pendingConnection = null), this._selectedConnectionId && !((y = l.connections) != null && y.some((C) => C.id === this._selectedConnectionId)) && (this._selectedConnectionId = null), {
        ...l,
        inspector: d,
        isTimelineView: i,
        timelineEnabled: e,
        showTimelineFilterBar: i && game.settings.get(r, lt),
        dossierId: `${this.id}-dossier`,
        inspectorId: `${this.id}-inspector`,
        anchorId: `${this.id}-anchor`
      };
    }
    activateListeners(e) {
      var y, C, k;
      super.activateListeners(e), e.off(".csiBoard"), this._timeline.unmount(), this._bindBoardTools(e[0]), e.find("[data-action='open-manager']").on("click", () => g()), e.find("[data-action='refresh-board']").on("click", () => this._caseView === "timeline" ? this.render(!0) : this._reloadSharedBoard()), e.find("[data-action='publish-layout']").on("click", () => this._publishLayout()), e.find("[data-action='zoom-in']").on("click", () => this._zoomBy(0.1)), e.find("[data-action='zoom-out']").on("click", () => this._zoomBy(-0.1)), e.find("[data-action='fit-board']").on("click", () => this._fitBoard()), e.find("[data-csi-case-view]").on("click", (u) => this._switchCaseView(u.currentTarget.dataset.csiCaseView)), e.find("[data-action='cancel-connection']").on("click", () => this._cancelConnection(e[0])), e.on("click.csiBoard", "[data-action='locate-card']", (u) => this._locateCard(u.currentTarget.dataset.itemId)), e.on("click.csiBoard", "[data-action='locate-on-board']", (u) => {
        this._switchCaseView("board", u.currentTarget.dataset.itemId);
      }), e.on("click.csiBoard", "[data-action='view-scene']", (u) => {
        var v;
        return (v = this._getViewableScene(u.currentTarget.dataset.sceneId)) == null ? void 0 : v.view();
      }), e.find("[data-action='context-add-board-item']").on("click", (u) => this._addBoardItemFromContext(u)), e.on("click.csiBoard", "[data-action='edit-card']", (u) => this._editCard(u.currentTarget.dataset.collection, u.currentTarget.dataset.itemId)), e.on("click.csiBoard", "[data-action='delete-board-item']", (u) => this._deleteBoardItem(u.currentTarget.dataset.collection, u.currentTarget.dataset.itemId)), e.on("click.csiBoard", "[data-action='move-timeline-item']", (u) => this._moveTimelineItem(u.currentTarget.dataset.itemId, u.currentTarget.dataset.direction)), e.find("[data-csi-connection-hit]").on("dblclick", (u) => this._editCard("connections", u.currentTarget.dataset.connectionId)), e.find("[data-csi-connection-hit]").on("click", (u) => this._selectConnection(u.currentTarget.dataset.connectionId)), e.find("[data-csi-connection-hit][tabindex]").on("keydown", (u) => {
        if (u.key !== "Enter" && u.key !== " ") return;
        u.preventDefault();
        const v = u.currentTarget.dataset.connectionId;
        this._selectConnection(v), this._editCard("connections", v);
      }), e.on("click.csiBoard", "[data-action='start-connection']", (u) => this._startConnection(u)), e.find("[data-csi-dim-kind]").on("change", (u) => this._toggleDimKind(u.currentTarget)), e.on("click.csiBoard", "[data-csi-card-art]", (u) => this._viewCardArt(u)), e.find("[data-action='toggle-dossier'], [data-action='toggle-inspector']").on("click", (u) => {
        var N, z;
        const v = u.currentTarget, w = v.dataset.action === "toggle-dossier" ? "dossier" : "inspector", D = w === "dossier" ? "_dossierOpen" : "_inspectorOpen";
        if (this[D] = e[0].querySelector(`[data-csi-${w}]`).hidden, this._preferredPanel = w, this._syncPanels(e[0]), !this[D] && v.closest("aside")) {
          const Z = e.find(`.csi-board-actions [data-action='toggle-${w}']`)[0];
          (z = ((N = Z == null ? void 0 : Z.closest("[data-csi-board-tools]:not([open])")) == null ? void 0 : N.querySelector("summary")) ?? Z) == null || z.focus();
        }
      }), e.find("[data-action='open-add-menu']").on("click", (u) => this._caseView === "timeline" ? this._addBoardItem("timeline") : this._openAddMenu(u)), e.on("keydown.csiBoard", (u) => {
        var D, N;
        if (u.key !== "Escape") return;
        const v = e[0].querySelector("[data-csi-board-tools][open]");
        if (v) {
          u.preventDefault(), u.stopPropagation(), v.open = !1, (D = v.querySelector("summary")) == null || D.focus();
          return;
        }
        const w = e[0].querySelector("[data-csi-context-menu]:not([hidden])");
        !w && !this._pendingConnection && !this._selectedConnectionId || (u.preventDefault(), u.stopPropagation(), w != null && w.contains(document.activeElement) && ((N = e.find("[data-action='open-add-menu']")[0]) == null || N.focus()), this._hideContextMenu(), this._pendingConnection && this._cancelConnection(e[0]), this._selectConnection(null));
      });
      const i = e[0].querySelector("[data-csi-board-viewport]"), l = e[0].querySelector("[data-csi-timeline-workspace]"), d = e[0].querySelector(".csi-board-layout");
      if ((y = this._panelObserver) == null || y.disconnect(), d) {
        this._dossierOpen ?? (this._dossierOpen = d.clientWidth > 860), this._syncPanels(e[0]), this._panelObserver = new ResizeObserver(() => {
          this._syncPanels(e[0]), i && this._queueConnectionLineUpdate();
        }), this._panelObserver.observe(d);
        for (const u of e[0].querySelectorAll("[data-csi-dossier], [data-csi-inspector]")) {
          const v = u.id;
          u.scrollTop = this._panelScroll[v] ?? 0, u.addEventListener("scroll", () => {
            u.hidden || (this._panelScroll[v] = u.scrollTop);
          });
        }
        this._syncCardSelection(e[0]), this._selectConnection(this._selectedConnectionId, e[0]);
      }
      if (i) {
        for (const u of i.querySelectorAll("[data-csi-board-card]")) (C = this._panelObserver) == null || C.observe(u);
        i.addEventListener("wheel", (u) => this._onWheel(u), { passive: !1 }), i.addEventListener("mousedown", (u) => this._onViewportMouseDown(u)), i.addEventListener("contextmenu", (u) => this._openContextMenu(u));
      }
      if (l) {
        const { cards: u = [] } = this._boardData;
        this._timeline.mount({
          root: l,
          selectedId: this._selectedCardId,
          events: u.filter((v) => v.collection === "timeline").map(Et),
          render: (v) => Handlebars.partials[rt](v),
          select: (v, w) => this._activateRecord(v, e[0], w === "inspect", w !== "scroll" && d.clientWidth > 860),
          notes: Lt(game.world.id, game.user.id, this.caseId)
        });
      }
      e.find("[data-csi-board-card]").on("mousedown", (u) => this._onCardMouseDown(u)), e.find("[data-csi-board-card]").on("click", (u) => {
        !this._dragMoved && !u.target.closest("button:not([data-action='inspect-card'])") && this._activateCard(u.currentTarget), this._dragMoved = !1;
      }), e.find("[data-action='inspect-card']").on("focus", (u) => {
        u.currentTarget.matches(":focus-visible") && this._revealCard(u.currentTarget.closest("[data-csi-board-card]"));
      }), e.find(".csi-card-image").on("load", () => this._queueConnectionLineUpdate());
      const f = e[0].matches(".csi-board-shell") ? e[0] : e[0].querySelector(".csi-board-shell");
      f == null || f.addEventListener("error", (u) => {
        u.target instanceof HTMLImageElement && this._showImageFallback(u.target);
      }, !0);
      for (const u of e[0].querySelectorAll(":is([data-csi-card-art], .csi-inspector-art) img"))
        u.complete && !u.naturalWidth && this._showImageFallback(u);
      if (this._syncDimControls(), this._applyDimmedKinds(), i && this._queueConnectionLineUpdate(), this._locateAfterView) {
        const u = this._locateAfterView;
        this._locateAfterView = null, this._locateCard(u);
      } else this._focusAfterView && ((k = e[0].querySelector(`[data-csi-case-view="${this._focusAfterView}"]`)) == null || k.focus({ preventScroll: !0 }));
      this._focusAfterView = null;
    }
    _bindBoardTools(e) {
      var v;
      (v = this._boardToolsListeners) == null || v.abort();
      const i = e.querySelector("[data-csi-board-tools]");
      if (!i) return;
      const l = this._boardToolsListeners = new AbortController(), { signal: d } = l, f = i.querySelector("summary"), y = i.querySelector(".csi-noir-board-tools-panel"), C = i.closest(".csi-board-shell"), k = () => {
        const w = C.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom - 12;
        y.style.maxHeight = `${Math.max(0, w)}px`;
      }, u = new ResizeObserver(k);
      u.observe(C), d.addEventListener("abort", () => u.disconnect(), { once: !0 }), f.addEventListener("keydown", (w) => {
        var D;
        w.key !== "Enter" && w.key !== " " || (w.preventDefault(), w.stopPropagation(), !w.repeat && (i.open = !i.open, i.open && (k(), (D = y.querySelector("button")) == null || D.focus({ preventScroll: !0 }))));
      }, { signal: d }), i.addEventListener("toggle", () => {
        i.open && k();
      }, { signal: d }), i.addEventListener("focusout", (w) => {
        w.relatedTarget instanceof Node && !i.contains(w.relatedTarget) && (i.open = !1);
      }, { signal: d }), y.addEventListener("click", (w) => {
        !(w.target instanceof Element) || !w.target.closest("button") || (i.contains(document.activeElement) && f.focus(), i.open = !1);
      }, { signal: d }), document.addEventListener("pointerdown", (w) => {
        w.target instanceof Node && !i.contains(w.target) && (i.open = !1);
      }, { signal: d, capture: !0 });
    }
    _switchCaseView(e, i) {
      if (!(e !== "board" && e !== "timeline") && !(e === "timeline" && !game.settings.get(r, xe))) {
        if (e === this._caseView) {
          i && this._locateCard(i);
          return;
        }
        this._endDrag(), this._endPan(), this._hideContextMenu(), this._timeline.unmount(), this._caseView = e, this._locateAfterView = i ?? null, this._focusAfterView = e, this.render(!0);
      }
    }
    _selectConnection(e, i = this.element[0]) {
      this._selectedConnectionId = e;
      for (const l of (i == null ? void 0 : i.querySelectorAll("[data-csi-connection-hit]")) ?? [])
        l.parentElement.classList.toggle("is-selected-link", l.dataset.connectionId === e);
    }
    _showImageFallback(e) {
      var f, y;
      const i = e.closest("[data-csi-card-art], .csi-inspector-art");
      if (!i) return;
      i.hidden = !0;
      const l = (f = i.parentElement) == null ? void 0 : f.querySelector(".csi-card-image--placeholder");
      l && (l.hidden = !1);
      const d = (y = i.closest(".csi-inspector-record")) == null ? void 0 : y.querySelector("[data-csi-card-art]");
      d && (d.hidden = !0);
    }
    _getInspectorData() {
      var v, w;
      const { cards: e = [], connections: i = [], isGM: l, canEditBoard: d } = this._boardData, f = e.find((D) => D.id === this._selectedCardId);
      if (!f) return {};
      const y = i.filter((D) => D.fromId === f.id || D.toId === f.id).map((D) => ({
        ...D,
        otherId: D.fromId === f.id ? D.toId : D.fromId,
        otherLabel: D.fromId === f.id ? D.toLabel : D.fromLabel
      })), C = (v = f.linkedItemIds) == null ? void 0 : v.map((D) => e.find((N) => N.id === D)).filter(Boolean), k = this._caseView === "timeline", u = l || U(f);
      return {
        card: f,
        links: y,
        isGM: l,
        canEditBoard: d,
        timelineView: k,
        linkedRecords: k ? C : [],
        linkedLabels: k ? [] : C == null ? void 0 : C.map((D) => D.label),
        timingSummary: u && f.timing ? Qe(f.timing) : "",
        timingPrecision: u ? (w = f.timing) == null ? void 0 : w.precision : "",
        reliability: u ? f.reliability : "",
        canReorder: d && k && f.collection === "timeline",
        canViewScene: !!this._getViewableScene(f.sceneId)
      };
    }
    _getViewableScene(e) {
      var l;
      const i = e ? (l = game.scenes) == null ? void 0 : l.get(e) : null;
      return i != null && i.visible ? i : null;
    }
    _syncPanels(e) {
      var d;
      const i = e.querySelector(".csi-board-layout"), l = i && i.clientWidth <= 860 && this._dossierOpen && this._inspectorOpen;
      for (const [f, y] of [["dossier", this._dossierOpen], ["inspector", this._inspectorOpen]]) {
        const C = !!(y && (!l || f === this._preferredPanel)), k = e.querySelector(`[data-csi-${f}]`);
        k && k.hidden === C && (k.hidden = !C, C && (k.scrollTop = this._panelScroll[k.id] ?? 0)), (d = e.querySelector(`.csi-board-actions [data-action="toggle-${f}"]`)) == null || d.setAttribute("aria-expanded", String(C));
      }
    }
    _syncCardSelection(e) {
      var l, d, f;
      for (const y of e.querySelectorAll("[data-csi-board-card]")) {
        const C = y.dataset.itemId === this._selectedCardId;
        y.classList.toggle("is-selected", C), y.classList.toggle("is-link-source", y.dataset.itemId === ((l = this._pendingConnection) == null ? void 0 : l.fromId)), (d = y.querySelector("[data-action='inspect-card']")) == null || d.setAttribute("aria-pressed", String(C));
      }
      const i = e.querySelector("[data-csi-link-instruction]");
      i && (i.hidden = !this._pendingConnection), (f = e.querySelector(".csi-matrix")) == null || f.classList.toggle("is-linking", !!this._pendingConnection);
    }
    _activateCard(e, { completeLink: i = !0 } = {}) {
      const l = e.closest(".csi-board-shell");
      e.dataset.itemId && l && this._activateRecord(e.dataset.itemId, l, i);
    }
    _activateRecord(e, i, l = !0, d = !0) {
      var C;
      if (!((C = this._boardData.cards) != null && C.some((k) => k.id === e))) return;
      if (l && this._pendingConnection) return this._completeConnection(e);
      const f = this._selectedCardId !== e;
      this._selectedCardId = e, d && (this._inspectorOpen = !0, this._preferredPanel = "inspector");
      const y = i.querySelector("[data-csi-inspector-content]");
      if (y && (this._syncPanels(i), this._syncCardSelection(i), f)) {
        y.innerHTML = Handlebars.partials[ot](this._getInspectorData());
        const k = y.closest("aside");
        this._panelScroll[k.id] = k.scrollTop = 0;
        for (const u of y.querySelectorAll("img"))
          u.complete && !u.naturalWidth && this._showImageFallback(u);
      }
    }
    _locateCard(e) {
      var l, d;
      if (this._caseView === "timeline") {
        if (!((l = this._boardData.cards) != null && l.some((f) => f.id === e && f.collection === "timeline"))) return;
        this._timeline.locate(e);
        return;
      }
      const i = this._getBoardCardMap().get(e);
      i && (this._activateCard(i, { completeLink: !1 }), this._revealCard(i), (d = i.querySelector("[data-action='inspect-card']")) == null || d.focus({ preventScroll: !0 }));
    }
    _revealCard(e) {
      const i = e.closest("[data-csi-board-viewport]");
      if (!i) return;
      const { x: l, y: d, width: f, height: y, centerX: C, centerY: k } = this._getCardBoardRect(e), u = this._getLayout(), v = u.view, w = this._getVisibleViewport(i), D = v.x + l * v.scale, N = v.y + d * v.scale;
      D >= w.left && N >= 0 && D + f * v.scale <= w.left + w.width && N + y * v.scale <= i.clientHeight || (v.x = Math.round(w.left + w.width / 2 - C * v.scale), v.y = Math.round(i.clientHeight / 2 - k * v.scale), this._applyView(v), this._saveLayout(u));
    }
    _getVisibleViewport(e) {
      const i = e.closest(".csi-board-layout"), l = i == null ? void 0 : i.querySelector("aside:not([hidden])"), d = l && getComputedStyle(l).position === "absolute" ? l : null;
      return {
        left: d != null && d.hasAttribute("data-csi-dossier") ? d.offsetWidth : 0,
        width: e.clientWidth - ((d == null ? void 0 : d.offsetWidth) ?? 0)
      };
    }
    _onCardMouseDown(e) {
      if (this._dragMoved = !1, !I(this.caseId) || e.button !== 0 || e.target.closest("button, .csi-theme-noir .csi-card-excerpt")) return;
      const i = e.currentTarget, l = this._getView(), d = this._getLayout(), f = i.dataset.itemId, y = d.cards[f] ?? { x: Number(i.dataset.x) || 0, y: Number(i.dataset.y) || 0 };
      e.preventDefault(), this._drag = {
        itemId: f,
        card: i,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: y.x,
        startY: y.y,
        scale: l.scale,
        x: y.x,
        y: y.y,
        frame: null,
        cards: this._getBoardCardMap(),
        connectionGroups: this._getConnectionGroupsForItem(f)
      }, i.classList.add("is-dragging"), document.addEventListener("mousemove", this._boundDragMove = (C) => this._onCardDrag(C)), document.addEventListener("mouseup", this._boundDragEnd = () => this._endDrag());
    }
    _onCardDrag(e) {
      if (!this._drag) return;
      const i = Math.round(this._drag.startX + (e.clientX - this._drag.startClientX) / this._drag.scale), l = Math.round(this._drag.startY + (e.clientY - this._drag.startClientY) / this._drag.scale);
      this._drag.x = i, this._drag.y = l, !this._drag.frame && (this._drag.frame = globalThis.requestAnimationFrame ? globalThis.requestAnimationFrame(() => this._flushCardDrag()) : globalThis.setTimeout(() => this._flushCardDrag(), 0));
    }
    _flushCardDrag() {
      this._drag && (this._drag.frame = null, this._applyCardDragPosition(this._drag.x, this._drag.y), this._updateConnectionLines(this._drag.connectionGroups, this._drag.cards));
    }
    _applyCardDragPosition(e, i) {
      this._drag && (this._drag.card.style.left = `${e}px`, this._drag.card.style.top = `${i}px`, this._drag.card.dataset.x = e, this._drag.card.dataset.y = i);
    }
    _endDrag() {
      var i;
      if (!this._drag) return;
      if (document.removeEventListener("mousemove", this._boundDragMove), document.removeEventListener("mouseup", this._boundDragEnd), this._drag.card.classList.remove("is-dragging"), this._drag.frame && (globalThis.cancelAnimationFrame ? globalThis.cancelAnimationFrame(this._drag.frame) : (i = globalThis.clearTimeout) == null || i.call(globalThis, this._drag.frame), this._drag.frame = null), this._applyCardDragPosition(this._drag.x, this._drag.y), this._updateConnectionLines(this._drag.connectionGroups, this._drag.cards), this._dragMoved = this._drag.x !== this._drag.startX || this._drag.y !== this._drag.startY, !this._dragMoved) {
        this._drag = null;
        return;
      }
      const e = this._getLayout();
      e.cards[this._drag.itemId] = {
        ...e.cards[this._drag.itemId] ?? {},
        x: Number(this._drag.card.dataset.x),
        y: Number(this._drag.card.dataset.y)
      }, this._drag = null, this._saveLayout(e);
    }
    _onViewportMouseDown(e) {
      if (e.button !== 0 || e.target.closest("[data-csi-board-card], [data-csi-context-menu], [data-csi-connection-hit], button")) return;
      this._hideContextMenu();
      const i = this._getView();
      e.preventDefault(), this._pan = {
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: i.x,
        startY: i.y
      }, this._layoutDraft = this._getLayout(), document.addEventListener("mousemove", this._boundPanMove = (l) => this._onPan(l)), document.addEventListener("mouseup", this._boundPanEnd = () => this._endPan());
    }
    _onPan(e) {
      if (!this._pan) return;
      const i = this._layoutDraft;
      i.view.x = Math.round(this._pan.startX + e.clientX - this._pan.startClientX), i.view.y = Math.round(this._pan.startY + e.clientY - this._pan.startClientY), this._applyView(i.view);
    }
    _endPan() {
      if (!this._pan) return;
      document.removeEventListener("mousemove", this._boundPanMove), document.removeEventListener("mouseup", this._boundPanEnd);
      const e = this._layoutDraft ?? this._getLayout();
      this._pan = null, this._saveLayout(e), this._layoutDraft = null;
    }
    _onWheel(e) {
      e.preventDefault(), this._hideContextMenu();
      const i = e.currentTarget.getBoundingClientRect();
      this._zoomBy(e.deltaY > 0 ? -0.08 : 0.08, e.clientX - i.left, e.clientY - i.top);
    }
    _zoomBy(e, i, l) {
      var u;
      const d = this._getLayout(), f = (u = this.element[0]) == null ? void 0 : u.querySelector("[data-csi-board-viewport]");
      if (!f || this._drag || this._pan) return;
      const y = this._getVisibleViewport(f);
      i ?? (i = y.left + y.width / 2), l ?? (l = f.clientHeight / 2);
      const { view: C } = d, k = he(C.scale + e, Me, ke);
      C.x = Math.round(i - (i - C.x) * k / C.scale), C.y = Math.round(l - (l - C.y) * k / C.scale), C.scale = k, this._applyView(d.view), this._saveLayout(d);
    }
    _fitBoard() {
      var d;
      const e = (d = this.element[0]) == null ? void 0 : d.querySelector("[data-csi-board-viewport]");
      if (!e || this._drag || this._pan) return;
      const i = Array.from(this._getBoardCardMap().values(), (f) => this._getCardBoardRect(f)), l = this._getLayout();
      if (i.length) {
        const f = this._getVisibleViewport(e), y = Math.min(...i.map((w) => w.x)), C = Math.min(...i.map((w) => w.y)), k = Math.max(...i.map((w) => w.x + w.width)) - y, u = Math.max(...i.map((w) => w.y + w.height)) - C, v = he(Math.min((f.width - 40) / k, (e.clientHeight - 40) / u), Me, ke);
        l.view = {
          x: Math.round(f.left + f.width / 2 - (y + k / 2) * v),
          y: Math.round(e.clientHeight / 2 - (C + u / 2) * v),
          scale: v
        };
      } else
        l.view = { x: 0, y: 0, scale: 1 };
      this._applyView(l.view), this._saveLayout(l);
    }
    _applyView(e) {
      var d, f;
      const i = (d = this.element[0]) == null ? void 0 : d.querySelector("[data-csi-board-canvas]");
      if (!i) return;
      i.style.transform = `translate(${e.x}px, ${e.y}px) scale(${e.scale})`;
      const l = (f = this.element[0]) == null ? void 0 : f.querySelector("[data-csi-zoom]");
      l && (l.textContent = `${Math.round(e.scale * 100)}%`);
    }
    _getView() {
      return this._getLayout().view;
    }
    _getLayout() {
      const e = p(this.caseId);
      return Q(this._layoutDraft ?? this._localLayout ?? (e == null ? void 0 : e.boardLayout));
    }
    async _saveLayout(e) {
      this._localLayout = Q(e);
    }
    async _publishLayout() {
      var i;
      if (!I(this.caseId)) return;
      const e = this._getLayout();
      if ((i = game.user) != null && i.isGM) {
        await M(this.caseId, e);
        return;
      }
      await L(this.caseId, e);
    }
    _reloadSharedBoard() {
      this._localLayout = null, this._layoutDraft = null, this.render(!0);
    }
    _getBoardCardMap() {
      const e = this.element[0];
      return e ? new Map(Array.from(e.querySelectorAll("[data-csi-board-card]")).map((i) => [i.dataset.itemId, i])) : /* @__PURE__ */ new Map();
    }
    _getConnectionGroupsForItem(e) {
      const i = this.element[0];
      return !i || !e ? [] : Array.from(i.querySelectorAll("[data-csi-connection-group]")).filter((l) => l.dataset.fromId === e || l.dataset.toId === e);
    }
    _updateConnectionLines(e = null, i = null) {
      var k, u;
      const l = this.element[0];
      if (!l) return;
      const d = ((u = (k = this._boardData) == null ? void 0 : k.case) == null ? void 0 : u.boardLayout.connectorShape) === "straight", f = i ?? this._getBoardCardMap(), y = e ?? Array.from(l.querySelectorAll("[data-csi-connection-group]")), C = /* @__PURE__ */ new Map();
      for (const { dataset: { fromId: v, toId: w } } of y)
        for (const D of [v, w])
          !C.has(D) && f.has(D) && C.set(D, this._getCardBoardRect(f.get(D)));
      for (const v of y) {
        const w = C.get(v.dataset.fromId), D = C.get(v.dataset.toId);
        if (!w || !D) continue;
        const N = j(w, D), z = j(D, w);
        if (!S(N) || !S(z)) continue;
        let Z = `M ${N.x} ${N.y} L ${z.x} ${z.y}`, ee = (N.x + z.x) / 2, fe = (N.y + z.y) / 2;
        if (!d) {
          const se = Math.min(110, Math.hypot(z.x - N.x, z.y - N.y) * 0.42), oe = (te, ae) => {
            const pe = te.x - ae.centerX, de = te.y - ae.centerY;
            return Math.abs(pe / ae.width) >= Math.abs(de / ae.height) ? { x: te.x + Math.sign(pe) * se, y: te.y } : { x: te.x, y: te.y + Math.sign(de) * se };
          }, re = oe(N, w), le = oe(z, D);
          Z = `M ${N.x} ${N.y} C ${re.x} ${re.y}, ${le.x} ${le.y}, ${z.x} ${z.y}`, ee = (N.x + 3 * re.x + 3 * le.x + z.x) / 8, fe = (N.y + 3 * re.y + 3 * le.y + z.y) / 8;
        }
        for (const se of v.querySelectorAll("[data-csi-connection-line], [data-csi-connection-hit]"))
          se.setAttribute("d", Z);
        const ne = v.querySelector("[data-csi-connection-label]");
        ne && (ne.setAttribute("x", Math.round(ee)), ne.setAttribute("y", Math.round(fe - 7)));
      }
    }
    _queueConnectionLineUpdate() {
      this._connectionFrame === null && (this._connectionFrame = requestAnimationFrame(() => {
        this._connectionFrame = null, this._updateConnectionLines();
      }));
    }
    _getCardBoardRect(e) {
      const i = Number(e.dataset.x) || Number.parseFloat(e.style.left) || 0, l = Number(e.dataset.y) || Number.parseFloat(e.style.top) || 0, d = e.offsetWidth || Xe, f = e.offsetHeight || gt;
      return {
        x: i,
        y: l,
        width: d,
        height: f,
        centerX: i + d / 2,
        centerY: l + f / 2
      };
    }
    _editCard(e, i) {
      I(this.caseId) && new c(this.caseId, e, i).render(!0);
    }
    _viewCardArt(e) {
      var k, u, v, w;
      e.preventDefault(), e.stopPropagation();
      const i = (u = (k = e.currentTarget) == null ? void 0 : k.dataset) == null ? void 0 : u.imageSrc;
      if (!i) return;
      const l = e.currentTarget.closest("[data-csi-board-card]");
      if (l && this._pendingConnection) return this._activateCard(l);
      const d = e.currentTarget.dataset.imageTitle || ((w = (v = l == null ? void 0 : l.querySelector(".csi-card-body h3")) == null ? void 0 : v.textContent) == null ? void 0 : w.trim()) || "CSI Card Art", f = this.getImagePopoutClass();
      if (f) {
        new f(i, { title: d }).render(!0);
        return;
      }
      const y = this.getDialogClass();
      if (!y) return;
      const C = String(i).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
      new y({
        title: d,
        content: `<img class="csi-image-dialog" src="${C}" alt="" />`,
        buttons: {
          close: { label: "Close" }
        }
      }, { classes: ["dialog", "csi-toolkit", "csi-native-dialog"], width: 720 }).render(!0);
    }
    _getFoundryGlobal() {
      return globalThis.foundry ?? foundry;
    }
    getImagePopoutClass() {
      var i, l, d, f, y, C;
      const e = this._getFoundryGlobal();
      return (typeof ImagePopout < "u" ? ImagePopout : null) ?? globalThis.ImagePopout ?? ((l = (i = e == null ? void 0 : e.applications) == null ? void 0 : i.apps) == null ? void 0 : l.ImagePopout) ?? ((f = (d = e == null ? void 0 : e.applications) == null ? void 0 : d.api) == null ? void 0 : f.ImagePopout) ?? ((C = (y = e == null ? void 0 : e.appv1) == null ? void 0 : y.api) == null ? void 0 : C.ImagePopout);
    }
    getDialogClass() {
      var i, l, d, f, y, C;
      const e = this._getFoundryGlobal();
      return (typeof Dialog < "u" ? Dialog : null) ?? globalThis.Dialog ?? ((l = (i = e == null ? void 0 : e.applications) == null ? void 0 : i.apps) == null ? void 0 : l.Dialog) ?? ((f = (d = e == null ? void 0 : e.applications) == null ? void 0 : d.api) == null ? void 0 : f.Dialog) ?? ((C = (y = e == null ? void 0 : e.appv1) == null ? void 0 : y.api) == null ? void 0 : C.Dialog);
    }
    async _deleteBoardItem(e, i) {
      !I(this.caseId) || !Fe.includes(e) || !i || await q(this.caseId, e, i);
    }
    async _moveTimelineItem(e, i) {
      var d;
      if (!I(this.caseId) || !e) return;
      const l = p(this.caseId);
      !l || !It(l.timeline, e, i, !!((d = game.user) != null && d.isGM)) || await Y(l);
    }
    _toggleDimKind(e) {
      const i = e == null ? void 0 : e.value;
      ["evidence", "suspects", "locations", "timeline"].includes(i) && (e.checked ? this._dimmedKinds.add(i) : this._dimmedKinds.delete(i), this._applyDimmedKinds());
    }
    _syncDimControls() {
      var e;
      for (const i of ((e = this.element[0]) == null ? void 0 : e.querySelectorAll("[data-csi-dim-kind]")) ?? [])
        i.checked = this._dimmedKinds.has(i.value);
    }
    _applyDimmedKinds() {
      const e = this.element[0];
      if (e) {
        for (const i of e.querySelectorAll("[data-csi-board-card]"))
          i.classList.toggle("is-type-dimmed", this._dimmedKinds.has(i.dataset.collection));
        for (const i of e.querySelectorAll("[data-csi-timeline-row]"))
          i.classList.toggle("is-type-dimmed", this._dimmedKinds.has(i.dataset.collection));
      }
    }
    _addBoardItemFromContext(e) {
      e.preventDefault(), e.stopPropagation();
      const i = e.currentTarget.dataset.collection;
      this._addBoardItem(i, this._contextBoardPosition), this._hideContextMenu();
    }
    _addBoardItem(e = "evidence", i = null) {
      I(this.caseId) && nt.includes(e) && new c(this.caseId, e, null, { boardPosition: i }).render(!0);
    }
    _openContextMenu(e) {
      var l;
      if (!I(this.caseId) || e.target.closest("[data-csi-board-card], button, input, select, textarea")) return;
      const i = (l = this.element[0]) == null ? void 0 : l.querySelector("[data-csi-board-viewport]");
      i && (e.preventDefault(), e.stopPropagation(), this._showContextMenu(i, e.clientX, e.clientY));
    }
    _openAddMenu(e) {
      var d, f;
      if (!I(this.caseId)) return;
      const i = (d = this.element[0]) == null ? void 0 : d.querySelector("[data-csi-board-viewport]"), l = i == null ? void 0 : i.getBoundingClientRect();
      if (l) {
        if (e.currentTarget.getAttribute("aria-expanded") === "true") return this._hideContextMenu();
        this._showContextMenu(i, l.left + l.width / 2, l.top + l.height / 2), (f = i.querySelector("[data-csi-context-menu] button")) == null || f.focus();
      }
    }
    _showContextMenu(e, i, l) {
      var w, D;
      const d = e.querySelector("[data-csi-context-menu]");
      if (!d) return;
      const f = e.getBoundingClientRect();
      this._contextBoardPosition = this._clientToBoardPosition(i, l), d.hidden = !1;
      const y = d.offsetWidth || 156, C = d.offsetHeight || 180, k = Math.max(4, e.clientWidth - y - 4), u = Math.max(4, e.clientHeight - C - 4);
      d.style.left = `${he(i - f.left, 4, k)}px`, d.style.top = `${he(l - f.top, 4, u)}px`, (D = (w = this.element[0]) == null ? void 0 : w.querySelector("[data-action='open-add-menu']")) == null || D.setAttribute("aria-expanded", "true"), this._boundContextClose && document.removeEventListener("click", this._boundContextClose);
      const v = this._boundContextClose = () => this._hideContextMenu();
      globalThis.setTimeout(() => {
        this._boundContextClose === v && document.addEventListener("click", v, { once: !0 });
      }, 0);
    }
    _hideContextMenu() {
      var i, l, d;
      const e = (i = this.element[0]) == null ? void 0 : i.querySelector("[data-csi-context-menu]");
      e && (e.hidden = !0), (d = (l = this.element[0]) == null ? void 0 : l.querySelector("[data-action='open-add-menu']")) == null || d.setAttribute("aria-expanded", "false"), this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = null;
    }
    _clientToBoardPosition(e, i) {
      var y;
      const l = (y = this.element[0]) == null ? void 0 : y.querySelector("[data-csi-board-viewport]"), d = l == null ? void 0 : l.getBoundingClientRect(), f = this._getView();
      return d ? {
        x: Math.round((e - d.left - f.x) / f.scale - Xe / 2),
        y: Math.round((i - d.top - f.y) / f.scale - 32)
      } : null;
    }
    _startConnection(e) {
      if (e.preventDefault(), e.stopPropagation(), !I(this.caseId)) return;
      const l = e.currentTarget.dataset.itemId;
      l && (this._pendingConnection = { fromId: l, fromTimeline: this._caseView === "timeline" }, this._syncCardSelection(this.element[0]));
    }
    _cancelConnection(e) {
      var l, d, f;
      const i = this._getBoardCardMap().get((l = this._pendingConnection) == null ? void 0 : l.fromId);
      this._pendingConnection = null, this._syncCardSelection(e), (d = document.activeElement) != null && d.matches("[data-action='cancel-connection']") && ((f = i == null ? void 0 : i.querySelector("[data-action='inspect-card']")) == null || f.focus({ preventScroll: !0 }));
    }
    async _completeConnection(e) {
      var y;
      if (!this._pendingConnection || !I(this.caseId)) return;
      const { fromId: i, fromTimeline: l } = this._pendingConnection;
      if (this._pendingConnection = null, this._syncCardSelection(this.element[0]), !e || e === i) return;
      const d = p(this.caseId);
      if (!d) return;
      if (l && !((y = game.user) != null && y.isGM)) {
        const C = ["evidence", "suspects", "locations", "timeline"].flatMap((k) => d[k]);
        if (![i, e].every((k) => C.some((u) => u.id === k && U(u)))) return;
      }
      const f = we({
        id: G(),
        fromId: i,
        toId: e,
        label: "linked to",
        type: "link",
        style: "solid",
        color: st(d.boardLayout.theme),
        visibility: "players"
      });
      d.connections.push(f), await Y(d), new c(this.caseId, "connections", f.id).render(!0);
    }
    open() {
      this._closing ? this._reopenAfterClose = !0 : this.render(!0);
    }
    async close(e = {}) {
      var i, l;
      return this._reopenAfterClose = !1, this._closing ? this._closing : (this._timeline.unmount(), (i = this._boardToolsListeners) == null || i.abort(), (l = this._panelObserver) == null || l.disconnect(), this._connectionFrame !== null && cancelAnimationFrame(this._connectionFrame), this._connectionFrame = null, this._endDrag(), this._endPan(), this._hideContextMenu(), this._closing = Promise.resolve(super.close(e)).finally(() => {
        this._closing = null, this._reopenAfterClose && p(this.caseId) ? this.render(!0) : $(this);
      }), this._closing);
    }
  };
}
function Dt(t) {
  return class extends t {
    constructor() {
      super(...arguments);
      E(this, "_windowDragListeners", null);
    }
    activateListeners(c) {
      var g;
      super.activateListeners(c), (g = this._windowDragListeners) == null || g.abort();
      const p = c[0].querySelector("[data-csi-window-grip]");
      p && (p.onpointerdown = (I) => this._startWindowDrag(I));
      const b = c[0].querySelector("[data-csi-window-close]");
      b && (b.onclick = () => this.close());
    }
    _startWindowDrag(c) {
      var K, j;
      if (c.button !== 0 || !c.isPrimary || c.target.closest("button, a, input, select, textarea, label, details, [contenteditable=true]")) return;
      c.preventDefault(), (K = this.bringToTop) == null || K.call(this);
      const { left: p, top: b } = this.position, { clientX: g, clientY: I, pointerId: M } = c;
      (j = this._windowDragListeners) == null || j.abort();
      const L = this._windowDragListeners = new AbortController(), { signal: q } = L;
      document.addEventListener("pointermove", (S) => {
        S.pointerId === M && this.setPosition({ left: p + S.clientX - g, top: b + S.clientY - I });
      }, { signal: q, capture: !0 });
      const Y = (S) => {
        S.pointerId === M && L.abort();
      };
      document.addEventListener("pointerup", Y, { signal: q, capture: !0 }), document.addEventListener("pointercancel", Y, { signal: q, capture: !0 }), window.addEventListener("blur", () => L.abort(), { signal: q, once: !0 });
    }
    async close(c = {}) {
      var p;
      return (p = this._windowDragListeners) == null || p.abort(), super.close(c);
    }
  };
}
function $t(t) {
  const {
    LegacyApplication: n,
    moduleId: r,
    moduleTitle: c,
    singularLabel: p,
    getItemTitle: b,
    getCase: g,
    buildItemChoices: I,
    parseItemElement: M,
    saveCase: L,
    deleteBoardItem: q,
    defaultBoardPosition: Y
  } = t;
  return class extends n {
    constructor(S, $, x, P = {}) {
      super(P);
      E(this, "caseId");
      E(this, "collection");
      E(this, "itemId");
      E(this, "isNew");
      E(this, "boardPosition");
      E(this, "sizeFrame", null);
      E(this, "sizedToContents", !1);
      this.caseId = S, this.collection = $, this.itemId = x || G(), this.isNew = !x, this.boardPosition = P.boardPosition ? {
        x: Number(P.boardPosition.x) || 0,
        y: Number(P.boardPosition.y) || 0
      } : null;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        title: "Edit CSI Board Card",
        template: `modules/${r}/templates/board-item-editor.hbs`,
        classes: ["csi-toolkit", "csi-board-item-editor"],
        width: 560,
        height: 520,
        resizable: !0
      });
    }
    get title() {
      const S = this._getItem();
      return this.isNew ? `Add ${p(this.collection)}` : S ? `Edit ${b(S, this.collection)}` : "Edit CSI Board Card";
    }
    async getData() {
      var i, l;
      const S = g(this.caseId), $ = this.collection === "timeline", x = $ && !((i = game.user) != null && i.isGM), P = S ? I(S, x) : [];
      let e = this._getItem();
      if (e && x) {
        const d = new Set(P.map((f) => f.id));
        e = { ...e, linkedItemIds: e.linkedItemIds.filter((f) => d.has(f)) };
      }
      return {
        caseId: this.caseId,
        collection: this.collection,
        item: e,
        isGM: (l = game.user) == null ? void 0 : l.isGM,
        isCorkboard: (S == null ? void 0 : S.boardLayout.theme) === "noir",
        isFantasy: (S == null ? void 0 : S.boardLayout.theme) === "fantasy",
        isNew: this.isNew,
        itemChoices: P,
        isEvidence: this.collection === "evidence",
        isSuspect: this.collection === "suspects",
        isLocation: this.collection === "locations",
        isTimeline: $,
        isConnection: this.collection === "connections",
        options: {
          evidenceTypes: $e,
          evidenceStatuses: Be,
          suspectStatuses: Pe,
          connectionTypes: qe,
          connectionStyles: Oe,
          connectionColors: Ne,
          timePrecisions: Ae,
          eventReliabilities: Ke
        }
      };
    }
    activateListeners(S) {
      var P, e, i, l;
      super.activateListeners(S);
      const $ = S[0], x = (P = $ == null ? void 0 : $.matches) != null && P.call($, "[data-csi-board-item-form]") ? $ : (e = $ == null ? void 0 : $.querySelector) == null ? void 0 : e.call($, "[data-csi-board-item-form]");
      x && x.addEventListener("submit", (d) => this._save(d)), x && !this.sizedToContents && this.sizeFrame === null && (this.sizeFrame = requestAnimationFrame(() => {
        this.sizeFrame = null, this._fitToContents(x);
      })), (i = x == null ? void 0 : x.querySelector("[name=timeEntry]")) == null || i.addEventListener("change", (d) => {
        const f = d.currentTarget.value === "clock";
        x.querySelector("[data-csi-relative-fields]").hidden = f, x.querySelector("[data-csi-clock-fields]").hidden = !f;
      }), (l = x == null ? void 0 : x.querySelector("[data-csi-add-linked-record]")) == null || l.addEventListener("change", (d) => {
        const f = d.currentTarget;
        if (!f.value) return;
        const y = x.querySelector("[name=linkedItemIds]"), C = new Set(y.value.split(",").map((k) => k.trim()).filter(Boolean));
        C.add(f.value), y.value = [...C].join(", "), f.value = "";
      }), S.find("[data-action='pick-image']").on("click", (d) => this._pickImage(d.currentTarget)), S.find("[data-action='delete-board-item']").on("click", (d) => this._delete(d));
    }
    _fitToContents(S) {
      const $ = S.closest(".window-content"), x = S.closest(".window-app, .application");
      if (!$ || !(x != null && x.isConnected)) return;
      const P = x.offsetHeight - $.offsetHeight;
      S.classList.add("csi-measure-editor");
      const e = S.offsetHeight;
      S.classList.remove("csi-measure-editor");
      const i = this.position.scale || 1, l = (document.documentElement.clientHeight - 12) / i;
      this.setPosition({ height: Math.min(e + P + 1, l) }), this.sizedToContents = !0;
    }
    async close(S = {}) {
      return this.sizeFrame !== null && cancelAnimationFrame(this.sizeFrame), this.sizeFrame = null, super.close(S);
    }
    _getItem() {
      var x, P;
      const S = g(this.caseId), $ = (x = S == null ? void 0 : S[this.collection]) == null ? void 0 : x.find((e) => e.id === this.itemId);
      return $ ? this.collection === "timeline" && !((P = game.user) != null && P.isGM) && !U($) ? null : $ : this.isNew ? _t(this.collection, "players", this.itemId, S == null ? void 0 : S.boardLayout.theme) : null;
    }
    async _save(S) {
      var d, f, y, C, k, u;
      S.preventDefault(), S.stopPropagation(), (d = S.stopImmediatePropagation) == null || d.call(S);
      const $ = S.currentTarget, x = g(this.caseId);
      if (!x)
        return (f = ui.notifications) == null || f.warn(`${c}: The case could not be found.`), !1;
      const P = x[this.collection].findIndex((v) => v.id === this.itemId);
      if (P < 0 && !this.isNew)
        return (y = ui.notifications) == null || y.warn(`${c}: The item could not be found.`), !1;
      const e = x[this.collection][P];
      if (this.collection === "timeline" && e && !((C = game.user) != null && C.isGM) && !U(e)) return !1;
      const i = M(this.collection, $);
      if (!i) return !1;
      i.id = this.itemId;
      const l = (k = game.user) != null && k.isGM ? (u = $.elements.namedItem("visibility")) == null ? void 0 : u.value : void 0;
      return i.visibility = ce.includes(l) ? l : (e == null ? void 0 : e.visibility) ?? "players", i.hidden = !!(e != null && e.hidden), P >= 0 ? x[this.collection][P] = i : x[this.collection].push(i), this.isNew && this.collection !== "connections" && (x.boardLayout.cards[this.itemId] = this.boardPosition ?? Y(x.evidence.length + x.suspects.length + x.locations.length + x.timeline.length)), await L(x), this.close(), !1;
    }
    async _delete(S) {
      var x;
      return S.preventDefault(), S.stopPropagation(), (x = S.stopImmediatePropagation) == null || x.call(S), this.isNew || await q(this.caseId, this.collection, this.itemId, { confirm: !0 }) && this.close(), !1;
    }
    _pickImage(S) {
      var e, i, l, d, f, y, C, k, u, v, w, D, N;
      const $ = (e = S.closest(".csi-image-field")) == null ? void 0 : e.querySelector("input");
      if (!$) return;
      const x = (typeof FilePicker < "u" ? FilePicker : null) ?? globalThis.FilePicker ?? ((d = (l = (i = globalThis.foundry) == null ? void 0 : i.applications) == null ? void 0 : l.apps) == null ? void 0 : d.FilePicker) ?? ((C = (y = (f = globalThis.foundry) == null ? void 0 : f.applications) == null ? void 0 : y.api) == null ? void 0 : C.FilePicker) ?? ((v = (u = (k = globalThis.foundry) == null ? void 0 : k.appv1) == null ? void 0 : u.api) == null ? void 0 : v.FilePicker);
      if (!x) {
        (D = (w = ui.notifications) == null ? void 0 : w.warn) == null || D.call(w, `${c}: Foundry FilePicker is unavailable.`);
        return;
      }
      const P = new x({
        type: "image",
        current: $.value,
        callback: (z) => {
          $.value = z, $.dispatchEvent(new Event("change", { bubbles: !0 }));
        }
      });
      typeof P.browse == "function" ? P.browse() : (N = P.render) == null || N.call(P, !0);
    }
  };
}
const Bt = {
  Board: {
    AddCard: "Add card",
    AddEvent: "Add event",
    Actions: "Board actions",
    CaseFile: "Case file",
    Inspector: "Inspector",
    DimTypes: "Dim entity types",
    Publish: "Publish layout",
    Refresh: "Refresh board",
    Manager: "Open case manager"
  }
}, Pt = {
  CSI: Bt
};
function _e(t) {
  return String(t || "").replace(/[-_]/g, " ").replace(/\b\w/g, (n) => n.toUpperCase());
}
function qt(t) {
  return String(t || "case").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "case";
}
function je(t) {
  const n = document.createElement("div");
  return n.textContent = String(t ?? ""), n.innerHTML;
}
function Ot() {
  Handlebars.registerHelper("csiEq", (t, n) => t === n), Handlebars.registerHelper("csiLabel", (t) => _e(t)), Handlebars.registerHelper("csiCount", (t) => Array.isArray(t) ? t.length : 0), Handlebars.registerHelper("csiFallback", (t, n) => t || n), Handlebars.registerHelper("csiJoin", (t) => Array.isArray(t) ? t.join(", ") : ""), Handlebars.registerHelper("csiOption", (t, n) => t === n ? "selected" : ""), Handlebars.registerHelper("csiChecked", (t) => t === "players" ? "checked" : ""), Handlebars.registerHelper("csiBoardLabel", (t) => {
    const n = `CSI.Board.${t}`, r = game.i18n.localize(n);
    return r === n ? Pt.CSI.Board[t] : r;
  });
}
function Nt() {
  var t, n, r;
  return ((n = (t = globalThis.foundry) == null ? void 0 : t.applications) == null ? void 0 : n.api) ?? ((r = foundry == null ? void 0 : foundry.applications) == null ? void 0 : r.api) ?? null;
}
function Ft() {
  var t, n, r;
  return ((n = (t = globalThis.foundry) == null ? void 0 : t.appv1) == null ? void 0 : n.api) ?? ((r = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : r.api) ?? null;
}
function Vt(t = {}, n = {}) {
  var c, p, b;
  const r = ((p = (c = globalThis.foundry) == null ? void 0 : c.utils) == null ? void 0 : p.mergeObject) ?? ((b = foundry == null ? void 0 : foundry.utils) == null ? void 0 : b.mergeObject);
  return typeof r == "function" ? r(t, n, { inplace: !1 }) : { ...t, ...n };
}
function Ht() {
  var t, n, r, c, p;
  return ((r = (n = (t = globalThis.foundry) == null ? void 0 : t.utils) == null ? void 0 : n.randomID) == null ? void 0 : r.call(n, 8)) ?? ((p = (c = foundry == null ? void 0 : foundry.utils) == null ? void 0 : c.randomID) == null ? void 0 : p.call(c, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function Ue(t = {}) {
  return {
    id: String(t.id ?? `legacy-application-${Ht()}`),
    tag: t.tag ?? "section",
    classes: Array.isArray(t.classes) ? t.classes : [],
    window: {
      title: t.title ?? "",
      icon: t.icon,
      resizable: t.resizable === !0
    },
    position: {
      width: Number(t.width ?? 600),
      height: t.height === "auto" ? "auto" : Number(t.height ?? 600)
    }
  };
}
function Rt(t) {
  return class extends t {
    constructor(c = {}) {
      const p = Vt(new.target.defaultOptions ?? {}, c);
      super(Ue(p));
      E(this, "_v1Options");
      this._v1Options = p;
    }
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return Ue(this.defaultOptions ?? {});
    }
    activateListeners(c) {
    }
    async _renderHTML(c, p) {
      var L, q, Y;
      const b = typeof this.getData == "function" ? await this.getData() : {}, g = ((L = this._v1Options) == null ? void 0 : L.template) ?? ((q = this.options) == null ? void 0 : q.template) ?? ((Y = this.constructor.defaultOptions) == null ? void 0 : Y.template);
      if (!g) return document.createDocumentFragment();
      const I = await globalThis.renderTemplate(g, b), M = document.createElement("template");
      return M.innerHTML = I.trim(), M.content;
    }
    _activateV1Form(c) {
      var b, g;
      if (typeof this._updateObject != "function") return;
      const p = (b = c.matches) != null && b.call(c, "form") ? c : (g = c.querySelector) == null ? void 0 : g.call(c, "form");
      p instanceof HTMLFormElement && p.addEventListener("submit", async (I) => {
        var L;
        I.preventDefault(), I.stopPropagation();
        const M = new FormData(p);
        await this._updateObject(I, M), ((L = this._v1Options) == null ? void 0 : L.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(c, p, b) {
      var q, Y, K, j;
      p.replaceChildren(c);
      const g = globalThis.jQuery ?? globalThis.$, I = ((q = p.closest) == null ? void 0 : q.call(p, ".window-app, .app, .application")) ?? p, M = g ? g(I) : I;
      try {
        Object.defineProperty(this, "element", {
          value: M,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = M;
        } catch {
        }
      }
      const L = (Y = this._v1Options) == null ? void 0 : Y.classes;
      Array.isArray(L) && L.length && (p.classList.add(...L), (j = (K = p.closest) == null ? void 0 : K.call(p, ".window-app, .app, .application")) == null || j.classList.add(...L)), this._activateV1Form(p), typeof this.activateListeners == "function" && this.activateListeners(g ? g(p) : p);
    }
  };
}
function zt() {
  const t = Nt(), n = Ft(), r = globalThis.Application ?? (n == null ? void 0 : n.Application) ?? (t == null ? void 0 : t.ApplicationV1) ?? globalThis.FormApplication ?? (n == null ? void 0 : n.FormApplication) ?? (t == null ? void 0 : t.FormApplication);
  if (r) return r;
  const c = t == null ? void 0 : t.ApplicationV2;
  return c ? Rt(c) : null;
}
(() => {
  const t = zt(), n = Dt(t), r = {
    manager: null,
    browser: null,
    boards: /* @__PURE__ */ new Map(),
    playerBoard: null
  };
  Hooks.once("init", async () => {
    xt(() => {
      for (const s of r.boards.values())
        s.rendered && s.render(!0);
    }), Ot(), await loadTemplates(wt), console.log(`${O} | Initialized`);
  }), Hooks.once("ready", () => {
    game.csiToolkit = c();
    const s = game.modules.get(H);
    s && (s.api = game.csiToolkit), p(), game.socket.on(ye, C), console.log(`${O} | API available at game.csiToolkit`);
  });
  function c() {
    return {
      openCaseBoard: (s, a = {}) => l(s, a),
      openCaseManager: () => e(),
      openCaseBrowser: () => i(),
      createCase: (s) => K(s),
      getCases: () => b(),
      exportCase: (s) => P(s),
      importCase: (s) => x(s)
    };
  }
  function p() {
    const s = game.modules.get("holosuite-core"), a = s != null && s.active ? s.api : null;
    return a != null && a.registerApp ? (a.registerApp({
      brandingInApp: !0,
      id: H,
      title: "CSI Toolkit",
      icon: "fa-solid fa-fingerprint",
      premium: !1,
      featureId: H,
      description: "Open case files, evidence boards, and investigation tools.",
      open: () => {
        var o;
        return (o = game.user) != null && o.isGM ? e() : i();
      }
    }), !0) : !1;
  }
  function b() {
    var a;
    const s = ae(game.settings.get(H, "cases") ?? {});
    if (!((a = game.user) != null && a.isGM))
      for (const o of Object.values(s)) {
        Se(o, { keepHiddenTimeline: !0 }), g(o);
        for (const h of Array.isArray(o == null ? void 0 : o.timeline) ? o.timeline : [])
          !h || U(h) || (delete h.timing, delete h.reliability);
      }
    return s;
  }
  function g(s, a = null) {
    for (const o of ["evidence", "suspects", "locations"]) {
      if (!Array.isArray(s == null ? void 0 : s[o])) continue;
      const h = new Map(((a == null ? void 0 : a[o]) ?? []).map((m) => [m.id, m.notes]));
      for (const m of s[o])
        m && typeof m == "object" && (m.notes = h.get(m.id) ?? "");
    }
  }
  async function I(s) {
    return game.settings.set(H, "cases", s ?? {});
  }
  function M() {
    var a;
    return (((a = game.users) == null ? void 0 : a.contents) ?? Array.from(game.users ?? [])).some((o) => (o == null ? void 0 : o.isGM) && (o == null ? void 0 : o.active));
  }
  function L(s) {
    const a = b();
    return a[s] ? X(a[s]) : null;
  }
  async function q(s, { notify: a = !0, render: o = !0, updateReason: h = null, userName: m = null } = {}) {
    var A;
    const _ = X(s);
    if (!((A = game.user) != null && A.isGM))
      return g(_), Se(_), Y(_, { notify: a, render: o });
    const T = b();
    return T[_.id] = _, await I(T), a && y(_.id, { reason: h, userName: m }), o && oe(_.id), _;
  }
  async function Y(s, { render: a = !0, notify: o = !0 } = {}) {
    var h, m, _, T, A, B;
    return (h = game.socket) != null && h.emit ? M() ? (game.socket.emit(ye, {
      type: "save-case-request",
      caseData: s,
      userId: (T = game.user) == null ? void 0 : T.id,
      userName: (A = game.user) == null ? void 0 : A.name
    }), o && ((B = ui.notifications) == null || B.info(`${O}: Board update sent to the GM.`)), s) : ((_ = ui.notifications) == null || _.warn(`${O}: No active GM is connected to save board changes.`), s) : ((m = ui.notifications) == null || m.warn(`${O}: A GM must be connected to save board changes.`), s);
  }
  async function K(s = {}) {
    var h;
    const a = X(s, { forceNewId: !s.id }), o = b();
    return o[a.id] = a, await I(o), y(a.id), (h = ui.notifications) == null || h.info(`${O}: Created case "${a.title}".`), a;
  }
  async function j(s) {
    var h;
    const a = b(), o = a[s];
    return o ? (delete a[s], await I(a), te(s), y(s), (h = ui.notifications) == null || h.info(`${O}: Deleted case "${o.title}".`), !0) : !1;
  }
  async function S(s, a, o, { confirm: h = !0 } = {}) {
    var A, B, V;
    if (!Fe.includes(a) || !o) return !1;
    const m = L(s);
    if (!m) return !1;
    const _ = (A = m[a]) == null ? void 0 : A.find((F) => F.id === o);
    if (!_ || a === "timeline" && !((B = game.user) != null && B.isGM) && !U(_)) return !1;
    const T = Ye(_, a);
    return h && !await We({
      title: `Delete ${_e(de(a))}`,
      content: `<p>Delete <strong>${je(T)}</strong>?${a === "connections" ? "" : " Any attached connections will also be deleted."}</p>`,
      yes: () => !0,
      no: () => !1,
      defaultYes: !1
    }, m.boardLayout.theme) ? !1 : (m[a] = m[a].filter((F) => F.id !== o), a !== "connections" && (m.connections = m.connections.filter((F) => F.fromId !== o && F.toId !== o), m.timeline = m.timeline.map((F) => ({
      ...F,
      linkedItemIds: (F.linkedItemIds ?? []).filter((J) => J !== o)
    })), delete m.boardLayout.cards[o]), await q(m), (V = ui.notifications) == null || V.info(`${O}: Deleted "${T}".`), !0);
  }
  async function $(s) {
    var m;
    const a = L(s);
    if (!a) return null;
    const o = X({
      ...a,
      id: G(),
      title: `${a.title} Copy`
    }), h = b();
    return h[o.id] = o, await I(h), y(o.id), (m = ui.notifications) == null || m.info(`${O}: Duplicated case "${a.title}".`), o;
  }
  async function x(s) {
    var h;
    const a = X({
      ...s,
      id: s.id || G()
    }), o = b();
    return o[a.id] && (a.id = G()), o[a.id] = a, await I(o), y(a.id), (h = ui.notifications) == null || h.info(`${O}: Imported case "${a.title}".`), a;
  }
  function P(s) {
    const a = L(s);
    if (!a) return !1;
    const o = new Blob([JSON.stringify(a, null, 2)], { type: "application/json" }), h = URL.createObjectURL(o), m = document.createElement("a");
    return m.href = h, m.download = `${qt(a.title)}.json`, m.click(), URL.revokeObjectURL(h), !0;
  }
  function e() {
    var s;
    return (s = game.user) != null && s.isGM ? (r.manager || (r.manager = new w()), r.manager.render(!0), r.manager) : i();
  }
  function i() {
    return r.browser || (r.browser = new v()), r.browser.render(!0), r.browser;
  }
  function l(s, a = {}) {
    var A, B, V;
    if (!s)
      return (A = ui.notifications) == null || A.warn(`${O}: No case id provided.`), null;
    if (!L(s))
      return (B = ui.notifications) == null || B.warn(`${O}: Case "${s}" was not found.`), null;
    const h = a.playerMode ?? !((V = game.user) != null && V.isGM), m = `${s}:${h ? "player" : "gm"}`, _ = r.boards.get(m);
    if (_)
      return _.open(), _;
    const T = new u(s, { playerMode: h });
    return r.boards.set(m, T), T.open(), T;
  }
  async function d(s, a) {
    var h, m, _, T, A, B, V;
    const o = Q(a);
    for (const F of ((h = L(s)) == null ? void 0 : h.timeline) ?? [])
      U(F) || delete o.cards[F.id];
    return (m = game.socket) != null && m.emit ? M() ? (game.socket.emit(ye, {
      type: "publish-layout-request",
      caseId: s,
      boardLayout: o,
      userId: (A = game.user) == null ? void 0 : A.id,
      userName: (B = game.user) == null ? void 0 : B.name
    }), (V = ui.notifications) == null || V.info(`${O}: Layout publish request sent to the GM.`), !0) : ((T = ui.notifications) == null || T.warn(`${O}: No active GM is connected to publish the board layout.`), !1) : ((_ = ui.notifications) == null || _.warn(`${O}: A GM must be connected to publish the board layout.`), !1);
  }
  async function f(s, a, { userId: o = ((m) => (m = game.user) == null ? void 0 : m.id)(), userName: h = ((_) => (_ = game.user) == null ? void 0 : _.name)() } = {}) {
    var V, F;
    const T = L(s);
    if (!T) return !1;
    const A = Q(T.boardLayout), B = Q(a);
    return o !== ((V = game.user) == null ? void 0 : V.id) && ct(B.cards, T), T.boardLayout = Q({
      ...A,
      cards: B.cards
    }), await q(T, {
      render: !1,
      updateReason: "layout-published",
      userName: h
    }), oe(s, { resetLayout: !0 }), (F = ui.notifications) == null || F.info(`${O}: Published shared board layout${h ? ` from ${h}` : ""}.`), !0;
  }
  function y(s, { reason: a = null, userName: o = null } = {}) {
    var h, m;
    (m = game.socket) == null || m.emit(ye, { type: "case-updated", caseId: s, reason: a, userName: o, userId: (h = game.user) == null ? void 0 : h.id });
  }
  function C(s) {
    var a, o, h, m, _, T;
    if (s) {
      if (s.type === "save-case-request") {
        if (!((a = game.user) != null && a.isGM) || !s.caseData) return;
        const A = (o = game.users) == null ? void 0 : o.get(s.userId), B = L(s.caseData.id);
        if (!(A != null && A.active) || A.isGM || !vt(s.caseData, B)) return;
        const V = X(s.caseData);
        V.visibility = B.visibility, V.boardLayout.connectorShape = B.boardLayout.connectorShape, g(V, B), St(V, B), q(V, { render: !1 }).then((F) => {
          var J;
          F && (oe(F.id), (J = ui.notifications) == null || J.info(`${O}: Saved player board update from ${s.userName ?? "a player"}.`));
        }).catch((F) => {
          var J;
          console.error(`${O} | Could not save player board update`, F), (J = ui.notifications) == null || J.error(`${O}: Player board update could not be saved.`);
        });
        return;
      }
      if (s.type === "publish-layout-request") {
        if (!((h = game.user) != null && h.isGM) || !s.caseId || !s.boardLayout) return;
        const A = (m = game.users) == null ? void 0 : m.get(s.userId);
        if (!(A != null && A.active) || A.isGM) return;
        f(s.caseId, s.boardLayout, {
          userId: s.userId,
          userName: s.userName
        }).catch((B) => {
          var V;
          console.error(`${O} | Could not publish player layout`, B), (V = ui.notifications) == null || V.error(`${O}: Player layout could not be published.`);
        });
        return;
      }
      if (s.type === "case-updated" && s.caseId) {
        if (s.userId && s.userId === ((_ = game.user) == null ? void 0 : _.id)) return;
        oe(s.caseId, { resetLayout: s.reason === "layout-published" }), s.reason === "layout-published" && ((T = ui.notifications) == null || T.info(`${O}: ${s.userName ?? "Someone"} published a shared board layout.`));
        return;
      }
    }
  }
  const k = $t({
    LegacyApplication: t,
    moduleId: H,
    moduleTitle: O,
    singularLabel: de,
    getItemTitle: Ye,
    getCase: L,
    buildItemChoices: se,
    parseItemElement: N,
    saveCase: q,
    deleteBoardItem: S,
    defaultBoardPosition: ne
  }), u = At({
    WorkstationWindow: n,
    moduleId: H,
    CSIBoardItemEditor: k,
    getCase: L,
    prepareBoardData: z,
    openCaseManager: e,
    canUserEditBoard: re,
    publishSharedLayout: f,
    requestLayoutPublish: d,
    deleteBoardItem: S,
    saveCase: q,
    defaultBoardPosition: ne,
    getRectEdgeAnchor: dt,
    isFinitePoint: ut,
    clearBoardApp: (s) => {
      r.boards.delete(`${s.caseId}:${s.playerMode ? "player" : "gm"}`), r.playerBoard === s && (r.playerBoard = null);
    }
  });
  class v extends n {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "csi-case-browser",
        title: "CSI Toolkit Case Files",
        template: `modules/${H}/templates/case-browser.hbs`,
        classes: ["csi-toolkit", "csi-case-browser"],
        width: 520,
        height: 620,
        resizable: !0
      });
    }
    async getData() {
      var o;
      return {
        cases: Object.values(b()).map((h) => X(h)).sort((h, m) => h.title.localeCompare(m.title)),
        isGM: (o = game.user) == null ? void 0 : o.isGM,
        canContribute: le()
      };
    }
    activateListeners(a) {
      super.activateListeners(a), a.find("[data-action='open-board']").on("click", (o) => {
        var h;
        l(o.currentTarget.dataset.caseId, { playerMode: !((h = game.user) != null && h.isGM) });
      }), a.find("[data-action='open-manager']").on("click", () => e());
    }
    async close(a = {}) {
      return r.browser = null, super.close(a);
    }
  }
  class w extends n {
    constructor(a = {}) {
      super(a), this.selectedCaseId = a.caseId ?? null;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "csi-case-manager",
        title: "CSI Toolkit Case Manager",
        template: `modules/${H}/templates/case-manager.hbs`,
        classes: ["csi-toolkit", "csi-case-manager"],
        width: 1180,
        height: 820,
        resizable: !0
      });
    }
    async getData() {
      var _;
      const a = b(), o = Object.values(a).map((T) => X(T)).sort((T, A) => T.title.localeCompare(A.title));
      !this.selectedCaseId && o.length && (this.selectedCaseId = o[0].id), this.selectedCaseId && !a[this.selectedCaseId] && (this.selectedCaseId = ((_ = o[0]) == null ? void 0 : _.id) ?? null);
      const h = this.selectedCaseId ? X(a[this.selectedCaseId]) : null, m = h ? se(h) : [];
      return {
        cases: o,
        selected: h,
        itemChoices: m,
        options: {
          caseStatuses: et,
          themes: tt,
          connectorShapes: it,
          evidenceTypes: $e,
          evidenceStatuses: Be,
          suspectStatuses: Pe,
          connectionTypes: qe,
          connectionStyles: Oe,
          connectionColors: Ne
        }
      };
    }
    activateListeners(a) {
      super.activateListeners(a), a.find("[data-action='select-case']").on("click", (o) => {
        this.selectedCaseId = o.currentTarget.dataset.caseId, this.render(!1);
      }), a.find("[data-action='new-case']").on("click", () => this._createNewCase()), a.find("[data-csi-case-form]").on("submit", (o) => this._saveSelectedCase(o)), a.find("[data-action='save-case']").on("click", (o) => this._saveSelectedCase(o)), a.find("[data-action='delete-case']").on("click", () => this._deleteSelectedCase()), a.find("[data-action='duplicate-case']").on("click", () => this._duplicateSelectedCase()), a.find("[data-action='open-board']").on("click", () => l(this.selectedCaseId)), a.find("[data-action='pick-image']").on("click", (o) => this._pickImage(o.currentTarget)), a.find("[data-action='export-case']").on("click", () => P(this.selectedCaseId)), a.find("[data-action='import-case']").on("click", () => {
        var o;
        return (o = this.element[0].querySelector("[data-csi-import-file]")) == null ? void 0 : o.click();
      }), a.find("[data-csi-import-file]").on("change", (o) => this._importFromFile(o.currentTarget));
    }
    _readCurrentCase() {
      const a = this.element[0].querySelector("[data-csi-case-form]");
      return a ? D(a, this.selectedCaseId) : L(this.selectedCaseId);
    }
    async _createNewCase() {
      const a = await K({
        title: "New Investigation",
        subtitle: "Unfiled case",
        description: "Describe the incident, victim, premise, or central mystery.",
        visibility: "players"
      });
      this.selectedCaseId = a.id, this.render(!1);
    }
    async _saveSelectedCase(a) {
      var o, h;
      if (a.preventDefault(), !!this.selectedCaseId)
        try {
          const m = this._readCurrentCase();
          await q(m), this.selectedCaseId = m.id, (o = ui.notifications) == null || o.info(`${O}: Saved case "${m.title}".`), this.render(!1);
        } catch (m) {
          console.error(`${O} | Could not save case`, m), (h = ui.notifications) == null || h.error(`${O}: ${m.message}`);
        }
    }
    async _deleteSelectedCase() {
      if (!this.selectedCaseId) return;
      const a = L(this.selectedCaseId);
      !a || !await We({
        title: "Delete CSI Case",
        content: `<p>Delete <strong>${je(a.title)}</strong>? This cannot be undone.</p>`,
        yes: () => !0,
        no: () => !1,
        defaultYes: !1
      }) || (await j(this.selectedCaseId), this.selectedCaseId = null, this.render(!1));
    }
    async _duplicateSelectedCase() {
      if (!this.selectedCaseId) return;
      const a = await $(this.selectedCaseId);
      a && (this.selectedCaseId = a.id, this.render(!1));
    }
    _pickImage(a) {
      var _, T, A;
      const o = (_ = a.closest(".csi-image-field")) == null ? void 0 : _.querySelector("input");
      if (!o) return;
      const h = pe();
      if (!h) {
        (T = ui.notifications) == null || T.warn(`${O}: Foundry FilePicker is unavailable.`);
        return;
      }
      const m = new h({
        type: "image",
        current: o.value,
        callback: (B) => {
          o.value = B, o.dispatchEvent(new Event("change", { bubbles: !0 }));
        }
      });
      typeof m.browse == "function" ? m.browse() : (A = m.render) == null || A.call(m, !0);
    }
    async _importFromFile(a) {
      var h, m;
      const o = (h = a.files) == null ? void 0 : h[0];
      if (o)
        try {
          const _ = await o.text(), T = await x(JSON.parse(_));
          this.selectedCaseId = T.id, this.render(!1);
        } catch (_) {
          console.error(`${O} | Import failed`, _), (m = ui.notifications) == null || m.error(`${O}: Import failed. ${_.message}`);
        } finally {
          a.value = "";
        }
    }
    async close(a = {}) {
      return r.manager = null, super.close(a);
    }
  }
  function D(s, a) {
    const o = new FormData(s), h = L(a) ?? X({ id: a }), m = X({
      id: a,
      title: o.get("title"),
      subtitle: o.get("subtitle"),
      status: o.get("status"),
      description: o.get("description"),
      image: o.get("image"),
      visibility: h.visibility,
      evidence: h.evidence,
      suspects: h.suspects,
      locations: h.locations,
      timeline: h.timeline,
      connections: h.connections,
      boardLayout: {
        ...h.boardLayout,
        theme: o.get("theme"),
        connectorShape: o.get("connectorShape")
      }
    });
    return X(m);
  }
  function N(s, a) {
    var _;
    const o = (T) => {
      var A;
      return ((A = a.querySelector(`[name="${T}"]`)) == null ? void 0 : A.value) ?? "";
    }, h = "players", m = { id: a.dataset.itemId || G(), visibility: h };
    if (s === "evidence")
      return Ve({
        ...m,
        title: o("title"),
        type: o("type"),
        status: o("status"),
        description: o("description"),
        image: o("image"),
        notes: o("notes")
      });
    if (s === "suspects")
      return He({
        ...m,
        name: o("name"),
        alias: o("alias"),
        status: o("status"),
        motive: o("motive"),
        alibi: o("alibi"),
        image: o("image"),
        notes: o("notes")
      });
    if (s === "locations")
      return Re({
        ...m,
        name: o("name"),
        sceneId: o("sceneId"),
        image: o("image"),
        description: o("description"),
        notes: o("notes")
      });
    if (s === "timeline") {
      const { timing: T, error: A } = mt(o);
      if (A) {
        (_ = ui.notifications) == null || _.warn(A);
        const B = a.querySelector("[data-csi-time-details]");
        return B && (B.open = !0), null;
      }
      return ze({
        ...m,
        time: o("time") || (o("timeEntry") === "clock" && o("timeClock") ? `Day ${o("timeDay")} · ${o("timeClock")}` : ""),
        title: o("title"),
        description: o("description"),
        timing: T,
        reliability: Te(o("reliability")),
        linkedItemIds: o("linkedItemIds").split(",").map((B) => B.trim()).filter(Boolean)
      });
    }
    return we({
      id: m.id,
      visibility: h,
      fromId: o("fromId"),
      toId: o("toId"),
      label: o("label"),
      type: o("type"),
      style: o("style"),
      color: o("color")
    });
  }
  function z(s, { playerMode: a = !1, layoutOverride: o = null, timelineView: h = !1 } = {}) {
    var V, F, J;
    const m = L(s);
    if (!m) return { isMissing: !0, playerMode: a, isGM: (V = game.user) == null ? void 0 : V.isGM };
    const _ = ae(m);
    if (o && (_.boardLayout = Q({
      ..._.boardLayout,
      view: o.view,
      cards: o.cards
    })), (a || !((F = game.user) != null && F.isGM)) && (Se(_, { keepHiddenTimeline: !h }), h))
      for (const R of ["evidence", "suspects", "locations", "connections"])
        _[R] = _[R].filter(U);
    const T = Z(_), A = new Map(T.map((R) => [R.id, R])), B = _.connections.map((R) => {
      const me = A.get(R.fromId), ge = A.get(R.toId), ve = R.label || _e(R.type), Ge = Array.from(ve);
      return {
        ...R,
        fromLabel: (me == null ? void 0 : me.label) ?? R.fromId,
        toLabel: (ge == null ? void 0 : ge.label) ?? R.toId,
        relationshipLabel: ve,
        shortLabel: Ge.length > 38 ? `${Ge.slice(0, 37).join("")}…` : ve,
        typeClass: `csi-connection--${R.type}`,
        styleClass: `csi-connection-line--${R.style}`,
        colorClass: `csi-connection-color--${R.color}`,
        hasVisibleEnds: !!(me && ge)
      };
    }).filter((R) => R.hasVisibleEnds);
    return {
      case: _,
      cards: T,
      connections: B,
      boardSize: { width: yt, height: bt },
      viewStyle: `transform: translate(${_.boardLayout.view.x}px, ${_.boardLayout.view.y}px) scale(${_.boardLayout.view.scale});`,
      zoomPercent: Math.round(_.boardLayout.view.scale * 100),
      themeClass: `csi-theme-${_.boardLayout.theme}`,
      isCorkboard: _.boardLayout.theme === "noir",
      isFantasy: _.boardLayout.theme === "fantasy",
      usesThread: ["noir", "fantasy"].includes(_.boardLayout.theme),
      playerMode: a,
      isGM: (J = game.user) == null ? void 0 : J.isGM,
      canEditBoard: re(m),
      addCollections: nt.map((R) => ({
        id: R,
        label: _e(de(R))
      })),
      counts: {
        evidence: _.evidence.length,
        suspects: _.suspects.length,
        locations: _.locations.length,
        timeline: _.timeline.length,
        connections: B.length
      }
    };
  }
  function Z(s) {
    const a = Q(s.boardLayout), o = [];
    for (const h of s.evidence) o.push(ee(h, "evidence", "Evidence", h.title, a, o.length));
    for (const h of s.suspects) o.push(ee(h, "suspects", "Suspect", h.name, a, o.length));
    for (const h of s.locations) o.push(ee(h, "locations", "Location", h.name, a, o.length));
    for (const h of s.timeline) o.push(ee(h, "timeline", "Timeline", h.title, a, o.length));
    return o;
  }
  function ee(s, a, o, h, m, _) {
    const T = m.cards[s.id] ?? ne(_);
    return {
      ...s,
      collection: a,
      kind: a === "suspects" ? "suspect" : a === "locations" ? "location" : a === "timeline" ? "timeline" : "evidence",
      kindLabel: o,
      fantasyFastener: m.theme === "fantasy" ? fe(String(s.id)) : null,
      label: h,
      x: Number(T.x) || 0,
      y: Number(T.y) || 0,
      layer: s.visibility === "gm" ? "private" : "public",
      style: `left: ${Number(T.x) || 0}px; top: ${Number(T.y) || 0}px;`
    };
  }
  function fe(s) {
    let a = 0;
    for (const h of s) a = Math.imul(a, 31) + h.codePointAt(0);
    const o = (a >>> 0) % 100;
    return o < 55 ? "pin" : o < 75 ? "nail" : o < 90 ? "seal" : o < 95 ? "iron-dagger" : "brass-dagger";
  }
  function ne(s) {
    return {
      x: 80 + s % 5 * 300,
      y: 90 + Math.floor(s / 5) * 330
    };
  }
  function se(s, a = !1) {
    const o = [], h = (m, _, T) => {
      for (const A of m)
        (!a || U(A)) && o.push({ id: A.id, label: `${_}: ${A[T]}` });
    };
    return h(s.evidence, "Evidence", "title"), h(s.suspects, "Suspect", "name"), h(s.locations, "Location", "name"), h(s.timeline, "Timeline", "title"), o;
  }
  function oe(s, { resetLayout: a = !1 } = {}) {
    var o;
    (o = r.manager) != null && o.rendered && r.manager.render(!0);
    for (const [h, m] of r.boards.entries())
      a && h.startsWith(`${s}:`) && (m._localLayout = null), h.startsWith(`${s}:`) && m.rendered && m.render(!0);
  }
  function re(s) {
    return !!(typeof s == "string" ? L(s) : s);
  }
  function le() {
    return !0;
  }
  function te(s) {
    for (const [a, o] of r.boards.entries())
      a.startsWith(`${s}:`) && o.close();
  }
  function ae(s) {
    return foundry.utils.deepClone ? foundry.utils.deepClone(s) : JSON.parse(JSON.stringify(s));
  }
  function pe() {
    var a, o, h, m, _, T;
    const s = globalThis.foundry ?? foundry;
    return (typeof FilePicker < "u" ? FilePicker : null) ?? globalThis.FilePicker ?? ((o = (a = s == null ? void 0 : s.applications) == null ? void 0 : a.apps) == null ? void 0 : o.FilePicker) ?? ((m = (h = s == null ? void 0 : s.applications) == null ? void 0 : h.api) == null ? void 0 : m.FilePicker) ?? ((T = (_ = s == null ? void 0 : s.appv1) == null ? void 0 : _.api) == null ? void 0 : T.FilePicker);
  }
  function de(s) {
    return s === "suspects" ? "suspect" : s === "locations" ? "location" : s === "timeline" ? "timeline item" : s === "connections" ? "connection" : "evidence";
  }
  function Ye(s, a) {
    return a === "connections" ? s.label || `${s.fromId} -> ${s.toId}` : a === "suspects" || a === "locations" ? s.name : s.title;
  }
  function dt(s, a) {
    const o = a.centerX - s.centerX, h = a.centerY - s.centerY;
    if (!o && !h) return { x: Math.round(s.centerX), y: Math.round(s.centerY) };
    const m = o === 0 ? Number.POSITIVE_INFINITY : Math.abs(s.width / 2 / o), _ = h === 0 ? Number.POSITIVE_INFINITY : Math.abs(s.height / 2 / h), T = Math.min(m, _);
    return !Number.isFinite(T) || T <= 0 ? { x: Math.round(s.centerX), y: Math.round(s.centerY) } : {
      x: Math.round(s.centerX + o * T),
      y: Math.round(s.centerY + h * T)
    };
  }
  function ut(s) {
    return Number.isFinite(s == null ? void 0 : s.x) && Number.isFinite(s == null ? void 0 : s.y);
  }
  function We(s, a = "database") {
    var h, m, _, T;
    const o = (typeof Dialog < "u" ? Dialog : null) ?? globalThis.Dialog ?? ((m = (h = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : h.api) == null ? void 0 : m.Dialog);
    if (o != null && o.confirm) {
      const A = ["dialog", "csi-toolkit", "csi-native-dialog"];
      return a === "noir" ? A.push("csi-detective-dialog") : a === "fantasy" ? A.push("csi-fantasy-dialog") : A.push("csi-database-dialog"), o.confirm({
        ...s,
        options: { classes: A, height: "auto" }
      });
    }
    return Promise.resolve((T = globalThis.confirm) == null ? void 0 : T.call(globalThis, ((_ = s.content) == null ? void 0 : _.replace(/<[^>]+>/g, "")) ?? s.title));
  }
})();
