var at = Object.defineProperty;
var ct = (t, n, c) => n in t ? at(t, n, { enumerable: !0, configurable: !0, writable: !0, value: c }) : t[n] = c;
var T = (t, n, c) => ct(t, typeof n != "symbol" ? n + "" : n, c);
const Me = ["unknown", "exact", "approximate"], We = ["confirmed", "unverified", "disputed"], Ge = "Case minutes";
function we(t) {
  if (typeof t != "number" && (typeof t != "string" || !t.trim())) return null;
  const n = Number(t);
  return Number.isFinite(n) && Math.abs(n) <= 1e12 ? n : null;
}
function ke(t) {
  const n = Me.includes(t == null ? void 0 : t.precision) ? t.precision : "unknown", c = n === "unknown" ? null : we(t == null ? void 0 : t.start), a = we(t == null ? void 0 : t.end);
  return {
    precision: n,
    domain: typeof (t == null ? void 0 : t.domain) == "string" && t.domain.trim() ? t.domain.trim().slice(0, 100) : Ge,
    start: c,
    end: c !== null && a !== null && a >= c ? a : null
  };
}
function Xe(t) {
  if (t == null) return !0;
  if (!Me.includes(t.precision)) return !1;
  const n = (a) => a != null && a !== "", c = ke(t);
  return (!n(t.start) || c.start !== null) && (!n(t.end) || c.end !== null);
}
function Ie(t) {
  return We.includes(t) ? t : "";
}
function lt(t, n) {
  if (!/^[+-]?\d+$/.test(t.trim()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(n)) return null;
  const [c, a] = n.split(":").map(Number);
  return we(Number(t) * 1440 + c * 60 + a);
}
function dt(t) {
  const n = {
    precision: t("precision"),
    domain: t("timeDomain"),
    start: t("timeStart"),
    end: t("timeEnd")
  };
  if (t("timeEntry") === "clock") {
    for (const [c, a, m] of [["start", "timeDay", "timeClock"], ["end", "timeEndDay", "timeEndClock"]]) {
      const w = t(a), C = t(m);
      if (n[c] = w || C ? lt(w, C) : "", n[c] === null) return { error: "Enter an explicit day and a valid 24-hour time for each clock entry." };
    }
    n.domain = Ge;
  }
  return Xe(n) ? { timing: ke(n) } : { error: "Use exact or approximate timing for coordinates. Enter a finite start and an optional end at or after the start." };
}
function Ue(t) {
  return t.start === null ? "" : `${t.end === null ? String(t.start) : `${t.start}–${t.end}`} min · ${t.domain}`;
}
const je = ["open", "cold", "solved", "classified"], de = ["gm", "players"], Ke = ["database", "noir", "fantasy"], Ee = ["physical", "digital", "biological", "magical", "weapon", "document", "testimony", "other"], xe = ["unknown", "relevant", "red_herring", "confirmed"], Ae = ["unknown", "cleared", "person_of_interest", "prime_suspect", "arrested", "dead"], De = ["link", "supports", "contradicts", "location", "timeline", "identity"], Je = ["smooth", "straight"], $e = ["solid", "dashed", "dotted"], Be = ["cyan", "green", "red", "amber", "violet", "orange", "white"], Ze = ["evidence", "suspects", "locations", "timeline", "connections"], Qe = ["evidence", "suspects", "locations", "timeline", "connections"], Re = 220, ut = 246, ht = 5200, ft = 3600, ve = 0.05, Se = 1.8;
function J(t = {}, { forceNewId: n = !1 } = {}) {
  return {
    id: n ? K() : t.id || K(),
    title: String(t.title || "Untitled Case"),
    subtitle: String(t.subtitle || ""),
    status: j(t.status, je, "open"),
    description: String(t.description || ""),
    image: String(t.image || ""),
    visibility: j(t.visibility, de, "players"),
    evidence: ue(t.evidence, Pe),
    suspects: ue(t.suspects, qe),
    locations: ue(t.locations, Oe),
    timeline: ue(t.timeline, Ne),
    connections: ue(t.connections, _e),
    boardLayout: Q(t.boardLayout)
  };
}
function Pe(t = {}) {
  return {
    id: t.id || K(),
    title: String(t.title || "Untitled Evidence"),
    type: j(t.type, Ee, "other"),
    description: String(t.description || ""),
    image: String(t.image || ""),
    status: j(t.status, xe, "unknown"),
    visibility: j(t.visibility, de, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function qe(t = {}) {
  return {
    id: t.id || K(),
    name: String(t.name || "Unknown Suspect"),
    alias: String(t.alias || ""),
    image: String(t.image || ""),
    motive: String(t.motive || ""),
    alibi: String(t.alibi || ""),
    status: j(t.status, Ae, "unknown"),
    visibility: j(t.visibility, de, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function Oe(t = {}) {
  return {
    id: t.id || K(),
    name: String(t.name || "Unknown Location"),
    sceneId: String(t.sceneId || ""),
    image: String(t.image || ""),
    description: String(t.description || ""),
    visibility: j(t.visibility, de, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function Ne(t = {}) {
  return {
    id: t.id || K(),
    time: String(t.time || ""),
    title: String(t.title || "Timeline Event"),
    description: String(t.description || ""),
    linkedItemIds: Array.isArray(t.linkedItemIds) ? t.linkedItemIds.map(String) : [],
    ...t.timing ? { timing: ke(t.timing) } : {},
    ...Ie(t.reliability) ? { reliability: Ie(t.reliability) } : {},
    visibility: j(t.visibility, de, "players"),
    hidden: !!t.hidden
  };
}
function _e(t = {}) {
  return {
    id: t.id || K(),
    fromId: String(t.fromId || ""),
    toId: String(t.toId || ""),
    label: String(t.label || ""),
    type: j(t.type, De, "link"),
    style: j(t.style, $e, "solid"),
    color: j(t.color, Be, mt(t.type)),
    visibility: j(t.visibility, de, "players")
  };
}
function Q(t = {}) {
  var n, c, a;
  return {
    theme: j(t.theme, Ke, "database"),
    connectorShape: j(t.connectorShape, Je, "smooth"),
    view: {
      x: Number((n = t.view) == null ? void 0 : n.x) || 0,
      y: Number((c = t.view) == null ? void 0 : c.y) || 0,
      scale: he(Number((a = t.view) == null ? void 0 : a.scale) || 1, ve, Se)
    },
    cards: Object.fromEntries(Object.entries(t.cards ?? {}).map(([m, w]) => [m, {
      x: Number(w == null ? void 0 : w.x) || 0,
      y: Number(w == null ? void 0 : w.y) || 0
    }]))
  };
}
function pt(t, n = "players", c = K(), a) {
  return t === "evidence" ? Pe({ id: c, visibility: n }) : t === "suspects" ? qe({ id: c, visibility: n }) : t === "locations" ? Oe({ id: c, visibility: n }) : t === "timeline" ? Ne({ id: c, visibility: n }) : _e({ id: c, visibility: n, color: et(a) });
}
function et(t) {
  return t === "noir" ? "red" : "cyan";
}
function ue(t, n) {
  return Array.isArray(t) ? t.map((c) => n(c)) : [];
}
function j(t, n, c) {
  return n.includes(t) ? t : c;
}
function K() {
  var t;
  return foundry.utils.randomID ? foundry.utils.randomID() : ((t = crypto.randomUUID) == null ? void 0 : t.call(crypto)) ?? Math.random().toString(36).slice(2, 12);
}
function mt(t) {
  return t === "supports" ? "green" : t === "contradicts" ? "red" : t === "location" ? "amber" : t === "timeline" ? "violet" : t === "identity" ? "orange" : "cyan";
}
function he(t, n, c) {
  return Math.min(c, Math.max(n, t));
}
const z = "csi-toolkit", O = "CSI Toolkit", ge = `module.${z}`, tt = `modules/${z}/templates/board-inspector.hbs`, it = `modules/${z}/templates/timeline-content.hbs`, gt = [
  tt,
  it,
  `modules/${z}/templates/timeline-workspace.hbs`,
  `modules/${z}/templates/timeline-event.hbs`,
  `modules/${z}/templates/case-manager.hbs`,
  `modules/${z}/templates/case-browser.hbs`,
  `modules/${z}/templates/case-board.hbs`,
  `modules/${z}/templates/item-card.hbs`,
  `modules/${z}/templates/board-item-editor.hbs`
];
function G(t) {
  return t.visibility !== "gm" && !t.hidden;
}
function yt(t, n, c, a) {
  const m = t.flatMap((D, F) => a || G(D) ? [F] : []), w = m.findIndex((D) => t[D].id === n), C = c === "up" ? -1 : c === "down" ? 1 : 0, L = m[w + C];
  if (w < 0 || !C || L === void 0) return !1;
  const B = m[w];
  return [t[B], t[L]] = [t[L], t[B]], !0;
}
function nt(t) {
  return new Set(["evidence", "suspects", "locations", "timeline"].flatMap((n) => t[n].filter((c) => !G(c)).map((c) => c.id)));
}
function Le(t, n) {
  return n.has(t.fromId) || n.has(t.toId);
}
function bt(t) {
  const n = new Set(t.timeline.filter((a) => !G(a)).map((a) => a.id)), c = nt(t);
  t.timeline = t.timeline.filter(G);
  for (const a of t.timeline) a.linkedItemIds = a.linkedItemIds.filter((m) => !c.has(m));
  t.connections = t.connections.filter((a) => !Le(a, n));
  for (const a of n) delete t.boardLayout.cards[a];
}
function _t(t, n) {
  if (!n || !Array.isArray(t.timeline)) return !1;
  const c = new Set(n.timeline.filter((a) => !G(a)).map((a) => a.id));
  return t.timeline.every((a) => a && !c.has(a.id) && G(a) && Xe(a.timing));
}
function Ct(t, n) {
  var F;
  const c = n.timeline.filter((M) => !G(M)), a = new Set(c.map((M) => M.id)), m = nt(n), w = new Map(n.timeline.map((M) => [M.id, M]));
  for (const M of t.timeline) {
    const Y = ((F = w.get(M.id)) == null ? void 0 : F.linkedItemIds.filter((U) => m.has(U))) ?? [];
    M.linkedItemIds = [...M.linkedItemIds.filter((U) => !m.has(U)), ...Y];
  }
  n.timeline.forEach((M, Y) => {
    a.has(M.id) && (t.timeline.splice(Y, 0, M), n.boardLayout.cards[M.id] ? t.boardLayout.cards[M.id] = n.boardLayout.cards[M.id] : delete t.boardLayout.cards[M.id]);
  });
  const C = new Set(["evidence", "suspects", "locations", "timeline"].flatMap((M) => t[M].map((Y) => Y.id))), L = new Set(["evidence", "suspects", "locations", "timeline"].flatMap((M) => n[M].map((Y) => Y.id)).filter((M) => !C.has(M)));
  for (const M of t.timeline)
    M.linkedItemIds = M.linkedItemIds.filter((Y) => !L.has(Y));
  const B = n.connections.filter((M) => Le(M, a)), D = new Set(B.map((M) => M.id));
  t.connections = t.connections.filter((M) => !D.has(M.id) && !Le(M, a)), t.connections.push(...B.filter((M) => C.has(M.fromId) && C.has(M.toId)));
}
const ye = /* @__PURE__ */ new Map();
function wt(t, n, c) {
  const a = (m) => "csi-toolkit.timeline-note:" + JSON.stringify([t, n, c, m]);
  return {
    visibility: "Private to you on this browser",
    read(m) {
      const w = a(m);
      if (ye.has(w)) return { value: ye.get(w), saved: !1 };
      try {
        return { value: localStorage.getItem(w) ?? "", saved: !0 };
      } catch {
        return { value: "", saved: !1 };
      }
    },
    write(m, w) {
      const C = a(m);
      try {
        return w ? localStorage.setItem(C, w) : localStorage.removeItem(C), ye.delete(C), !0;
      } catch {
        return ye.set(C, w), !1;
      }
    }
  };
}
function It(t, n, c, a) {
  return a ? Math.max(0, Math.min(a - 1, Math.round((t - n) / Math.max(1, c)))) : -1;
}
function vt(t, n, c) {
  const a = n.trim().toLocaleLowerCase();
  return t.filter((m) => m.title.toLocaleLowerCase().includes(a) && (!c || (m.reliability || "unspecified") === c));
}
class St {
  constructor() {
    T(this, "query", "");
    T(this, "reliability", "");
    T(this, "options", null);
    T(this, "listeners", null);
    T(this, "resize", null);
    T(this, "viewport");
    T(this, "world");
    T(this, "note");
    T(this, "events", []);
    T(this, "slots", []);
    T(this, "buttons", []);
    T(this, "active", -1);
  }
  mount(n) {
    var m, w;
    this.unmount(), this.options = n, this.listeners = new AbortController();
    const { signal: c } = this.listeners, { root: a } = n;
    this.viewport = a.querySelector("[data-timeline-viewport]"), this.world = a.querySelector("[data-timeline-world]"), this.note = a.querySelector("[data-timeline-note]"), this.text("[data-timeline-note-visibility]", n.notes.visibility), this.bindFilters(c), this.viewport.addEventListener("scroll", () => this.updateFromScroll(), { passive: !0, signal: c }), this.viewport.addEventListener("wheel", (C) => {
      if (C.ctrlKey || !C.deltaY || Math.abs(C.deltaX) >= Math.abs(C.deltaY)) return;
      const L = C.deltaMode === 1 ? 16 : C.deltaMode === 2 ? this.viewport.clientWidth : 1;
      this.viewport.scrollLeft += C.deltaY * L, C.preventDefault();
    }, { passive: !1, signal: c }), this.viewport.addEventListener("keydown", (C) => {
      var D;
      const L = C.target.closest("[data-timeline-event-id]");
      if (C.target !== this.viewport && !L) return;
      const B = {
        ArrowLeft: this.active - 1,
        ArrowRight: this.active + 1,
        Home: 0,
        End: this.events.length - 1
      };
      Object.hasOwn(B, C.key) && (C.preventDefault(), this.goTo(B[C.key], "scroll"), L && ((D = this.buttons[this.active]) == null || D.focus({ preventScroll: !0 })));
    }, { signal: c }), this.world.addEventListener("click", (C) => {
      const L = C.target.closest("[data-timeline-event-id]");
      L && this.goTo(this.buttons.indexOf(L), "inspect");
    }, { signal: c }), (m = a.querySelector("[data-timeline-previous]")) == null || m.addEventListener("click", () => this.goTo(this.active - 1, "scroll"), { signal: c }), (w = a.querySelector("[data-timeline-next]")) == null || w.addEventListener("click", () => this.goTo(this.active + 1, "scroll"), { signal: c }), this.note.addEventListener("input", () => {
      const C = this.events[this.active];
      if (!C) return;
      const L = n.notes.write(C.id, this.note.value);
      this.text("[data-timeline-note-status]", L ? "Saved" : "Could not save your note on this browser.");
    }, { signal: c }), this.bindDrag(c), this.rebuild(n.selectedId), this.resize = new ResizeObserver(() => {
      this.syncDrawerTop(), this.centerActive();
    }), this.resize.observe(this.viewport), this.syncDrawerTop();
  }
  unmount() {
    var n, c;
    (n = this.listeners) == null || n.abort(), (c = this.resize) == null || c.disconnect(), this.options = null;
  }
  locate(n) {
    var c, a;
    (c = this.options) != null && c.events.some((m) => m.id === n) && (this.events.some((m) => m.id === n) || this.clearFilters(n), this.goTo(this.events.findIndex((m) => m.id === n), "locate"), (a = this.buttons[this.active]) == null || a.focus({ preventScroll: !0 }));
  }
  bindFilters(n) {
    var w;
    const { root: c } = this.options, a = c.querySelector("[data-timeline-search]"), m = c.querySelector("[data-timeline-reliability]");
    if (!a || !m) {
      this.query = this.reliability = "";
      return;
    }
    a.value = this.query, m.value = this.reliability, a.addEventListener("input", () => {
      this.query = a.value, this.rebuild();
    }, { signal: n }), m.addEventListener("change", () => {
      this.reliability = m.value, this.rebuild();
    }, { signal: n }), (w = c.querySelector("[data-timeline-clear]")) == null || w.addEventListener("click", () => {
      this.clearFilters(), a.focus();
    }, { signal: n });
  }
  clearFilters(n) {
    const { root: c } = this.options, a = c.querySelector("[data-timeline-search]"), m = c.querySelector("[data-timeline-reliability]");
    a && (a.value = ""), m && (m.value = ""), this.query = this.reliability = "", this.rebuild(n);
  }
  bindDrag(n) {
    let c = null;
    this.viewport.addEventListener("pointerdown", (a) => {
      a.pointerType !== "mouse" || a.button !== 0 || !a.isPrimary || a.target.closest("button, .csi-timeline-empty") || a.clientY >= this.viewport.getBoundingClientRect().top + this.viewport.clientHeight || (c = { pointerId: a.pointerId, x: a.clientX, start: this.viewport.scrollLeft }, this.viewport.setPointerCapture(a.pointerId), this.viewport.classList.add("is-panning"));
    }, { signal: n }), this.viewport.addEventListener("pointermove", (a) => {
      (c == null ? void 0 : c.pointerId) === a.pointerId && (this.viewport.scrollLeft = c.start + c.x - a.clientX);
    }, { signal: n });
    for (const a of ["pointerup", "pointercancel", "lostpointercapture"])
      this.viewport.addEventListener(a, () => {
        c = null, this.viewport.classList.remove("is-panning");
      }, { signal: n });
    n.addEventListener("abort", () => {
      c && this.viewport.hasPointerCapture(c.pointerId) && this.viewport.releasePointerCapture(c.pointerId);
    }, { once: !0 });
  }
  rebuild(n = ((c) => (c = this.events[this.active]) == null ? void 0 : c.id)() ?? null) {
    var L, B;
    const { root: a, events: m, render: w } = this.options;
    this.events = vt(m, this.query, this.reliability), this.world.innerHTML = w({ events: this.events }), this.world.hidden = this.events.length === 0, this.slots = Array.from(this.world.querySelectorAll(".csi-timeline-slot")), this.buttons = Array.from(this.world.querySelectorAll("[data-timeline-event-id]"));
    const C = a.querySelector("[data-timeline-clear]");
    C && (C.hidden = !this.query && !this.reliability), a.querySelector("[data-timeline-empty]").hidden = this.events.length > 0, this.text("[data-timeline-empty-text]", m.length ? "No events match these filters." : "No timeline events have been recorded."), (B = (L = a.closest(".csi-board-shell")) == null ? void 0 : L.querySelector("[data-timeline-count]")) == null || B.replaceChildren(
      this.events.length + (this.events.length === 1 ? " event" : " events")
    ), this.active = -1, this.goTo(this.events.findIndex((D) => D.id === n), "scroll", !0);
  }
  goTo(n, c, a = !1) {
    n = this.events.length ? Math.max(0, Math.min(this.events.length - 1, n)) : -1, this.setActive(n, c, a), this.centerActive();
  }
  setActive(n, c, a = !1) {
    var C;
    const m = this.active;
    if (m !== n || a) {
      this.active = n;
      for (const L of [m, n]) {
        const B = this.buttons[L];
        B && (B.setAttribute("aria-pressed", String(L === n)), B.tabIndex = L === n ? 0 : -1);
      }
      this.showNote();
    }
    const w = this.events[n];
    w && (m !== n || a || c !== "scroll") && ((C = this.options) == null || C.select(w.id, c));
  }
  showNote() {
    const n = this.events[this.active];
    this.text("[data-timeline-note-title]", (n == null ? void 0 : n.title) ?? "No event selected"), this.text("[data-timeline-note-time]", (n == null ? void 0 : n.time) ?? "");
    const c = this.options.root.querySelector("[data-timeline-note-description]");
    c.textContent = (n == null ? void 0 : n.description) ?? "", c.hidden = !(n != null && n.description), this.text("[data-timeline-position]", n ? this.active + 1 + " / " + this.events.length : "0 / 0");
    const a = n ? this.options.notes.read(n.id) : null;
    this.text("[data-timeline-note-status]", (a == null ? void 0 : a.saved) === !1 ? "Note storage is unavailable on this browser." : ""), this.note.disabled = !n, this.note.value = (a == null ? void 0 : a.value) ?? "", this.note.setAttribute("aria-label", n ? "Notes for " + n.title : "Event notes"), this.options.root.querySelector("[data-timeline-previous]").disabled = this.active <= 0, this.options.root.querySelector("[data-timeline-next]").disabled = this.active >= this.events.length - 1;
  }
  centerActive() {
    const n = this.slots[this.active];
    n && (this.viewport.scrollLeft = this.slotCenter(n) - this.viewport.clientWidth / 2);
  }
  updateFromScroll() {
    const [n, c] = this.slots;
    if (!n) return;
    const a = this.slotCenter(n), m = c ? this.slotCenter(c) - a : 1, w = this.viewport.scrollLeft + this.viewport.clientWidth / 2;
    this.setActive(It(w, a, m, this.slots.length), "scroll");
  }
  slotCenter(n) {
    return n.offsetLeft + n.offsetWidth / 2;
  }
  syncDrawerTop() {
    var a;
    const n = (a = this.options) == null ? void 0 : a.root.closest(".csi-board-layout");
    if (!n) return;
    const c = this.viewport.getBoundingClientRect().top - n.getBoundingClientRect().top;
    n.style.setProperty("--csi-timeline-drawer-top", Math.ceil(c) + "px");
  }
  text(n, c) {
    this.options.root.querySelector(n).textContent = c;
  }
}
function Lt(t) {
  return { ...t, time: t.time || (t.timing ? Ue(t.timing) : "") };
}
const Te = "enableTimelineView", st = "toggleTimelineFilterBar";
function Tt(t) {
  game.settings.register(z, "cases", {
    name: "CSI Toolkit Cases",
    hint: "Stores all investigation cases for this world.",
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(z, Te, {
    name: "Enable Timeline View",
    hint: "Show the dedicated Timeline view in the case window. Timeline cards and the Case File on the Board remain available.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    onChange: t
  }), game.settings.register(z, st, {
    name: "Toggle Filter Bar",
    hint: "Show event search and the reliability filter in the dedicated Timeline view.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !1,
    onChange: t
  });
}
function Mt(t) {
  const {
    WorkstationWindow: n,
    moduleId: c,
    CSIBoardItemEditor: a,
    getCase: m,
    prepareBoardData: w,
    openCaseManager: C,
    canUserEditBoard: L,
    publishSharedLayout: B,
    requestLayoutPublish: D,
    deleteBoardItem: F,
    saveCase: M,
    defaultBoardPosition: Y,
    getRectEdgeAnchor: U,
    isFinitePoint: I,
    clearBoardApp: $
  } = t;
  return class extends n {
    constructor(e, i = {}) {
      super(i);
      T(this, "caseId");
      T(this, "playerMode");
      T(this, "_drag");
      T(this, "_pan");
      T(this, "_localLayout");
      T(this, "_layoutDraft");
      T(this, "_pendingConnection");
      T(this, "_contextBoardPosition");
      T(this, "_boundContextClose");
      T(this, "_dimmedKinds");
      T(this, "_boundDragMove");
      T(this, "_boundDragEnd");
      T(this, "_boundPanMove");
      T(this, "_boundPanEnd");
      T(this, "_boardData");
      T(this, "_selectedCardId", null);
      T(this, "_selectedConnectionId", null);
      T(this, "_dossierOpen", null);
      T(this, "_inspectorOpen", !1);
      T(this, "_preferredPanel", "dossier");
      T(this, "_panelScroll", {});
      T(this, "_closing", null);
      T(this, "_reopenAfterClose", !1);
      T(this, "_panelObserver", null);
      T(this, "_boardToolsListeners", null);
      T(this, "_connectionFrame", null);
      T(this, "_dragMoved", !1);
      T(this, "_caseView", "board");
      T(this, "_timeline", new St());
      T(this, "_focusAfterView", null);
      T(this, "_locateAfterView", null);
      this.caseId = e, this.playerMode = !!i.playerMode, this._drag = null, this._pan = null, this._localLayout = null, this._layoutDraft = null, this._pendingConnection = null, this._contextBoardPosition = null, this._boundContextClose = null, this._dimmedKinds = /* @__PURE__ */ new Set();
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        title: "CSI Toolkit Case Board",
        template: `modules/${c}/templates/case-board.hbs`,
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
      var f, g;
      const e = game.settings.get(c, Te);
      !e && this._caseView === "timeline" && (this._caseView = "board");
      const i = this._caseView === "timeline", l = w(this.caseId, { playerMode: this.playerMode, layoutOverride: this._localLayout, timelineView: i });
      this._boardData = l;
      const d = this._getInspectorData();
      return this._selectedCardId && !d.card && (this._selectedCardId = null, this._inspectorOpen = !1), this._pendingConnection && !((f = l.cards) != null && f.some((b) => b.id === this._pendingConnection.fromId)) && (this._pendingConnection = null), this._selectedConnectionId && !((g = l.connections) != null && g.some((b) => b.id === this._selectedConnectionId)) && (this._selectedConnectionId = null), {
        ...l,
        inspector: d,
        isTimelineView: i,
        timelineEnabled: e,
        showTimelineFilterBar: i && game.settings.get(c, st),
        dossierId: `${this.id}-dossier`,
        inspectorId: `${this.id}-inspector`,
        anchorId: `${this.id}-anchor`
      };
    }
    activateListeners(e) {
      var g, b, E;
      super.activateListeners(e), e.off(".csiBoard"), this._timeline.unmount(), this._bindBoardTools(e[0]), e.find("[data-action='open-manager']").on("click", () => C()), e.find("[data-action='refresh-board']").on("click", () => this._caseView === "timeline" ? this.render(!0) : this._reloadSharedBoard()), e.find("[data-action='publish-layout']").on("click", () => this._publishLayout()), e.find("[data-action='zoom-in']").on("click", () => this._zoomBy(0.1)), e.find("[data-action='zoom-out']").on("click", () => this._zoomBy(-0.1)), e.find("[data-action='fit-board']").on("click", () => this._fitBoard()), e.find("[data-csi-case-view]").on("click", (u) => this._switchCaseView(u.currentTarget.dataset.csiCaseView)), e.find("[data-action='cancel-connection']").on("click", () => this._cancelConnection(e[0])), e.on("click.csiBoard", "[data-action='locate-card']", (u) => this._locateCard(u.currentTarget.dataset.itemId)), e.on("click.csiBoard", "[data-action='locate-on-board']", (u) => {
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
        var N, W;
        const v = u.currentTarget, _ = v.dataset.action === "toggle-dossier" ? "dossier" : "inspector", A = _ === "dossier" ? "_dossierOpen" : "_inspectorOpen";
        if (this[A] = e[0].querySelector(`[data-csi-${_}]`).hidden, this._preferredPanel = _, this._syncPanels(e[0]), !this[A] && v.closest("aside")) {
          const Z = e.find(`.csi-board-actions [data-action='toggle-${_}']`)[0];
          (W = ((N = Z == null ? void 0 : Z.closest("[data-csi-board-tools]:not([open])")) == null ? void 0 : N.querySelector("summary")) ?? Z) == null || W.focus();
        }
      }), e.find("[data-action='open-add-menu']").on("click", (u) => this._caseView === "timeline" ? this._addBoardItem("timeline") : this._openAddMenu(u)), e.on("keydown.csiBoard", (u) => {
        var A, N;
        if (u.key !== "Escape") return;
        const v = e[0].querySelector("[data-csi-board-tools][open]");
        if (v) {
          u.preventDefault(), u.stopPropagation(), v.open = !1, (A = v.querySelector("summary")) == null || A.focus();
          return;
        }
        const _ = e[0].querySelector("[data-csi-context-menu]:not([hidden])");
        !_ && !this._pendingConnection && !this._selectedConnectionId || (u.preventDefault(), u.stopPropagation(), _ != null && _.contains(document.activeElement) && ((N = e.find("[data-action='open-add-menu']")[0]) == null || N.focus()), this._hideContextMenu(), this._pendingConnection && this._cancelConnection(e[0]), this._selectConnection(null));
      });
      const i = e[0].querySelector("[data-csi-board-viewport]"), l = e[0].querySelector("[data-csi-timeline-workspace]"), d = e[0].querySelector(".csi-board-layout");
      if ((g = this._panelObserver) == null || g.disconnect(), d) {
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
        for (const u of i.querySelectorAll("[data-csi-board-card]")) (b = this._panelObserver) == null || b.observe(u);
        i.addEventListener("wheel", (u) => this._onWheel(u), { passive: !1 }), i.addEventListener("mousedown", (u) => this._onViewportMouseDown(u)), i.addEventListener("contextmenu", (u) => this._openContextMenu(u));
      }
      if (l) {
        const { cards: u = [] } = this._boardData;
        this._timeline.mount({
          root: l,
          selectedId: this._selectedCardId,
          events: u.filter((v) => v.collection === "timeline").map(Lt),
          render: (v) => Handlebars.partials[it](v),
          select: (v, _) => this._activateRecord(v, e[0], _ === "inspect", _ !== "scroll" && d.clientWidth > 860),
          notes: wt(game.world.id, game.user.id, this.caseId)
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
      } else this._focusAfterView && ((E = e[0].querySelector(`[data-csi-case-view="${this._focusAfterView}"]`)) == null || E.focus({ preventScroll: !0 }));
      this._focusAfterView = null;
    }
    _bindBoardTools(e) {
      var v;
      (v = this._boardToolsListeners) == null || v.abort();
      const i = e.querySelector("[data-csi-board-tools]");
      if (!i) return;
      const l = this._boardToolsListeners = new AbortController(), { signal: d } = l, f = i.querySelector("summary"), g = i.querySelector(".csi-noir-board-tools-panel"), b = i.closest(".csi-board-shell"), E = () => {
        const _ = b.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom - 12;
        g.style.maxHeight = `${Math.max(0, _)}px`;
      }, u = new ResizeObserver(E);
      u.observe(b), d.addEventListener("abort", () => u.disconnect(), { once: !0 }), f.addEventListener("keydown", (_) => {
        var A;
        _.key !== "Enter" && _.key !== " " || (_.preventDefault(), _.stopPropagation(), !_.repeat && (i.open = !i.open, i.open && (E(), (A = g.querySelector("button")) == null || A.focus({ preventScroll: !0 }))));
      }, { signal: d }), i.addEventListener("toggle", () => {
        i.open && E();
      }, { signal: d }), i.addEventListener("focusout", (_) => {
        _.relatedTarget instanceof Node && !i.contains(_.relatedTarget) && (i.open = !1);
      }, { signal: d }), g.addEventListener("click", (_) => {
        !(_.target instanceof Element) || !_.target.closest("button") || (i.contains(document.activeElement) && f.focus(), i.open = !1);
      }, { signal: d }), document.addEventListener("pointerdown", (_) => {
        _.target instanceof Node && !i.contains(_.target) && (i.open = !1);
      }, { signal: d, capture: !0 });
    }
    _switchCaseView(e, i) {
      if (!(e !== "board" && e !== "timeline") && !(e === "timeline" && !game.settings.get(c, Te))) {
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
      var f, g;
      const i = e.closest("[data-csi-card-art], .csi-inspector-art");
      if (!i) return;
      i.hidden = !0;
      const l = (f = i.parentElement) == null ? void 0 : f.querySelector(".csi-card-image--placeholder");
      l && (l.hidden = !1);
      const d = (g = i.closest(".csi-inspector-record")) == null ? void 0 : g.querySelector("[data-csi-card-art]");
      d && (d.hidden = !0);
    }
    _getInspectorData() {
      var v, _;
      const { cards: e = [], connections: i = [], isGM: l, canEditBoard: d } = this._boardData, f = e.find((A) => A.id === this._selectedCardId);
      if (!f) return {};
      const g = i.filter((A) => A.fromId === f.id || A.toId === f.id).map((A) => ({
        ...A,
        otherId: A.fromId === f.id ? A.toId : A.fromId,
        otherLabel: A.fromId === f.id ? A.toLabel : A.fromLabel
      })), b = (v = f.linkedItemIds) == null ? void 0 : v.map((A) => e.find((N) => N.id === A)).filter(Boolean), E = this._caseView === "timeline", u = l || G(f);
      return {
        card: f,
        links: g,
        isGM: l,
        canEditBoard: d,
        timelineView: E,
        linkedRecords: E ? b : [],
        linkedLabels: E ? [] : b == null ? void 0 : b.map((A) => A.label),
        timingSummary: u && f.timing ? Ue(f.timing) : "",
        timingPrecision: u ? (_ = f.timing) == null ? void 0 : _.precision : "",
        reliability: u ? f.reliability : "",
        canReorder: d && E && f.collection === "timeline",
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
      for (const [f, g] of [["dossier", this._dossierOpen], ["inspector", this._inspectorOpen]]) {
        const b = !!(g && (!l || f === this._preferredPanel)), E = e.querySelector(`[data-csi-${f}]`);
        E && E.hidden === b && (E.hidden = !b, b && (E.scrollTop = this._panelScroll[E.id] ?? 0)), (d = e.querySelector(`.csi-board-actions [data-action="toggle-${f}"]`)) == null || d.setAttribute("aria-expanded", String(b));
      }
    }
    _syncCardSelection(e) {
      var l, d, f;
      for (const g of e.querySelectorAll("[data-csi-board-card]")) {
        const b = g.dataset.itemId === this._selectedCardId;
        g.classList.toggle("is-selected", b), g.classList.toggle("is-link-source", g.dataset.itemId === ((l = this._pendingConnection) == null ? void 0 : l.fromId)), (d = g.querySelector("[data-action='inspect-card']")) == null || d.setAttribute("aria-pressed", String(b));
      }
      const i = e.querySelector("[data-csi-link-instruction]");
      i && (i.hidden = !this._pendingConnection), (f = e.querySelector(".csi-matrix")) == null || f.classList.toggle("is-linking", !!this._pendingConnection);
    }
    _activateCard(e, { completeLink: i = !0 } = {}) {
      const l = e.closest(".csi-board-shell");
      e.dataset.itemId && l && this._activateRecord(e.dataset.itemId, l, i);
    }
    _activateRecord(e, i, l = !0, d = !0) {
      var b;
      if (!((b = this._boardData.cards) != null && b.some((E) => E.id === e))) return;
      if (l && this._pendingConnection) return this._completeConnection(e);
      const f = this._selectedCardId !== e;
      this._selectedCardId = e, d && (this._inspectorOpen = !0, this._preferredPanel = "inspector");
      const g = i.querySelector("[data-csi-inspector-content]");
      if (g && (this._syncPanels(i), this._syncCardSelection(i), f)) {
        g.innerHTML = Handlebars.partials[tt](this._getInspectorData());
        const E = g.closest("aside");
        this._panelScroll[E.id] = E.scrollTop = 0;
        for (const u of g.querySelectorAll("img"))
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
      const { x: l, y: d, width: f, height: g, centerX: b, centerY: E } = this._getCardBoardRect(e), u = this._getLayout(), v = u.view, _ = this._getVisibleViewport(i), A = v.x + l * v.scale, N = v.y + d * v.scale;
      A >= _.left && N >= 0 && A + f * v.scale <= _.left + _.width && N + g * v.scale <= i.clientHeight || (v.x = Math.round(_.left + _.width / 2 - b * v.scale), v.y = Math.round(i.clientHeight / 2 - E * v.scale), this._applyView(v), this._saveLayout(u));
    }
    _getVisibleViewport(e) {
      const i = e.closest(".csi-board-layout"), l = i == null ? void 0 : i.querySelector("aside:not([hidden])"), d = l && getComputedStyle(l).position === "absolute" ? l : null;
      return {
        left: d != null && d.hasAttribute("data-csi-dossier") ? d.offsetWidth : 0,
        width: e.clientWidth - ((d == null ? void 0 : d.offsetWidth) ?? 0)
      };
    }
    _onCardMouseDown(e) {
      if (this._dragMoved = !1, !L(this.caseId) || e.button !== 0 || e.target.closest("button, .csi-theme-noir .csi-card-excerpt")) return;
      const i = e.currentTarget, l = this._getView(), d = this._getLayout(), f = i.dataset.itemId, g = d.cards[f] ?? { x: Number(i.dataset.x) || 0, y: Number(i.dataset.y) || 0 };
      e.preventDefault(), this._drag = {
        itemId: f,
        card: i,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: g.x,
        startY: g.y,
        scale: l.scale,
        x: g.x,
        y: g.y,
        frame: null,
        cards: this._getBoardCardMap(),
        connectionGroups: this._getConnectionGroupsForItem(f)
      }, i.classList.add("is-dragging"), document.addEventListener("mousemove", this._boundDragMove = (b) => this._onCardDrag(b)), document.addEventListener("mouseup", this._boundDragEnd = () => this._endDrag());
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
      const g = this._getVisibleViewport(f);
      i ?? (i = g.left + g.width / 2), l ?? (l = f.clientHeight / 2);
      const { view: b } = d, E = he(b.scale + e, ve, Se);
      b.x = Math.round(i - (i - b.x) * E / b.scale), b.y = Math.round(l - (l - b.y) * E / b.scale), b.scale = E, this._applyView(d.view), this._saveLayout(d);
    }
    _fitBoard() {
      var d;
      const e = (d = this.element[0]) == null ? void 0 : d.querySelector("[data-csi-board-viewport]");
      if (!e || this._drag || this._pan) return;
      const i = Array.from(this._getBoardCardMap().values(), (f) => this._getCardBoardRect(f)), l = this._getLayout();
      if (i.length) {
        const f = this._getVisibleViewport(e), g = Math.min(...i.map((_) => _.x)), b = Math.min(...i.map((_) => _.y)), E = Math.max(...i.map((_) => _.x + _.width)) - g, u = Math.max(...i.map((_) => _.y + _.height)) - b, v = he(Math.min((f.width - 40) / E, (e.clientHeight - 40) / u), ve, Se);
        l.view = {
          x: Math.round(f.left + f.width / 2 - (g + E / 2) * v),
          y: Math.round(e.clientHeight / 2 - (b + u / 2) * v),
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
      const e = m(this.caseId);
      return Q(this._layoutDraft ?? this._localLayout ?? (e == null ? void 0 : e.boardLayout));
    }
    async _saveLayout(e) {
      this._localLayout = Q(e);
    }
    async _publishLayout() {
      var i;
      if (!L(this.caseId)) return;
      const e = this._getLayout();
      if ((i = game.user) != null && i.isGM) {
        await B(this.caseId, e);
        return;
      }
      await D(this.caseId, e);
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
      var E, u;
      const l = this.element[0];
      if (!l) return;
      const d = ((u = (E = this._boardData) == null ? void 0 : E.case) == null ? void 0 : u.boardLayout.connectorShape) === "straight", f = i ?? this._getBoardCardMap(), g = e ?? Array.from(l.querySelectorAll("[data-csi-connection-group]")), b = /* @__PURE__ */ new Map();
      for (const { dataset: { fromId: v, toId: _ } } of g)
        for (const A of [v, _])
          !b.has(A) && f.has(A) && b.set(A, this._getCardBoardRect(f.get(A)));
      for (const v of g) {
        const _ = b.get(v.dataset.fromId), A = b.get(v.dataset.toId);
        if (!_ || !A) continue;
        const N = U(_, A), W = U(A, _);
        if (!I(N) || !I(W)) continue;
        let Z = `M ${N.x} ${N.y} L ${W.x} ${W.y}`, ee = (N.x + W.x) / 2, fe = (N.y + W.y) / 2;
        if (!d) {
          const ne = Math.min(110, Math.hypot(W.x - N.x, W.y - N.y) * 0.42), se = (te, re) => {
            const pe = te.x - re.centerX, le = te.y - re.centerY;
            return Math.abs(pe / re.width) >= Math.abs(le / re.height) ? { x: te.x + Math.sign(pe) * ne, y: te.y } : { x: te.x, y: te.y + Math.sign(le) * ne };
          }, oe = se(N, _), ce = se(W, A);
          Z = `M ${N.x} ${N.y} C ${oe.x} ${oe.y}, ${ce.x} ${ce.y}, ${W.x} ${W.y}`, ee = (N.x + 3 * oe.x + 3 * ce.x + W.x) / 8, fe = (N.y + 3 * oe.y + 3 * ce.y + W.y) / 8;
        }
        for (const ne of v.querySelectorAll("[data-csi-connection-line], [data-csi-connection-hit]"))
          ne.setAttribute("d", Z);
        const ie = v.querySelector("[data-csi-connection-label]");
        ie && (ie.setAttribute("x", Math.round(ee)), ie.setAttribute("y", Math.round(fe - 7)));
      }
    }
    _queueConnectionLineUpdate() {
      this._connectionFrame === null && (this._connectionFrame = requestAnimationFrame(() => {
        this._connectionFrame = null, this._updateConnectionLines();
      }));
    }
    _getCardBoardRect(e) {
      const i = Number(e.dataset.x) || Number.parseFloat(e.style.left) || 0, l = Number(e.dataset.y) || Number.parseFloat(e.style.top) || 0, d = e.offsetWidth || Re, f = e.offsetHeight || ut;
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
      L(this.caseId) && new a(this.caseId, e, i).render(!0);
    }
    _viewCardArt(e) {
      var E, u, v, _;
      e.preventDefault(), e.stopPropagation();
      const i = (u = (E = e.currentTarget) == null ? void 0 : E.dataset) == null ? void 0 : u.imageSrc;
      if (!i) return;
      const l = e.currentTarget.closest("[data-csi-board-card]");
      if (l && this._pendingConnection) return this._activateCard(l);
      const d = e.currentTarget.dataset.imageTitle || ((_ = (v = l == null ? void 0 : l.querySelector(".csi-card-body h3")) == null ? void 0 : v.textContent) == null ? void 0 : _.trim()) || "CSI Card Art", f = this.getImagePopoutClass();
      if (f) {
        new f(i, { title: d }).render(!0);
        return;
      }
      const g = this.getDialogClass();
      if (!g) return;
      const b = String(i).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
      new g({
        title: d,
        content: `<img class="csi-image-dialog" src="${b}" alt="" />`,
        buttons: {
          close: { label: "Close" }
        }
      }, { classes: ["dialog", "csi-toolkit", "csi-native-dialog"], width: 720 }).render(!0);
    }
    _getFoundryGlobal() {
      return globalThis.foundry ?? foundry;
    }
    getImagePopoutClass() {
      var i, l, d, f, g, b;
      const e = this._getFoundryGlobal();
      return (typeof ImagePopout < "u" ? ImagePopout : null) ?? globalThis.ImagePopout ?? ((l = (i = e == null ? void 0 : e.applications) == null ? void 0 : i.apps) == null ? void 0 : l.ImagePopout) ?? ((f = (d = e == null ? void 0 : e.applications) == null ? void 0 : d.api) == null ? void 0 : f.ImagePopout) ?? ((b = (g = e == null ? void 0 : e.appv1) == null ? void 0 : g.api) == null ? void 0 : b.ImagePopout);
    }
    getDialogClass() {
      var i, l, d, f, g, b;
      const e = this._getFoundryGlobal();
      return (typeof Dialog < "u" ? Dialog : null) ?? globalThis.Dialog ?? ((l = (i = e == null ? void 0 : e.applications) == null ? void 0 : i.apps) == null ? void 0 : l.Dialog) ?? ((f = (d = e == null ? void 0 : e.applications) == null ? void 0 : d.api) == null ? void 0 : f.Dialog) ?? ((b = (g = e == null ? void 0 : e.appv1) == null ? void 0 : g.api) == null ? void 0 : b.Dialog);
    }
    async _deleteBoardItem(e, i) {
      !L(this.caseId) || !Ze.includes(e) || !i || await F(this.caseId, e, i);
    }
    async _moveTimelineItem(e, i) {
      var d;
      if (!L(this.caseId) || !e) return;
      const l = m(this.caseId);
      !l || !yt(l.timeline, e, i, !!((d = game.user) != null && d.isGM)) || await M(l);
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
      L(this.caseId) && Qe.includes(e) && new a(this.caseId, e, null, { boardPosition: i }).render(!0);
    }
    _openContextMenu(e) {
      var l;
      if (!L(this.caseId) || e.target.closest("[data-csi-board-card], button, input, select, textarea")) return;
      const i = (l = this.element[0]) == null ? void 0 : l.querySelector("[data-csi-board-viewport]");
      i && (e.preventDefault(), e.stopPropagation(), this._showContextMenu(i, e.clientX, e.clientY));
    }
    _openAddMenu(e) {
      var d, f;
      if (!L(this.caseId)) return;
      const i = (d = this.element[0]) == null ? void 0 : d.querySelector("[data-csi-board-viewport]"), l = i == null ? void 0 : i.getBoundingClientRect();
      if (l) {
        if (e.currentTarget.getAttribute("aria-expanded") === "true") return this._hideContextMenu();
        this._showContextMenu(i, l.left + l.width / 2, l.top + l.height / 2), (f = i.querySelector("[data-csi-context-menu] button")) == null || f.focus();
      }
    }
    _showContextMenu(e, i, l) {
      var _, A;
      const d = e.querySelector("[data-csi-context-menu]");
      if (!d) return;
      const f = e.getBoundingClientRect();
      this._contextBoardPosition = this._clientToBoardPosition(i, l), d.hidden = !1;
      const g = d.offsetWidth || 156, b = d.offsetHeight || 180, E = Math.max(4, e.clientWidth - g - 4), u = Math.max(4, e.clientHeight - b - 4);
      d.style.left = `${he(i - f.left, 4, E)}px`, d.style.top = `${he(l - f.top, 4, u)}px`, (A = (_ = this.element[0]) == null ? void 0 : _.querySelector("[data-action='open-add-menu']")) == null || A.setAttribute("aria-expanded", "true"), this._boundContextClose && document.removeEventListener("click", this._boundContextClose);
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
      var g;
      const l = (g = this.element[0]) == null ? void 0 : g.querySelector("[data-csi-board-viewport]"), d = l == null ? void 0 : l.getBoundingClientRect(), f = this._getView();
      return d ? {
        x: Math.round((e - d.left - f.x) / f.scale - Re / 2),
        y: Math.round((i - d.top - f.y) / f.scale - 32)
      } : null;
    }
    _startConnection(e) {
      if (e.preventDefault(), e.stopPropagation(), !L(this.caseId)) return;
      const l = e.currentTarget.dataset.itemId;
      l && (this._pendingConnection = { fromId: l, fromTimeline: this._caseView === "timeline" }, this._syncCardSelection(this.element[0]));
    }
    _cancelConnection(e) {
      var l, d, f;
      const i = this._getBoardCardMap().get((l = this._pendingConnection) == null ? void 0 : l.fromId);
      this._pendingConnection = null, this._syncCardSelection(e), (d = document.activeElement) != null && d.matches("[data-action='cancel-connection']") && ((f = i == null ? void 0 : i.querySelector("[data-action='inspect-card']")) == null || f.focus({ preventScroll: !0 }));
    }
    async _completeConnection(e) {
      var g;
      if (!this._pendingConnection || !L(this.caseId)) return;
      const { fromId: i, fromTimeline: l } = this._pendingConnection;
      if (this._pendingConnection = null, this._syncCardSelection(this.element[0]), !e || e === i) return;
      const d = m(this.caseId);
      if (!d) return;
      if (l && !((g = game.user) != null && g.isGM)) {
        const b = ["evidence", "suspects", "locations", "timeline"].flatMap((E) => d[E]);
        if (![i, e].every((E) => b.some((u) => u.id === E && G(u)))) return;
      }
      const f = _e({
        id: K(),
        fromId: i,
        toId: e,
        label: "linked to",
        type: "link",
        style: "solid",
        color: et(d.boardLayout.theme),
        visibility: "players"
      });
      d.connections.push(f), await M(d), new a(this.caseId, "connections", f.id).render(!0);
    }
    open() {
      this._closing ? this._reopenAfterClose = !0 : this.render(!0);
    }
    async close(e = {}) {
      var i, l;
      return this._reopenAfterClose = !1, this._closing ? this._closing : (this._timeline.unmount(), (i = this._boardToolsListeners) == null || i.abort(), (l = this._panelObserver) == null || l.disconnect(), this._connectionFrame !== null && cancelAnimationFrame(this._connectionFrame), this._connectionFrame = null, this._endDrag(), this._endPan(), this._hideContextMenu(), this._closing = Promise.resolve(super.close(e)).finally(() => {
        this._closing = null, this._reopenAfterClose && m(this.caseId) ? this.render(!0) : $(this);
      }), this._closing);
    }
  };
}
function kt(t) {
  return class extends t {
    constructor() {
      super(...arguments);
      T(this, "_windowDragListeners", null);
    }
    activateListeners(a) {
      var C;
      super.activateListeners(a), (C = this._windowDragListeners) == null || C.abort();
      const m = a[0].querySelector("[data-csi-window-grip]");
      m && (m.onpointerdown = (L) => this._startWindowDrag(L));
      const w = a[0].querySelector("[data-csi-window-close]");
      w && (w.onclick = () => this.close());
    }
    _startWindowDrag(a) {
      var Y, U;
      if (a.button !== 0 || !a.isPrimary || a.target.closest("button, a, input, select, textarea, label, details, [contenteditable=true]")) return;
      a.preventDefault(), (Y = this.bringToTop) == null || Y.call(this);
      const { left: m, top: w } = this.position, { clientX: C, clientY: L, pointerId: B } = a;
      (U = this._windowDragListeners) == null || U.abort();
      const D = this._windowDragListeners = new AbortController(), { signal: F } = D;
      document.addEventListener("pointermove", (I) => {
        I.pointerId === B && this.setPosition({ left: m + I.clientX - C, top: w + I.clientY - L });
      }, { signal: F, capture: !0 });
      const M = (I) => {
        I.pointerId === B && D.abort();
      };
      document.addEventListener("pointerup", M, { signal: F, capture: !0 }), document.addEventListener("pointercancel", M, { signal: F, capture: !0 }), window.addEventListener("blur", () => D.abort(), { signal: F, once: !0 });
    }
    async close(a = {}) {
      var m;
      return (m = this._windowDragListeners) == null || m.abort(), super.close(a);
    }
  };
}
function Et(t) {
  const {
    LegacyApplication: n,
    moduleId: c,
    moduleTitle: a,
    singularLabel: m,
    getItemTitle: w,
    getCase: C,
    buildItemChoices: L,
    parseItemElement: B,
    saveCase: D,
    deleteBoardItem: F,
    defaultBoardPosition: M
  } = t;
  return class extends n {
    constructor(I, $, x, q = {}) {
      super(q);
      T(this, "caseId");
      T(this, "collection");
      T(this, "itemId");
      T(this, "isNew");
      T(this, "boardPosition");
      T(this, "sizeFrame", null);
      T(this, "sizedToContents", !1);
      this.caseId = I, this.collection = $, this.itemId = x || K(), this.isNew = !x, this.boardPosition = q.boardPosition ? {
        x: Number(q.boardPosition.x) || 0,
        y: Number(q.boardPosition.y) || 0
      } : null;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        title: "Edit CSI Board Card",
        template: `modules/${c}/templates/board-item-editor.hbs`,
        classes: ["csi-toolkit", "csi-board-item-editor"],
        width: 560,
        height: 520,
        resizable: !0
      });
    }
    get title() {
      const I = this._getItem();
      return this.isNew ? `Add ${m(this.collection)}` : I ? `Edit ${w(I, this.collection)}` : "Edit CSI Board Card";
    }
    async getData() {
      var i, l;
      const I = C(this.caseId), $ = this.collection === "timeline", x = $ && !((i = game.user) != null && i.isGM), q = I ? L(I, x) : [];
      let e = this._getItem();
      if (e && x) {
        const d = new Set(q.map((f) => f.id));
        e = { ...e, linkedItemIds: e.linkedItemIds.filter((f) => d.has(f)) };
      }
      return {
        caseId: this.caseId,
        collection: this.collection,
        item: e,
        isGM: (l = game.user) == null ? void 0 : l.isGM,
        isCorkboard: (I == null ? void 0 : I.boardLayout.theme) === "noir",
        isFantasy: (I == null ? void 0 : I.boardLayout.theme) === "fantasy",
        isNew: this.isNew,
        itemChoices: q,
        isEvidence: this.collection === "evidence",
        isSuspect: this.collection === "suspects",
        isLocation: this.collection === "locations",
        isTimeline: $,
        isConnection: this.collection === "connections",
        options: {
          evidenceTypes: Ee,
          evidenceStatuses: xe,
          suspectStatuses: Ae,
          connectionTypes: De,
          connectionStyles: $e,
          connectionColors: Be,
          timePrecisions: Me,
          eventReliabilities: We
        }
      };
    }
    activateListeners(I) {
      var q, e, i, l;
      super.activateListeners(I);
      const $ = I[0], x = (q = $ == null ? void 0 : $.matches) != null && q.call($, "[data-csi-board-item-form]") ? $ : (e = $ == null ? void 0 : $.querySelector) == null ? void 0 : e.call($, "[data-csi-board-item-form]");
      x && x.addEventListener("submit", (d) => this._save(d)), x && !this.sizedToContents && this.sizeFrame === null && (this.sizeFrame = requestAnimationFrame(() => {
        this.sizeFrame = null, this._fitToContents(x);
      })), (i = x == null ? void 0 : x.querySelector("[name=timeEntry]")) == null || i.addEventListener("change", (d) => {
        const f = d.currentTarget.value === "clock";
        x.querySelector("[data-csi-relative-fields]").hidden = f, x.querySelector("[data-csi-clock-fields]").hidden = !f;
      }), (l = x == null ? void 0 : x.querySelector("[data-csi-add-linked-record]")) == null || l.addEventListener("change", (d) => {
        const f = d.currentTarget;
        if (!f.value) return;
        const g = x.querySelector("[name=linkedItemIds]"), b = new Set(g.value.split(",").map((E) => E.trim()).filter(Boolean));
        b.add(f.value), g.value = [...b].join(", "), f.value = "";
      }), I.find("[data-action='pick-image']").on("click", (d) => this._pickImage(d.currentTarget)), I.find("[data-action='delete-board-item']").on("click", (d) => this._delete(d));
    }
    _fitToContents(I) {
      const $ = I.closest(".window-content"), x = I.closest(".window-app, .application");
      if (!$ || !(x != null && x.isConnected)) return;
      const q = x.offsetHeight - $.offsetHeight;
      I.classList.add("csi-measure-editor");
      const e = I.offsetHeight;
      I.classList.remove("csi-measure-editor");
      const i = this.position.scale || 1, l = (document.documentElement.clientHeight - 12) / i;
      this.setPosition({ height: Math.min(e + q + 1, l) }), this.sizedToContents = !0;
    }
    async close(I = {}) {
      return this.sizeFrame !== null && cancelAnimationFrame(this.sizeFrame), this.sizeFrame = null, super.close(I);
    }
    _getItem() {
      var x, q;
      const I = C(this.caseId), $ = (x = I == null ? void 0 : I[this.collection]) == null ? void 0 : x.find((e) => e.id === this.itemId);
      return $ ? this.collection === "timeline" && !((q = game.user) != null && q.isGM) && !G($) ? null : $ : this.isNew ? pt(this.collection, "players", this.itemId, I == null ? void 0 : I.boardLayout.theme) : null;
    }
    async _save(I) {
      var l, d, f, g;
      I.preventDefault(), I.stopPropagation(), (l = I.stopImmediatePropagation) == null || l.call(I);
      const $ = I.currentTarget, x = C(this.caseId);
      if (!x)
        return (d = ui.notifications) == null || d.warn(`${a}: The case could not be found.`), !1;
      const q = x[this.collection].findIndex((b) => b.id === this.itemId);
      if (q < 0 && !this.isNew)
        return (f = ui.notifications) == null || f.warn(`${a}: The item could not be found.`), !1;
      const e = x[this.collection][q];
      if (this.collection === "timeline" && e && !((g = game.user) != null && g.isGM) && !G(e)) return !1;
      const i = B(this.collection, $);
      return i && (i.id = this.itemId, i.visibility = (e == null ? void 0 : e.visibility) ?? "players", i.hidden = !!(e != null && e.hidden), q >= 0 ? x[this.collection][q] = i : x[this.collection].push(i), this.isNew && this.collection !== "connections" && (x.boardLayout.cards[this.itemId] = this.boardPosition ?? M(x.evidence.length + x.suspects.length + x.locations.length + x.timeline.length)), await D(x), this.close()), !1;
    }
    async _delete(I) {
      var x;
      return I.preventDefault(), I.stopPropagation(), (x = I.stopImmediatePropagation) == null || x.call(I), this.isNew || await F(this.caseId, this.collection, this.itemId, { confirm: !0 }) && this.close(), !1;
    }
    _pickImage(I) {
      var e, i, l, d, f, g, b, E, u, v, _, A, N;
      const $ = (e = I.closest(".csi-image-field")) == null ? void 0 : e.querySelector("input");
      if (!$) return;
      const x = (typeof FilePicker < "u" ? FilePicker : null) ?? globalThis.FilePicker ?? ((d = (l = (i = globalThis.foundry) == null ? void 0 : i.applications) == null ? void 0 : l.apps) == null ? void 0 : d.FilePicker) ?? ((b = (g = (f = globalThis.foundry) == null ? void 0 : f.applications) == null ? void 0 : g.api) == null ? void 0 : b.FilePicker) ?? ((v = (u = (E = globalThis.foundry) == null ? void 0 : E.appv1) == null ? void 0 : u.api) == null ? void 0 : v.FilePicker);
      if (!x) {
        (A = (_ = ui.notifications) == null ? void 0 : _.warn) == null || A.call(_, `${a}: Foundry FilePicker is unavailable.`);
        return;
      }
      const q = new x({
        type: "image",
        current: $.value,
        callback: (W) => {
          $.value = W, $.dispatchEvent(new Event("change", { bubbles: !0 }));
        }
      });
      typeof q.browse == "function" ? q.browse() : (N = q.render) == null || N.call(q, !0);
    }
  };
}
const xt = {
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
}, At = {
  CSI: xt
};
function be(t) {
  return String(t || "").replace(/[-_]/g, " ").replace(/\b\w/g, (n) => n.toUpperCase());
}
function Dt(t) {
  return String(t || "case").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "case";
}
function ze(t) {
  const n = document.createElement("div");
  return n.textContent = String(t ?? ""), n.innerHTML;
}
function $t() {
  Handlebars.registerHelper("csiEq", (t, n) => t === n), Handlebars.registerHelper("csiLabel", (t) => be(t)), Handlebars.registerHelper("csiCount", (t) => Array.isArray(t) ? t.length : 0), Handlebars.registerHelper("csiFallback", (t, n) => t || n), Handlebars.registerHelper("csiJoin", (t) => Array.isArray(t) ? t.join(", ") : ""), Handlebars.registerHelper("csiOption", (t, n) => t === n ? "selected" : ""), Handlebars.registerHelper("csiChecked", (t) => t === "players" ? "checked" : ""), Handlebars.registerHelper("csiBoardLabel", (t) => {
    const n = `CSI.Board.${t}`, c = game.i18n.localize(n);
    return c === n ? At.CSI.Board[t] : c;
  });
}
function Bt() {
  var t, n, c;
  return ((n = (t = globalThis.foundry) == null ? void 0 : t.applications) == null ? void 0 : n.api) ?? ((c = foundry == null ? void 0 : foundry.applications) == null ? void 0 : c.api) ?? null;
}
function Pt() {
  var t, n, c;
  return ((n = (t = globalThis.foundry) == null ? void 0 : t.appv1) == null ? void 0 : n.api) ?? ((c = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : c.api) ?? null;
}
function qt(t = {}, n = {}) {
  var a, m, w;
  const c = ((m = (a = globalThis.foundry) == null ? void 0 : a.utils) == null ? void 0 : m.mergeObject) ?? ((w = foundry == null ? void 0 : foundry.utils) == null ? void 0 : w.mergeObject);
  return typeof c == "function" ? c(t, n, { inplace: !1 }) : { ...t, ...n };
}
function Ot() {
  var t, n, c, a, m;
  return ((c = (n = (t = globalThis.foundry) == null ? void 0 : t.utils) == null ? void 0 : n.randomID) == null ? void 0 : c.call(n, 8)) ?? ((m = (a = foundry == null ? void 0 : foundry.utils) == null ? void 0 : a.randomID) == null ? void 0 : m.call(a, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function Ye(t = {}) {
  return {
    id: String(t.id ?? `legacy-application-${Ot()}`),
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
function Nt(t) {
  return class extends t {
    constructor(a = {}) {
      const m = qt(new.target.defaultOptions ?? {}, a);
      super(Ye(m));
      T(this, "_v1Options");
      this._v1Options = m;
    }
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return Ye(this.defaultOptions ?? {});
    }
    activateListeners(a) {
    }
    async _renderHTML(a, m) {
      var D, F, M;
      const w = typeof this.getData == "function" ? await this.getData() : {}, C = ((D = this._v1Options) == null ? void 0 : D.template) ?? ((F = this.options) == null ? void 0 : F.template) ?? ((M = this.constructor.defaultOptions) == null ? void 0 : M.template);
      if (!C) return document.createDocumentFragment();
      const L = await globalThis.renderTemplate(C, w), B = document.createElement("template");
      return B.innerHTML = L.trim(), B.content;
    }
    _activateV1Form(a) {
      var w, C;
      if (typeof this._updateObject != "function") return;
      const m = (w = a.matches) != null && w.call(a, "form") ? a : (C = a.querySelector) == null ? void 0 : C.call(a, "form");
      m instanceof HTMLFormElement && m.addEventListener("submit", async (L) => {
        var D;
        L.preventDefault(), L.stopPropagation();
        const B = new FormData(m);
        await this._updateObject(L, B), ((D = this._v1Options) == null ? void 0 : D.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(a, m, w) {
      var F, M, Y, U;
      m.replaceChildren(a);
      const C = globalThis.jQuery ?? globalThis.$, L = ((F = m.closest) == null ? void 0 : F.call(m, ".window-app, .app, .application")) ?? m, B = C ? C(L) : L;
      try {
        Object.defineProperty(this, "element", {
          value: B,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = B;
        } catch {
        }
      }
      const D = (M = this._v1Options) == null ? void 0 : M.classes;
      Array.isArray(D) && D.length && (m.classList.add(...D), (U = (Y = m.closest) == null ? void 0 : Y.call(m, ".window-app, .app, .application")) == null || U.classList.add(...D)), this._activateV1Form(m), typeof this.activateListeners == "function" && this.activateListeners(C ? C(m) : m);
    }
  };
}
function Ft() {
  const t = Bt(), n = Pt(), c = globalThis.Application ?? (n == null ? void 0 : n.Application) ?? (t == null ? void 0 : t.ApplicationV1) ?? globalThis.FormApplication ?? (n == null ? void 0 : n.FormApplication) ?? (t == null ? void 0 : t.FormApplication);
  if (c) return c;
  const a = t == null ? void 0 : t.ApplicationV2;
  return a ? Nt(a) : null;
}
(() => {
  const t = Ft(), n = kt(t), c = {
    manager: null,
    browser: null,
    boards: /* @__PURE__ */ new Map(),
    playerBoard: null
  };
  Hooks.once("init", async () => {
    Tt(() => {
      for (const s of c.boards.values())
        s.rendered && s.render(!0);
    }), $t(), await loadTemplates(gt), console.log(`${O} | Initialized`);
  }), Hooks.once("ready", () => {
    game.csiToolkit = a();
    const s = game.modules.get(z);
    s && (s.api = game.csiToolkit), m(), game.socket.on(ge, b), console.log(`${O} | API available at game.csiToolkit`);
  });
  function a() {
    return {
      openCaseBoard: (s, r = {}) => l(s, r),
      openCaseManager: () => e(),
      openCaseBrowser: () => i(),
      createCase: (s) => Y(s),
      getCases: () => w(),
      exportCase: (s) => q(s),
      importCase: (s) => x(s)
    };
  }
  function m() {
    const s = game.modules.get("holosuite-core"), r = s != null && s.active ? s.api : null;
    return r != null && r.registerApp ? (r.registerApp({
      brandingInApp: !0,
      id: z,
      title: "CSI Toolkit",
      icon: "fa-solid fa-fingerprint",
      premium: !1,
      featureId: z,
      description: "Open case files, evidence boards, and investigation tools.",
      open: () => {
        var o;
        return (o = game.user) != null && o.isGM ? e() : i();
      }
    }), !0) : !1;
  }
  function w() {
    var r;
    const s = re(game.settings.get(z, "cases") ?? {});
    if (!((r = game.user) != null && r.isGM))
      for (const o of Object.values(s)) {
        C(o);
        for (const h of Array.isArray(o == null ? void 0 : o.timeline) ? o.timeline : [])
          !h || G(h) || (delete h.timing, delete h.reliability);
      }
    return s;
  }
  function C(s, r = null) {
    for (const o of ["evidence", "suspects", "locations"]) {
      if (!Array.isArray(s == null ? void 0 : s[o])) continue;
      const h = new Map(((r == null ? void 0 : r[o]) ?? []).map((p) => [p.id, p.notes]));
      for (const p of s[o])
        p && typeof p == "object" && (p.notes = h.get(p.id) ?? "");
    }
  }
  async function L(s) {
    return game.settings.set(z, "cases", s ?? {});
  }
  function B() {
    var r;
    return (((r = game.users) == null ? void 0 : r.contents) ?? Array.from(game.users ?? [])).some((o) => (o == null ? void 0 : o.isGM) && (o == null ? void 0 : o.active));
  }
  function D(s) {
    const r = w();
    return r[s] ? J(r[s]) : null;
  }
  async function F(s, { notify: r = !0, render: o = !0, updateReason: h = null, userName: p = null } = {}) {
    var k;
    const y = J(s);
    if (!((k = game.user) != null && k.isGM))
      return C(y), bt(y), M(y, { notify: r, render: o });
    const S = w();
    return S[y.id] = y, await L(S), r && g(y.id, { reason: h, userName: p }), o && se(y.id), y;
  }
  async function M(s, { render: r = !0, notify: o = !0 } = {}) {
    var h, p, y, S, k, P;
    return (h = game.socket) != null && h.emit ? B() ? (game.socket.emit(ge, {
      type: "save-case-request",
      caseData: s,
      userId: (S = game.user) == null ? void 0 : S.id,
      userName: (k = game.user) == null ? void 0 : k.name
    }), o && ((P = ui.notifications) == null || P.info(`${O}: Board update sent to the GM.`)), s) : ((y = ui.notifications) == null || y.warn(`${O}: No active GM is connected to save board changes.`), s) : ((p = ui.notifications) == null || p.warn(`${O}: A GM must be connected to save board changes.`), s);
  }
  async function Y(s = {}) {
    var h;
    const r = J(s, { forceNewId: !s.id }), o = w();
    return o[r.id] = r, await L(o), g(r.id), (h = ui.notifications) == null || h.info(`${O}: Created case "${r.title}".`), r;
  }
  async function U(s) {
    var h;
    const r = w(), o = r[s];
    return o ? (delete r[s], await L(r), te(s), g(s), (h = ui.notifications) == null || h.info(`${O}: Deleted case "${o.title}".`), !0) : !1;
  }
  async function I(s, r, o, { confirm: h = !0 } = {}) {
    var k, P, R;
    if (!Ze.includes(r) || !o) return !1;
    const p = D(s);
    if (!p) return !1;
    const y = (k = p[r]) == null ? void 0 : k.find((V) => V.id === o);
    if (!y || r === "timeline" && !((P = game.user) != null && P.isGM) && !G(y)) return !1;
    const S = Fe(y, r);
    return h && !await Ve({
      title: `Delete ${be(le(r))}`,
      content: `<p>Delete <strong>${ze(S)}</strong>?${r === "connections" ? "" : " Any attached connections will also be deleted."}</p>`,
      yes: () => !0,
      no: () => !1,
      defaultYes: !1
    }, p.boardLayout.theme) ? !1 : (p[r] = p[r].filter((V) => V.id !== o), r !== "connections" && (p.connections = p.connections.filter((V) => V.fromId !== o && V.toId !== o), p.timeline = p.timeline.map((V) => ({
      ...V,
      linkedItemIds: (V.linkedItemIds ?? []).filter((X) => X !== o)
    })), delete p.boardLayout.cards[o]), await F(p), (R = ui.notifications) == null || R.info(`${O}: Deleted "${S}".`), !0);
  }
  async function $(s) {
    var p;
    const r = D(s);
    if (!r) return null;
    const o = J({
      ...r,
      id: K(),
      title: `${r.title} Copy`
    }), h = w();
    return h[o.id] = o, await L(h), g(o.id), (p = ui.notifications) == null || p.info(`${O}: Duplicated case "${r.title}".`), o;
  }
  async function x(s) {
    var h;
    const r = J({
      ...s,
      id: s.id || K()
    }), o = w();
    return o[r.id] && (r.id = K()), o[r.id] = r, await L(o), g(r.id), (h = ui.notifications) == null || h.info(`${O}: Imported case "${r.title}".`), r;
  }
  function q(s) {
    const r = D(s);
    if (!r) return !1;
    const o = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" }), h = URL.createObjectURL(o), p = document.createElement("a");
    return p.href = h, p.download = `${Dt(r.title)}.json`, p.click(), URL.revokeObjectURL(h), !0;
  }
  function e() {
    var s;
    return (s = game.user) != null && s.isGM ? (c.manager || (c.manager = new _()), c.manager.render(!0), c.manager) : i();
  }
  function i() {
    return c.browser || (c.browser = new v()), c.browser.render(!0), c.browser;
  }
  function l(s, r = {}) {
    var k, P, R;
    if (!s)
      return (k = ui.notifications) == null || k.warn(`${O}: No case id provided.`), null;
    if (!D(s))
      return (P = ui.notifications) == null || P.warn(`${O}: Case "${s}" was not found.`), null;
    const h = r.playerMode ?? !((R = game.user) != null && R.isGM), p = `${s}:${h ? "player" : "gm"}`, y = c.boards.get(p);
    if (y)
      return y.open(), y;
    const S = new u(s, { playerMode: h });
    return c.boards.set(p, S), S.open(), S;
  }
  async function d(s, r) {
    var h, p, y, S, k, P, R;
    const o = Q(r);
    for (const V of ((h = D(s)) == null ? void 0 : h.timeline) ?? [])
      G(V) || delete o.cards[V.id];
    return (p = game.socket) != null && p.emit ? B() ? (game.socket.emit(ge, {
      type: "publish-layout-request",
      caseId: s,
      boardLayout: o,
      userId: (k = game.user) == null ? void 0 : k.id,
      userName: (P = game.user) == null ? void 0 : P.name
    }), (R = ui.notifications) == null || R.info(`${O}: Layout publish request sent to the GM.`), !0) : ((S = ui.notifications) == null || S.warn(`${O}: No active GM is connected to publish the board layout.`), !1) : ((y = ui.notifications) == null || y.warn(`${O}: A GM must be connected to publish the board layout.`), !1);
  }
  async function f(s, r, { userId: o = ((p) => (p = game.user) == null ? void 0 : p.id)(), userName: h = ((y) => (y = game.user) == null ? void 0 : y.name)() } = {}) {
    var R, V;
    const S = D(s);
    if (!S) return !1;
    const k = Q(S.boardLayout), P = Q(r);
    if (o !== ((R = game.user) == null ? void 0 : R.id))
      for (const X of S.timeline)
        G(X) || (k.cards[X.id] ? P.cards[X.id] = k.cards[X.id] : delete P.cards[X.id]);
    return S.boardLayout = Q({
      ...k,
      cards: P.cards
    }), await F(S, {
      render: !1,
      updateReason: "layout-published",
      userName: h
    }), se(s, { resetLayout: !0 }), (V = ui.notifications) == null || V.info(`${O}: Published shared board layout${h ? ` from ${h}` : ""}.`), !0;
  }
  function g(s, { reason: r = null, userName: o = null } = {}) {
    var h, p;
    (p = game.socket) == null || p.emit(ge, { type: "case-updated", caseId: s, reason: r, userName: o, userId: (h = game.user) == null ? void 0 : h.id });
  }
  function b(s) {
    var r, o, h, p, y, S;
    if (s) {
      if (s.type === "save-case-request") {
        if (!((r = game.user) != null && r.isGM) || !s.caseData) return;
        const k = (o = game.users) == null ? void 0 : o.get(s.userId), P = D(s.caseData.id);
        if (!(k != null && k.active) || k.isGM || !_t(s.caseData, P)) return;
        const R = J(s.caseData);
        R.visibility = P.visibility, R.boardLayout.connectorShape = P.boardLayout.connectorShape, C(R, P), Ct(R, P), F(R, { render: !1 }).then((V) => {
          var X;
          V && (se(V.id), (X = ui.notifications) == null || X.info(`${O}: Saved player board update from ${s.userName ?? "a player"}.`));
        }).catch((V) => {
          var X;
          console.error(`${O} | Could not save player board update`, V), (X = ui.notifications) == null || X.error(`${O}: Player board update could not be saved.`);
        });
        return;
      }
      if (s.type === "publish-layout-request") {
        if (!((h = game.user) != null && h.isGM) || !s.caseId || !s.boardLayout) return;
        const k = (p = game.users) == null ? void 0 : p.get(s.userId);
        if (!(k != null && k.active) || k.isGM) return;
        f(s.caseId, s.boardLayout, {
          userId: s.userId,
          userName: s.userName
        }).catch((P) => {
          var R;
          console.error(`${O} | Could not publish player layout`, P), (R = ui.notifications) == null || R.error(`${O}: Player layout could not be published.`);
        });
        return;
      }
      if (s.type === "case-updated" && s.caseId) {
        if (s.userId && s.userId === ((y = game.user) == null ? void 0 : y.id)) return;
        se(s.caseId, { resetLayout: s.reason === "layout-published" }), s.reason === "layout-published" && ((S = ui.notifications) == null || S.info(`${O}: ${s.userName ?? "Someone"} published a shared board layout.`));
        return;
      }
    }
  }
  const E = Et({
    LegacyApplication: t,
    moduleId: z,
    moduleTitle: O,
    singularLabel: le,
    getItemTitle: Fe,
    getCase: D,
    buildItemChoices: ne,
    parseItemElement: N,
    saveCase: F,
    deleteBoardItem: I,
    defaultBoardPosition: ie
  }), u = Mt({
    WorkstationWindow: n,
    moduleId: z,
    CSIBoardItemEditor: E,
    getCase: D,
    prepareBoardData: W,
    openCaseManager: e,
    canUserEditBoard: oe,
    publishSharedLayout: f,
    requestLayoutPublish: d,
    deleteBoardItem: I,
    saveCase: F,
    defaultBoardPosition: ie,
    getRectEdgeAnchor: ot,
    isFinitePoint: rt,
    clearBoardApp: (s) => {
      c.boards.delete(`${s.caseId}:${s.playerMode ? "player" : "gm"}`), c.playerBoard === s && (c.playerBoard = null);
    }
  });
  class v extends n {
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "csi-case-browser",
        title: "CSI Toolkit Case Files",
        template: `modules/${z}/templates/case-browser.hbs`,
        classes: ["csi-toolkit", "csi-case-browser"],
        width: 520,
        height: 620,
        resizable: !0
      });
    }
    async getData() {
      var o;
      return {
        cases: Object.values(w()).map((h) => J(h)).sort((h, p) => h.title.localeCompare(p.title)),
        isGM: (o = game.user) == null ? void 0 : o.isGM,
        canContribute: ce()
      };
    }
    activateListeners(r) {
      super.activateListeners(r), r.find("[data-action='open-board']").on("click", (o) => {
        var h;
        l(o.currentTarget.dataset.caseId, { playerMode: !((h = game.user) != null && h.isGM) });
      }), r.find("[data-action='open-manager']").on("click", () => e());
    }
    async close(r = {}) {
      return c.browser = null, super.close(r);
    }
  }
  class _ extends n {
    constructor(r = {}) {
      super(r), this.selectedCaseId = r.caseId ?? null;
    }
    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        id: "csi-case-manager",
        title: "CSI Toolkit Case Manager",
        template: `modules/${z}/templates/case-manager.hbs`,
        classes: ["csi-toolkit", "csi-case-manager"],
        width: 1180,
        height: 820,
        resizable: !0
      });
    }
    async getData() {
      var y;
      const r = w(), o = Object.values(r).map((S) => J(S)).sort((S, k) => S.title.localeCompare(k.title));
      !this.selectedCaseId && o.length && (this.selectedCaseId = o[0].id), this.selectedCaseId && !r[this.selectedCaseId] && (this.selectedCaseId = ((y = o[0]) == null ? void 0 : y.id) ?? null);
      const h = this.selectedCaseId ? J(r[this.selectedCaseId]) : null, p = h ? ne(h) : [];
      return {
        cases: o,
        selected: h,
        itemChoices: p,
        options: {
          caseStatuses: je,
          themes: Ke,
          connectorShapes: Je,
          evidenceTypes: Ee,
          evidenceStatuses: xe,
          suspectStatuses: Ae,
          connectionTypes: De,
          connectionStyles: $e,
          connectionColors: Be
        }
      };
    }
    activateListeners(r) {
      super.activateListeners(r), r.find("[data-action='select-case']").on("click", (o) => {
        this.selectedCaseId = o.currentTarget.dataset.caseId, this.render(!1);
      }), r.find("[data-action='new-case']").on("click", () => this._createNewCase()), r.find("[data-csi-case-form]").on("submit", (o) => this._saveSelectedCase(o)), r.find("[data-action='save-case']").on("click", (o) => this._saveSelectedCase(o)), r.find("[data-action='delete-case']").on("click", () => this._deleteSelectedCase()), r.find("[data-action='duplicate-case']").on("click", () => this._duplicateSelectedCase()), r.find("[data-action='open-board']").on("click", () => l(this.selectedCaseId)), r.find("[data-action='pick-image']").on("click", (o) => this._pickImage(o.currentTarget)), r.find("[data-action='export-case']").on("click", () => q(this.selectedCaseId)), r.find("[data-action='import-case']").on("click", () => {
        var o;
        return (o = this.element[0].querySelector("[data-csi-import-file]")) == null ? void 0 : o.click();
      }), r.find("[data-csi-import-file]").on("change", (o) => this._importFromFile(o.currentTarget));
    }
    _readCurrentCase() {
      const r = this.element[0].querySelector("[data-csi-case-form]");
      return r ? A(r, this.selectedCaseId) : D(this.selectedCaseId);
    }
    async _createNewCase() {
      const r = await Y({
        title: "New Investigation",
        subtitle: "Unfiled case",
        description: "Describe the incident, victim, premise, or central mystery.",
        visibility: "players"
      });
      this.selectedCaseId = r.id, this.render(!1);
    }
    async _saveSelectedCase(r) {
      var o, h;
      if (r.preventDefault(), !!this.selectedCaseId)
        try {
          const p = this._readCurrentCase();
          await F(p), this.selectedCaseId = p.id, (o = ui.notifications) == null || o.info(`${O}: Saved case "${p.title}".`), this.render(!1);
        } catch (p) {
          console.error(`${O} | Could not save case`, p), (h = ui.notifications) == null || h.error(`${O}: ${p.message}`);
        }
    }
    async _deleteSelectedCase() {
      if (!this.selectedCaseId) return;
      const r = D(this.selectedCaseId);
      !r || !await Ve({
        title: "Delete CSI Case",
        content: `<p>Delete <strong>${ze(r.title)}</strong>? This cannot be undone.</p>`,
        yes: () => !0,
        no: () => !1,
        defaultYes: !1
      }) || (await U(this.selectedCaseId), this.selectedCaseId = null, this.render(!1));
    }
    async _duplicateSelectedCase() {
      if (!this.selectedCaseId) return;
      const r = await $(this.selectedCaseId);
      r && (this.selectedCaseId = r.id, this.render(!1));
    }
    _pickImage(r) {
      var y, S, k;
      const o = (y = r.closest(".csi-image-field")) == null ? void 0 : y.querySelector("input");
      if (!o) return;
      const h = pe();
      if (!h) {
        (S = ui.notifications) == null || S.warn(`${O}: Foundry FilePicker is unavailable.`);
        return;
      }
      const p = new h({
        type: "image",
        current: o.value,
        callback: (P) => {
          o.value = P, o.dispatchEvent(new Event("change", { bubbles: !0 }));
        }
      });
      typeof p.browse == "function" ? p.browse() : (k = p.render) == null || k.call(p, !0);
    }
    async _importFromFile(r) {
      var h, p;
      const o = (h = r.files) == null ? void 0 : h[0];
      if (o)
        try {
          const y = await o.text(), S = await x(JSON.parse(y));
          this.selectedCaseId = S.id, this.render(!1);
        } catch (y) {
          console.error(`${O} | Import failed`, y), (p = ui.notifications) == null || p.error(`${O}: Import failed. ${y.message}`);
        } finally {
          r.value = "";
        }
    }
    async close(r = {}) {
      return c.manager = null, super.close(r);
    }
  }
  function A(s, r) {
    const o = new FormData(s), h = D(r) ?? J({ id: r }), p = J({
      id: r,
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
    return J(p);
  }
  function N(s, r) {
    var y;
    const o = (S) => {
      var k;
      return ((k = r.querySelector(`[name="${S}"]`)) == null ? void 0 : k.value) ?? "";
    }, h = "players", p = { id: r.dataset.itemId || K(), visibility: h };
    if (s === "evidence")
      return Pe({
        ...p,
        title: o("title"),
        type: o("type"),
        status: o("status"),
        description: o("description"),
        image: o("image"),
        notes: o("notes")
      });
    if (s === "suspects")
      return qe({
        ...p,
        name: o("name"),
        alias: o("alias"),
        status: o("status"),
        motive: o("motive"),
        alibi: o("alibi"),
        image: o("image"),
        notes: o("notes")
      });
    if (s === "locations")
      return Oe({
        ...p,
        name: o("name"),
        sceneId: o("sceneId"),
        image: o("image"),
        description: o("description"),
        notes: o("notes")
      });
    if (s === "timeline") {
      const { timing: S, error: k } = dt(o);
      if (k) {
        (y = ui.notifications) == null || y.warn(k);
        const P = r.querySelector("[data-csi-time-details]");
        return P && (P.open = !0), null;
      }
      return Ne({
        ...p,
        time: o("time") || (o("timeEntry") === "clock" && o("timeClock") ? `Day ${o("timeDay")} · ${o("timeClock")}` : ""),
        title: o("title"),
        description: o("description"),
        timing: S,
        reliability: Ie(o("reliability")),
        linkedItemIds: o("linkedItemIds").split(",").map((P) => P.trim()).filter(Boolean)
      });
    }
    return _e({
      id: p.id,
      visibility: h,
      fromId: o("fromId"),
      toId: o("toId"),
      label: o("label"),
      type: o("type"),
      style: o("style"),
      color: o("color")
    });
  }
  function W(s, { playerMode: r = !1, layoutOverride: o = null, timelineView: h = !1 } = {}) {
    var V, X;
    const p = D(s);
    if (!p) return { isMissing: !0, playerMode: r, isGM: (V = game.user) == null ? void 0 : V.isGM };
    const y = re(p);
    o && (y.boardLayout = Q({
      ...y.boardLayout,
      view: o.view,
      cards: o.cards
    }));
    const S = (H) => {
      var ae;
      return h && !((ae = game.user) != null && ae.isGM) ? H.filter(G) : H;
    };
    for (const H of ["evidence", "suspects", "locations", "timeline", "connections"])
      y[H] = S(y[H]);
    const k = Z(y), P = new Map(k.map((H) => [H.id, H])), R = y.connections.map((H) => {
      const ae = P.get(H.fromId), me = P.get(H.toId), Ce = H.label || be(H.type), He = Array.from(Ce);
      return {
        ...H,
        fromLabel: (ae == null ? void 0 : ae.label) ?? H.fromId,
        toLabel: (me == null ? void 0 : me.label) ?? H.toId,
        relationshipLabel: Ce,
        shortLabel: He.length > 38 ? `${He.slice(0, 37).join("")}…` : Ce,
        typeClass: `csi-connection--${H.type}`,
        styleClass: `csi-connection-line--${H.style}`,
        colorClass: `csi-connection-color--${H.color}`,
        hasVisibleEnds: !!(ae && me)
      };
    }).filter((H) => H.hasVisibleEnds);
    return {
      case: y,
      cards: k,
      connections: R,
      boardSize: { width: ht, height: ft },
      viewStyle: `transform: translate(${y.boardLayout.view.x}px, ${y.boardLayout.view.y}px) scale(${y.boardLayout.view.scale});`,
      zoomPercent: Math.round(y.boardLayout.view.scale * 100),
      themeClass: `csi-theme-${y.boardLayout.theme}`,
      isCorkboard: y.boardLayout.theme === "noir",
      isFantasy: y.boardLayout.theme === "fantasy",
      usesThread: ["noir", "fantasy"].includes(y.boardLayout.theme),
      playerMode: r,
      isGM: (X = game.user) == null ? void 0 : X.isGM,
      canEditBoard: oe(p),
      addCollections: Qe.map((H) => ({
        id: H,
        label: be(le(H))
      })),
      counts: {
        evidence: y.evidence.length,
        suspects: y.suspects.length,
        locations: y.locations.length,
        timeline: y.timeline.length,
        connections: R.length
      }
    };
  }
  function Z(s) {
    const r = Q(s.boardLayout), o = [];
    for (const h of s.evidence) o.push(ee(h, "evidence", "Evidence", h.title, r, o.length));
    for (const h of s.suspects) o.push(ee(h, "suspects", "Suspect", h.name, r, o.length));
    for (const h of s.locations) o.push(ee(h, "locations", "Location", h.name, r, o.length));
    for (const h of s.timeline) o.push(ee(h, "timeline", "Timeline", h.title, r, o.length));
    return o;
  }
  function ee(s, r, o, h, p, y) {
    const S = p.cards[s.id] ?? ie(y);
    return {
      ...s,
      collection: r,
      kind: r === "suspects" ? "suspect" : r === "locations" ? "location" : r === "timeline" ? "timeline" : "evidence",
      kindLabel: o,
      fantasyFastener: p.theme === "fantasy" ? fe(String(s.id)) : null,
      label: h,
      x: Number(S.x) || 0,
      y: Number(S.y) || 0,
      layer: "public",
      style: `left: ${Number(S.x) || 0}px; top: ${Number(S.y) || 0}px;`
    };
  }
  function fe(s) {
    let r = 0;
    for (const h of s) r = Math.imul(r, 31) + h.codePointAt(0);
    const o = (r >>> 0) % 100;
    return o < 55 ? "pin" : o < 75 ? "nail" : o < 90 ? "seal" : o < 95 ? "iron-dagger" : "brass-dagger";
  }
  function ie(s) {
    return {
      x: 80 + s % 5 * 300,
      y: 90 + Math.floor(s / 5) * 330
    };
  }
  function ne(s, r = !1) {
    const o = [], h = (p, y, S) => {
      for (const k of p)
        (!r || G(k)) && o.push({ id: k.id, label: `${y}: ${k[S]}` });
    };
    return h(s.evidence, "Evidence", "title"), h(s.suspects, "Suspect", "name"), h(s.locations, "Location", "name"), h(s.timeline, "Timeline", "title"), o;
  }
  function se(s, { resetLayout: r = !1 } = {}) {
    var o;
    (o = c.manager) != null && o.rendered && c.manager.render(!0);
    for (const [h, p] of c.boards.entries())
      r && h.startsWith(`${s}:`) && (p._localLayout = null), h.startsWith(`${s}:`) && p.rendered && p.render(!0);
  }
  function oe(s) {
    return !!(typeof s == "string" ? D(s) : s);
  }
  function ce() {
    return !0;
  }
  function te(s) {
    for (const [r, o] of c.boards.entries())
      r.startsWith(`${s}:`) && o.close();
  }
  function re(s) {
    return foundry.utils.deepClone ? foundry.utils.deepClone(s) : JSON.parse(JSON.stringify(s));
  }
  function pe() {
    var r, o, h, p, y, S;
    const s = globalThis.foundry ?? foundry;
    return (typeof FilePicker < "u" ? FilePicker : null) ?? globalThis.FilePicker ?? ((o = (r = s == null ? void 0 : s.applications) == null ? void 0 : r.apps) == null ? void 0 : o.FilePicker) ?? ((p = (h = s == null ? void 0 : s.applications) == null ? void 0 : h.api) == null ? void 0 : p.FilePicker) ?? ((S = (y = s == null ? void 0 : s.appv1) == null ? void 0 : y.api) == null ? void 0 : S.FilePicker);
  }
  function le(s) {
    return s === "suspects" ? "suspect" : s === "locations" ? "location" : s === "timeline" ? "timeline item" : s === "connections" ? "connection" : "evidence";
  }
  function Fe(s, r) {
    return r === "connections" ? s.label || `${s.fromId} -> ${s.toId}` : r === "suspects" || r === "locations" ? s.name : s.title;
  }
  function ot(s, r) {
    const o = r.centerX - s.centerX, h = r.centerY - s.centerY;
    if (!o && !h) return { x: Math.round(s.centerX), y: Math.round(s.centerY) };
    const p = o === 0 ? Number.POSITIVE_INFINITY : Math.abs(s.width / 2 / o), y = h === 0 ? Number.POSITIVE_INFINITY : Math.abs(s.height / 2 / h), S = Math.min(p, y);
    return !Number.isFinite(S) || S <= 0 ? { x: Math.round(s.centerX), y: Math.round(s.centerY) } : {
      x: Math.round(s.centerX + o * S),
      y: Math.round(s.centerY + h * S)
    };
  }
  function rt(s) {
    return Number.isFinite(s == null ? void 0 : s.x) && Number.isFinite(s == null ? void 0 : s.y);
  }
  function Ve(s, r = "database") {
    var h, p, y, S;
    const o = (typeof Dialog < "u" ? Dialog : null) ?? globalThis.Dialog ?? ((p = (h = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : h.api) == null ? void 0 : p.Dialog);
    if (o != null && o.confirm) {
      const k = ["dialog", "csi-toolkit", "csi-native-dialog"];
      return r === "noir" ? k.push("csi-detective-dialog") : r === "fantasy" ? k.push("csi-fantasy-dialog") : k.push("csi-database-dialog"), o.confirm({
        ...s,
        options: { classes: k, height: "auto" }
      });
    }
    return Promise.resolve((S = globalThis.confirm) == null ? void 0 : S.call(globalThis, ((y = s.content) == null ? void 0 : y.replace(/<[^>]+>/g, "")) ?? s.title));
  }
})();
