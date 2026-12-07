var st = Object.defineProperty;
var ot = (t, n, c) => n in t ? st(t, n, { enumerable: !0, configurable: !0, writable: !0, value: c }) : t[n] = c;
var T = (t, n, c) => ot(t, typeof n != "symbol" ? n + "" : n, c);
const ve = ["unknown", "exact", "approximate"], ze = ["confirmed", "unverified", "disputed"], Re = "Case minutes";
function ye(t) {
  if (typeof t != "number" && (typeof t != "string" || !t.trim())) return null;
  const n = Number(t);
  return Number.isFinite(n) && Math.abs(n) <= 1e12 ? n : null;
}
function Se(t) {
  const n = ve.includes(t == null ? void 0 : t.precision) ? t.precision : "unknown", c = n === "unknown" ? null : ye(t == null ? void 0 : t.start), a = ye(t == null ? void 0 : t.end);
  return {
    precision: n,
    domain: typeof (t == null ? void 0 : t.domain) == "string" && t.domain.trim() ? t.domain.trim().slice(0, 100) : Re,
    start: c,
    end: c !== null && a !== null && a >= c ? a : null
  };
}
function Ye(t) {
  if (t == null) return !0;
  if (!ve.includes(t.precision)) return !1;
  const n = (a) => a != null && a !== "", c = Se(t);
  return (!n(t.start) || c.start !== null) && (!n(t.end) || c.end !== null);
}
function be(t) {
  return ze.includes(t) ? t : "";
}
function rt(t, n) {
  if (!/^[+-]?\d+$/.test(t.trim()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(n)) return null;
  const [c, a] = n.split(":").map(Number);
  return ye(Number(t) * 1440 + c * 60 + a);
}
function at(t) {
  const n = {
    precision: t("precision"),
    domain: t("timeDomain"),
    start: t("timeStart"),
    end: t("timeEnd")
  };
  if (t("timeEntry") === "clock") {
    for (const [c, a, m] of [["start", "timeDay", "timeClock"], ["end", "timeEndDay", "timeEndClock"]]) {
      const C = t(a), _ = t(m);
      if (n[c] = C || _ ? rt(C, _) : "", n[c] === null) return { error: "Enter an explicit day and a valid 24-hour time for each clock entry." };
    }
    n.domain = Re;
  }
  return Ye(n) ? { timing: Se(n) } : { error: "Use exact or approximate timing for coordinates. Enter a finite start and an optional end at or after the start." };
}
function We(t) {
  return t.start === null ? "" : `${t.end === null ? String(t.start) : `${t.start}–${t.end}`} min · ${t.domain}`;
}
const Ge = ["open", "cold", "solved", "classified"], oe = ["gm", "players"], Xe = ["database", "noir", "fantasy"], Le = ["physical", "digital", "biological", "magical", "weapon", "document", "testimony", "other"], Te = ["unknown", "relevant", "red_herring", "confirmed"], Me = ["unknown", "cleared", "person_of_interest", "prime_suspect", "arrested", "dead"], ke = ["link", "supports", "contradicts", "location", "timeline", "identity"], Ee = ["solid", "dashed", "dotted"], xe = ["cyan", "green", "red", "amber", "violet", "orange", "white"], Ue = ["evidence", "suspects", "locations", "timeline", "connections"], je = ["evidence", "suspects", "locations", "timeline", "connections"], Fe = 220, ct = 246, lt = 5200, dt = 3600, _e = 0.05, Ce = 1.8;
function K(t = {}, { forceNewId: n = !1 } = {}) {
  return {
    id: n ? j() : t.id || j(),
    title: String(t.title || "Untitled Case"),
    subtitle: String(t.subtitle || ""),
    status: U(t.status, Ge, "open"),
    description: String(t.description || ""),
    image: String(t.image || ""),
    visibility: U(t.visibility, oe, "players"),
    evidence: ae(t.evidence, Ae),
    suspects: ae(t.suspects, De),
    locations: ae(t.locations, $e),
    timeline: ae(t.timeline, Be),
    connections: ae(t.connections, pe),
    boardLayout: Q(t.boardLayout)
  };
}
function Ae(t = {}) {
  return {
    id: t.id || j(),
    title: String(t.title || "Untitled Evidence"),
    type: U(t.type, Le, "other"),
    description: String(t.description || ""),
    image: String(t.image || ""),
    status: U(t.status, Te, "unknown"),
    visibility: U(t.visibility, oe, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function De(t = {}) {
  return {
    id: t.id || j(),
    name: String(t.name || "Unknown Suspect"),
    alias: String(t.alias || ""),
    image: String(t.image || ""),
    motive: String(t.motive || ""),
    alibi: String(t.alibi || ""),
    status: U(t.status, Me, "unknown"),
    visibility: U(t.visibility, oe, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function $e(t = {}) {
  return {
    id: t.id || j(),
    name: String(t.name || "Unknown Location"),
    sceneId: String(t.sceneId || ""),
    image: String(t.image || ""),
    description: String(t.description || ""),
    visibility: U(t.visibility, oe, "players"),
    hidden: !!t.hidden,
    notes: String(t.notes || "")
  };
}
function Be(t = {}) {
  return {
    id: t.id || j(),
    time: String(t.time || ""),
    title: String(t.title || "Timeline Event"),
    description: String(t.description || ""),
    linkedItemIds: Array.isArray(t.linkedItemIds) ? t.linkedItemIds.map(String) : [],
    ...t.timing ? { timing: Se(t.timing) } : {},
    ...be(t.reliability) ? { reliability: be(t.reliability) } : {},
    visibility: U(t.visibility, oe, "players"),
    hidden: !!t.hidden
  };
}
function pe(t = {}) {
  return {
    id: t.id || j(),
    fromId: String(t.fromId || ""),
    toId: String(t.toId || ""),
    label: String(t.label || ""),
    type: U(t.type, ke, "link"),
    style: U(t.style, Ee, "solid"),
    color: U(t.color, xe, ht(t.type)),
    visibility: U(t.visibility, oe, "players")
  };
}
function Q(t = {}) {
  var n, c, a;
  return {
    theme: U(t.theme, Xe, "database"),
    view: {
      x: Number((n = t.view) == null ? void 0 : n.x) || 0,
      y: Number((c = t.view) == null ? void 0 : c.y) || 0,
      scale: ce(Number((a = t.view) == null ? void 0 : a.scale) || 1, _e, Ce)
    },
    cards: Object.fromEntries(Object.entries(t.cards ?? {}).map(([m, C]) => [m, {
      x: Number(C == null ? void 0 : C.x) || 0,
      y: Number(C == null ? void 0 : C.y) || 0
    }]))
  };
}
function ut(t, n = "players", c = j()) {
  return t === "evidence" ? Ae({ id: c, visibility: n }) : t === "suspects" ? De({ id: c, visibility: n }) : t === "locations" ? $e({ id: c, visibility: n }) : t === "timeline" ? Be({ id: c, visibility: n }) : pe({ id: c, visibility: n });
}
function ae(t, n) {
  return Array.isArray(t) ? t.map((c) => n(c)) : [];
}
function U(t, n, c) {
  return n.includes(t) ? t : c;
}
function j() {
  var t;
  return foundry.utils.randomID ? foundry.utils.randomID() : ((t = crypto.randomUUID) == null ? void 0 : t.call(crypto)) ?? Math.random().toString(36).slice(2, 12);
}
function ht(t) {
  return t === "supports" ? "green" : t === "contradicts" ? "red" : t === "location" ? "amber" : t === "timeline" ? "violet" : t === "identity" ? "orange" : "cyan";
}
function ce(t, n, c) {
  return Math.min(c, Math.max(n, t));
}
const z = "csi-toolkit", O = "CSI Toolkit", ue = `module.${z}`, Ke = `modules/${z}/templates/board-inspector.hbs`, Je = `modules/${z}/templates/timeline-content.hbs`, ft = [
  Ke,
  Je,
  `modules/${z}/templates/timeline-workspace.hbs`,
  `modules/${z}/templates/timeline-event.hbs`,
  `modules/${z}/templates/case-manager.hbs`,
  `modules/${z}/templates/case-browser.hbs`,
  `modules/${z}/templates/case-board.hbs`,
  `modules/${z}/templates/item-card.hbs`,
  `modules/${z}/templates/board-item-editor.hbs`
];
function Y(t) {
  return t.visibility !== "gm" && !t.hidden;
}
function pt(t, n, c, a) {
  const m = t.flatMap((A, N) => a || Y(A) ? [N] : []), C = m.findIndex((A) => t[A].id === n), _ = c === "up" ? -1 : c === "down" ? 1 : 0, S = m[C + _];
  if (C < 0 || !_ || S === void 0) return !1;
  const $ = m[C];
  return [t[$], t[S]] = [t[S], t[$]], !0;
}
function Ze(t) {
  return new Set(["evidence", "suspects", "locations", "timeline"].flatMap((n) => t[n].filter((c) => !Y(c)).map((c) => c.id)));
}
function we(t, n) {
  return n.has(t.fromId) || n.has(t.toId);
}
function mt(t) {
  const n = new Set(t.timeline.filter((a) => !Y(a)).map((a) => a.id)), c = Ze(t);
  t.timeline = t.timeline.filter(Y);
  for (const a of t.timeline) a.linkedItemIds = a.linkedItemIds.filter((m) => !c.has(m));
  t.connections = t.connections.filter((a) => !we(a, n));
  for (const a of n) delete t.boardLayout.cards[a];
}
function gt(t, n) {
  if (!n || !Array.isArray(t.timeline)) return !1;
  const c = new Set(n.timeline.filter((a) => !Y(a)).map((a) => a.id));
  return t.timeline.every((a) => a && !c.has(a.id) && Y(a) && Ye(a.timing));
}
function yt(t, n) {
  var N;
  const c = n.timeline.filter((L) => !Y(L)), a = new Set(c.map((L) => L.id)), m = Ze(n), C = new Map(n.timeline.map((L) => [L.id, L]));
  for (const L of t.timeline) {
    const R = ((N = C.get(L.id)) == null ? void 0 : N.linkedItemIds.filter((G) => m.has(G))) ?? [];
    L.linkedItemIds = [...L.linkedItemIds.filter((G) => !m.has(G)), ...R];
  }
  n.timeline.forEach((L, R) => {
    a.has(L.id) && (t.timeline.splice(R, 0, L), n.boardLayout.cards[L.id] ? t.boardLayout.cards[L.id] = n.boardLayout.cards[L.id] : delete t.boardLayout.cards[L.id]);
  });
  const _ = new Set(["evidence", "suspects", "locations", "timeline"].flatMap((L) => t[L].map((R) => R.id))), S = new Set(["evidence", "suspects", "locations", "timeline"].flatMap((L) => n[L].map((R) => R.id)).filter((L) => !_.has(L)));
  for (const L of t.timeline)
    L.linkedItemIds = L.linkedItemIds.filter((R) => !S.has(R));
  const $ = n.connections.filter((L) => we(L, a)), A = new Set($.map((L) => L.id));
  t.connections = t.connections.filter((L) => !A.has(L.id) && !we(L, a)), t.connections.push(...$.filter((L) => _.has(L.fromId) && _.has(L.toId)));
}
const he = /* @__PURE__ */ new Map();
function bt(t, n, c) {
  const a = (m) => "csi-toolkit.timeline-note:" + JSON.stringify([t, n, c, m]);
  return {
    visibility: "Private to you on this browser",
    read(m) {
      const C = a(m);
      if (he.has(C)) return { value: he.get(C), saved: !1 };
      try {
        return { value: localStorage.getItem(C) ?? "", saved: !0 };
      } catch {
        return { value: "", saved: !1 };
      }
    },
    write(m, C) {
      const _ = a(m);
      try {
        return C ? localStorage.setItem(_, C) : localStorage.removeItem(_), he.delete(_), !0;
      } catch {
        return he.set(_, C), !1;
      }
    }
  };
}
function _t(t, n, c, a) {
  return a ? Math.max(0, Math.min(a - 1, Math.round((t - n) / Math.max(1, c)))) : -1;
}
function Ct(t, n, c) {
  const a = n.trim().toLocaleLowerCase();
  return t.filter((m) => m.title.toLocaleLowerCase().includes(a) && (!c || (m.reliability || "unspecified") === c));
}
class wt {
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
    var m, C;
    this.unmount(), this.options = n, this.listeners = new AbortController();
    const { signal: c } = this.listeners, { root: a } = n;
    this.viewport = a.querySelector("[data-timeline-viewport]"), this.world = a.querySelector("[data-timeline-world]"), this.note = a.querySelector("[data-timeline-note]"), this.text("[data-timeline-note-visibility]", n.notes.visibility), this.bindFilters(c), this.viewport.addEventListener("scroll", () => this.updateFromScroll(), { passive: !0, signal: c }), this.viewport.addEventListener("wheel", (_) => {
      if (_.ctrlKey || !_.deltaY || Math.abs(_.deltaX) >= Math.abs(_.deltaY)) return;
      const S = _.deltaMode === 1 ? 16 : _.deltaMode === 2 ? this.viewport.clientWidth : 1;
      this.viewport.scrollLeft += _.deltaY * S, _.preventDefault();
    }, { passive: !1, signal: c }), this.viewport.addEventListener("keydown", (_) => {
      var A;
      const S = _.target.closest("[data-timeline-event-id]");
      if (_.target !== this.viewport && !S) return;
      const $ = {
        ArrowLeft: this.active - 1,
        ArrowRight: this.active + 1,
        Home: 0,
        End: this.events.length - 1
      };
      Object.hasOwn($, _.key) && (_.preventDefault(), this.goTo($[_.key], "scroll"), S && ((A = this.buttons[this.active]) == null || A.focus({ preventScroll: !0 })));
    }, { signal: c }), this.world.addEventListener("click", (_) => {
      const S = _.target.closest("[data-timeline-event-id]");
      S && this.goTo(this.buttons.indexOf(S), "inspect");
    }, { signal: c }), (m = a.querySelector("[data-timeline-previous]")) == null || m.addEventListener("click", () => this.goTo(this.active - 1, "scroll"), { signal: c }), (C = a.querySelector("[data-timeline-next]")) == null || C.addEventListener("click", () => this.goTo(this.active + 1, "scroll"), { signal: c }), this.note.addEventListener("input", () => {
      const _ = this.events[this.active];
      if (!_) return;
      const S = n.notes.write(_.id, this.note.value);
      this.text("[data-timeline-note-status]", S ? "Saved" : "Could not save your note on this browser.");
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
    var C;
    const { root: c } = this.options, a = c.querySelector("[data-timeline-search]"), m = c.querySelector("[data-timeline-reliability]");
    if (!a || !m) {
      this.query = this.reliability = "";
      return;
    }
    a.value = this.query, m.value = this.reliability, a.addEventListener("input", () => {
      this.query = a.value, this.rebuild();
    }, { signal: n }), m.addEventListener("change", () => {
      this.reliability = m.value, this.rebuild();
    }, { signal: n }), (C = c.querySelector("[data-timeline-clear]")) == null || C.addEventListener("click", () => {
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
    var S, $;
    const { root: a, events: m, render: C } = this.options;
    this.events = Ct(m, this.query, this.reliability), this.world.innerHTML = C({ events: this.events }), this.world.hidden = this.events.length === 0, this.slots = Array.from(this.world.querySelectorAll(".csi-timeline-slot")), this.buttons = Array.from(this.world.querySelectorAll("[data-timeline-event-id]"));
    const _ = a.querySelector("[data-timeline-clear]");
    _ && (_.hidden = !this.query && !this.reliability), a.querySelector("[data-timeline-empty]").hidden = this.events.length > 0, this.text("[data-timeline-empty-text]", m.length ? "No events match these filters." : "No timeline events have been recorded."), ($ = (S = a.closest(".csi-board-shell")) == null ? void 0 : S.querySelector("[data-timeline-count]")) == null || $.replaceChildren(
      this.events.length + (this.events.length === 1 ? " event" : " events")
    ), this.active = -1, this.goTo(this.events.findIndex((A) => A.id === n), "scroll", !0);
  }
  goTo(n, c, a = !1) {
    n = this.events.length ? Math.max(0, Math.min(this.events.length - 1, n)) : -1, this.setActive(n, c, a), this.centerActive();
  }
  setActive(n, c, a = !1) {
    var _;
    const m = this.active;
    if (m !== n || a) {
      this.active = n;
      for (const S of [m, n]) {
        const $ = this.buttons[S];
        $ && ($.setAttribute("aria-pressed", String(S === n)), $.tabIndex = S === n ? 0 : -1);
      }
      this.showNote();
    }
    const C = this.events[n];
    C && (m !== n || a || c !== "scroll") && ((_ = this.options) == null || _.select(C.id, c));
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
    const a = this.slotCenter(n), m = c ? this.slotCenter(c) - a : 1, C = this.viewport.scrollLeft + this.viewport.clientWidth / 2;
    this.setActive(_t(C, a, m, this.slots.length), "scroll");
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
function It(t) {
  return { ...t, time: t.time || (t.timing ? We(t.timing) : "") };
}
const Ie = "enableTimelineView", Qe = "toggleTimelineFilterBar";
function vt(t) {
  game.settings.register(z, "cases", {
    name: "CSI Toolkit Cases",
    hint: "Stores all investigation cases for this world.",
    scope: "world",
    config: !1,
    type: Object,
    default: {}
  }), game.settings.register(z, Ie, {
    name: "Enable Timeline View",
    hint: "Show the dedicated Timeline view in the case window. Timeline cards and the Case File on the Board remain available.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !0,
    onChange: t
  }), game.settings.register(z, Qe, {
    name: "Toggle Filter Bar",
    hint: "Show event search and the reliability filter in the dedicated Timeline view.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !1,
    onChange: t
  });
}
function St(t) {
  const {
    WorkstationWindow: n,
    moduleId: c,
    CSIBoardItemEditor: a,
    getCase: m,
    prepareBoardData: C,
    openCaseManager: _,
    canUserEditBoard: S,
    publishSharedLayout: $,
    requestLayoutPublish: A,
    deleteBoardItem: N,
    saveCase: L,
    defaultBoardPosition: R,
    getRectEdgeAnchor: G,
    isFinitePoint: I,
    clearBoardApp: D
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
      T(this, "_connectionFrame", null);
      T(this, "_dragMoved", !1);
      T(this, "_caseView", "board");
      T(this, "_timeline", new wt());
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
      const e = game.settings.get(c, Ie);
      !e && this._caseView === "timeline" && (this._caseView = "board");
      const i = this._caseView === "timeline", l = C(this.caseId, { playerMode: this.playerMode, layoutOverride: this._localLayout, timelineView: i });
      this._boardData = l;
      const h = this._getInspectorData();
      return this._selectedCardId && !h.card && (this._selectedCardId = null, this._inspectorOpen = !1), this._pendingConnection && !((f = l.cards) != null && f.some((b) => b.id === this._pendingConnection.fromId)) && (this._pendingConnection = null), this._selectedConnectionId && !((g = l.connections) != null && g.some((b) => b.id === this._selectedConnectionId)) && (this._selectedConnectionId = null), {
        ...l,
        inspector: h,
        isTimelineView: i,
        timelineEnabled: e,
        showTimelineFilterBar: i && game.settings.get(c, Qe),
        dossierId: `${this.id}-dossier`,
        inspectorId: `${this.id}-inspector`,
        anchorId: `${this.id}-anchor`
      };
    }
    activateListeners(e) {
      var g, b, E;
      super.activateListeners(e), e.off(".csiBoard"), this._timeline.unmount(), e.find("[data-action='open-manager']").on("click", () => _()), e.find("[data-action='refresh-board']").on("click", () => this._caseView === "timeline" ? this.render(!0) : this._reloadSharedBoard()), e.find("[data-action='publish-layout']").on("click", () => this._publishLayout()), e.find("[data-action='zoom-in']").on("click", () => this._zoomBy(0.1)), e.find("[data-action='zoom-out']").on("click", () => this._zoomBy(-0.1)), e.find("[data-action='fit-board']").on("click", () => this._fitBoard()), e.find("[data-csi-case-view]").on("click", (d) => this._switchCaseView(d.currentTarget.dataset.csiCaseView)), e.find("[data-action='cancel-connection']").on("click", () => this._cancelConnection(e[0])), e.on("click.csiBoard", "[data-action='locate-card']", (d) => this._locateCard(d.currentTarget.dataset.itemId)), e.on("click.csiBoard", "[data-action='locate-on-board']", (d) => {
        this._switchCaseView("board", d.currentTarget.dataset.itemId);
      }), e.on("click.csiBoard", "[data-action='view-scene']", (d) => {
        var w;
        return (w = this._getViewableScene(d.currentTarget.dataset.sceneId)) == null ? void 0 : w.view();
      }), e.find("[data-action='context-add-board-item']").on("click", (d) => this._addBoardItemFromContext(d)), e.on("click.csiBoard", "[data-action='edit-card']", (d) => this._editCard(d.currentTarget.dataset.collection, d.currentTarget.dataset.itemId)), e.on("click.csiBoard", "[data-action='delete-board-item']", (d) => this._deleteBoardItem(d.currentTarget.dataset.collection, d.currentTarget.dataset.itemId)), e.on("click.csiBoard", "[data-action='move-timeline-item']", (d) => this._moveTimelineItem(d.currentTarget.dataset.itemId, d.currentTarget.dataset.direction)), e.find("[data-csi-connection-hit]").on("dblclick", (d) => this._editCard("connections", d.currentTarget.dataset.connectionId)), e.find("[data-csi-connection-hit]").on("click", (d) => this._selectConnection(d.currentTarget.dataset.connectionId)), e.find("[data-csi-connection-hit][tabindex]").on("keydown", (d) => {
        if (d.key !== "Enter" && d.key !== " ") return;
        d.preventDefault();
        const w = d.currentTarget.dataset.connectionId;
        this._selectConnection(w), this._editCard("connections", w);
      }), e.on("click.csiBoard", "[data-action='start-connection']", (d) => this._startConnection(d)), e.find("[data-csi-dim-kind]").on("change", (d) => this._toggleDimKind(d.currentTarget)), e.on("click.csiBoard", "[data-csi-card-art]", (d) => this._viewCardArt(d)), e.find("[data-action='toggle-dossier'], [data-action='toggle-inspector']").on("click", (d) => {
        var X;
        const w = d.currentTarget, M = w.dataset.action === "toggle-dossier" ? "dossier" : "inspector", B = M === "dossier" ? "_dossierOpen" : "_inspectorOpen";
        this[B] = e[0].querySelector(`[data-csi-${M}]`).hidden, this._preferredPanel = M, this._syncPanels(e[0]), !this[B] && w.closest("aside") && ((X = e.find(`.csi-board-actions [data-action='toggle-${M}']`)[0]) == null || X.focus());
      }), e.find("[data-action='open-add-menu']").on("click", (d) => this._caseView === "timeline" ? this._addBoardItem("timeline") : this._openAddMenu(d)), e.on("keydown.csiBoard", (d) => {
        var M;
        if (d.key !== "Escape") return;
        const w = e[0].querySelector("[data-csi-context-menu]:not([hidden])");
        !w && !this._pendingConnection && !this._selectedConnectionId || (d.preventDefault(), d.stopPropagation(), w != null && w.contains(document.activeElement) && ((M = e.find("[data-action='open-add-menu']")[0]) == null || M.focus()), this._hideContextMenu(), this._pendingConnection && this._cancelConnection(e[0]), this._selectConnection(null));
      });
      const i = e[0].querySelector("[data-csi-board-viewport]"), l = e[0].querySelector("[data-csi-timeline-workspace]"), h = e[0].querySelector(".csi-board-layout");
      if ((g = this._panelObserver) == null || g.disconnect(), h) {
        this._dossierOpen ?? (this._dossierOpen = h.clientWidth > 860), this._syncPanels(e[0]), this._panelObserver = new ResizeObserver(() => {
          this._syncPanels(e[0]), i && this._queueConnectionLineUpdate();
        }), this._panelObserver.observe(h);
        for (const d of e[0].querySelectorAll("[data-csi-dossier], [data-csi-inspector]")) {
          const w = d.id;
          d.scrollTop = this._panelScroll[w] ?? 0, d.addEventListener("scroll", () => {
            d.hidden || (this._panelScroll[w] = d.scrollTop);
          });
        }
        this._syncCardSelection(e[0]), this._selectConnection(this._selectedConnectionId, e[0]);
      }
      if (i) {
        for (const d of i.querySelectorAll("[data-csi-board-card]")) (b = this._panelObserver) == null || b.observe(d);
        i.addEventListener("wheel", (d) => this._onWheel(d), { passive: !1 }), i.addEventListener("mousedown", (d) => this._onViewportMouseDown(d)), i.addEventListener("contextmenu", (d) => this._openContextMenu(d));
      }
      if (l) {
        const { cards: d = [] } = this._boardData;
        this._timeline.mount({
          root: l,
          selectedId: this._selectedCardId,
          events: d.filter((w) => w.collection === "timeline").map(It),
          render: (w) => Handlebars.partials[Je](w),
          select: (w, M) => this._activateRecord(w, e[0], M === "inspect", M !== "scroll" && h.clientWidth > 860),
          notes: bt(game.world.id, game.user.id, this.caseId)
        });
      }
      e.find("[data-csi-board-card]").on("mousedown", (d) => this._onCardMouseDown(d)), e.find("[data-csi-board-card]").on("click", (d) => {
        !this._dragMoved && !d.target.closest("button:not([data-action='inspect-card'])") && this._activateCard(d.currentTarget), this._dragMoved = !1;
      }), e.find("[data-action='inspect-card']").on("focus", (d) => {
        d.currentTarget.matches(":focus-visible") && this._revealCard(d.currentTarget.closest("[data-csi-board-card]"));
      }), e.find(".csi-card-image").on("load", () => this._queueConnectionLineUpdate());
      const f = e[0].matches(".csi-board-shell") ? e[0] : e[0].querySelector(".csi-board-shell");
      f == null || f.addEventListener("error", (d) => {
        d.target instanceof HTMLImageElement && this._showImageFallback(d.target);
      }, !0);
      for (const d of e[0].querySelectorAll(":is([data-csi-card-art], .csi-inspector-art) img"))
        d.complete && !d.naturalWidth && this._showImageFallback(d);
      if (this._syncDimControls(), this._applyDimmedKinds(), i && this._queueConnectionLineUpdate(), this._locateAfterView) {
        const d = this._locateAfterView;
        this._locateAfterView = null, this._locateCard(d);
      } else this._focusAfterView && ((E = e[0].querySelector(`[data-csi-case-view="${this._focusAfterView}"]`)) == null || E.focus({ preventScroll: !0 }));
      this._focusAfterView = null;
    }
    _switchCaseView(e, i) {
      if (!(e !== "board" && e !== "timeline") && !(e === "timeline" && !game.settings.get(c, Ie))) {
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
      const h = (g = i.closest(".csi-inspector-record")) == null ? void 0 : g.querySelector("[data-csi-card-art]");
      h && (h.hidden = !0);
    }
    _getInspectorData() {
      var w, M;
      const { cards: e = [], connections: i = [], isGM: l, canEditBoard: h } = this._boardData, f = e.find((B) => B.id === this._selectedCardId);
      if (!f) return {};
      const g = i.filter((B) => B.fromId === f.id || B.toId === f.id).map((B) => ({
        ...B,
        otherId: B.fromId === f.id ? B.toId : B.fromId,
        otherLabel: B.fromId === f.id ? B.toLabel : B.fromLabel
      })), b = (w = f.linkedItemIds) == null ? void 0 : w.map((B) => e.find((X) => X.id === B)).filter(Boolean), E = this._caseView === "timeline", d = l || Y(f);
      return {
        card: f,
        links: g,
        isGM: l,
        canEditBoard: h,
        timelineView: E,
        linkedRecords: E ? b : [],
        linkedLabels: E ? [] : b == null ? void 0 : b.map((B) => B.label),
        timingSummary: d && f.timing ? We(f.timing) : "",
        timingPrecision: d ? (M = f.timing) == null ? void 0 : M.precision : "",
        reliability: d ? f.reliability : "",
        canReorder: h && E && f.collection === "timeline",
        canViewScene: !!this._getViewableScene(f.sceneId)
      };
    }
    _getViewableScene(e) {
      var l;
      const i = e ? (l = game.scenes) == null ? void 0 : l.get(e) : null;
      return i != null && i.visible ? i : null;
    }
    _syncPanels(e) {
      var h;
      const i = e.querySelector(".csi-board-layout"), l = i && i.clientWidth <= 860 && this._dossierOpen && this._inspectorOpen;
      for (const [f, g] of [["dossier", this._dossierOpen], ["inspector", this._inspectorOpen]]) {
        const b = !!(g && (!l || f === this._preferredPanel)), E = e.querySelector(`[data-csi-${f}]`);
        E && E.hidden === b && (E.hidden = !b, b && (E.scrollTop = this._panelScroll[E.id] ?? 0)), (h = e.querySelector(`.csi-board-actions [data-action="toggle-${f}"]`)) == null || h.setAttribute("aria-expanded", String(b));
      }
    }
    _syncCardSelection(e) {
      var l, h, f;
      for (const g of e.querySelectorAll("[data-csi-board-card]")) {
        const b = g.dataset.itemId === this._selectedCardId;
        g.classList.toggle("is-selected", b), g.classList.toggle("is-link-source", g.dataset.itemId === ((l = this._pendingConnection) == null ? void 0 : l.fromId)), (h = g.querySelector("[data-action='inspect-card']")) == null || h.setAttribute("aria-pressed", String(b));
      }
      const i = e.querySelector("[data-csi-link-instruction]");
      i && (i.hidden = !this._pendingConnection), (f = e.querySelector(".csi-matrix")) == null || f.classList.toggle("is-linking", !!this._pendingConnection);
    }
    _activateCard(e, { completeLink: i = !0 } = {}) {
      const l = e.closest(".csi-board-shell");
      e.dataset.itemId && l && this._activateRecord(e.dataset.itemId, l, i);
    }
    _activateRecord(e, i, l = !0, h = !0) {
      var b;
      if (!((b = this._boardData.cards) != null && b.some((E) => E.id === e))) return;
      if (l && this._pendingConnection) return this._completeConnection(e);
      const f = this._selectedCardId !== e;
      this._selectedCardId = e, h && (this._inspectorOpen = !0, this._preferredPanel = "inspector");
      const g = i.querySelector("[data-csi-inspector-content]");
      if (g && (this._syncPanels(i), this._syncCardSelection(i), f)) {
        g.innerHTML = Handlebars.partials[Ke](this._getInspectorData());
        const E = g.closest("aside");
        this._panelScroll[E.id] = E.scrollTop = 0;
        for (const d of g.querySelectorAll("img"))
          d.complete && !d.naturalWidth && this._showImageFallback(d);
      }
    }
    _locateCard(e) {
      var l, h;
      if (this._caseView === "timeline") {
        if (!((l = this._boardData.cards) != null && l.some((f) => f.id === e && f.collection === "timeline"))) return;
        this._timeline.locate(e);
        return;
      }
      const i = this._getBoardCardMap().get(e);
      i && (this._activateCard(i, { completeLink: !1 }), this._revealCard(i), (h = i.querySelector("[data-action='inspect-card']")) == null || h.focus({ preventScroll: !0 }));
    }
    _revealCard(e) {
      const i = e.closest("[data-csi-board-viewport]");
      if (!i) return;
      const { x: l, y: h, width: f, height: g, centerX: b, centerY: E } = this._getCardBoardRect(e), d = this._getLayout(), w = d.view, M = this._getVisibleViewport(i), B = w.x + l * w.scale, X = w.y + h * w.scale;
      B >= M.left && X >= 0 && B + f * w.scale <= M.left + M.width && X + g * w.scale <= i.clientHeight || (w.x = Math.round(M.left + M.width / 2 - b * w.scale), w.y = Math.round(i.clientHeight / 2 - E * w.scale), this._applyView(w), this._saveLayout(d));
    }
    _getVisibleViewport(e) {
      const i = e.closest(".csi-board-layout"), l = i == null ? void 0 : i.querySelector("aside:not([hidden])"), h = l && getComputedStyle(l).position === "absolute" ? l : null;
      return {
        left: h != null && h.hasAttribute("data-csi-dossier") ? h.offsetWidth : 0,
        width: e.clientWidth - ((h == null ? void 0 : h.offsetWidth) ?? 0)
      };
    }
    _onCardMouseDown(e) {
      if (this._dragMoved = !1, !S(this.caseId) || e.button !== 0 || e.target.closest("button")) return;
      const i = e.currentTarget, l = this._getView(), h = this._getLayout(), f = i.dataset.itemId, g = h.cards[f] ?? { x: Number(i.dataset.x) || 0, y: Number(i.dataset.y) || 0 };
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
      var d;
      const h = this._getLayout(), f = (d = this.element[0]) == null ? void 0 : d.querySelector("[data-csi-board-viewport]");
      if (!f || this._drag || this._pan) return;
      const g = this._getVisibleViewport(f);
      i ?? (i = g.left + g.width / 2), l ?? (l = f.clientHeight / 2);
      const { view: b } = h, E = ce(b.scale + e, _e, Ce);
      b.x = Math.round(i - (i - b.x) * E / b.scale), b.y = Math.round(l - (l - b.y) * E / b.scale), b.scale = E, this._applyView(h.view), this._saveLayout(h);
    }
    _fitBoard() {
      var h;
      const e = (h = this.element[0]) == null ? void 0 : h.querySelector("[data-csi-board-viewport]");
      if (!e || this._drag || this._pan) return;
      const i = Array.from(this._getBoardCardMap().values(), (f) => this._getCardBoardRect(f)), l = this._getLayout();
      if (i.length) {
        const f = this._getVisibleViewport(e), g = Math.min(...i.map((M) => M.x)), b = Math.min(...i.map((M) => M.y)), E = Math.max(...i.map((M) => M.x + M.width)) - g, d = Math.max(...i.map((M) => M.y + M.height)) - b, w = ce(Math.min((f.width - 40) / E, (e.clientHeight - 40) / d), _e, Ce);
        l.view = {
          x: Math.round(f.left + f.width / 2 - (g + E / 2) * w),
          y: Math.round(e.clientHeight / 2 - (b + d / 2) * w),
          scale: w
        };
      } else
        l.view = { x: 0, y: 0, scale: 1 };
      this._applyView(l.view), this._saveLayout(l);
    }
    _applyView(e) {
      var h, f;
      const i = (h = this.element[0]) == null ? void 0 : h.querySelector("[data-csi-board-canvas]");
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
      if (!S(this.caseId)) return;
      const e = this._getLayout();
      if ((i = game.user) != null && i.isGM) {
        await $(this.caseId, e);
        return;
      }
      await A(this.caseId, e);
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
      const l = this.element[0];
      if (!l) return;
      const h = i ?? this._getBoardCardMap(), f = e ?? Array.from(l.querySelectorAll("[data-csi-connection-group]")), g = /* @__PURE__ */ new Map();
      for (const { dataset: { fromId: b, toId: E } } of f)
        for (const d of [b, E])
          !g.has(d) && h.has(d) && g.set(d, this._getCardBoardRect(h.get(d)));
      for (const b of f) {
        const E = g.get(b.dataset.fromId), d = g.get(b.dataset.toId);
        if (!E || !d) continue;
        const w = G(E, d), M = G(d, E);
        if (!I(w) || !I(M)) continue;
        const B = Math.min(110, Math.hypot(M.x - w.x, M.y - w.y) * 0.42), X = (J, Z) => {
          const re = J.x - Z.centerX, le = J.y - Z.centerY;
          return Math.abs(re / Z.width) >= Math.abs(le / Z.height) ? { x: J.x + Math.sign(re) * B, y: J.y } : { x: J.x, y: J.y + Math.sign(le) * B };
        }, ee = X(w, E), ne = X(M, d), se = `M ${w.x} ${w.y} C ${ee.x} ${ee.y}, ${ne.x} ${ne.y}, ${M.x} ${M.y}`;
        for (const J of b.querySelectorAll("[data-csi-connection-line], [data-csi-connection-hit]"))
          J.setAttribute("d", se);
        const te = b.querySelector("[data-csi-connection-label]");
        te && (te.setAttribute("x", Math.round((w.x + 3 * ee.x + 3 * ne.x + M.x) / 8)), te.setAttribute("y", Math.round((w.y + 3 * ee.y + 3 * ne.y + M.y) / 8 - 7)));
      }
    }
    _queueConnectionLineUpdate() {
      this._connectionFrame === null && (this._connectionFrame = requestAnimationFrame(() => {
        this._connectionFrame = null, this._updateConnectionLines();
      }));
    }
    _getCardBoardRect(e) {
      const i = Number(e.dataset.x) || Number.parseFloat(e.style.left) || 0, l = Number(e.dataset.y) || Number.parseFloat(e.style.top) || 0, h = e.offsetWidth || Fe, f = e.offsetHeight || ct;
      return {
        x: i,
        y: l,
        width: h,
        height: f,
        centerX: i + h / 2,
        centerY: l + f / 2
      };
    }
    _editCard(e, i) {
      S(this.caseId) && new a(this.caseId, e, i).render(!0);
    }
    _viewCardArt(e) {
      var E, d, w, M;
      e.preventDefault(), e.stopPropagation();
      const i = (d = (E = e.currentTarget) == null ? void 0 : E.dataset) == null ? void 0 : d.imageSrc;
      if (!i) return;
      const l = e.currentTarget.closest("[data-csi-board-card]");
      if (l && this._pendingConnection) return this._activateCard(l);
      const h = e.currentTarget.dataset.imageTitle || ((M = (w = l == null ? void 0 : l.querySelector(".csi-card-body h3")) == null ? void 0 : w.textContent) == null ? void 0 : M.trim()) || "CSI Card Art", f = this.getImagePopoutClass();
      if (f) {
        new f(i, { title: h }).render(!0);
        return;
      }
      const g = this.getDialogClass();
      if (!g) return;
      const b = String(i).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
      new g({
        title: h,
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
      var i, l, h, f, g, b;
      const e = this._getFoundryGlobal();
      return (typeof ImagePopout < "u" ? ImagePopout : null) ?? globalThis.ImagePopout ?? ((l = (i = e == null ? void 0 : e.applications) == null ? void 0 : i.apps) == null ? void 0 : l.ImagePopout) ?? ((f = (h = e == null ? void 0 : e.applications) == null ? void 0 : h.api) == null ? void 0 : f.ImagePopout) ?? ((b = (g = e == null ? void 0 : e.appv1) == null ? void 0 : g.api) == null ? void 0 : b.ImagePopout);
    }
    getDialogClass() {
      var i, l, h, f, g, b;
      const e = this._getFoundryGlobal();
      return (typeof Dialog < "u" ? Dialog : null) ?? globalThis.Dialog ?? ((l = (i = e == null ? void 0 : e.applications) == null ? void 0 : i.apps) == null ? void 0 : l.Dialog) ?? ((f = (h = e == null ? void 0 : e.applications) == null ? void 0 : h.api) == null ? void 0 : f.Dialog) ?? ((b = (g = e == null ? void 0 : e.appv1) == null ? void 0 : g.api) == null ? void 0 : b.Dialog);
    }
    async _deleteBoardItem(e, i) {
      !S(this.caseId) || !Ue.includes(e) || !i || await N(this.caseId, e, i);
    }
    async _moveTimelineItem(e, i) {
      var h;
      if (!S(this.caseId) || !e) return;
      const l = m(this.caseId);
      !l || !pt(l.timeline, e, i, !!((h = game.user) != null && h.isGM)) || await L(l);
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
      S(this.caseId) && je.includes(e) && new a(this.caseId, e, null, { boardPosition: i }).render(!0);
    }
    _openContextMenu(e) {
      var l;
      if (!S(this.caseId) || e.target.closest("[data-csi-board-card], button, input, select, textarea")) return;
      const i = (l = this.element[0]) == null ? void 0 : l.querySelector("[data-csi-board-viewport]");
      i && (e.preventDefault(), e.stopPropagation(), this._showContextMenu(i, e.clientX, e.clientY));
    }
    _openAddMenu(e) {
      var h, f;
      if (!S(this.caseId)) return;
      const i = (h = this.element[0]) == null ? void 0 : h.querySelector("[data-csi-board-viewport]"), l = i == null ? void 0 : i.getBoundingClientRect();
      if (l) {
        if (e.currentTarget.getAttribute("aria-expanded") === "true") return this._hideContextMenu();
        this._showContextMenu(i, l.left + l.width / 2, l.top + l.height / 2), (f = i.querySelector("[data-csi-context-menu] button")) == null || f.focus();
      }
    }
    _showContextMenu(e, i, l) {
      var M, B;
      const h = e.querySelector("[data-csi-context-menu]");
      if (!h) return;
      const f = e.getBoundingClientRect();
      this._contextBoardPosition = this._clientToBoardPosition(i, l), h.hidden = !1;
      const g = h.offsetWidth || 156, b = h.offsetHeight || 180, E = Math.max(4, e.clientWidth - g - 4), d = Math.max(4, e.clientHeight - b - 4);
      h.style.left = `${ce(i - f.left, 4, E)}px`, h.style.top = `${ce(l - f.top, 4, d)}px`, (B = (M = this.element[0]) == null ? void 0 : M.querySelector("[data-action='open-add-menu']")) == null || B.setAttribute("aria-expanded", "true"), this._boundContextClose && document.removeEventListener("click", this._boundContextClose);
      const w = this._boundContextClose = () => this._hideContextMenu();
      globalThis.setTimeout(() => {
        this._boundContextClose === w && document.addEventListener("click", w, { once: !0 });
      }, 0);
    }
    _hideContextMenu() {
      var i, l, h;
      const e = (i = this.element[0]) == null ? void 0 : i.querySelector("[data-csi-context-menu]");
      e && (e.hidden = !0), (h = (l = this.element[0]) == null ? void 0 : l.querySelector("[data-action='open-add-menu']")) == null || h.setAttribute("aria-expanded", "false"), this._boundContextClose && document.removeEventListener("click", this._boundContextClose), this._boundContextClose = null;
    }
    _clientToBoardPosition(e, i) {
      var g;
      const l = (g = this.element[0]) == null ? void 0 : g.querySelector("[data-csi-board-viewport]"), h = l == null ? void 0 : l.getBoundingClientRect(), f = this._getView();
      return h ? {
        x: Math.round((e - h.left - f.x) / f.scale - Fe / 2),
        y: Math.round((i - h.top - f.y) / f.scale - 32)
      } : null;
    }
    _startConnection(e) {
      if (e.preventDefault(), e.stopPropagation(), !S(this.caseId)) return;
      const l = e.currentTarget.dataset.itemId;
      l && (this._pendingConnection = { fromId: l, fromTimeline: this._caseView === "timeline" }, this._syncCardSelection(this.element[0]));
    }
    _cancelConnection(e) {
      var l, h, f;
      const i = this._getBoardCardMap().get((l = this._pendingConnection) == null ? void 0 : l.fromId);
      this._pendingConnection = null, this._syncCardSelection(e), (h = document.activeElement) != null && h.matches("[data-action='cancel-connection']") && ((f = i == null ? void 0 : i.querySelector("[data-action='inspect-card']")) == null || f.focus({ preventScroll: !0 }));
    }
    async _completeConnection(e) {
      var g;
      if (!this._pendingConnection || !S(this.caseId)) return;
      const { fromId: i, fromTimeline: l } = this._pendingConnection;
      if (this._pendingConnection = null, this._syncCardSelection(this.element[0]), !e || e === i) return;
      const h = m(this.caseId);
      if (!h) return;
      if (l && !((g = game.user) != null && g.isGM)) {
        const b = ["evidence", "suspects", "locations", "timeline"].flatMap((E) => h[E]);
        if (![i, e].every((E) => b.some((d) => d.id === E && Y(d)))) return;
      }
      const f = pe({
        id: j(),
        fromId: i,
        toId: e,
        label: "linked to",
        type: "link",
        style: "solid",
        color: "cyan",
        visibility: "players"
      });
      h.connections.push(f), await L(h), new a(this.caseId, "connections", f.id).render(!0);
    }
    open() {
      this._closing ? this._reopenAfterClose = !0 : this.render(!0);
    }
    async close(e = {}) {
      var i;
      return this._reopenAfterClose = !1, this._closing ? this._closing : (this._timeline.unmount(), (i = this._panelObserver) == null || i.disconnect(), this._connectionFrame !== null && cancelAnimationFrame(this._connectionFrame), this._connectionFrame = null, this._endDrag(), this._endPan(), this._hideContextMenu(), this._closing = Promise.resolve(super.close(e)).finally(() => {
        this._closing = null, this._reopenAfterClose && m(this.caseId) ? this.render(!0) : D(this);
      }), this._closing);
    }
  };
}
function Lt(t) {
  return class extends t {
    constructor() {
      super(...arguments);
      T(this, "_windowDragListeners", null);
    }
    activateListeners(a) {
      var _;
      super.activateListeners(a), (_ = this._windowDragListeners) == null || _.abort();
      const m = a[0].querySelector("[data-csi-window-grip]");
      m && (m.onpointerdown = (S) => this._startWindowDrag(S));
      const C = a[0].querySelector("[data-csi-window-close]");
      C && (C.onclick = () => this.close());
    }
    _startWindowDrag(a) {
      var R, G;
      if (a.button !== 0 || !a.isPrimary || a.target.closest("button, a, input, select, textarea, label, details, [contenteditable=true]")) return;
      a.preventDefault(), (R = this.bringToTop) == null || R.call(this);
      const { left: m, top: C } = this.position, { clientX: _, clientY: S, pointerId: $ } = a;
      (G = this._windowDragListeners) == null || G.abort();
      const A = this._windowDragListeners = new AbortController(), { signal: N } = A;
      document.addEventListener("pointermove", (I) => {
        I.pointerId === $ && this.setPosition({ left: m + I.clientX - _, top: C + I.clientY - S });
      }, { signal: N, capture: !0 });
      const L = (I) => {
        I.pointerId === $ && A.abort();
      };
      document.addEventListener("pointerup", L, { signal: N, capture: !0 }), document.addEventListener("pointercancel", L, { signal: N, capture: !0 }), window.addEventListener("blur", () => A.abort(), { signal: N, once: !0 });
    }
    async close(a = {}) {
      var m;
      return (m = this._windowDragListeners) == null || m.abort(), super.close(a);
    }
  };
}
function Tt(t) {
  const {
    LegacyApplication: n,
    moduleId: c,
    moduleTitle: a,
    singularLabel: m,
    getItemTitle: C,
    getCase: _,
    buildItemChoices: S,
    parseItemElement: $,
    saveCase: A,
    deleteBoardItem: N,
    defaultBoardPosition: L
  } = t;
  return class extends n {
    constructor(I, D, x, q = {}) {
      super(q);
      T(this, "caseId");
      T(this, "collection");
      T(this, "itemId");
      T(this, "isNew");
      T(this, "boardPosition");
      T(this, "sizeFrame", null);
      T(this, "sizedToContents", !1);
      this.caseId = I, this.collection = D, this.itemId = x || j(), this.isNew = !x, this.boardPosition = q.boardPosition ? {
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
      return this.isNew ? `Add ${m(this.collection)}` : I ? `Edit ${C(I, this.collection)}` : "Edit CSI Board Card";
    }
    async getData() {
      var i, l;
      const I = _(this.caseId), D = this.collection === "timeline", x = D && !((i = game.user) != null && i.isGM), q = I ? S(I, x) : [];
      let e = this._getItem();
      if (e && x) {
        const h = new Set(q.map((f) => f.id));
        e = { ...e, linkedItemIds: e.linkedItemIds.filter((f) => h.has(f)) };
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
        isTimeline: D,
        isConnection: this.collection === "connections",
        options: {
          evidenceTypes: Le,
          evidenceStatuses: Te,
          suspectStatuses: Me,
          connectionTypes: ke,
          connectionStyles: Ee,
          connectionColors: xe,
          timePrecisions: ve,
          eventReliabilities: ze
        }
      };
    }
    activateListeners(I) {
      var q, e, i, l;
      super.activateListeners(I);
      const D = I[0], x = (q = D == null ? void 0 : D.matches) != null && q.call(D, "[data-csi-board-item-form]") ? D : (e = D == null ? void 0 : D.querySelector) == null ? void 0 : e.call(D, "[data-csi-board-item-form]");
      x && x.addEventListener("submit", (h) => this._save(h)), x && !this.sizedToContents && this.sizeFrame === null && (this.sizeFrame = requestAnimationFrame(() => {
        this.sizeFrame = null, this._fitToContents(x);
      })), (i = x == null ? void 0 : x.querySelector("[name=timeEntry]")) == null || i.addEventListener("change", (h) => {
        const f = h.currentTarget.value === "clock";
        x.querySelector("[data-csi-relative-fields]").hidden = f, x.querySelector("[data-csi-clock-fields]").hidden = !f;
      }), (l = x == null ? void 0 : x.querySelector("[data-csi-add-linked-record]")) == null || l.addEventListener("change", (h) => {
        const f = h.currentTarget;
        if (!f.value) return;
        const g = x.querySelector("[name=linkedItemIds]"), b = new Set(g.value.split(",").map((E) => E.trim()).filter(Boolean));
        b.add(f.value), g.value = [...b].join(", "), f.value = "";
      }), I.find("[data-action='pick-image']").on("click", (h) => this._pickImage(h.currentTarget)), I.find("[data-action='delete-board-item']").on("click", (h) => this._delete(h));
    }
    _fitToContents(I) {
      const D = I.closest(".window-content"), x = I.closest(".window-app, .application");
      if (!D || !(x != null && x.isConnected)) return;
      const q = x.offsetHeight - D.offsetHeight;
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
      const I = _(this.caseId), D = (x = I == null ? void 0 : I[this.collection]) == null ? void 0 : x.find((e) => e.id === this.itemId);
      return D ? this.collection === "timeline" && !((q = game.user) != null && q.isGM) && !Y(D) ? null : D : this.isNew ? ut(this.collection, "players", this.itemId) : null;
    }
    async _save(I) {
      var l, h, f, g;
      I.preventDefault(), I.stopPropagation(), (l = I.stopImmediatePropagation) == null || l.call(I);
      const D = I.currentTarget, x = _(this.caseId);
      if (!x)
        return (h = ui.notifications) == null || h.warn(`${a}: The case could not be found.`), !1;
      const q = x[this.collection].findIndex((b) => b.id === this.itemId);
      if (q < 0 && !this.isNew)
        return (f = ui.notifications) == null || f.warn(`${a}: The item could not be found.`), !1;
      const e = x[this.collection][q];
      if (this.collection === "timeline" && e && !((g = game.user) != null && g.isGM) && !Y(e)) return !1;
      const i = $(this.collection, D);
      return i && (i.id = this.itemId, i.visibility = (e == null ? void 0 : e.visibility) ?? "players", i.hidden = !!(e != null && e.hidden), q >= 0 ? x[this.collection][q] = i : x[this.collection].push(i), this.isNew && this.collection !== "connections" && (x.boardLayout.cards[this.itemId] = this.boardPosition ?? L(x.evidence.length + x.suspects.length + x.locations.length + x.timeline.length)), await A(x), this.close()), !1;
    }
    async _delete(I) {
      var x;
      return I.preventDefault(), I.stopPropagation(), (x = I.stopImmediatePropagation) == null || x.call(I), this.isNew || await N(this.caseId, this.collection, this.itemId, { confirm: !0 }) && this.close(), !1;
    }
    _pickImage(I) {
      var e, i, l, h, f, g, b, E, d, w, M, B, X;
      const D = (e = I.closest(".csi-image-field")) == null ? void 0 : e.querySelector("input");
      if (!D) return;
      const x = (typeof FilePicker < "u" ? FilePicker : null) ?? globalThis.FilePicker ?? ((h = (l = (i = globalThis.foundry) == null ? void 0 : i.applications) == null ? void 0 : l.apps) == null ? void 0 : h.FilePicker) ?? ((b = (g = (f = globalThis.foundry) == null ? void 0 : f.applications) == null ? void 0 : g.api) == null ? void 0 : b.FilePicker) ?? ((w = (d = (E = globalThis.foundry) == null ? void 0 : E.appv1) == null ? void 0 : d.api) == null ? void 0 : w.FilePicker);
      if (!x) {
        (B = (M = ui.notifications) == null ? void 0 : M.warn) == null || B.call(M, `${a}: Foundry FilePicker is unavailable.`);
        return;
      }
      const q = new x({
        type: "image",
        current: D.value,
        callback: (ee) => {
          D.value = ee, D.dispatchEvent(new Event("change", { bubbles: !0 }));
        }
      });
      typeof q.browse == "function" ? q.browse() : (X = q.render) == null || X.call(q, !0);
    }
  };
}
function fe(t) {
  return String(t || "").replace(/[-_]/g, " ").replace(/\b\w/g, (n) => n.toUpperCase());
}
function Mt(t) {
  return String(t || "case").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "case";
}
function Ve(t) {
  const n = document.createElement("div");
  return n.textContent = String(t ?? ""), n.innerHTML;
}
function kt() {
  Handlebars.registerHelper("csiEq", (t, n) => t === n), Handlebars.registerHelper("csiLabel", (t) => fe(t)), Handlebars.registerHelper("csiCount", (t) => Array.isArray(t) ? t.length : 0), Handlebars.registerHelper("csiFallback", (t, n) => t || n), Handlebars.registerHelper("csiJoin", (t) => Array.isArray(t) ? t.join(", ") : ""), Handlebars.registerHelper("csiOption", (t, n) => t === n ? "selected" : ""), Handlebars.registerHelper("csiChecked", (t) => t === "players" ? "checked" : "");
}
function Et() {
  var t, n, c;
  return ((n = (t = globalThis.foundry) == null ? void 0 : t.applications) == null ? void 0 : n.api) ?? ((c = foundry == null ? void 0 : foundry.applications) == null ? void 0 : c.api) ?? null;
}
function xt() {
  var t, n, c;
  return ((n = (t = globalThis.foundry) == null ? void 0 : t.appv1) == null ? void 0 : n.api) ?? ((c = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : c.api) ?? null;
}
function At(t = {}, n = {}) {
  var a, m, C;
  const c = ((m = (a = globalThis.foundry) == null ? void 0 : a.utils) == null ? void 0 : m.mergeObject) ?? ((C = foundry == null ? void 0 : foundry.utils) == null ? void 0 : C.mergeObject);
  return typeof c == "function" ? c(t, n, { inplace: !1 }) : { ...t, ...n };
}
function Dt() {
  var t, n, c, a, m;
  return ((c = (n = (t = globalThis.foundry) == null ? void 0 : t.utils) == null ? void 0 : n.randomID) == null ? void 0 : c.call(n, 8)) ?? ((m = (a = foundry == null ? void 0 : foundry.utils) == null ? void 0 : a.randomID) == null ? void 0 : m.call(a, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function He(t = {}) {
  return {
    id: String(t.id ?? `legacy-application-${Dt()}`),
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
function $t(t) {
  return class extends t {
    constructor(a = {}) {
      const m = At(new.target.defaultOptions ?? {}, a);
      super(He(m));
      T(this, "_v1Options");
      this._v1Options = m;
    }
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return He(this.defaultOptions ?? {});
    }
    activateListeners(a) {
    }
    async _renderHTML(a, m) {
      var A, N, L;
      const C = typeof this.getData == "function" ? await this.getData() : {}, _ = ((A = this._v1Options) == null ? void 0 : A.template) ?? ((N = this.options) == null ? void 0 : N.template) ?? ((L = this.constructor.defaultOptions) == null ? void 0 : L.template);
      if (!_) return document.createDocumentFragment();
      const S = await globalThis.renderTemplate(_, C), $ = document.createElement("template");
      return $.innerHTML = S.trim(), $.content;
    }
    _activateV1Form(a) {
      var C, _;
      if (typeof this._updateObject != "function") return;
      const m = (C = a.matches) != null && C.call(a, "form") ? a : (_ = a.querySelector) == null ? void 0 : _.call(a, "form");
      m instanceof HTMLFormElement && m.addEventListener("submit", async (S) => {
        var A;
        S.preventDefault(), S.stopPropagation();
        const $ = new FormData(m);
        await this._updateObject(S, $), ((A = this._v1Options) == null ? void 0 : A.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(a, m, C) {
      var N, L, R, G;
      m.replaceChildren(a);
      const _ = globalThis.jQuery ?? globalThis.$, S = ((N = m.closest) == null ? void 0 : N.call(m, ".window-app, .app, .application")) ?? m, $ = _ ? _(S) : S;
      try {
        Object.defineProperty(this, "element", {
          value: $,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = $;
        } catch {
        }
      }
      const A = (L = this._v1Options) == null ? void 0 : L.classes;
      Array.isArray(A) && A.length && (m.classList.add(...A), (G = (R = m.closest) == null ? void 0 : R.call(m, ".window-app, .app, .application")) == null || G.classList.add(...A)), this._activateV1Form(m), typeof this.activateListeners == "function" && this.activateListeners(_ ? _(m) : m);
    }
  };
}
function Bt() {
  const t = Et(), n = xt(), c = globalThis.Application ?? (n == null ? void 0 : n.Application) ?? (t == null ? void 0 : t.ApplicationV1) ?? globalThis.FormApplication ?? (n == null ? void 0 : n.FormApplication) ?? (t == null ? void 0 : t.FormApplication);
  if (c) return c;
  const a = t == null ? void 0 : t.ApplicationV2;
  return a ? $t(a) : null;
}
(() => {
  const t = Bt(), n = Lt(t), c = {
    manager: null,
    browser: null,
    boards: /* @__PURE__ */ new Map(),
    playerBoard: null
  };
  Hooks.once("init", async () => {
    vt(() => {
      for (const s of c.boards.values())
        s.rendered && s.render(!0);
    }), kt(), await loadTemplates(ft), console.log(`${O} | Initialized`);
  }), Hooks.once("ready", () => {
    game.csiToolkit = a();
    const s = game.modules.get(z);
    s && (s.api = game.csiToolkit), m(), game.socket.on(ue, b), console.log(`${O} | API available at game.csiToolkit`);
  });
  function a() {
    return {
      openCaseBoard: (s, r = {}) => l(s, r),
      openCaseManager: () => e(),
      openCaseBrowser: () => i(),
      createCase: (s) => R(s),
      getCases: () => C(),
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
  function C() {
    var r;
    const s = Pe(game.settings.get(z, "cases") ?? {});
    if (!((r = game.user) != null && r.isGM))
      for (const o of Object.values(s)) {
        _(o);
        for (const u of Array.isArray(o == null ? void 0 : o.timeline) ? o.timeline : [])
          !u || Y(u) || (delete u.timing, delete u.reliability);
      }
    return s;
  }
  function _(s, r = null) {
    for (const o of ["evidence", "suspects", "locations"]) {
      if (!Array.isArray(s == null ? void 0 : s[o])) continue;
      const u = new Map(((r == null ? void 0 : r[o]) ?? []).map((p) => [p.id, p.notes]));
      for (const p of s[o])
        p && typeof p == "object" && (p.notes = u.get(p.id) ?? "");
    }
  }
  async function S(s) {
    return game.settings.set(z, "cases", s ?? {});
  }
  function $() {
    var r;
    return (((r = game.users) == null ? void 0 : r.contents) ?? Array.from(game.users ?? [])).some((o) => (o == null ? void 0 : o.isGM) && (o == null ? void 0 : o.active));
  }
  function A(s) {
    const r = C();
    return r[s] ? K(r[s]) : null;
  }
  async function N(s, { notify: r = !0, render: o = !0, updateReason: u = null, userName: p = null } = {}) {
    var k;
    const y = K(s);
    if (!((k = game.user) != null && k.isGM))
      return _(y), mt(y), L(y, { notify: r, render: o });
    const v = C();
    return v[y.id] = y, await S(v), r && g(y.id, { reason: u, userName: p }), o && Z(y.id), y;
  }
  async function L(s, { render: r = !0, notify: o = !0 } = {}) {
    var u, p, y, v, k, P;
    return (u = game.socket) != null && u.emit ? $() ? (game.socket.emit(ue, {
      type: "save-case-request",
      caseData: s,
      userId: (v = game.user) == null ? void 0 : v.id,
      userName: (k = game.user) == null ? void 0 : k.name
    }), o && ((P = ui.notifications) == null || P.info(`${O}: Board update sent to the GM.`)), s) : ((y = ui.notifications) == null || y.warn(`${O}: No active GM is connected to save board changes.`), s) : ((p = ui.notifications) == null || p.warn(`${O}: A GM must be connected to save board changes.`), s);
  }
  async function R(s = {}) {
    var u;
    const r = K(s, { forceNewId: !s.id }), o = C();
    return o[r.id] = r, await S(o), g(r.id), (u = ui.notifications) == null || u.info(`${O}: Created case "${r.title}".`), r;
  }
  async function G(s) {
    var u;
    const r = C(), o = r[s];
    return o ? (delete r[s], await S(r), et(s), g(s), (u = ui.notifications) == null || u.info(`${O}: Deleted case "${o.title}".`), !0) : !1;
  }
  async function I(s, r, o, { confirm: u = !0 } = {}) {
    var k, P, H;
    if (!Ue.includes(r) || !o) return !1;
    const p = A(s);
    if (!p) return !1;
    const y = (k = p[r]) == null ? void 0 : k.find((F) => F.id === o);
    if (!y || r === "timeline" && !((P = game.user) != null && P.isGM) && !Y(y)) return !1;
    const v = qe(y, r);
    return u && !await Oe({
      title: `Delete ${fe(me(r))}`,
      content: `<p>Delete <strong>${Ve(v)}</strong>?${r === "connections" ? "" : " Any attached connections will also be deleted."}</p>`,
      yes: () => !0,
      no: () => !1,
      defaultYes: !1
    }, p.boardLayout.theme) ? !1 : (p[r] = p[r].filter((F) => F.id !== o), r !== "connections" && (p.connections = p.connections.filter((F) => F.fromId !== o && F.toId !== o), p.timeline = p.timeline.map((F) => ({
      ...F,
      linkedItemIds: (F.linkedItemIds ?? []).filter((W) => W !== o)
    })), delete p.boardLayout.cards[o]), await N(p), (H = ui.notifications) == null || H.info(`${O}: Deleted "${v}".`), !0);
  }
  async function D(s) {
    var p;
    const r = A(s);
    if (!r) return null;
    const o = K({
      ...r,
      id: j(),
      title: `${r.title} Copy`
    }), u = C();
    return u[o.id] = o, await S(u), g(o.id), (p = ui.notifications) == null || p.info(`${O}: Duplicated case "${r.title}".`), o;
  }
  async function x(s) {
    var u;
    const r = K({
      ...s,
      id: s.id || j()
    }), o = C();
    return o[r.id] && (r.id = j()), o[r.id] = r, await S(o), g(r.id), (u = ui.notifications) == null || u.info(`${O}: Imported case "${r.title}".`), r;
  }
  function q(s) {
    const r = A(s);
    if (!r) return !1;
    const o = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" }), u = URL.createObjectURL(o), p = document.createElement("a");
    return p.href = u, p.download = `${Mt(r.title)}.json`, p.click(), URL.revokeObjectURL(u), !0;
  }
  function e() {
    var s;
    return (s = game.user) != null && s.isGM ? (c.manager || (c.manager = new M()), c.manager.render(!0), c.manager) : i();
  }
  function i() {
    return c.browser || (c.browser = new w()), c.browser.render(!0), c.browser;
  }
  function l(s, r = {}) {
    var k, P, H;
    if (!s)
      return (k = ui.notifications) == null || k.warn(`${O}: No case id provided.`), null;
    if (!A(s))
      return (P = ui.notifications) == null || P.warn(`${O}: Case "${s}" was not found.`), null;
    const u = r.playerMode ?? !((H = game.user) != null && H.isGM), p = `${s}:${u ? "player" : "gm"}`, y = c.boards.get(p);
    if (y)
      return y.open(), y;
    const v = new d(s, { playerMode: u });
    return c.boards.set(p, v), v.open(), v;
  }
  async function h(s, r) {
    var u, p, y, v, k, P, H;
    const o = Q(r);
    for (const F of ((u = A(s)) == null ? void 0 : u.timeline) ?? [])
      Y(F) || delete o.cards[F.id];
    return (p = game.socket) != null && p.emit ? $() ? (game.socket.emit(ue, {
      type: "publish-layout-request",
      caseId: s,
      boardLayout: o,
      userId: (k = game.user) == null ? void 0 : k.id,
      userName: (P = game.user) == null ? void 0 : P.name
    }), (H = ui.notifications) == null || H.info(`${O}: Layout publish request sent to the GM.`), !0) : ((v = ui.notifications) == null || v.warn(`${O}: No active GM is connected to publish the board layout.`), !1) : ((y = ui.notifications) == null || y.warn(`${O}: A GM must be connected to publish the board layout.`), !1);
  }
  async function f(s, r, { userId: o = ((p) => (p = game.user) == null ? void 0 : p.id)(), userName: u = ((y) => (y = game.user) == null ? void 0 : y.name)() } = {}) {
    var H, F;
    const v = A(s);
    if (!v) return !1;
    const k = Q(v.boardLayout), P = Q(r);
    if (o !== ((H = game.user) == null ? void 0 : H.id))
      for (const W of v.timeline)
        Y(W) || (k.cards[W.id] ? P.cards[W.id] = k.cards[W.id] : delete P.cards[W.id]);
    return v.boardLayout = Q({
      ...k,
      cards: P.cards
    }), await N(v, {
      render: !1,
      updateReason: "layout-published",
      userName: u
    }), Z(s, { resetLayout: !0 }), (F = ui.notifications) == null || F.info(`${O}: Published shared board layout${u ? ` from ${u}` : ""}.`), !0;
  }
  function g(s, { reason: r = null, userName: o = null } = {}) {
    var u, p;
    (p = game.socket) == null || p.emit(ue, { type: "case-updated", caseId: s, reason: r, userName: o, userId: (u = game.user) == null ? void 0 : u.id });
  }
  function b(s) {
    var r, o, u, p, y, v;
    if (s) {
      if (s.type === "save-case-request") {
        if (!((r = game.user) != null && r.isGM) || !s.caseData) return;
        const k = (o = game.users) == null ? void 0 : o.get(s.userId), P = A(s.caseData.id);
        if (!(k != null && k.active) || k.isGM || !gt(s.caseData, P)) return;
        const H = K(s.caseData);
        H.visibility = P.visibility, _(H, P), yt(H, P), N(H, { render: !1 }).then((F) => {
          var W;
          F && (Z(F.id), (W = ui.notifications) == null || W.info(`${O}: Saved player board update from ${s.userName ?? "a player"}.`));
        }).catch((F) => {
          var W;
          console.error(`${O} | Could not save player board update`, F), (W = ui.notifications) == null || W.error(`${O}: Player board update could not be saved.`);
        });
        return;
      }
      if (s.type === "publish-layout-request") {
        if (!((u = game.user) != null && u.isGM) || !s.caseId || !s.boardLayout) return;
        const k = (p = game.users) == null ? void 0 : p.get(s.userId);
        if (!(k != null && k.active) || k.isGM) return;
        f(s.caseId, s.boardLayout, {
          userId: s.userId,
          userName: s.userName
        }).catch((P) => {
          var H;
          console.error(`${O} | Could not publish player layout`, P), (H = ui.notifications) == null || H.error(`${O}: Player layout could not be published.`);
        });
        return;
      }
      if (s.type === "case-updated" && s.caseId) {
        if (s.userId && s.userId === ((y = game.user) == null ? void 0 : y.id)) return;
        Z(s.caseId, { resetLayout: s.reason === "layout-published" }), s.reason === "layout-published" && ((v = ui.notifications) == null || v.info(`${O}: ${s.userName ?? "Someone"} published a shared board layout.`));
        return;
      }
    }
  }
  const E = Tt({
    LegacyApplication: t,
    moduleId: z,
    moduleTitle: O,
    singularLabel: me,
    getItemTitle: qe,
    getCase: A,
    buildItemChoices: J,
    parseItemElement: X,
    saveCase: N,
    deleteBoardItem: I,
    defaultBoardPosition: te
  }), d = St({
    WorkstationWindow: n,
    moduleId: z,
    CSIBoardItemEditor: E,
    getCase: A,
    prepareBoardData: ee,
    openCaseManager: e,
    canUserEditBoard: re,
    publishSharedLayout: f,
    requestLayoutPublish: h,
    deleteBoardItem: I,
    saveCase: N,
    defaultBoardPosition: te,
    getRectEdgeAnchor: it,
    isFinitePoint: nt,
    clearBoardApp: (s) => {
      c.boards.delete(`${s.caseId}:${s.playerMode ? "player" : "gm"}`), c.playerBoard === s && (c.playerBoard = null);
    }
  });
  class w extends n {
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
        cases: Object.values(C()).map((u) => K(u)).sort((u, p) => u.title.localeCompare(p.title)),
        isGM: (o = game.user) == null ? void 0 : o.isGM,
        canContribute: le()
      };
    }
    activateListeners(r) {
      super.activateListeners(r), r.find("[data-action='open-board']").on("click", (o) => {
        var u;
        l(o.currentTarget.dataset.caseId, { playerMode: !((u = game.user) != null && u.isGM) });
      }), r.find("[data-action='open-manager']").on("click", () => e());
    }
    async close(r = {}) {
      return c.browser = null, super.close(r);
    }
  }
  class M extends n {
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
      const r = C(), o = Object.values(r).map((v) => K(v)).sort((v, k) => v.title.localeCompare(k.title));
      !this.selectedCaseId && o.length && (this.selectedCaseId = o[0].id), this.selectedCaseId && !r[this.selectedCaseId] && (this.selectedCaseId = ((y = o[0]) == null ? void 0 : y.id) ?? null);
      const u = this.selectedCaseId ? K(r[this.selectedCaseId]) : null, p = u ? J(u) : [];
      return {
        cases: o,
        selected: u,
        itemChoices: p,
        options: {
          caseStatuses: Ge,
          themes: Xe,
          evidenceTypes: Le,
          evidenceStatuses: Te,
          suspectStatuses: Me,
          connectionTypes: ke,
          connectionStyles: Ee,
          connectionColors: xe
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
      return r ? B(r, this.selectedCaseId) : A(this.selectedCaseId);
    }
    async _createNewCase() {
      const r = await R({
        title: "New Investigation",
        subtitle: "Unfiled case",
        description: "Describe the incident, victim, premise, or central mystery.",
        visibility: "players"
      });
      this.selectedCaseId = r.id, this.render(!1);
    }
    async _saveSelectedCase(r) {
      var o, u;
      if (r.preventDefault(), !!this.selectedCaseId)
        try {
          const p = this._readCurrentCase();
          await N(p), this.selectedCaseId = p.id, (o = ui.notifications) == null || o.info(`${O}: Saved case "${p.title}".`), this.render(!1);
        } catch (p) {
          console.error(`${O} | Could not save case`, p), (u = ui.notifications) == null || u.error(`${O}: ${p.message}`);
        }
    }
    async _deleteSelectedCase() {
      if (!this.selectedCaseId) return;
      const r = A(this.selectedCaseId);
      !r || !await Oe({
        title: "Delete CSI Case",
        content: `<p>Delete <strong>${Ve(r.title)}</strong>? This cannot be undone.</p>`,
        yes: () => !0,
        no: () => !1,
        defaultYes: !1
      }) || (await G(this.selectedCaseId), this.selectedCaseId = null, this.render(!1));
    }
    async _duplicateSelectedCase() {
      if (!this.selectedCaseId) return;
      const r = await D(this.selectedCaseId);
      r && (this.selectedCaseId = r.id, this.render(!1));
    }
    _pickImage(r) {
      var y, v, k;
      const o = (y = r.closest(".csi-image-field")) == null ? void 0 : y.querySelector("input");
      if (!o) return;
      const u = tt();
      if (!u) {
        (v = ui.notifications) == null || v.warn(`${O}: Foundry FilePicker is unavailable.`);
        return;
      }
      const p = new u({
        type: "image",
        current: o.value,
        callback: (P) => {
          o.value = P, o.dispatchEvent(new Event("change", { bubbles: !0 }));
        }
      });
      typeof p.browse == "function" ? p.browse() : (k = p.render) == null || k.call(p, !0);
    }
    async _importFromFile(r) {
      var u, p;
      const o = (u = r.files) == null ? void 0 : u[0];
      if (o)
        try {
          const y = await o.text(), v = await x(JSON.parse(y));
          this.selectedCaseId = v.id, this.render(!1);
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
  function B(s, r) {
    const o = new FormData(s), u = A(r) ?? K({ id: r }), p = K({
      id: r,
      title: o.get("title"),
      subtitle: o.get("subtitle"),
      status: o.get("status"),
      description: o.get("description"),
      image: o.get("image"),
      visibility: u.visibility,
      evidence: u.evidence,
      suspects: u.suspects,
      locations: u.locations,
      timeline: u.timeline,
      connections: u.connections,
      boardLayout: {
        ...u.boardLayout,
        theme: o.get("theme")
      }
    });
    return K(p);
  }
  function X(s, r) {
    var y;
    const o = (v) => {
      var k;
      return ((k = r.querySelector(`[name="${v}"]`)) == null ? void 0 : k.value) ?? "";
    }, u = "players", p = { id: r.dataset.itemId || j(), visibility: u };
    if (s === "evidence")
      return Ae({
        ...p,
        title: o("title"),
        type: o("type"),
        status: o("status"),
        description: o("description"),
        image: o("image"),
        notes: o("notes")
      });
    if (s === "suspects")
      return De({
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
      return $e({
        ...p,
        name: o("name"),
        sceneId: o("sceneId"),
        image: o("image"),
        description: o("description"),
        notes: o("notes")
      });
    if (s === "timeline") {
      const { timing: v, error: k } = at(o);
      if (k) {
        (y = ui.notifications) == null || y.warn(k);
        const P = r.querySelector("[data-csi-time-details]");
        return P && (P.open = !0), null;
      }
      return Be({
        ...p,
        time: o("time") || (o("timeEntry") === "clock" && o("timeClock") ? `Day ${o("timeDay")} · ${o("timeClock")}` : ""),
        title: o("title"),
        description: o("description"),
        timing: v,
        reliability: be(o("reliability")),
        linkedItemIds: o("linkedItemIds").split(",").map((P) => P.trim()).filter(Boolean)
      });
    }
    return pe({
      id: p.id,
      visibility: u,
      fromId: o("fromId"),
      toId: o("toId"),
      label: o("label"),
      type: o("type"),
      style: o("style"),
      color: o("color")
    });
  }
  function ee(s, { playerMode: r = !1, layoutOverride: o = null, timelineView: u = !1 } = {}) {
    var F, W;
    const p = A(s);
    if (!p) return { isMissing: !0, playerMode: r, isGM: (F = game.user) == null ? void 0 : F.isGM };
    const y = Pe(p);
    o && (y.boardLayout = Q({ ...o, theme: y.boardLayout.theme }));
    const v = (V) => {
      var ie;
      return u && !((ie = game.user) != null && ie.isGM) ? V.filter(Y) : V;
    };
    for (const V of ["evidence", "suspects", "locations", "timeline", "connections"])
      y[V] = v(y[V]);
    const k = ne(y), P = new Map(k.map((V) => [V.id, V])), H = y.connections.map((V) => {
      const ie = P.get(V.fromId), de = P.get(V.toId), ge = V.label || fe(V.type), Ne = Array.from(ge);
      return {
        ...V,
        fromLabel: (ie == null ? void 0 : ie.label) ?? V.fromId,
        toLabel: (de == null ? void 0 : de.label) ?? V.toId,
        relationshipLabel: ge,
        shortLabel: Ne.length > 38 ? `${Ne.slice(0, 37).join("")}…` : ge,
        typeClass: `csi-connection--${V.type}`,
        styleClass: `csi-connection-line--${V.style}`,
        colorClass: `csi-connection-color--${V.color}`,
        hasVisibleEnds: !!(ie && de)
      };
    }).filter((V) => V.hasVisibleEnds);
    return {
      case: y,
      cards: k,
      connections: H,
      boardSize: { width: lt, height: dt },
      viewStyle: `transform: translate(${y.boardLayout.view.x}px, ${y.boardLayout.view.y}px) scale(${y.boardLayout.view.scale});`,
      zoomPercent: Math.round(y.boardLayout.view.scale * 100),
      themeClass: `csi-theme-${y.boardLayout.theme}`,
      isCorkboard: y.boardLayout.theme === "noir",
      isFantasy: y.boardLayout.theme === "fantasy",
      usesThread: ["noir", "fantasy"].includes(y.boardLayout.theme),
      playerMode: r,
      isGM: (W = game.user) == null ? void 0 : W.isGM,
      canEditBoard: re(p),
      addCollections: je.map((V) => ({
        id: V,
        label: fe(me(V))
      })),
      counts: {
        evidence: y.evidence.length,
        suspects: y.suspects.length,
        locations: y.locations.length,
        timeline: y.timeline.length,
        connections: H.length
      }
    };
  }
  function ne(s) {
    const r = Q(s.boardLayout), o = [];
    for (const u of s.evidence) o.push(se(u, "evidence", "Evidence", u.title, r, o.length));
    for (const u of s.suspects) o.push(se(u, "suspects", "Suspect", u.name, r, o.length));
    for (const u of s.locations) o.push(se(u, "locations", "Location", u.name, r, o.length));
    for (const u of s.timeline) o.push(se(u, "timeline", "Timeline", u.title, r, o.length));
    return o;
  }
  function se(s, r, o, u, p, y) {
    const v = p.cards[s.id] ?? te(y);
    return {
      ...s,
      collection: r,
      kind: r === "suspects" ? "suspect" : r === "locations" ? "location" : r === "timeline" ? "timeline" : "evidence",
      kindLabel: o,
      label: u,
      x: Number(v.x) || 0,
      y: Number(v.y) || 0,
      layer: "public",
      style: `left: ${Number(v.x) || 0}px; top: ${Number(v.y) || 0}px;`
    };
  }
  function te(s) {
    return {
      x: 80 + s % 5 * 300,
      y: 90 + Math.floor(s / 5) * 330
    };
  }
  function J(s, r = !1) {
    const o = [], u = (p, y, v) => {
      for (const k of p)
        (!r || Y(k)) && o.push({ id: k.id, label: `${y}: ${k[v]}` });
    };
    return u(s.evidence, "Evidence", "title"), u(s.suspects, "Suspect", "name"), u(s.locations, "Location", "name"), u(s.timeline, "Timeline", "title"), o;
  }
  function Z(s, { resetLayout: r = !1 } = {}) {
    var o;
    (o = c.manager) != null && o.rendered && c.manager.render(!0);
    for (const [u, p] of c.boards.entries())
      r && u.startsWith(`${s}:`) && (p._localLayout = null), u.startsWith(`${s}:`) && p.rendered && p.render(!0);
  }
  function re(s) {
    return !!(typeof s == "string" ? A(s) : s);
  }
  function le() {
    return !0;
  }
  function et(s) {
    for (const [r, o] of c.boards.entries())
      r.startsWith(`${s}:`) && o.close();
  }
  function Pe(s) {
    return foundry.utils.deepClone ? foundry.utils.deepClone(s) : JSON.parse(JSON.stringify(s));
  }
  function tt() {
    var r, o, u, p, y, v;
    const s = globalThis.foundry ?? foundry;
    return (typeof FilePicker < "u" ? FilePicker : null) ?? globalThis.FilePicker ?? ((o = (r = s == null ? void 0 : s.applications) == null ? void 0 : r.apps) == null ? void 0 : o.FilePicker) ?? ((p = (u = s == null ? void 0 : s.applications) == null ? void 0 : u.api) == null ? void 0 : p.FilePicker) ?? ((v = (y = s == null ? void 0 : s.appv1) == null ? void 0 : y.api) == null ? void 0 : v.FilePicker);
  }
  function me(s) {
    return s === "suspects" ? "suspect" : s === "locations" ? "location" : s === "timeline" ? "timeline item" : s === "connections" ? "connection" : "evidence";
  }
  function qe(s, r) {
    return r === "connections" ? s.label || `${s.fromId} -> ${s.toId}` : r === "suspects" || r === "locations" ? s.name : s.title;
  }
  function it(s, r) {
    const o = r.centerX - s.centerX, u = r.centerY - s.centerY;
    if (!o && !u) return { x: Math.round(s.centerX), y: Math.round(s.centerY) };
    const p = o === 0 ? Number.POSITIVE_INFINITY : Math.abs(s.width / 2 / o), y = u === 0 ? Number.POSITIVE_INFINITY : Math.abs(s.height / 2 / u), v = Math.min(p, y);
    return !Number.isFinite(v) || v <= 0 ? { x: Math.round(s.centerX), y: Math.round(s.centerY) } : {
      x: Math.round(s.centerX + o * v),
      y: Math.round(s.centerY + u * v)
    };
  }
  function nt(s) {
    return Number.isFinite(s == null ? void 0 : s.x) && Number.isFinite(s == null ? void 0 : s.y);
  }
  function Oe(s, r = "database") {
    var u, p, y, v;
    const o = (typeof Dialog < "u" ? Dialog : null) ?? globalThis.Dialog ?? ((p = (u = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : u.api) == null ? void 0 : p.Dialog);
    if (o != null && o.confirm) {
      const k = ["dialog", "csi-toolkit", "csi-native-dialog"];
      return r === "noir" ? k.push("csi-detective-dialog") : r === "fantasy" ? k.push("csi-fantasy-dialog") : k.push("csi-database-dialog"), o.confirm({
        ...s,
        options: { classes: k, height: "auto" }
      });
    }
    return Promise.resolve((v = globalThis.confirm) == null ? void 0 : v.call(globalThis, ((y = s.content) == null ? void 0 : y.replace(/<[^>]+>/g, "")) ?? s.title));
  }
})();
