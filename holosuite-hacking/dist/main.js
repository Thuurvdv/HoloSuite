var es = Object.defineProperty;
var ts = (t, i, e) => i in t ? es(t, i, { enumerable: !0, configurable: !0, writable: !0, value: e }) : t[i] = e;
var g = (t, i, e) => ts(t, typeof i != "symbol" ? i + "" : i, e);
const ns = `<section class="hh-shell hh-intrusion {{shell}} {{#if isReadOnly}}is-read-only{{/if}} {{#unless profile.visualGlitchIntensity}}has-reduced-effects{{/unless}}" data-holosuite-branding="holosuite-hacking" data-intrusion-phase="{{#if state.result}}{{state.result}}{{else}}{{#if state.hasStarted}}active{{else}}standby{{/if}}{{/if}}" style="--hh-effects: {{profile.visualGlitchIntensity}}">\r
  <div class="hh-game">\r
    <header class="hh-hud-header" data-window-drag>\r
      <div class="hh-hud-identity">\r
        <p class="hh-brand"><span data-holosuite-brand-name>HoloSuite</span><span class="hh-protocol" aria-hidden="true">{{protocol}}</span></p>\r
        <h2><span data-holosuite-brand-icon><span class="hh-module-icon" aria-hidden="true"></span></span> {{title}}</h2>\r
      </div>\r
      <div class="hh-hud-controls">\r
        <div class="hh-hud-context">\r
          {{#if isReadOnly}}\r
            <span class="hh-live-view-badge {{#if isLiveEnded}}is-ended{{/if}}"><i class="fa-solid fa-eye" aria-hidden="true"></i> {{#if isLiveEnded}}Live View Ended{{else}}Watching Live{{/if}}</span>\r
          {{/if}}\r
          <strong>{{#if profile.rollOutcomeLabel}}{{profile.rollOutcomeLabel}}{{else}}{{profile.label}}{{/if}}</strong>\r
          <span>{{#if quickOutcome}}GM-selected difficulty{{else}}Roll {{rollTotal}} / DC {{dc}}{{/if}}</span>\r
        </div>\r
        <button type="button" class="hh-window-close" data-action="close" aria-label="Close {{title}}" title="Close {{title}}">\r
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>\r
        </button>\r
      </div>\r
    </header>\r
\r
    <div class="hh-trace" data-trace data-level="{{hud.level}}">\r
      <div class="hh-trace-readout">\r
        <span>Trace progress</span>\r
        <span class="hh-trace-warning" data-trace-warning>{{hud.warning}}</span>\r
        <strong data-trace-text>{{hud.percent}}%</strong>\r
      </div>\r
      <div class="hh-trace-meter" data-trace-meter role="progressbar" aria-label="Trace progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{{hud.percent}}" style="--trace-position: {{hud.percent}}%">\r
        <div data-trace-fill style="transform: scaleX({{hud.fraction}})"></div>\r
      </div>\r
      <span class="hh-trace-sweep" aria-hidden="true"></span>\r
    </div>\r
\r
    {{#if state.result}}\r
      <main class="hh-result is-{{state.result}}" aria-label="Intrusion result">\r
        <div class="hh-result-content">\r
          {{#if hud.success}}\r
            <svg class="hh-result-art" viewBox="0 0 150 140" aria-hidden="true"><circle class="hh-result-ring" cx="75" cy="92" r="30"></circle><path class="hh-result-shackle" d="M48 74V48a27 27 0 0 1 54 0V74"></path><rect class="hh-result-solid" x="32" y="68" width="86" height="66" rx="6"></rect><path class="hh-result-cut" d="M75 90v22"></path></svg>\r
          {{else}}\r
            <svg class="hh-result-art" viewBox="0 0 150 140" aria-hidden="true"><path class="hh-result-solid" d="M75 12L146 132H4Z"></path><path class="hh-result-cut" d="M75 54v38M75 111v2"></path></svg>\r
          {{/if}}\r
          <h3>{{hud.resultTitle}}</h3>\r
          <p>{{resultDetail}}</p>\r
          {{#if resultSummary}}<small>{{resultSummary}}</small>{{/if}}\r
          <button type="button" class="hh-result-close" data-action="close"><i class="fa-solid fa-xmark" aria-hidden="true"></i> Close</button>\r
        </div>\r
      </main>\r
    {{else}}\r
      {{#unless state.hasStarted}}\r
        <div class="hh-standby">\r
          <i class="fa-solid fa-terminal" aria-hidden="true"></i>\r
          <div><strong>Standby</strong><p>{{instruction}}</p></div>\r
          {{#unless isReadOnly}}\r
            <button type="button" class="hh-primary" data-action="start"><i class="fa-solid fa-play" aria-hidden="true"></i> Start trace</button>\r
          {{/unless}}\r
        </div>\r
      {{/unless}}\r
      {{> @partial-block}}\r
    {{/if}}\r
    <div class="hh-diagnostics" aria-label="Intrusion diagnostics"><i class="fa-solid fa-angle-right" aria-hidden="true"></i><span data-diagnostic data-tone="{{diagnostic.tone}}" role="status">{{diagnostic.message}}</span></div>\r
  </div>\r
</section>\r
`, is = [4, 6, 8, 10, 12, 20, 100];
function ni(t = 20) {
  var s, r, o;
  const i = Yt(t), e = /* @__PURE__ */ new Set([...is, i]), n = ((o = (r = (s = globalThis.CONFIG) == null ? void 0 : s.Dice) == null ? void 0 : r.fulfillment) == null ? void 0 : o.dice) ?? {};
  for (const a of Object.keys(n)) {
    const c = /^d([1-9]\d*)$/i.exec(a);
    if (!c) continue;
    const u = Number(c[1]);
    u >= 2 && u <= 1e4 && e.add(u);
  }
  return [...e].sort((a, c) => a - c).map((a) => ({ value: a, label: `d${a}`, selected: a === i }));
}
function Yt(t) {
  const i = Number(t);
  return Number.isInteger(i) && i >= 2 && i <= 1e4 ? i : 20;
}
function ii(t) {
  return t === "low" ? "low" : "high";
}
function kn(t, i = 20) {
  var n;
  const e = (t == null ? void 0 : t.dice) ?? (t == null ? void 0 : t.terms) ?? [];
  for (const s of e) {
    if (Number((s == null ? void 0 : s.faces) ?? (s == null ? void 0 : s._faces)) !== i) continue;
    const r = (n = s.results) == null ? void 0 : n.find((a) => a.active !== !1 && !a.discarded && !a.rerolled), o = Number((r == null ? void 0 : r.result) ?? (r == null ? void 0 : r.value));
    if (Number.isInteger(o) && o >= 1 && o <= i) return o;
  }
  return null;
}
const H = {
  critical_success: {
    profileId: "critical_success",
    id: "critical_success",
    label: "Critical Success",
    handshakeSpoof: { codeLength: 4, symbolCount: 6, tries: 7, freeSymbols: 1 },
    traceDurationSeconds: 95,
    hintsEnabled: !0,
    visualGlitchIntensity: 0.15,
    nodeIntrusion: {
      traceDurationSeconds: 95,
      nodeCount: 14,
      firewallCount: 2,
      decoyCount: 2,
      allowFirewallOnMainPath: !1,
      routeCount: 3,
      showTarget: !0,
      radarEnabled: !0,
      claimDurationSeconds: 0.35,
      firewallClaimMultiplier: 1.5,
      firewallPenaltySeconds: 4,
      decoyPenaltySeconds: 2
    },
    signalAlignment: {
      traceDurationSeconds: 95,
      channelCount: 2,
      tolerance: 8,
      signalDriftSpeed: 0,
      noiseLevel: 0.05,
      lockHoldSeconds: 2.5,
      targetRevealRadius: 100,
      destabilizationPenaltySeconds: 0
    },
    packetSwitchboard: {
      traceDurationSeconds: 95,
      laneCount: 3,
      columnCount: 5,
      deliveryGoal: 5,
      packetIntervalSeconds: 3.2,
      packetStepSeconds: 1.2,
      previewCount: 4,
      misroutePenaltySeconds: 2,
      maxActivePackets: 1,
      entryHoldSeconds: 2.5
    },
    prismLock: {
      traceDurationSeconds: 95,
      ringCount: 2,
      slotCount: 8,
      receiverCount: 3,
      blockersPerRing: 0,
      iceReceiverCount: 0,
      switchableRingCount: 0,
      scrambleSteps: 2,
      icePenaltySeconds: 0
    }
  },
  strong_success: {
    profileId: "strong_success",
    id: "strong_success",
    label: "Strong Success",
    handshakeSpoof: { codeLength: 4, symbolCount: 6, tries: 6, freeSymbols: 0 },
    traceDurationSeconds: 75,
    hintsEnabled: !1,
    visualGlitchIntensity: 0.25,
    nodeIntrusion: {
      traceDurationSeconds: 75,
      nodeCount: 16,
      firewallCount: 3,
      decoyCount: 3,
      allowFirewallOnMainPath: !1,
      routeCount: 3,
      showTarget: !1,
      radarEnabled: !0,
      claimDurationSeconds: 0.45,
      firewallClaimMultiplier: 1.6,
      firewallPenaltySeconds: 5,
      decoyPenaltySeconds: 3
    },
    signalAlignment: {
      traceDurationSeconds: 75,
      channelCount: 3,
      tolerance: 7,
      signalDriftSpeed: 0.15,
      noiseLevel: 0.12,
      lockHoldSeconds: 3,
      targetRevealRadius: 30,
      destabilizationPenaltySeconds: 2
    },
    packetSwitchboard: {
      traceDurationSeconds: 75,
      laneCount: 4,
      columnCount: 5,
      deliveryGoal: 6,
      packetIntervalSeconds: 2.6,
      packetStepSeconds: 0.95,
      previewCount: 3,
      misroutePenaltySeconds: 3,
      maxActivePackets: 1,
      entryHoldSeconds: 2
    },
    prismLock: {
      traceDurationSeconds: 75,
      ringCount: 3,
      slotCount: 8,
      receiverCount: 4,
      blockersPerRing: 0,
      iceReceiverCount: 0,
      switchableRingCount: 0,
      scrambleSteps: 3,
      icePenaltySeconds: 2
    }
  },
  success: {
    profileId: "success",
    id: "success",
    label: "Success",
    handshakeSpoof: { codeLength: 4, symbolCount: 7, tries: 6, freeSymbols: 0 },
    traceDurationSeconds: 60,
    hintsEnabled: !1,
    visualGlitchIntensity: 0.4,
    nodeIntrusion: {
      traceDurationSeconds: 60,
      nodeCount: 18,
      firewallCount: 4,
      decoyCount: 4,
      allowFirewallOnMainPath: !1,
      routeCount: 3,
      showTarget: !1,
      radarEnabled: !1,
      claimDurationSeconds: 0.6,
      firewallClaimMultiplier: 1.75,
      firewallPenaltySeconds: 6,
      decoyPenaltySeconds: 4
    },
    signalAlignment: {
      traceDurationSeconds: 60,
      channelCount: 3,
      tolerance: 5,
      signalDriftSpeed: 0.35,
      noiseLevel: 0.2,
      lockHoldSeconds: 4,
      targetRevealRadius: 20,
      destabilizationPenaltySeconds: 4
    },
    packetSwitchboard: {
      traceDurationSeconds: 60,
      laneCount: 4,
      columnCount: 6,
      deliveryGoal: 6,
      packetIntervalSeconds: 2.75,
      packetStepSeconds: 1,
      previewCount: 3,
      misroutePenaltySeconds: 3,
      maxActivePackets: 2,
      entryHoldSeconds: 1.5
    },
    prismLock: {
      traceDurationSeconds: 60,
      ringCount: 3,
      slotCount: 10,
      receiverCount: 4,
      blockersPerRing: 1,
      iceReceiverCount: 1,
      switchableRingCount: 0,
      scrambleSteps: 3,
      icePenaltySeconds: 4
    }
  },
  failure_but_playable: {
    profileId: "failure_but_playable",
    handshakeSpoof: { codeLength: 4, symbolCount: 8, tries: 5, freeSymbols: 0 },
    id: "failure_but_playable",
    label: "Failure, But Playable",
    traceDurationSeconds: 45,
    hintsEnabled: !1,
    visualGlitchIntensity: 0.65,
    nodeIntrusion: {
      traceDurationSeconds: 45,
      nodeCount: 20,
      firewallCount: 6,
      decoyCount: 5,
      allowFirewallOnMainPath: !1,
      routeCount: 2,
      showTarget: !1,
      radarEnabled: !1,
      claimDurationSeconds: 0.75,
      firewallClaimMultiplier: 2,
      firewallPenaltySeconds: 8,
      decoyPenaltySeconds: 5
    },
    signalAlignment: {
      traceDurationSeconds: 45,
      channelCount: 4,
      tolerance: 4,
      signalDriftSpeed: 0.55,
      noiseLevel: 0.32,
      lockHoldSeconds: 5,
      targetRevealRadius: 12,
      destabilizationPenaltySeconds: 6
    },
    packetSwitchboard: {
      traceDurationSeconds: 45,
      laneCount: 5,
      columnCount: 6,
      deliveryGoal: 8,
      packetIntervalSeconds: 1.55,
      packetStepSeconds: 0.68,
      previewCount: 1,
      misroutePenaltySeconds: 7,
      maxActivePackets: 3,
      entryHoldSeconds: 1
    },
    prismLock: {
      traceDurationSeconds: 45,
      ringCount: 4,
      slotCount: 12,
      receiverCount: 5,
      blockersPerRing: 1,
      iceReceiverCount: 2,
      switchableRingCount: 1,
      scrambleSteps: 4,
      icePenaltySeconds: 6
    }
  },
  critical_failure: {
    profileId: "critical_failure",
    id: "critical_failure",
    label: "Critical Failure",
    handshakeSpoof: { codeLength: 5, symbolCount: 9, tries: 5, freeSymbols: 0 },
    traceDurationSeconds: 24,
    hintsEnabled: !1,
    visualGlitchIntensity: 0.9,
    nodeIntrusion: {
      traceDurationSeconds: 24,
      nodeCount: 24,
      firewallCount: 10,
      decoyCount: 8,
      allowFirewallOnMainPath: !1,
      routeCount: 1,
      showTarget: !1,
      radarEnabled: !1,
      claimDurationSeconds: 1.2,
      firewallClaimMultiplier: 2.25,
      firewallPenaltySeconds: 12,
      decoyPenaltySeconds: 8
    },
    signalAlignment: {
      traceDurationSeconds: 24,
      channelCount: 4,
      tolerance: 3,
      signalDriftSpeed: 0.6,
      noiseLevel: 0.5,
      lockHoldSeconds: 5,
      targetRevealRadius: 6,
      destabilizationPenaltySeconds: 6
    },
    packetSwitchboard: {
      traceDurationSeconds: 24,
      laneCount: 6,
      columnCount: 7,
      deliveryGoal: 9,
      packetIntervalSeconds: 1.1,
      packetStepSeconds: 0.55,
      previewCount: 1,
      misroutePenaltySeconds: 10,
      maxActivePackets: 4,
      entryHoldSeconds: 0.5
    },
    prismLock: {
      traceDurationSeconds: 24,
      ringCount: 4,
      slotCount: 12,
      receiverCount: 6,
      blockersPerRing: 2,
      iceReceiverCount: 3,
      switchableRingCount: 1,
      scrambleSteps: 5,
      icePenaltySeconds: 8
    }
  }
};
function ne(t) {
  return {
    ...t,
    ...t.nodeIntrusion,
    ...t.signalAlignment,
    ...t.packetSwitchboard,
    ...t.prismLock,
    allowMainPathFirewalls: t.nodeIntrusion.allowFirewallOnMainPath
  };
}
function si(t, i) {
  if (t == null || t === "") return null;
  if (typeof t != "string" || !Object.hasOwn(H, t)) throw new Error(`Choose a valid ${i}.`);
  return t;
}
function Be(t) {
  return si(t, "Quick Hack outcome");
}
function Ve(t) {
  return si(t, "predetermined result");
}
function Y(t = 0, i = 10, e = null, n = {}) {
  const s = Be(n.quickOutcome) ?? Ve(n.predeterminedOutcome);
  if (s) return ne(H[s]);
  if (["system", "sheet"].includes(n.rollSource) && Object.hasOwn(H, n.systemOutcome ?? ""))
    return ne(H[n.systemOutcome]);
  const r = Number(t) || 0, o = Number.isFinite(Number(i)) ? Number(i) : 10, a = Number(e), c = Yt(n.dieSides), u = ii(n.rollDirection) === "low", l = u ? o - r : r - o;
  return a === (u ? c : 1) ? ne(H.critical_failure) : a === (u ? 1 : c) ? ne(H.critical_success) : l <= -10 ? ne(H.critical_failure) : l >= 10 ? ne(H.critical_success) : l >= 5 ? ne(H.strong_success) : l >= 0 ? ne(H.success) : ne(H.failure_but_playable);
}
const Qt = "holosuite-hacking", ri = {
  connect: { key: "soundConnect", label: "Connection" },
  tap: { key: "soundTap", label: "Button Press" },
  good: { key: "soundGood", label: "Correct Action" },
  bad: { key: "soundBad", label: "Mistake or Warning" },
  win: { key: "soundWin", label: "Access Granted" },
  lose: { key: "soundLose", label: "Access Denied" },
  trace: { key: "soundTrace", label: "Trace Loop" }
};
let et = null;
function ss() {
  for (const [t, { key: i, label: e }] of Object.entries(ri))
    game.settings.register(Qt, i, {
      name: `Hacking Sound (${e})`,
      hint: t === "trace" ? "Loops during the active trace. Clear the path to use the built-in hum." : "Upload or choose an audio file. Clear the path to use the built-in effect.",
      scope: "world",
      config: !0,
      type: String,
      filePicker: "audio",
      default: ""
    });
}
function Cn(t, i, e) {
  try {
    const n = Number(game.settings.get(t, i));
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : e;
  } catch {
    return e;
  }
}
function At() {
  return Cn(Qt, "soundVolume", 0) * Cn("core", "globalInterfaceVolume", 1);
}
function Mn() {
  try {
    return et ?? (et = new AudioContext()), et.state === "suspended" && et.resume().catch(() => {
    }), et;
  } catch {
    return null;
  }
}
class rs {
  constructor(i) {
    g(this, "hum", null);
    g(this, "clips", /* @__PURE__ */ new Map());
    g(this, "traceClip", null);
    g(this, "disposed", !1);
    this.voice = i;
  }
  clip(i) {
    if (!this.clips.has(i)) {
      const n = game.settings.get(Qt, ri[i].key);
      this.clips.set(i, typeof n == "string" && n.trim() ? new Audio(n.trim()) : null);
    }
    const e = this.clips.get(i);
    return e != null && e.error ? null : e;
  }
  playCue(i, e) {
    const n = At();
    if (this.disposed || !n) return;
    const s = this.clip(i);
    if (!s) {
      e();
      return;
    }
    s.volume = n, s.currentTime = 0, s.play().catch((r) => {
      !this.disposed && r.name !== "AbortError" && e();
    });
  }
  tone(i, e, n, s = 0, r = i) {
    const o = At(), a = o > 0 ? Mn() : null;
    if (!a) return;
    const { wave: c, pitch: u } = this.voice, l = n * o * (c === "square" || c === "sawtooth" ? 0.45 : 1), d = a.currentTime + s, h = d + e, f = a.createOscillator(), m = a.createGain();
    f.type = c, f.frequency.setValueAtTime(i * u, d), f.frequency.exponentialRampToValueAtTime(r * u, h), m.gain.setValueAtTime(0, d), m.gain.linearRampToValueAtTime(l, d + 0.01), m.gain.exponentialRampToValueAtTime(5e-4, h), f.connect(m).connect(a.destination), f.onended = () => m.disconnect(), f.start(d), f.stop(h + 0.02);
  }
  connect() {
    this.playCue("connect", () => {
      this.tone(90, 1.5, 0.2, 0, 420);
      for (let i = 0; i < 5; i += 1) this.tone(400 + i * 70, 0.05, 0.1, 0.25 + i * 0.25);
    });
  }
  tap() {
    this.playCue("tap", () => this.tone(520, 0.05, 0.1));
  }
  good() {
    this.playCue("good", () => {
      this.tone(560, 0.09, 0.15), this.tone(840, 0.12, 0.15, 0.08);
    });
  }
  bad() {
    this.playCue("bad", () => this.tone(210, 0.22, 0.24, 0, 120));
  }
  win() {
    this.playCue("win", () => {
      [392, 523, 659, 784].forEach((i, e) => this.tone(i, 0.4, 0.22, e * 0.12));
    });
  }
  lose() {
    this.playCue("lose", () => {
      for (let i = 0; i < 3; i += 1)
        this.tone(640, 0.34, 0.22, i * 0.72, 430), this.tone(430, 0.34, 0.22, 0.36 + i * 0.72, 640);
    });
  }
  setTrace(i) {
    const e = At();
    if (this.disposed || !e) {
      this.stopTrace();
      return;
    }
    const n = Math.max(0, Math.min(1, i / 100)), s = this.clip("trace");
    if (s) {
      if (s.volume = (0.3 + n * 0.7) * e, this.traceClip === s) return;
      this.traceClip = s, s.loop = !0, s.play().catch((o) => {
        this.traceClip !== s || o.name === "AbortError" || (this.clips.set("trace", null), this.stopTrace(), this.setTrace(i));
      });
      return;
    }
    this.traceClip && this.stopTrace();
    const r = Mn();
    if (r) {
      if (!this.hum) {
        const o = r.createOscillator(), a = r.createGain();
        o.type = "triangle", o.frequency.value = 70, a.gain.value = 0, o.connect(a).connect(r.destination), o.start(), this.hum = { oscillator: o, gain: a };
      }
      this.hum.oscillator.frequency.setTargetAtTime(70 + n * 85, r.currentTime, 0.3), this.hum.gain.gain.setTargetAtTime((0.03 + n * 0.07) * e, r.currentTime, 0.3);
    }
  }
  stopTrace() {
    if (this.traceClip && (this.traceClip.pause(), this.traceClip.currentTime = 0, this.traceClip = null), !this.hum) return;
    const { oscillator: i, gain: e } = this.hum;
    this.hum = null, i.stop(), e.disconnect();
  }
  dispose() {
    this.disposed = !0, this.stopTrace();
    for (const i of this.clips.values()) i == null || i.pause();
    this.clips.clear();
  }
}
const os = "holosuite-hacking", It = "holosuite", Te = {
  holosuite: {
    label: "HoloSuite (standard)",
    name: "",
    logo: '<path d="M24 4L42 14V34L24 44L6 34V14Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15 17V31M33 17V31M15 24H33" fill="none" stroke="currentColor" stroke-width="4"/>',
    connecting: "Opening a hidden connection",
    greeting: "Stay quiet and work fast.",
    winTitle: "",
    winText: "",
    loseTitle: "",
    loseText: "",
    sound: { wave: "sine", pitch: 1 }
  },
  street: {
    label: "Street door",
    name: "Street lock",
    logo: '<path d="M6 41V15L24 5L42 15V41Z" fill="currentColor"/><path d="M16 41V22H32V41Z" fill="var(--hh-bg)"/><circle cx="28" cy="32" r="2.5" fill="currentColor"/>',
    connecting: "Clipping onto the wires",
    greeting: "Dodgy wiring. This should be easy.",
    winTitle: "You're in",
    winText: "It's open. Quick, inside.",
    loseTitle: "Someone heard that",
    loseText: "Upstairs light just came on.",
    sound: { wave: "square", pitch: 1 }
  },
  corporation: {
    label: "Corporation",
    name: "Corporate network",
    logo: '<circle cx="24" cy="24" r="20" fill="currentColor"/><path d="M24 8L29 24L24 40L19 24Z" fill="var(--hh-bg)"/><path d="M8 24L24 20L40 24L24 28Z" fill="var(--hh-bg)" opacity=".7"/>',
    connecting: "Verifying your visit",
    greeting: "Welcome. Your visit may be recorded.",
    winTitle: "Access approved",
    winText: "Thank you. Have a productive day.",
    loseTitle: "Security is on its way",
    loseText: "We noticed something unusual.",
    sound: { wave: "sine", pitch: 1.6 }
  },
  cassette: {
    label: "Cassette Futurism",
    name: "Mainframe",
    logo: '<path d="M7 9H41L45 13V37L41 40H7L3 37V13Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M11 40L14 33H34L37 40" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14 16H34" stroke="currentColor" stroke-width="2.5"/><g class="hh-reel"><circle cx="16" cy="25" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M16 20V25L20 28M16 25L12 28" stroke="currentColor" stroke-width="1.6"/></g><g class="hh-reel"><circle cx="32" cy="25" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M32 20V25L36 28M32 25L28 28" stroke="currentColor" stroke-width="1.6"/></g>',
    connecting: "Loading tape, side A",
    greeting: "Please stand by, operator.",
    winTitle: "System unlocked",
    winText: "Good evening, operator.",
    loseTitle: "Tape rejected",
    loseText: "Your supervisor has been notified.",
    sound: { wave: "square", pitch: 1.35 }
  },
  ship: {
    label: "Old ship",
    name: "Ship computer",
    logo: '<path d="M4 25L16 17H34L45 25L34 33H16Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 17L10 7M16 33L10 43M27 17V33" fill="none" stroke="currentColor" stroke-width="3"/>',
    connecting: "Waking the computer",
    greeting: "Hello? Is someone there?",
    winTitle: "Welcome aboard",
    winText: "It is nice to have a crew again.",
    loseTitle: "Sealing the doors",
    loseText: "You are not my crew.",
    sound: { wave: "triangle", pitch: 1.3 }
  }
};
function Se(t) {
  return typeof t == "string" && Object.hasOwn(Te, t) ? t : It;
}
function Xt(t) {
  return String(t ?? "").trim().slice(0, 48);
}
function Zt() {
  return Se(game.settings.get(os, "defaultTarget"));
}
function oi(t) {
  return Object.entries(Te).map(([i, { label: e }]) => ({ id: i, label: e, selected: i === t }));
}
const In = 1900;
function Ln(t) {
  const i = document.createElement("template");
  return i.innerHTML = `<svg class="hh-target-logo" viewBox="0 0 48 48" aria-hidden="true">${t.logo}</svg>`, i.content.firstElementChild;
}
function ai(t, i) {
  const e = t.closest(":is(.window-app, .application, .app).holosuite-hacking-window"), n = t.closest(".window-content");
  for (const s of [e, n, t])
    s && (i === It ? delete s.dataset.hackTarget : s.dataset.hackTarget = i);
}
function me(t, i, e = "") {
  const n = document.createElement(t);
  return n.className = i, n.textContent = e, n;
}
class as {
  constructor(i, e = {}) {
    g(this, "targetId");
    g(this, "targetName");
    g(this, "target");
    g(this, "sound");
    g(this, "introStartedAt", null);
    g(this, "introDone", !1);
    g(this, "endingShown", !1);
    g(this, "boundRoot", null);
    this.app = i, this.targetId = Se(e.target), this.target = Te[this.targetId], this.targetName = Xt(e.targetName) || this.target.name, this.sound = new rs(this.target.sound);
  }
  /** Runs after every render, because Foundry replaces the window's content each time. */
  attach(i) {
    ai(i, this.targetId), this.targetName && this.showTargetName(i), i !== this.boundRoot && (this.boundRoot = i, i.addEventListener("click", (r) => {
      const o = r.target.closest("button");
      o && !o.matches("[data-action=close], [data-action=abort]") && this.sound.tap();
    }, { capture: !0 }));
    const { hasStarted: e, result: n } = this.app.state ?? {}, s = i.querySelector(".hh-result");
    s ? this.showEnding(s, n === "success") : !e && !n ? this.showIntro(i) : this.introDone = !0;
  }
  report(i) {
    var e;
    (e = this.app.state) != null && e.result || (i === "success" ? this.sound.good() : i !== "neutral" && this.sound.bad());
  }
  sync({ hasStarted: i, result: e, traceProgress: n }) {
    i && !e && !this.app.readOnly && !this.app.liveEnded ? this.sound.setTrace(n) : this.sound.stopTrace();
  }
  dispose() {
    this.introDone = !0, this.sound.dispose();
  }
  showTargetName(i) {
    const e = i.querySelector(".hh-brand .hh-protocol");
    if (!e) return;
    const n = me("span", "hh-target-name", this.targetName);
    n.prepend(Ln(this.target)), e.replaceWith(n);
  }
  showIntro(i) {
    if (this.introDone) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || i.classList.contains("has-reduced-effects")) {
      this.introDone = !0;
      return;
    }
    this.introStartedAt === null && (this.introStartedAt = performance.now(), this.sound.connect());
    const n = performance.now() - this.introStartedAt;
    if (n >= In) {
      this.introDone = !0;
      return;
    }
    const s = me("div", "hh-intro");
    s.title = "Click to skip", s.style.setProperty("--intro-elapsed", `${-Math.round(n)}ms`);
    const r = me("div", "hh-intro-bar");
    r.append(document.createElement("span")), s.append(
      Ln(this.target),
      me("strong", "hh-intro-title", this.targetName || String(this.app.title ?? "Connecting")),
      me("p", "hh-intro-status", `${this.target.connecting}…`),
      r,
      me("p", "hh-intro-greeting", this.target.greeting)
    );
    const o = () => {
      this.introDone = !0, s.remove();
    };
    s.addEventListener("click", o), window.setTimeout(o, In - n), i.append(s);
  }
  showEnding(i, e) {
    const n = e ? this.target.winTitle : this.target.loseTitle, s = e ? this.target.winText : this.target.loseText, r = i.querySelector("h3");
    n && r && (r.textContent = n), s && r && r.after(me("p", "hh-result-quote", s)), !this.endingShown && (this.endingShown = !0, this.introDone = !0, i.classList.add("is-fresh"), this.sound.stopTrace(), e ? this.sound.win() : this.sound.lose());
  }
}
const en = /* @__PURE__ */ new Map(), ke = /* @__PURE__ */ new Map();
function Re(t) {
  const i = String((t == null ? void 0 : t.id) ?? "").trim();
  if (!i || typeof (t == null ? void 0 : t.create) != "function")
    throw new Error("HoloSuite Hacking minigames require an id and create(options) function.");
  en.set(i, {
    title: String(t.title ?? i),
    icon: String(t.icon ?? "fa-solid fa-terminal"),
    ...t,
    id: i
  });
}
function Ft(t) {
  return en.get(String(t ?? ""));
}
function Tn() {
  return [...en.values()];
}
function cs(t, i = {}) {
  var a, c, u, l;
  const e = Ft(t);
  if (!e)
    return (c = (a = ui.notifications) == null ? void 0 : a.warn) == null || c.call(a, `Unknown HoloSuite hacking minigame: ${t}`), null;
  const n = String(i.liveSessionId ?? ""), s = i.readOnly && n ? `${e.id}:spectator:${n}` : e.id;
  (l = (u = ke.get(s)) == null ? void 0 : u.close) == null || l.call(u);
  const r = e.create(i);
  r.presentation = new as(r, i), r.feedback && (r.feedback.listener = r.presentation);
  const o = r.close.bind(r);
  return r.close = async (...d) => (ke.get(s) === r && ke.delete(s), r.presentation.dispose(), o(...d)), ke.set(s, r), r.render(!0), r;
}
function ls(t) {
  return t ? ke.get(String(t)) ?? null : [...ke.values()].at(-1) ?? null;
}
function us() {
  var o, a, c, u;
  const t = globalThis.game, i = t == null ? void 0 : t.system, e = (o = t == null ? void 0 : t.world) == null ? void 0 : o.system, n = (a = t == null ? void 0 : t.data) == null ? void 0 : a.system, r = [
    i == null ? void 0 : i.id,
    (c = i == null ? void 0 : i._source) == null ? void 0 : c.id,
    (u = i == null ? void 0 : i.data) == null ? void 0 : u.id,
    typeof i == "string" ? i : null,
    typeof e == "string" ? e : e == null ? void 0 : e.id,
    typeof n == "string" ? n : n == null ? void 0 : n.id
  ].find((l) => typeof l == "string" && l.trim());
  return String(r ?? "").trim().toLocaleLowerCase();
}
function ue(...t) {
  const i = us();
  return !!i && t.some((e) => String(e).trim().toLocaleLowerCase() === i);
}
function te() {
  return ue("CoC7");
}
function j(t) {
  const i = document.createElement("div");
  return i.textContent = String(t ?? ""), i.innerHTML.replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function gt() {
  return tn().filter((i) => !i.isGM).sort((i, e) => +(e.active !== !1) - +(i.active !== !1));
}
function tn() {
  var t;
  return Array.isArray(game.users) ? game.users : ((t = game.users) == null ? void 0 : t.contents) ?? [...game.users ?? []];
}
function Ne(t) {
  var e, n;
  const i = String(t ?? "");
  return ((n = (e = game.users) == null ? void 0 : e.get) == null ? void 0 : n.call(e, i)) ?? tn().find((s) => s.id === i) ?? null;
}
function Lt() {
  var t;
  return Array.isArray(game.actors) ? game.actors : ((t = game.actors) == null ? void 0 : t.contents) ?? [...game.actors ?? []];
}
function se(t) {
  var e, n;
  const i = String(t ?? "");
  return ((n = (e = game.actors) == null ? void 0 : e.get) == null ? void 0 : n.call(e, i)) ?? Lt().find((s) => s.id === i || s.uuid === i) ?? null;
}
function Ie(t) {
  const i = t == null ? void 0 : t.character;
  return i ? typeof i == "string" ? se(i) : i : null;
}
function re(t, i) {
  var s, r, o, a;
  if (!t || !i) return !1;
  if (t === Ie(i) || (s = t.testUserPermission) != null && s.call(t, i, "OWNER")) return !0;
  const e = ((o = (r = globalThis.CONST) == null ? void 0 : r.DOCUMENT_OWNERSHIP_LEVELS) == null ? void 0 : o.OWNER) ?? 3, n = t.ownership ?? ((a = t.data) == null ? void 0 : a.permission) ?? {};
  return Number(n[i.id] ?? n.default ?? 0) >= e;
}
function ds() {
  var t, i, e;
  return ((e = (i = (t = canvas == null ? void 0 : canvas.tokens) == null ? void 0 : t.controlled) == null ? void 0 : i[0]) == null ? void 0 : e.actor) ?? null;
}
function Tt(t) {
  const i = Ie(t) ? [Ie(t)] : [], e = Lt().filter((s) => re(s, t));
  return [...new Map([...i, ...e].filter(Boolean).map((s) => [s.id, s])).values()].sort((s, r) => s.name.localeCompare(r.name));
}
function Nn(t = "") {
  const i = gt(), e = i.find((s) => s.id === t);
  return (e ? Tt(e) : Lt()).filter((s) => !e || re(s, e)).map((s) => ({
    id: s.id,
    name: s.name,
    owners: i.filter((r) => re(s, r))
  })).sort((s, r) => s.name.localeCompare(r.name));
}
const hs = {
  acr: "Acrobatics",
  ani: "Animal Handling",
  arc: "Arcana",
  ath: "Athletics",
  com: "Computers",
  cmp: "Computers",
  comp: "Computers",
  computer: "Computers",
  computers: "Computers",
  dec: "Deception",
  eng: "Engineering",
  hack: "Hacking",
  hak: "Hacking",
  hacking: "Hacking",
  his: "History",
  ins: "Insight",
  int: "Intelligence",
  itm: "Intimidation",
  inv: "Investigation",
  lor: "Lore",
  med: "Medicine",
  nat: "Nature",
  per: "Persuasion",
  pil: "Piloting",
  prc: "Perception",
  prf: "Performance",
  rel: "Religion",
  sci: "Science",
  slt: "Sleight of Hand",
  soc: "Social",
  ste: "Stealth",
  sur: "Survival",
  tech: "Technology",
  tec: "Technology",
  technology: "Technology"
};
function pt(t) {
  const i = nn(t);
  if (i && typeof i == "object") {
    const e = Object.entries(i).map(([n, s]) => ({
      id: Pe(s) ? fs(s, Object.values(i)) : n,
      name: Ke(n, s),
      label: gs(n, s),
      modifier: We(s)
    }));
    if (e.length) return e.sort((n, s) => n.label.localeCompare(s.label));
  }
  return [];
}
function ot() {
  return "HoloSuite couldn't find skills for the selected character in this system. Choose Roll from character sheet, roll normally, and click Use for hacking on the chat result. Or choose Custom dice roll under Roll source and enter modifiers in Static modifier. If the character has skills, report this to magetowerfoundry@gmail.com so support can be added in an update. Include the system name/version, Foundry and HoloSuite module versions.";
}
function de(t, i) {
  var e;
  return ((e = nn(t)) == null ? void 0 : e[Fe(t, i)]) ?? null;
}
function nn(t) {
  var s, r;
  const i = ue("pf2e", "sf2e") ? (t == null ? void 0 : t.skills) ?? ((s = t == null ? void 0 : t.system) == null ? void 0 : s.skills) : (r = t == null ? void 0 : t.system) == null ? void 0 : r.skills;
  if (!ue("CoC7", "cyberpunk-red-core") && i && Object.keys(i).length) return i;
  const e = t == null ? void 0 : t.items, n = Array.isArray(e) ? e : (e == null ? void 0 : e.contents) ?? (e != null && e.values ? [...e.values()] : []);
  return Object.fromEntries(n.filter((o) => Pe(o) && o.id && o.name).map((o) => [o.id, o]));
}
function Pe(t) {
  return (t == null ? void 0 : t.type) === "skill" && t.system && typeof t.system == "object";
}
function fs(t, i) {
  var n, s, r;
  const e = te() ? (r = (s = (n = t.flags) == null ? void 0 : n.CoC7) == null ? void 0 : s.cocidFlag) == null ? void 0 : r.id : null;
  return typeof e == "string" && e && i.filter((o) => {
    var a, c, u;
    return ((u = (c = (a = o.flags) == null ? void 0 : a.CoC7) == null ? void 0 : c.cocidFlag) == null ? void 0 : u.id) === e;
  }).length === 1 ? e : i.filter((o) => o.name === t.name).length === 1 ? t.name : t.id;
}
function ms(t) {
  if (!te() || !Pe(t)) return null;
  const n = (Number.parseInt(String(game.system.version ?? "0"), 10) >= 8 ? [t.system.value] : [t.value, t.system.value]).find(sn);
  return n === void 0 ? null : Number(n);
}
function Fe(t, i) {
  var u, l;
  const e = String(i ?? "").trim(), n = nn(t) ?? {};
  if (Object.hasOwn(n, e)) return e;
  const s = e.toLocaleLowerCase(), r = ue("cyberpunk-red-core") ? (l = (u = t == null ? void 0 : t.system) == null ? void 0 : u.skills) == null ? void 0 : l[e] : null, o = (r == null ? void 0 : r.id) ?? (r == null ? void 0 : r._id), a = String((r == null ? void 0 : r.name) ?? (r == null ? void 0 : r.label) ?? "").trim().toLocaleLowerCase(), c = Object.entries(n).filter(([d, h]) => {
    var f, m, p;
    return d.toLocaleLowerCase() === s || (h == null ? void 0 : h.uuid) === e || o && (h == null ? void 0 : h.id) === o || a && String((h == null ? void 0 : h.name) ?? "").trim().toLocaleLowerCase() === a || te() && ((p = (m = (f = h == null ? void 0 : h.flags) == null ? void 0 : f.CoC7) == null ? void 0 : m.cocidFlag) == null ? void 0 : p.id) === e || Ke(d, h).toLocaleLowerCase() === s;
  });
  return c.length === 1 ? c[0][0] : e;
}
function Ke(t, i) {
  var a, c, u, l, d, h;
  if (Pe(i)) return String(i.name ?? t);
  const e = (l = (u = (c = globalThis.CONFIG) == null ? void 0 : c[String(((a = game.system) == null ? void 0 : a.id) ?? "").toUpperCase()]) == null ? void 0 : u.skills) == null ? void 0 : l[t], n = typeof e == "string" ? e : (e == null ? void 0 : e.label) ?? (e == null ? void 0 : e.name), s = (i == null ? void 0 : i.label) ?? (i == null ? void 0 : i.name) ?? (i == null ? void 0 : i.localizedName) ?? n ?? t ?? "Skill", r = String(((h = (d = game.i18n) == null ? void 0 : d.localize) == null ? void 0 : h.call(d, s)) ?? s).trim(), o = r.toLowerCase().replace(/[^a-z0-9]/g, "");
  return String(hs[o] ?? r).replace(/[_-]/g, " ").replace(/\b\w/g, (f) => f.toUpperCase());
}
function We(t) {
  var s, r, o, a, c, u, l, d, h, f;
  if (Pe(t)) return 0;
  if (typeof t == "number") return t;
  if (!t || typeof t != "object") return 0;
  const e = [
    // Prefer the system's computed total; mod can be just the ability bonus.
    t == null ? void 0 : t.total,
    (s = t == null ? void 0 : t.total) == null ? void 0 : s.value,
    (r = t == null ? void 0 : t.check) == null ? void 0 : r.total,
    (o = t == null ? void 0 : t.check) == null ? void 0 : o.mod,
    (a = t == null ? void 0 : t.roll) == null ? void 0 : a.total,
    t == null ? void 0 : t.mod,
    (c = t == null ? void 0 : t.mod) == null ? void 0 : c.value,
    t == null ? void 0 : t.modifier,
    (u = t == null ? void 0 : t.modifier) == null ? void 0 : u.value,
    t == null ? void 0 : t.value,
    (l = t == null ? void 0 : t.value) == null ? void 0 : l.value,
    t == null ? void 0 : t.bonus,
    (d = t == null ? void 0 : t.bonus) == null ? void 0 : d.value,
    t == null ? void 0 : t.check,
    t == null ? void 0 : t.roll,
    (h = t == null ? void 0 : t.roll) == null ? void 0 : h.mod,
    t == null ? void 0 : t.rank,
    t == null ? void 0 : t.ranks
  ].find(sn);
  if (e !== void 0) return Number(e);
  const n = [];
  return ci(t, n, 0), n.sort((m, p) => p.score - m.score), Number(((f = n[0]) == null ? void 0 : f.value) ?? 0);
}
function gs(t, i) {
  var r, o;
  const e = Ke(t, i);
  if (((o = (r = game.settings) == null ? void 0 : r.get) == null ? void 0 : o.call(r, "holosuite-hacking", "showSkillModifiers")) !== !0) return e;
  if (Pe(i)) {
    const a = ms(i);
    return a === null ? e : `${e} (${a}%)`;
  }
  const n = We(i), s = n >= 0 ? "+" : "-";
  return `${e} (${s}${Math.abs(n)})`;
}
function sn(t) {
  return (typeof t == "number" || typeof t == "string" && t.trim() !== "") && Number.isFinite(Number(t));
}
function ci(t, i, e, n = "") {
  if (!(!t || typeof t != "object" || e > 4))
    for (const [s, r] of Object.entries(t)) {
      const o = n ? `${n}.${s}` : s, a = Number(r);
      if (sn(r)) {
        const c = o.toLowerCase();
        let u = 1;
        /(total|mod|modifier|bonus|check|roll|value)$/.test(c) && (u += 6), /(dc|rank|ranks|proficient|prof|trained|ability|base|label|name)/.test(c) && (u -= 4), Math.abs(a) > 30 && (u -= 5), i.push({ value: a, score: u, path: o });
      } else r && typeof r == "object" && ci(r, i, e + 1, o);
    }
}
async function ps() {
  var e, n, s;
  const t = "systems/cyberpunk-red-core/modules/chat/cpr-chat.js";
  return (await import(((s = (n = (e = globalThis.foundry) == null ? void 0 : e.utils) == null ? void 0 : n.getRoute) == null ? void 0 : s.call(n, t)) ?? `/${t}`)).default;
}
async function ys(t, i, e, n = ps) {
  var u, l, d, h;
  if (!((u = game.user) != null && u.isGM) && !re(t, game.user)) throw new Error("You must own the hacker character to roll its skills.");
  const s = de(t, i), r = ((d = (l = t.items) == null ? void 0 : l.get) == null ? void 0 : d.call(l, s == null ? void 0 : s.id)) ?? s;
  if ((r == null ? void 0 : r.type) !== "skill") throw new Error("The selected Cyberpunk RED skill is missing from this character. Choose one of the character's skill items.");
  if (typeof r.createRoll != "function" || typeof r.confirmRoll != "function")
    throw new Error("This Cyberpunk RED version does not provide the expected skill-roll methods. Use Roll from character sheet and report the system version to magetowerfoundry@gmail.com.");
  const o = await n();
  if (typeof (o == null ? void 0 : o.RenderRollCard) != "function") throw new Error("Cyberpunk RED's roll-card renderer is unavailable.");
  let a = r.createRoll("skill", t);
  if (typeof (a == null ? void 0 : a.handleRollDialog) != "function" || typeof (a == null ? void 0 : a.roll) != "function") throw new Error("Cyberpunk RED could not prepare this skill check.");
  if (!await a.handleRollDialog({ type: "macro", ctrlKey: !1, metaKey: !1 }, t, r) || (a = await r.confirmRoll(a), !a)) return null;
  if (await a.roll(), typeof a.resultTotal != "number" || !Number.isFinite(a.resultTotal)) throw new Error("Cyberpunk RED did not return a final skill-check total.");
  if (Number.isInteger(a.luck) && a.luck > 0) {
    const f = Number(t.system.stats.luck.value);
    await t.update({ "system.stats.luck.value": Math.max(0, f - a.luck) });
  }
  a.entityData = { actor: t.id, token: t.isToken ? ((h = t.token) == null ? void 0 : h.id) ?? null : null, item: r.id }, await o.RenderRollCard(a);
  const c = Y(a.resultTotal, e + 1, null, { dieSides: 10, rollDirection: "high" });
  return { total: a.resultTotal, systemOutcome: c.profileId, systemResult: a };
}
function _e() {
  return ue("dnd5e", "pf2e", "sf2e", "CoC7", "cyberpunk-red-core");
}
async function Ss(t, i, e = {}) {
  var o, a, c, u;
  if (!_e())
    throw new Error("System skill rolls are not supported by this system. Choose Roll from character sheet or Custom dice roll in the Hacking launcher.");
  if (!t || !i) throw new Error("Choose a hacker character and one of its skills before using System skill roll.");
  if (te()) return bs(t, i);
  const n = Number(e.dc ?? game.settings.get("holosuite-hacking", "defaultDc") ?? 15);
  if (!Number.isFinite(n)) throw new Error("The hacking DC must be a finite number.");
  if (ue("cyberpunk-red-core")) return ys(t, i, n);
  let s;
  if (ue("pf2e", "sf2e")) {
    const l = ((o = t.getStatistic) == null ? void 0 : o.call(t, i)) ?? ((a = t.skills) == null ? void 0 : a[i]);
    if (typeof ((c = l == null ? void 0 : l.check) == null ? void 0 : c.roll) != "function") throw new Error("This character does not have the selected system skill.");
    s = await l.check.roll({ dc: { value: n }, skipDialog: !1, createMessage: !0 });
  } else {
    if (typeof t.rollSkill != "function" || !Object.hasOwn(((u = t.system) == null ? void 0 : u.skills) ?? {}, i))
      throw new Error("This character does not have the selected system skill.");
    const [l, d] = String(game.system.version ?? "").split(".").map((h) => Number.parseInt(h, 10));
    if (!Number.isFinite(l)) throw new Error("Cannot determine the system skill-roll API version. Choose Custom dice roll.");
    l > 4 || l === 4 && d >= 1 ? s = await t.rollSkill({ skill: i, target: n }, { configure: !0 }, {
      create: !0,
      data: { flavor: e.flavor ?? "HoloSuite Hacking" }
    }) : s = await t.rollSkill(i, { targetValue: n, fastForward: !1, chatMessage: !0, flavor: e.flavor });
  }
  if (s == null || s === !1 || Array.isArray(s) && !s.length) return null;
  const r = Array.isArray(s) ? s[0] : s;
  if (typeof (r == null ? void 0 : r.total) != "number" || !Number.isFinite(r.total))
    throw new Error("The system did not return an evaluated skill roll.");
  return r;
}
async function bs(t, i) {
  const e = de(t, i);
  if ((e == null ? void 0 : e.type) !== "skill") throw new Error("This character does not have the selected CoC7 skill.");
  if (typeof t.runRoll != "function") throw new Error("This CoC7 version does not expose native skill checks. Update CoC7 or choose Custom dice roll.");
  const n = await t.runRoll({
    skillId: e.id,
    fastForward: !1,
    chatMessage: !0,
    preventStandby: !0,
    forcedCardType: !0,
    cardTypeFixed: !0
  });
  if (n == null || n === !1) return null;
  const s = n.result, r = n.successLevel;
  if (typeof s != "number" || !Number.isFinite(s) || ![-99, -1, 0, 1, 2, 3, 4].includes(r) || typeof n.passed != "boolean") throw new Error("CoC7 did not return an evaluated skill check.");
  const o = n.isFumble || r < 0 ? "critical_failure" : n.isCritical || r === 4 ? "critical_success" : n.passed ? r >= 3 ? "critical_success" : r === 2 ? "strong_success" : "success" : "failure_but_playable";
  return { total: s, systemOutcome: o, systemResult: n };
}
function vs(t) {
  var n;
  const i = Array.isArray(t.rolls) ? t.rolls : [];
  if (i.length) return i;
  if (((n = game.system) == null ? void 0 : n.id) !== "cyberpunk-red-core" || typeof t.content != "string") return [];
  const e = document.createElement("template");
  return e.innerHTML = t.content, [...e.content.querySelectorAll('.rollcard .d10-rollcard-data .d10-number-div [data-action="toggleVisibility"][data-visible-element="d10-data-details"]')].flatMap((s) => {
    var a;
    const r = ((a = s.textContent) == null ? void 0 : a.trim()) ?? "";
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(r)) return [];
    const o = Number(r);
    return Number.isFinite(o) ? [{ total: o, formula: "Final result" }] : [];
  });
}
function ws(t, i) {
  var a, c, u, l, d, h, f;
  const e = ((a = t == null ? void 0 : t.author) == null ? void 0 : a.id) ?? ((c = t == null ? void 0 : t.user) == null ? void 0 : c.id) ?? (t == null ? void 0 : t.user);
  if (!((u = game.user) != null && u.id) || e !== game.user.id || !(t != null && t.id)) return [];
  if (t.visible === !1 || t.isContentVisible === !1 || t.blind && !game.user.isGM) return [];
  const n = t.speaker ?? {}, s = ((l = n.actor) == null ? void 0 : l.id) ?? n.actor;
  if (i && s && s !== i.id) return [];
  if (i != null && i.isToken && n.token && n.token !== ((d = i.token) == null ? void 0 : d.id)) return [];
  if (i != null && i.isToken && n.scene && ((f = (h = i.token) == null ? void 0 : h.parent) != null && f.id) && n.scene !== i.token.parent.id) return [];
  const r = vs(t), o = String(t.flavor || "Sheet roll").replace(/<[^>]*>/g, "").slice(0, 100);
  return r.flatMap((m, p) => (m == null ? void 0 : m._evaluated) === !1 || (m == null ? void 0 : m.evaluated) === !1 || typeof (m == null ? void 0 : m.total) != "number" || !Number.isFinite(m.total) ? [] : [{
    id: `${t.id}:${p}`,
    messageId: t.id,
    rollIndex: p,
    total: m.total,
    label: `${o} - ${String(m.formula ?? "Roll").slice(0, 80)} = ${m.total}${n.actor ? "" : " (actor not specified)"}`
  }]);
}
function ks(t, i) {
  const e = /* @__PURE__ */ new Map();
  let n = !1;
  const s = () => [...e.values()].flatMap((l) => ws(l, t)), r = () => {
    n || i(s());
  }, u = [["createChatMessage", (l) => {
    var h, f, m;
    n || (((h = l == null ? void 0 : l.author) == null ? void 0 : h.id) ?? ((f = l == null ? void 0 : l.user) == null ? void 0 : f.id) ?? (l == null ? void 0 : l.user)) !== ((m = game.user) == null ? void 0 : m.id) || !(l != null && l.id) || (e.set(l.id, l), e.size > 50 && e.delete(e.keys().next().value), r());
  }], ["updateChatMessage", (l) => {
    !n && e.has(l.id) && (e.set(l.id, l), r());
  }], ["deleteChatMessage", (l) => {
    e.delete(l.id) && r();
  }]];
  for (const [l, d] of u) Hooks.on(l, d);
  return {
    candidates: s,
    dispose() {
      n = !0;
      for (const [l, d] of u) Hooks.off(l, d);
      e.clear();
    }
  };
}
function Pn(t, i) {
  const e = (i == null ? void 0 : i.total) ?? (typeof t == "string" && t.trim() ? Number(t) : typeof t == "number" ? t : NaN);
  if (!Number.isFinite(e)) throw new Error("Enter the final total shown by your system.");
  return {
    total: e,
    naturalRoll: null,
    systemOutcome: void 0,
    sheetMessageId: i == null ? void 0 : i.messageId,
    sheetRollIndex: i == null ? void 0 : i.rollIndex,
    roll: null
  };
}
let Rt = !1;
function Cs(t, i = {}) {
  if (!t) throw new Error("Choose a hacker character before using Roll from character sheet.");
  const e = () => {
    var n;
    return ((n = game.user) == null ? void 0 : n.isGM) || re(t, game.user);
  };
  if (!e()) throw new Error("You must own the hacker character to use its sheet roll.");
  if (Rt) throw new Error("Finish or cancel the pending character-sheet roll first.");
  return Rt = !0, new Promise((n) => {
    var w, k, L, I, v;
    let s = !1, r, o;
    const a = /* @__PURE__ */ new Map(), u = Number(((w = game.release) == null ? void 0 : w.generation) ?? String(game.version ?? "12").split(".")[0]) >= 13 ? "renderChatMessageHTML" : "renderChatMessage", l = (y) => y.querySelectorAll(".hh-chat-roll-actions").forEach((b) => b.remove()), d = (y) => {
      if (!s) {
        s = !0, o == null || o.dispose(), Hooks.off(u, p);
        for (const b of a.values()) for (const M of b) l(M);
        a.clear(), r == null || r.remove(), Rt = !1, n(y);
      }
    }, h = (y) => {
      var M, P;
      if (s) return;
      if (!e()) {
        d(null);
        return;
      }
      const b = o.candidates().find((N) => N.id === y);
      if (!b) {
        m(), (P = (M = ui.notifications) == null ? void 0 : M.warn) == null || P.call(M, "That roll is no longer available. Use a new, visible roll.");
        return;
      }
      d(Pn(void 0, b));
    }, f = (y, b) => {
      if (l(y), s || !b.length) return;
      const M = document.createElement("div");
      M.className = "hh-chat-roll-actions";
      for (const P of b) {
        const N = document.createElement("button");
        N.type = "button", N.textContent = `Use for hacking · ${P.total}${b.length > 1 ? ` (roll ${P.rollIndex + 1})` : ""}`, N.setAttribute("aria-label", `Use for hacking: ${P.label}`), N.addEventListener("click", (x) => {
          x.preventDefault(), x.stopPropagation(), h(P.id);
        }), M.appendChild(N);
      }
      (y.querySelector(".message-content") ?? y).appendChild(M);
    }, m = () => {
      if (s || !o) return;
      const y = o.candidates();
      for (const [b, M] of a) for (const P of M) f(P, y.filter((N) => N.messageId === b));
    }, p = (y, b) => {
      if (s || !(y != null && y.id)) return;
      const M = (b == null ? void 0 : b[0]) ?? b;
      if (!(M != null && M.querySelectorAll)) return;
      a.has(y.id) || a.set(y.id, /* @__PURE__ */ new Set());
      const P = a.get(y.id);
      for (const N of P) N.isConnected || (l(N), P.delete(N));
      if (P.add(M), a.size > 100) {
        const N = a.keys().next().value;
        for (const x of a.get(N)) l(x);
        a.delete(N);
      }
      f(M, (o == null ? void 0 : o.candidates().filter((N) => N.messageId === y.id)) ?? []);
    }, S = async () => {
      var y, b, M;
      try {
        if (typeof ((y = t.sheet) == null ? void 0 : y.render) != "function") throw new Error();
        await t.sheet.render(!0);
      } catch {
        (M = (b = ui.notifications) == null ? void 0 : b.warn) == null || M.call(b, "Open your character sheet manually, then roll and click Use for hacking in chat.");
      }
    };
    try {
      o = ks(t, m), Hooks.on(u, p);
      const y = de(t, i.skillId), b = i.skillLabel || (y ? Ke(i.skillId, y) : "the requested skill");
      r = document.createElement("section"), r.className = "hh-sheet-waiting", r.setAttribute("aria-label", "Pending hacking check"), r.innerHTML = `<p role="status"><strong>${j(t.name)} · Hacking check</strong><br>Roll ${j(b)} on your sheet, then click <strong>Use for hacking</strong> on your new chat roll.</p>
        <p class="hh-sheet-hint">DC ${Number(i.dc ?? 15)} · ${i.rollDirection === "low" ? "Low" : "High"} rolls are positive. Use the final skill-check total.</p>
        <div class="hh-sheet-waiting-actions"><button type="button" data-open-sheet>Open sheet</button><button type="button" data-cancel-sheet>Cancel hack</button></div>
        <details><summary>Can't use your chat roll?</summary><p>For cards without a readable result, enter the final total or number of successes. No modifiers are added.</p>
          <form><label>Final total<input type="number" name="sheetTotal" step="any" required></label><button type="submit">Use for hacking</button></form>
        </details>`, r.querySelector("[data-open-sheet]").addEventListener("click", S), r.querySelector("[data-cancel-sheet]").addEventListener("click", () => d(null)), r.querySelector("form").addEventListener("submit", (M) => {
        if (M.preventDefault(), s) return;
        if (!e()) {
          d(null);
          return;
        }
        const P = r.querySelector("[name='sheetTotal']");
        P.reportValidity() && d(Pn(P.value));
      }), document.body.appendChild(r), (L = (k = ui.sidebar) == null ? void 0 : k.activateTab) == null || L.call(k, "chat"), S();
    } catch (y) {
      d(null), (v = (I = ui.notifications) == null ? void 0 : I.warn) == null || v.call(I, `Could not start the sheet-roll check: ${y.message}`);
    }
  });
}
const pe = "holosuite-hacking";
function li() {
  return _e() ? "system" : "sheet";
}
function ee(t = {}) {
  const i = t.rollSource ?? game.settings.get(pe, "defaultRollSource");
  return {
    rollSource: i === "system" || i === "custom" || i === "sheet" ? i : li(),
    staticModifier: Ms(t.staticModifier ?? game.settings.get(pe, "defaultStaticModifier")),
    diceCount: Is(t.diceCount ?? game.settings.get(pe, "defaultDiceCount")),
    keepResult: (t.keepResult ?? game.settings.get(pe, "defaultKeepResult")) === "worst" ? "worst" : "best",
    dieSides: Yt(t.dieSides ?? game.settings.get(pe, "defaultDieSides") ?? (te() ? 100 : 20)),
    rollDirection: ii(t.rollDirection ?? game.settings.get(pe, "defaultRollDirection") ?? (te() ? "low" : "high"))
  };
}
function Ms(t) {
  const i = Number(t ?? 0);
  if (!Number.isFinite(i)) throw new Error("The static modifier must be a finite number.");
  return i;
}
function Is(t) {
  const i = Number(t);
  return Number.isInteger(i) && i >= 1 && i <= 10 ? i : 1;
}
function Ls(t, i = 0) {
  const e = ee(t), n = e.rollDirection === "high" == (e.keepResult === "best"), s = e.diceCount > 1 ? n ? "kh1" : "kl1" : "";
  return `${e.diceCount}d${e.dieSides}${s} ${i >= 0 ? "+" : "-"} ${Math.abs(i)}`;
}
async function _t(t = {}) {
  var i, e;
  try {
    const n = ee(t), s = t.actor ?? se(t.actorId), r = Fe(s, t.skillId ?? t.skill);
    if (n.rollSource === "sheet") {
      const d = await Cs(s, { ...t, ...n, skillId: r });
      return d ? { ...n, ...d } : null;
    }
    if (n.rollSource === "system") {
      const d = await Ss(s, r, t);
      return d ? te() ? {
        ...n,
        dieSides: 100,
        rollDirection: "low",
        total: d.total,
        naturalRoll: null,
        systemOutcome: d.systemOutcome,
        roll: d
      } : ue("cyberpunk-red-core") ? {
        ...n,
        dieSides: 10,
        rollDirection: "high",
        total: d.total,
        naturalRoll: null,
        systemOutcome: d.systemOutcome,
        roll: d
      } : { ...n, dieSides: 20, total: d.total, naturalRoll: kn(d, 20), systemOutcome: void 0, roll: d } : null;
    }
    const o = de(s, r), c = (o != null ? We(o) : Number(t.skillModifier ?? 0)) + n.staticModifier;
    if (!Number.isFinite(c)) throw new Error("The skill modifier must be a finite number.");
    const u = Ls(n, c), l = await new Roll(u).evaluate({ async: !0 });
    return await l.toMessage({
      speaker: ChatMessage.getSpeaker(s ? { actor: s } : void 0),
      flavor: t.flavor ?? "HoloSuite Hacking"
    }), { total: Number(l.total), naturalRoll: kn(l, n.dieSides), systemOutcome: void 0, roll: l, ...n };
  } catch (n) {
    return console.error(`${pe} | Skill check failed.`, n), (e = (i = ui.notifications) == null ? void 0 : i.warn) == null || e.call(i, `HoloSuite Hacking: ${n instanceof Error ? n.message : "Skill check failed."}`), null;
  }
}
function yt(t = {}) {
  if (t.version != null && t.version !== 1) throw new Error("Update HoloSuite Hacking to use this hack configuration.");
  if (t.version === 1 && (["minigameType", "skillId", "dc", "rollSource", "dieSides", "diceCount", "keepResult", "staticModifier", "rollDirection", "liveAudience", "quickOutcome"].some((a) => t[a] === void 0) || !["system", "sheet", "custom"].includes(t.rollSource)))
    throw new Error("This hack configuration is incomplete. Ask the GM to edit and save it again.");
  const i = Be(t.quickOutcome), e = i ? null : Ve(t.predeterminedOutcome), n = Number(t.dc ?? game.settings.get("holosuite-hacking", "defaultDc") ?? 15);
  if (!Number.isFinite(n)) throw new Error("Enter a valid difficulty.");
  const s = t.liveAudience ?? game.settings.get("holosuite-hacking", "defaultLiveAudience") ?? "everyone", r = ee(t);
  return {
    version: 1,
    minigameType: String(t.minigameType ?? t.minigame ?? t.type ?? "node-intrusion"),
    skillId: String(t.skillId ?? t.skill ?? ""),
    skillLabel: String(t.skillLabel ?? t.skillId ?? t.skill ?? ""),
    dc: n,
    ...r,
    quickOutcome: i,
    ...e ? { predeterminedOutcome: e } : {},
    // Configurations saved before targets existed keep the standard look.
    target: t.target === void 0 && t.version !== 1 ? Zt() : Se(t.target),
    targetName: Xt(t.targetName),
    liveAudience: ["everyone", "gm", "none"].includes(s) ? s : "everyone"
  };
}
function jt() {
  const t = /* @__PURE__ */ new Map();
  for (const i of Lt())
    for (const e of pt(i)) {
      const n = de(i, e.id);
      (n == null ? void 0 : n.type) === "skill" && e.id === n.id || t.has(e.id) || t.set(e.id, { ...e, label: e.name, modifier: 0 });
    }
  return [...t.values()].sort((i, e) => i.name.localeCompare(e.name));
}
function at(t) {
  return !!t && typeof t == "object" && !Array.isArray(t);
}
function di(t, i) {
  if (!at(i)) return t;
  const e = { ...t };
  for (const [n, s] of Object.entries(i))
    e[n] = at(s) && at(e[n]) ? di(e[n], s) : s;
  return e;
}
function Ts(t) {
  var i;
  return {
    ...t,
    ...t.nodeIntrusion ?? {},
    ...t.signalAlignment ?? {},
    ...t.packetSwitchboard ?? {},
    ...t.prismLock ?? {},
    allowMainPathFirewalls: ((i = t.nodeIntrusion) == null ? void 0 : i.allowFirewallOnMainPath) ?? t.allowMainPathFirewalls
  };
}
function Ns(t) {
  var e, n;
  const i = String(game.settings.get(t, "difficultyProfileOverrides") ?? "").trim();
  if (!i) return {};
  try {
    const s = JSON.parse(i);
    return at(s) ? s : {};
  } catch (s) {
    return console.warn(`${t} | Difficulty profile overrides must be valid JSON.`, s), (n = (e = ui.notifications) == null ? void 0 : e.warn) == null || n.call(e, "HoloSuite Hacking difficulty profile overrides contain invalid JSON."), {};
  }
}
function Ps({ moduleId: t, openLauncher: i, openConfiguration: e, createLiveController: n }) {
  function s(l) {
    const d = String(l.profileId ?? l.id ?? ""), f = Ns(t)[d], m = Ts(di(l, f)), p = Number(game.settings.get(t, "nodeTakeoverDurationSeconds") ?? 0);
    return Number.isFinite(p) && p > 0 ? {
      ...m,
      nodeIntrusion: {
        ...m.nodeIntrusion ?? {},
        claimDurationSeconds: p
      },
      claimDurationSeconds: p
    } : m;
  }
  function r(l) {
    const d = String(game.settings.get(t, "visualGlitchIntensity") ?? "medium"), h = Number(l.visualGlitchIntensity ?? 0.4), f = d === "low" ? Math.min(h, 0.25) : d === "high" ? Math.min(1, h + 0.2) : h;
    return { ...l, visualGlitchIntensity: f };
  }
  function o(l = {}) {
    var y;
    const d = Be(l.quickOutcome);
    if (d) {
      const b = l.readOnly && ((y = l.profile) == null ? void 0 : y.profileId) === d ? l.profile : r(s(Y(null, null, null, { quickOutcome: d })));
      return { ...l, quickOutcome: d, rollSource: "gm", dc: null, rollTotal: null, naturalRoll: null, profile: b };
    }
    const h = Number(game.settings.get(t, "defaultDc") ?? 15), f = Number(l.dc ?? h), m = Number(l.rollTotal ?? f), p = l.naturalRoll === null || l.naturalRoll === void 0 ? null : Number(l.naturalRoll), S = ee(l), w = Ve(l.predeterminedOutcome), k = { ...S, systemOutcome: l.systemOutcome }, I = (w ? null : l.profile) ?? Y(m, f, p, { ...k, predeterminedOutcome: w }), v = r(s(I));
    return w && (v.rollOutcomeLabel = Y(m, f, p, k).label), { ...l, ...S, dc: f, rollTotal: m, profile: v };
  }
  function a(l = {}) {
    const d = String(l.type ?? "node-intrusion");
    return cs(d, o(l));
  }
  async function c(l, d = {}) {
    var k, L, I, v, y, b, M, P;
    let h;
    try {
      h = yt(l);
    } catch (N) {
      return (L = (k = ui.notifications) == null ? void 0 : k.warn) == null || L.call(k, N.message), !1;
    }
    if (!Tn().some((N) => N.id === h.minigameType))
      return (v = (I = ui.notifications) == null ? void 0 : I.warn) == null || v.call(I, "The configured hacking minigame is unavailable."), !1;
    const f = d.actor ?? se(d.actorId) ?? Ie(game.user);
    if (!h.quickOutcome && (!f || !re(f, game.user)))
      return (b = (y = ui.notifications) == null ? void 0 : y.warn) == null || b.call(y, "Choose a character you own before attempting this hack."), !1;
    const m = Fe(f, h.skillId);
    if (!h.quickOutcome && h.rollSource !== "sheet" && h.skillId && !de(f, m))
      return (P = (M = ui.notifications) == null ? void 0 : M.warn) == null || P.call(M, `This character does not have the configured skill: ${h.skillLabel || h.skillId}.`), !1;
    const p = String(d.label ?? "Hacking challenge"), S = h.quickOutcome ? { total: null, naturalRoll: null, rollSource: "gm" } : await _t({ ...h, actor: f, skillId: m, flavor: j(p) });
    if (!h.quickOutcome && !Number.isFinite(S == null ? void 0 : S.total)) return !1;
    const w = n == null ? void 0 : n(h);
    return new Promise((N) => {
      var z, U, C, R, q, fe;
      let x = !1;
      const _ = (B) => {
        x || (x = !0, N(B));
      };
      try {
        const B = a({
          ...h,
          ...S,
          type: h.minigameType,
          rollTotal: S.total,
          skillId: m,
          actorId: (f == null ? void 0 : f.id) ?? "",
          actorName: (f == null ? void 0 : f.name) ?? ((z = game.user) == null ? void 0 : z.name) ?? "Hacker",
          userId: ((U = game.user) == null ? void 0 : U.id) ?? "",
          challengeName: p,
          targetName: p,
          onLiveState: w == null ? void 0 : w.publish,
          onLiveEnd: w == null ? void 0 : w.end,
          onSuccess: () => _(!0),
          onFailure: () => _(!1)
        });
        if (!B) {
          w == null || w.cancel(), _(!1);
          return;
        }
        const Ae = (C = B.close) == null ? void 0 : C.bind(B);
        Ae && (B.close = async (...Ze) => {
          try {
            return await Ae(...Ze);
          } finally {
            w == null || w.end(), _(!1);
          }
        }), w == null || w.start((R = B.getLiveSessionData) == null ? void 0 : R.call(B));
      } catch (B) {
        w == null || w.cancel(), (fe = (q = ui.notifications) == null ? void 0 : q.warn) == null || fe.call(q, `Could not start hacking: ${B.message}`), _(!1);
      }
    });
  }
  const u = {
    startHack: a,
    startNodeIntrusion: (l = {}) => a({ ...l, type: "node-intrusion" }),
    startSignalAlignment: (l = {}) => a({ ...l, type: "signal-alignment" }),
    startPacketSwitchboard: (l = {}) => a({ ...l, type: "packet-switchboard" }),
    startPrismLock: (l = {}) => a({ ...l, type: "prism-lock" }),
    startHandshakeSpoof: (l = {}) => a({ ...l, type: "handshake-spoof" }),
    openLauncher: i,
    createHackConfiguration: yt,
    getConfigurationSkills: jt,
    configureHack: (l = null, d = {}) => e(u, l, d),
    runConfiguredHack: c,
    getRollOptions: ee,
    rollSkillCheck: _t,
    supportsSystemSkillRoll: _e,
    getActorSkillOptions: pt,
    getMissingSkillsWarning: ot,
    getSkillData: de,
    getSkillModifier: We,
    resolveSkillId: Fe,
    getDifficultyProfile: (l = 0, d = 10, h = null, f = {}) => r(s(Y(l, d, h, {
      ...ee(f),
      systemOutcome: f.systemOutcome,
      predeterminedOutcome: f.predeterminedOutcome
    }))),
    difficultyProfiles: H,
    getMinigames: Tn,
    getTargets: () => Object.entries(Te).map(([l, { label: d }]) => ({ id: l, label: d })),
    getActiveApp: ls,
    testNodeIntrusion: () => u.startNodeIntrusion({
      rollTotal: 17,
      dc: 15,
      onSuccess: () => {
      },
      onFailure: () => {
      }
    }),
    testSignalAlignment: () => u.startSignalAlignment({
      rollTotal: 17,
      dc: 15,
      onSuccess: () => {
      },
      onFailure: () => {
      }
    }),
    testPacketSwitchboard: () => u.startPacketSwitchboard({
      rollTotal: 17,
      dc: 15,
      onSuccess: () => {
      },
      onFailure: () => {
      }
    }),
    testPrismLock: () => u.startPrismLock({
      rollTotal: 17,
      dc: 15,
      onSuccess: () => {
      },
      onFailure: () => {
      }
    }),
    testHandshakeSpoof: () => u.startHandshakeSpoof({
      rollTotal: 17,
      dc: 15,
      onSuccess: () => {
      },
      onFailure: () => {
      }
    })
  };
  return u;
}
const On = ["entry", "relay", "firewall", "generic"], Nt = 3, ct = 1e3, lt = 600;
function Os() {
  return {
    version: 1,
    name: "Untitled Network",
    nodes: [],
    routes: [],
    crew: null,
    operator: null,
    target: It,
    alarm: 0,
    alarmLimit: Nt,
    start: null
  };
}
function hi(t, i = Nt) {
  const e = Number(t);
  return Number.isSafeInteger(e) && e >= 1 ? e : i;
}
function An(t) {
  return t === "public" ? "public" : "private";
}
function fi(t) {
  if ((t == null ? void 0 : t.version) !== 1 || typeof t.name != "string" || !Array.isArray(t.nodes) || !Array.isArray(t.routes))
    throw new Error("Unrecognized Network Map data.");
  const i = new Set(t.nodes.map((r) => r.id)), e = t.operator, n = hi(t.alarmLimit), s = t.start && { ...t.start, routes: Object.fromEntries(
    Object.entries(t.start.routes).map(([r, o]) => [r, { ...o, visibility: An(o.visibility) }])
  ) };
  return {
    ...t,
    nodes: t.nodes.map((r) => ({ ...r, hack: r.hack ?? null, breached: r.breached === !0 })),
    operator: typeof (e == null ? void 0 : e.actorId) == "string" && typeof e.userId == "string" ? { actorId: e.actorId, userId: e.userId } : null,
    target: Se(t.target),
    alarm: Math.max(0, Math.min(n, Math.trunc(Number(t.alarm)) || 0)),
    alarmLimit: n,
    start: s ?? null,
    routes: t.routes.filter((r) => i.has(r.from) && i.has(r.to)).map((r) => ({ ...r, visibility: An(r.visibility) })),
    crew: i.has(t.crew) ? t.crew : null
  };
}
function As(t, i, e, n) {
  t.nodes.push({ id: i, name: "New node", type: "generic", ...mi(e, n), revealed: !1, hack: null, breached: !1 });
}
function mi(t, i) {
  return {
    x: Math.round(Math.max(75, Math.min(ct - 75, t))),
    y: Math.round(Math.max(55, Math.min(lt - 65, i)))
  };
}
function Rs(t, i) {
  t.nodes = t.nodes.filter((e) => e.id !== i), t.routes = t.routes.filter((e) => e.from !== i && e.to !== i), t.crew === i && (t.crew = null);
}
function je(t, i, e) {
  return t.routes.find((n) => n.from === i && n.to === e || n.from === e && n.to === i);
}
function Es(t, i, e, n) {
  return e === n || je(t, e, n) || ![e, n].every((s) => t.nodes.some((r) => r.id === s)) ? !1 : (t.routes.push({ id: i, from: e, to: n, visibility: "private", traveled: !1, locked: !1 }), !0);
}
function gi(t, i) {
  if (!t.nodes.some((e) => e.id === i && e.revealed) || i === t.crew) return !1;
  if (t.crew !== null) {
    const e = je(t, t.crew, i);
    if (!e || e.locked || e.visibility !== "public") return !1;
    e.traveled = !0;
  }
  return t.crew = i, !0;
}
function pi(t) {
  return t.nodes.some((i) => i.hack);
}
function yi(t, i) {
  const e = t.nodes.find((s) => s.id === i);
  if (!(e != null && e.revealed) || i === t.crew) return !1;
  if (t.crew === null) return e.type === "entry";
  const n = je(t, t.crew, i);
  return !!n && !n.locked && n.visibility === "public";
}
function Ut(t, i) {
  return (!pi(t) || t.alarm < t.alarmLimit) && yi(t, i);
}
function rn(t) {
  t.start ?? (t.start = {
    crew: t.crew,
    known: t.nodes.map((i) => i.id),
    revealed: t.nodes.filter((i) => i.revealed).map((i) => i.id),
    routes: Object.fromEntries(t.routes.map(({ id: i, visibility: e, traveled: n }) => [i, { visibility: e, traveled: n }]))
  });
}
function Si(t, i) {
  if (!yi(t, i)) return !1;
  rn(t);
  const e = t.nodes.find((n) => n.id === i);
  e.hack && (e.breached = !0), gi(t, i);
  for (const n of t.routes) {
    if (n.visibility !== "public" || n.from !== i && n.to !== i) continue;
    const s = n.from === i ? n.to : n.from;
    t.nodes.find((r) => r.id === s).revealed = !0;
  }
  return !0;
}
function xs(t, i) {
  const e = t.nodes.find((n) => n.id === i);
  !e || Si(t, i) || (rn(t), e.breached = !0);
}
function Ds(t) {
  rn(t), t.alarm = Math.min(t.alarmLimit, t.alarm + 1);
}
function $s(t) {
  t.alarm = 0;
  for (const e of t.nodes) e.breached = !1;
  const { start: i } = t;
  if (i) {
    for (const e of t.nodes) i.known.includes(e.id) && (e.revealed = i.revealed.includes(e.id));
    for (const e of t.routes) Object.assign(e, i.routes[e.id] ?? {});
    t.crew = t.nodes.some((e) => e.id === i.crew) ? i.crew : null, t.start = null;
  }
}
function bi(t, i = null) {
  const e = t.nodes.filter((r) => r.revealed).map(({ id: r, name: o, type: a, x: c, y: u, hack: l, breached: d }) => {
    const h = { id: r, name: o, type: a, x: c, y: u }, f = Ut(t, r);
    return l && (h.lock = d ? "open" : "closed"), f && (h.canEnter = !0), f && l && !d && (h.game = l.minigameType), h;
  }), n = new Map(e.map((r) => [r.id, r])), s = [];
  for (const r of t.routes) {
    const o = n.get(r.from), a = n.get(r.to);
    r.visibility === "public" && o && a && s.push({ id: r.id, from: o.id, to: a.id, locked: r.locked, traveled: r.traveled });
  }
  return {
    name: t.name,
    nodes: e,
    routes: s,
    crew: n.has(t.crew) ? t.crew : null,
    target: t.target,
    alarm: pi(t) ? t.alarm : null,
    alarmLimit: t.alarmLimit,
    active: i && n.has(i.node) ? i : null
  };
}
const Ue = "holosuite-hacking", vi = "holosuite-hacking-network-maps", wi = `world.${vi}`, Rn = "HoloSuite Network Maps (GM only)", En = { GAMEMASTER: "OWNER", ASSISTANT: "OWNER", TRUSTED: "NONE", PLAYER: "NONE" }, qs = 4, xn = () => {
  var t;
  return Number(((t = game.user) == null ? void 0 : t.role) ?? 0) >= qs;
}, Et = () => [Ue, "maps", game.world.id, game.user.id].join(":");
let Pt = /* @__PURE__ */ new Map(), ki = /* @__PURE__ */ new Map();
function Je(t) {
  const i = Pt.get(t);
  return i ? structuredClone(i) : Os();
}
function Ci(t) {
  return Pt.has(t);
}
function Hs(t) {
  return t.getFlag(Ue, "networkMapScene");
}
async function Ot() {
  var n;
  const t = await ((n = game.packs.get(wi)) == null ? void 0 : n.getDocuments()) ?? [], i = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map();
  for (const s of t) {
    const r = Hs(s);
    if (r) {
      e.set(r, s);
      try {
        i.set(r, fi(s.getFlag(Ue, "networkMap")));
      } catch (o) {
        console.error(`${Ue} | Skipped an unreadable Network Map: ${s.name}`, o);
      }
    }
  }
  Pt = i, ki = e;
}
async function Fs() {
  var e, n, s, r;
  let t = game.packs.get(wi);
  if (!t) {
    if (!xn()) throw new Error("A Gamemaster needs to save the first Network Map in this world.");
    t = await (((n = (e = foundry.documents) == null ? void 0 : e.collections) == null ? void 0 : n.CompendiumCollection) ?? CompendiumCollection).createCompendium({ name: vi, label: Rn, type: "JournalEntry", ownership: En });
  }
  if ((!(((s = t.ownership) == null ? void 0 : s.PLAYER) === "NONE" && ((r = t.ownership) == null ? void 0 : r.TRUSTED) === "NONE") || t.locked) && xn() && await t.configure({ ownership: En, locked: !1 }), t.locked) throw new Error(`Unlock the “${Rn}” compendium to save Network Maps.`);
  return t;
}
async function Mi(t, i) {
  var a, c;
  const e = await Fs(), n = ki.get(t), s = ((c = (a = game.scenes) == null ? void 0 : a.get(t)) == null ? void 0 : c.name) ?? i.name, r = { [Ue]: { networkMapScene: t, networkMap: i } }, o = { broadcast: !1 };
  n ? await n.update({ name: s, flags: r }, o) : await e.documentClass.create({ name: s, flags: r }, { ...o, pack: e.collection });
}
function Ii(t, i) {
  Pt.set(t, structuredClone(i));
}
async function _s() {
  const t = localStorage.getItem(Et());
  if (!t || localStorage.getItem(`${Et()}:imported`)) return 0;
  let i = 0;
  for (const [e, n] of Object.entries(JSON.parse(t).maps ?? {})) {
    if (Ci(e) || !game.scenes.get(e)) continue;
    const s = fi(n);
    await Mi(e, s), Ii(e, s), i += 1;
  }
  return localStorage.setItem(`${Et()}:imported`, "true"), i;
}
function Li() {
  var t, i, e;
  return ((i = (t = globalThis.foundry) == null ? void 0 : t.applications) == null ? void 0 : i.api) ?? ((e = foundry == null ? void 0 : foundry.applications) == null ? void 0 : e.api) ?? null;
}
function Ti() {
  var t, i, e;
  return ((i = (t = globalThis.foundry) == null ? void 0 : t.appv1) == null ? void 0 : i.api) ?? ((e = foundry == null ? void 0 : foundry.appv1) == null ? void 0 : e.api) ?? null;
}
function js(t = {}, i = {}) {
  var n, s, r;
  const e = ((s = (n = globalThis.foundry) == null ? void 0 : n.utils) == null ? void 0 : s.mergeObject) ?? ((r = foundry == null ? void 0 : foundry.utils) == null ? void 0 : r.mergeObject);
  return typeof e == "function" ? e(t, i, { inplace: !1 }) : { ...t, ...i };
}
function Us() {
  var t, i, e, n, s;
  return ((e = (i = (t = globalThis.foundry) == null ? void 0 : t.utils) == null ? void 0 : i.randomID) == null ? void 0 : e.call(i, 8)) ?? ((s = (n = foundry == null ? void 0 : foundry.utils) == null ? void 0 : n.randomID) == null ? void 0 : s.call(n, 8)) ?? Math.random().toString(36).slice(2, 10);
}
function Dn(t = {}) {
  return {
    id: String(t.id ?? `legacy-application-${Us()}`),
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
function Ni(t) {
  return class extends t {
    constructor(n = {}) {
      const s = js(new.target.defaultOptions ?? {}, n);
      super(Dn(s));
      g(this, "_v1Options");
      this._v1Options = s;
    }
    static get defaultOptions() {
      return {};
    }
    static get DEFAULT_OPTIONS() {
      return Dn(this.defaultOptions ?? {});
    }
    activateListeners(n) {
    }
    async _renderHTML(n, s) {
      var u, l, d;
      const r = typeof this.getData == "function" ? await this.getData() : {}, o = ((u = this._v1Options) == null ? void 0 : u.template) ?? ((l = this.options) == null ? void 0 : l.template) ?? ((d = this.constructor.defaultOptions) == null ? void 0 : d.template);
      if (!o) return document.createDocumentFragment();
      const a = await globalThis.renderTemplate(o, r), c = document.createElement("template");
      return c.innerHTML = a.trim(), c.content;
    }
    _activateV1Form(n) {
      var r, o;
      if (typeof this._updateObject != "function") return;
      const s = (r = n.matches) != null && r.call(n, "form") ? n : (o = n.querySelector) == null ? void 0 : o.call(n, "form");
      s instanceof HTMLFormElement && s.addEventListener("submit", async (a) => {
        var u;
        a.preventDefault(), a.stopPropagation();
        const c = new FormData(s);
        await this._updateObject(a, c), ((u = this._v1Options) == null ? void 0 : u.closeOnSubmit) === !0 && await this.close();
      });
    }
    _replaceHTML(n, s, r) {
      var l, d, h, f;
      s.replaceChildren(n);
      const o = globalThis.jQuery ?? globalThis.$, a = ((l = s.closest) == null ? void 0 : l.call(s, ".window-app, .app, .application")) ?? s, c = o ? o(a) : a;
      try {
        Object.defineProperty(this, "element", {
          value: c,
          configurable: !0,
          writable: !0
        });
      } catch {
        try {
          this.element = c;
        } catch {
        }
      }
      const u = (d = this._v1Options) == null ? void 0 : d.classes;
      Array.isArray(u) && u.length && (s.classList.add(...u), (f = (h = s.closest) == null ? void 0 : h.call(s, ".window-app, .app, .application")) == null || f.classList.add(...u)), this._activateV1Form(s), typeof this.activateListeners == "function" && this.activateListeners(o ? o(s) : s);
    }
  };
}
function he() {
  const t = Li(), i = Ti(), e = globalThis.Application ?? (i == null ? void 0 : i.Application) ?? (t == null ? void 0 : t.ApplicationV1) ?? globalThis.FormApplication ?? (i == null ? void 0 : i.FormApplication) ?? (t == null ? void 0 : t.FormApplication);
  if (e) return e;
  const n = t == null ? void 0 : t.ApplicationV2;
  return n ? Ni(n) : null;
}
function Gs() {
  const t = Li(), i = Ti(), e = globalThis.FormApplication ?? (i == null ? void 0 : i.FormApplication) ?? (t == null ? void 0 : t.FormApplication) ?? globalThis.Application ?? (i == null ? void 0 : i.Application) ?? (t == null ? void 0 : t.ApplicationV1);
  if (e) return e;
  const n = t == null ? void 0 : t.ApplicationV2;
  return n ? Ni(n) : he();
}
function Pi(t) {
  const i = Math.max(0, Math.min(100, t)), e = i >= 100 ? 100 : Math.min(99, Math.round(i));
  return i >= 90 ? { percent: e, fraction: i / 100, level: "critical", warning: "Critical trace" } : i >= 75 ? { percent: e, fraction: i / 100, level: "high", warning: "Trace rising" } : { percent: e, fraction: i / 100, level: i >= 50 ? "elevated" : "stable", warning: "" };
}
function Oe(t, i) {
  const e = Pi(t.traceProgress), n = t.result === "success", s = t.result === "failure" && /^trace complete$/i.test(i ?? "");
  return {
    ...e,
    success: n,
    resultTitle: n ? "Access Granted" : s ? "Trace Complete" : "Access Denied"
  };
}
function zs(t, i) {
  const e = t.querySelector("[data-trace]");
  if (!e) return;
  const { level: n, warning: s, percent: r, fraction: o } = Pi(i), a = e.querySelector("[data-trace-meter]"), c = e.querySelector("[data-trace-fill]");
  c && (c.style.transform = `scaleX(${o})`), a && a.getAttribute("aria-valuenow") !== String(r) && (a.style.setProperty("--trace-position", r + "%"), a.setAttribute("aria-valuenow", String(r)), e.querySelector("[data-trace-text]").textContent = `${r}%`), e.dataset.level !== n && (e.dataset.level = n, e.querySelector("[data-trace-warning]").textContent = s);
}
function ve(t, i) {
  t.querySelectorAll("[data-action=close]").forEach((r) => {
    r.addEventListener("click", () => i.close()), r.addEventListener("keydown", (o) => {
      o.key !== "Enter" && o.key !== " " || (o.preventDefault(), o.stopPropagation(), o.repeat || r.click());
    });
  });
  const e = t.querySelector("[data-window-drag]"), n = t.closest(":is(.app, .application, .window-app).holosuite-hacking-window");
  if (!e || !n || typeof i.setPosition != "function") return;
  let s = null;
  e.addEventListener("pointerdown", (r) => {
    if (s || !r.isPrimary || r.button !== 0 || r.target.closest("button")) return;
    const { left: o, top: a } = n.getBoundingClientRect();
    s = { pointerId: r.pointerId, x: r.clientX, y: r.clientY, left: o, top: a }, e.setPointerCapture(r.pointerId);
  }), e.addEventListener("pointermove", (r) => {
    (s == null ? void 0 : s.pointerId) === r.pointerId && i.setPosition({ left: s.left + r.clientX - s.x, top: s.top + r.clientY - s.y });
  }), e.addEventListener("lostpointercapture", () => {
    s = null;
  });
}
class Ye {
  constructor() {
    g(this, "entry", null);
    g(this, "penalty", null);
    g(this, "listener", null);
  }
  /** Lets the next report through even if one was shown a moment ago. */
  clear() {
    this.entry = null;
  }
  report(i, e = "neutral", n = performance.now()) {
    var s;
    if (this.entry && n - this.entry.time < 650) {
      const r = e === "threat" || e === "warning", o = this.entry.tone === "threat" || this.entry.tone === "warning";
      if (!r || o) return;
    }
    this.entry = { message: i, tone: e, time: n }, (s = this.listener) == null || s.report(e);
  }
  readout(i, e) {
    return i.result ? { message: Oe({ ...i, traceProgress: 0 }, e).resultTitle, tone: i.result === "success" ? "success" : "threat" } : i.hasStarted ? this.entry ?? { message: "Unauthorized session established", tone: "neutral" } : { message: "Awaiting connection", tone: "neutral" };
  }
  sync(i, e, n, s) {
    var c;
    zs(i, e.traceProgress), (c = this.listener) == null || c.sync(e), this.penalty !== null && n > this.penalty && ((!this.entry || performance.now() - this.entry.time > 650) && this.report("Trace penalty applied", "warning"), He(i.querySelector(".hh-trace-sweep"), [
      { opacity: 0, transform: "translateX(-105%)" },
      { opacity: 0.8, offset: 0.24 },
      { opacity: 0, transform: "translateX(105%)" }
    ], 460)), this.penalty = n;
    const r = i.querySelector("[data-diagnostic]"), { message: o, tone: a } = this.readout(e, s);
    r && r.textContent !== o && (r.dataset.tone = a, r.textContent = o);
  }
}
function He(t, i, e) {
  !t || t.closest(".has-reduced-effects") || window.matchMedia("(prefers-reduced-motion: reduce)").matches || (t.getAnimations().forEach((n) => n.cancel()), t.animate(i, { duration: e, easing: "ease-out" }));
}
const Bs = he(), Vs = {
  entry: "fa-terminal",
  relay: "fa-grip",
  firewall: "fa-shield-halved",
  generic: "fa-circle-dot"
}, $n = [
  { value: "private", label: "GM only" },
  { value: "public", label: "Open to players" }
], St = Math.sqrt(3) / 2, bt = 0.5, Ks = `matrix(${St}, ${bt}, ${-St}, ${bt}, 0, 0)`;
function $e({ x: t, y: i }) {
  return { x: (t - i) * St, y: (t + i) * bt };
}
function qn(t, i) {
  return $e({ x: (t.x + i.x) / 2, y: (t.y + i.y) / 2 });
}
function Hn(t, i) {
  const e = (t.x + i.x) / 2;
  return `M ${t.x} ${t.y} H ${e} V ${i.y} H ${i.x}`;
}
class on extends Bs {
  constructor(e) {
    super({
      id: e.id,
      width: Math.min(e.mode === "edit" ? 1080 : 930, innerWidth - 24),
      height: Math.min(650, innerHeight - 24)
    });
    g(this, "scene");
    g(this, "config");
    g(this, "selected", null);
    g(this, "camera", null);
    g(this, "dragging", !1);
    /** A pointer is down on the board. Redrawing now would pull the node out from under it. */
    g(this, "holding", !1);
    /** What the window showed at its last redraw, so that unchanged data does not redraw it. */
    g(this, "drawn", "");
    g(this, "renderedCrew", null);
    g(this, "crewTravel", null);
    g(this, "crewFrame", null);
    g(this, "inspectorScroll", 0);
    g(this, "focusedControl", null);
    g(this, "clampWindow", () => {
      var o;
      const e = (o = this.element) == null ? void 0 : o[0];
      if (!(e != null && e.isConnected)) return;
      const n = e.getBoundingClientRect(), s = Math.max(0, Math.min(n.left, innerWidth - n.width)), r = Math.max(0, Math.min(n.top, innerHeight - n.height));
      (s !== n.left || r !== n.top) && this.setPosition({ left: s, top: r });
    });
    this.config = e, this.scene = e.scene;
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      title: "Network Map",
      classes: ["holosuite-hacking-window", "network-map-window"],
      popOut: !0,
      resizable: !0,
      template: "modules/holosuite-hacking/templates/network-map.html"
    });
  }
  refresh() {
    this.rendered && !this.holding && JSON.stringify(this.describe()) !== this.drawn && this.render(!1);
  }
  model() {
    var s, r, o, a;
    const e = (r = (s = this.config).graph) == null ? void 0 : r.call(s), n = (a = (o = this.config).view) == null ? void 0 : a.call(o);
    return e ?? n ?? null;
  }
  getData() {
    const e = this.describe();
    return this.drawn = JSON.stringify(e), {
      ...e,
      cameraTransform: this.cameraTransform(),
      floorTransform: Ks,
      boardWidth: ct,
      boardHeight: lt
    };
  }
  describe() {
    var m, p, S, w, k, L, I, v, y, b, M, P, N, x, _, z, U;
    const e = this.config.mode === "edit", n = this.config.mode === "live", s = (p = (m = this.config).graph) == null ? void 0 : p.call(m), r = s ?? ((w = (S = this.config).view) == null ? void 0 : w.call(S)), o = new Map(((r == null ? void 0 : r.nodes) ?? []).map((C) => [C.id, C])), a = s == null ? void 0 : s.nodes.find((C) => C.id === this.selected), c = s ? s.nodes.some((C) => C.hack) ? s.alarm : null : (r == null ? void 0 : r.alarm) ?? null, u = (r == null ? void 0 : r.alarmLimit) ?? Nt, l = s ? (L = (k = this.config).active) == null ? void 0 : L.call(k) : r == null ? void 0 : r.active, d = (C) => {
      var R;
      return ((R = Ft(C)) == null ? void 0 : R.title) ?? "Hack";
    }, h = a && (s == null ? void 0 : s.crew) && je(s, s.crew, a.id), f = n && ((v = (I = this.config).canInteract) == null ? void 0 : v.call(I));
    return {
      isGM: e,
      live: n && !!r,
      canInteract: f,
      preview: this.config.mode === "preview",
      subtitle: r == null ? void 0 : r.name,
      editing: !!s,
      hasMap: !!r,
      hasAlarm: c !== null,
      alarmCount: c ?? 0,
      alarmLimit: u,
      isLockedOut: c !== null && c >= u,
      canRestart: !!(s && (s.start || s.alarm)),
      activeHack: l && { user: l.user, node: ((y = o.get(l.node)) == null ? void 0 : y.name) ?? "a node" },
      targets: s && oi(s.target),
      operators: s && ((M = (b = this.config).operatorOptions) == null ? void 0 : M.call(b).map((C) => {
        var R, q;
        return {
          ...C,
          selected: C.userId === ((R = s.operator) == null ? void 0 : R.userId) && C.actorId === ((q = s.operator) == null ? void 0 : q.actorId)
        };
      })),
      selectedHack: (a == null ? void 0 : a.hack) && { title: d(a.hack.minigameType), breached: a.breached },
      isEmpty: !(r != null && r.nodes.length),
      status: (N = (P = this.config).status) == null ? void 0 : N.call(P),
      shared: (_ = (x = this.config).shared) == null ? void 0 : _.call(x),
      canShare: (U = (z = this.config).canShare) == null ? void 0 : U.call(z),
      selected: a,
      canMove: (a == null ? void 0 : a.revealed) && a.id !== s.crew && (s.crew === null || (h == null ? void 0 : h.visibility) === "public" && !h.locked),
      canSetCrew: (s == null ? void 0 : s.crew) === null,
      links: a && s.routes.filter((C) => [C.from, C.to].includes(a.id)).map((C) => ({
        id: C.id,
        locked: C.locked,
        name: o.get(C.from === a.id ? C.to : C.from).name,
        visibilityOptions: $n.map(({ value: R, label: q }) => ({ value: R, label: q, selected: C.visibility === R }))
      })),
      candidates: a && s.nodes.filter((C) => C.id !== a.id && !je(s, a.id, C.id)).map(({ id: C, name: R }) => ({ id: C, name: R })),
      types: On.map((C) => ({ type: C, selected: (a == null ? void 0 : a.type) === C })),
      nodes: ((r == null ? void 0 : r.nodes) ?? []).map((C) => ({
        ...C,
        ...$e(C),
        icon: Vs[C.type],
        isCrew: r.crew === C.id,
        canEnter: f && "canEnter" in C && C.canEnter && !l,
        // Nodes the crew already came through can be entered, but do not ask for attention.
        isNew: !(r.crew && r.routes.some((R) => R.traveled && [R.from, R.to].includes(r.crew) && [R.from, R.to].includes(C.id))),
        isActive: (l == null ? void 0 : l.node) === C.id,
        ...this.describeLock(C),
        chosen: s && C.id === (a == null ? void 0 : a.id),
        hiddenFromPlayers: s && "revealed" in C && !C.revealed
      })),
      routes: ((r == null ? void 0 : r.routes) ?? []).flatMap((C) => {
        const R = o.get(C.from), q = o.get(C.to);
        if (!R || !q) return [];
        const fe = "visibility" in C ? C.visibility : null;
        return [{
          ...C,
          d: Hn(R, q),
          hiddenFromPlayers: fe === "private",
          ...qn(R, q)
        }];
      })
    };
  }
  describeLock(e) {
    const n = "hack" in e ? e.hack : null, s = n ? "breached" in e && e.breached ? "open" : "closed" : "lock" in e ? e.lock : null;
    if (!s) return {};
    const r = Ft((n == null ? void 0 : n.minigameType) ?? ("game" in e ? e.game : ""));
    return s === "open" ? { lockState: s, lockIcon: "fa-lock-open", lockLabel: "Open" } : { lockState: s, lockIcon: "fa-lock", lockLabel: (r == null ? void 0 : r.title) ?? "Locked" };
  }
  activateListeners(e) {
    var o;
    super.activateListeners(e);
    const n = e.find(".nm-shell")[0] ?? e[0];
    ai(n, Se((o = this.model()) == null ? void 0 : o.target)), this.holding = this.dragging = !1, this.keepPlace(n), requestAnimationFrame(() => {
      n.isConnected && (this.animateCrewMarker(n), this.refresh());
    }), window.addEventListener("resize", this.clampWindow), ve(n, { close: () => this.close(), setPosition: (a) => this.setPosition(a) }), n.addEventListener("click", (a) => {
      const c = a.target.closest("button[data-map-action]");
      c && !c.disabled && this.action(c.dataset.mapAction, c.dataset.mapId, n);
    }), this.config.mode === "edit" && n.addEventListener("change", (a) => {
      const c = a.target;
      c.dataset.mapField && this.change(c.dataset.mapField, c);
    });
    const s = n.querySelector(".nm-viewport"), r = n.querySelector(".nm-stage");
    s && r && this.bindBoard(s, r);
  }
  animateCrewMarker(e) {
    this.crewFrame !== null && cancelAnimationFrame(this.crewFrame), this.crewFrame = null;
    const n = e.querySelector(".nm-node.is-crew"), s = (n == null ? void 0 : n.dataset.mapId) ?? null;
    s !== this.renderedCrew && (this.crewTravel = this.renderedCrew && s ? { from: this.renderedCrew, to: s, started: performance.now() } : null, this.renderedCrew = s);
    const r = this.crewTravel, o = n == null ? void 0 : n.querySelector(".nm-crew-marker"), a = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!r || !n || !o || a.matches) {
      this.crewTravel = null;
      return;
    }
    const c = Array.from(e.querySelectorAll(".nm-route.is-traveled:not(.is-private, .is-locked)")).find(({ dataset: { mapFrom: f, mapTo: m } }) => f === r.from && m === r.to || f === r.to && m === r.from), u = (c == null ? void 0 : c.getTotalLength()) ?? 0;
    if (!u) {
      this.crewTravel = null;
      return;
    }
    const l = c.dataset.mapFrom === r.to, d = Math.max(450, Math.min(1100, u / 0.7)), h = (f) => {
      if (this.crewFrame = null, !o.isConnected) return;
      const m = Math.max(0, (f - r.started) / d);
      if (a.matches || m >= 1) {
        o.classList.remove("is-traveling"), o.style.removeProperty("transform"), this.crewTravel = null;
        return;
      }
      const p = m * m * (3 - 2 * m), S = c.getTotalLength(), { x: w, y: k } = $e(c.getPointAtLength(S * (l ? 1 - p : p)));
      o.style.transform = `translate(${w - parseFloat(n.style.left)}px, ${k - parseFloat(n.style.top)}px)`, this.crewFrame = requestAnimationFrame(h);
    };
    o.classList.add("is-traveling"), h(performance.now());
  }
  /** Foundry replaces the whole window on every redraw. Puts the side panel and the keyboard focus back. */
  keepPlace(e) {
    const n = e.querySelector(".nm-inspector");
    n && (n.scrollTop = this.inspectorScroll, n.addEventListener("scroll", () => {
      n.isConnected && (this.inspectorScroll = n.scrollTop);
    }));
    const s = this.focusedControl && e.querySelector(this.focusedControl);
    s && (!document.activeElement || document.activeElement === document.body) && s.focus({ preventScroll: !0 }), e.addEventListener("focusin", (r) => {
      const { mapField: o, mapAction: a, mapId: c } = r.target.dataset, u = o ? `[data-map-field="${o}"]` : a ? `[data-map-action="${a}"]` : null;
      this.focusedControl = u && u + (c ? `[data-map-id="${c}"]` : "");
    }), e.addEventListener("focusout", () => setTimeout(() => {
      e.isConnected && !e.contains(document.activeElement) && (this.focusedControl = null);
    }));
  }
  select(e) {
    e !== this.selected && (this.inspectorScroll = 0), this.selected = e;
  }
  async close(e = {}) {
    return this.crewFrame !== null && cancelAnimationFrame(this.crewFrame), this.crewFrame = null, this.crewTravel = null, this.renderedCrew = null, window.removeEventListener("resize", this.clampWindow), super.close(e);
  }
  async run(e) {
    var n, s;
    if (this.config.mode === "edit")
      try {
        await e(), this.refresh();
      } catch (r) {
        (s = (n = ui.notifications) == null ? void 0 : n.warn) == null || s.call(n, r instanceof Error ? r.message : String(r));
      }
  }
  async action(e, n, s) {
    var a, c;
    if (this.dragging) return;
    if (e === "fit") {
      const u = s.querySelector(".nm-viewport"), l = s.querySelector(".nm-stage");
      u && l && this.fit(u, l);
      return;
    }
    if (e === "enter") {
      (c = (a = this.config).enter) == null || c.call(a, n);
      return;
    }
    if (this.config.mode !== "edit") return;
    if (e === "select") {
      this.select(n), this.refresh();
      return;
    }
    if (e === "preview") {
      this.config.preview();
      return;
    }
    if (e === "share") {
      await this.run(this.config.share);
      return;
    }
    if (e === "stop") {
      await this.run(this.config.stop);
      return;
    }
    if (e === "release") {
      await this.run(this.config.release);
      return;
    }
    if (e === "hack") {
      await this.editHack();
      return;
    }
    const r = this.selected, o = foundry.utils.randomID();
    e === "add" && this.select(o), e === "delete" && this.select(null), await this.run(() => this.config.edit((u) => {
      switch (e) {
        case "add": {
          const l = u.nodes.length % 8;
          As(u, o, 210 + l % 4 * 168, 235 + Math.floor(l / 4) * 114);
          break;
        }
        case "delete":
          r && Rs(u, r);
          break;
        case "disconnect":
          u.routes = u.routes.filter((l) => l.id !== n);
          break;
        case "move":
          r && gi(u, r);
          break;
        case "remove-hack":
        case "relock": {
          const l = u.nodes.find((d) => d.id === r);
          l && (l.breached = !1), l && e === "remove-hack" && (l.hack = null);
          break;
        }
        case "reset-alarm":
          u.alarm = 0;
          break;
        case "restart":
          $s(u);
          break;
        case "clear-crew":
          u.crew = null;
          break;
      }
    }));
  }
  async editHack() {
    var r, o;
    const e = this.selected, n = (o = (r = this.config).graph) == null ? void 0 : o.call(r).nodes.find((a) => a.id === e);
    if (!n) return;
    const s = await this.config.configureHack(n.hack, n.name);
    s && await this.run(() => this.config.edit((a) => {
      const c = a.nodes.find((u) => u.id === e);
      c && Object.assign(c, { hack: s, breached: !1 });
    }));
  }
  async change(e, n) {
    this.drawn = "";
    const s = n.value, r = n instanceof HTMLInputElement && n.checked, o = this.selected, a = n.dataset.mapId, c = foundry.utils.randomID();
    await this.run(() => this.config.edit((u) => {
      var h, f;
      const l = u.nodes.find((m) => m.id === o), d = u.routes.find((m) => m.id === a);
      switch (e) {
        case "name":
          u.name = s.trim().slice(0, 64) || "Untitled Network";
          break;
        case "target":
          u.target = Se(s);
          break;
        case "alarm-limit":
          u.alarmLimit = hi(s, u.alarmLimit), u.alarm = Math.min(u.alarm, u.alarmLimit);
          break;
        case "operator": {
          const m = (f = (h = this.config).operatorOptions) == null ? void 0 : f.call(h).find((p) => p.value === s);
          u.operator = m ? { actorId: m.actorId, userId: m.userId } : null;
          break;
        }
        case "node-name":
          l && (l.name = s.trim().slice(0, 48) || "Unnamed node");
          break;
        case "type":
          l && On.includes(s) && (l.type = s);
          break;
        case "reveal":
          l && (l.revealed = r, !r && u.crew === l.id && (u.crew = null));
          break;
        case "connect":
          l && Es(u, c, l.id, s);
          break;
        case "visibility":
          d && $n.some((m) => m.value === s) && (d.visibility = s);
          break;
        case "lock":
          d && (d.locked = r);
          break;
      }
    }));
  }
  fit(e, n) {
    var d;
    const s = ((d = this.model()) == null ? void 0 : d.nodes) ?? [], r = (s.length ? s : [
      { x: 0, y: 0 },
      { x: ct, y: 0 },
      { x: 0, y: lt },
      { x: ct, y: lt }
    ]).map($e), o = Math.min(...r.map((h) => h.x)) - 107, a = Math.min(...r.map((h) => h.y)) - 79, c = Math.max(...r.map((h) => h.x)) + 107, u = Math.max(...r.map((h) => h.y)) + 88, l = Math.min(1, e.clientWidth / (c - o), e.clientHeight / (u - a));
    l && (this.camera = {
      x: (e.clientWidth - (c + o) * l) / 2,
      y: (e.clientHeight - (u + a) * l) / 2,
      zoom: l
    }, this.drawCamera(n));
  }
  cameraTransform() {
    if (!this.camera) return "";
    const { x: e, y: n, zoom: s } = this.camera;
    return `translate(${e}px,${n}px) scale(${s})`;
  }
  drawCamera(e) {
    e.style.transform = this.cameraTransform();
  }
  /** Looks up everything attached to a node once, so that dragging only has to move it. */
  followNode(e, n, s) {
    const r = e.querySelector(`.nm-node[data-map-id="${s.id}"]`), o = n.routes.filter((u) => [u.from, u.to].includes(s.id)).map((u) => ({
      from: n.nodes.find((l) => l.id === u.from),
      to: n.nodes.find((l) => l.id === u.to),
      path: e.querySelector(`[data-map-route="${u.id}"]`),
      lock: e.querySelector(`[data-map-lock="${u.id}"]`)
    }));
    let a = !1;
    const c = () => {
      if (a = !1, r) {
        const { x: u, y: l } = $e(s);
        r.style.left = `${u}px`, r.style.top = `${l}px`;
      }
      for (const { from: u, to: l, path: d, lock: h } of o)
        if (d == null || d.setAttribute("d", Hn(u, l)), h) {
          const { x: f, y: m } = qn(u, l);
          h.style.left = `${f}px`, h.style.top = `${m}px`;
        }
    };
    return () => {
      a || (a = !0, requestAnimationFrame(c));
    };
  }
  bindBoard(e, n) {
    requestAnimationFrame(() => {
      e.isConnected && (this.camera ? this.drawCamera(n) : this.fit(e, n));
    });
    let s = null;
    e.addEventListener("pointerdown", (o) => {
      var l, d;
      if (o.button !== 0 || !this.camera || s) return;
      const a = o.target.closest("[data-map-action=select], [data-map-action=enter]"), c = (d = (l = this.config).graph) == null ? void 0 : d.call(l), u = c == null ? void 0 : c.nodes.find((h) => h.id === (a == null ? void 0 : a.dataset.mapId));
      this.holding = !0, s = {
        pointer: o.pointerId,
        x: o.clientX,
        y: o.clientY,
        baseX: (u == null ? void 0 : u.x) ?? this.camera.x,
        baseY: (u == null ? void 0 : u.y) ?? this.camera.y,
        node: u,
        moved: !1,
        follow: u && this.followNode(n, c, u)
      }, (a ?? e).setPointerCapture(o.pointerId);
    }), e.addEventListener("pointermove", (o) => {
      if ((s == null ? void 0 : s.pointer) !== o.pointerId || !this.camera) return;
      const a = o.clientX - s.x, c = o.clientY - s.y;
      if (!(!s.moved && Math.hypot(a, c) < 4))
        if (s.moved = this.dragging = !0, s.node) {
          const u = s.node, l = a / (this.camera.zoom * St), d = c / (this.camera.zoom * bt), h = mi(s.baseX + (d + l) / 2, s.baseY + (d - l) / 2);
          Object.assign(u, h), s.follow();
        } else
          this.camera.x = s.baseX + a, this.camera.y = s.baseY + c, this.drawCamera(n);
    });
    const r = (o) => {
      if ((s == null ? void 0 : s.pointer) !== o.pointerId) return;
      const { moved: a, node: c } = s;
      s = null, requestAnimationFrame(() => {
        if (this.holding = this.dragging = !1, !a || !c) {
          this.refresh();
          return;
        }
        if (this.drawn = "", o.type !== "pointerup") {
          this.refresh();
          return;
        }
        const { x: u, y: l } = c;
        this.select(c.id), this.run(() => this.config.edit((d) => {
          const h = d.nodes.find((f) => f.id === c.id);
          h && Object.assign(h, { x: u, y: l });
        }));
      });
    };
    e.addEventListener("pointerup", r), e.addEventListener("pointercancel", r), e.addEventListener("wheel", (o) => {
      if (!this.camera || o.ctrlKey) return;
      o.preventDefault();
      const a = e.getBoundingClientRect(), c = Math.min(1.7, Math.max(0.25, this.camera.zoom * Math.exp(-o.deltaY * 2e-3))), u = c / this.camera.zoom, l = o.clientX - a.left, d = o.clientY - a.top;
      this.camera = { x: l - (l - this.camera.x) * u, y: d - (d - this.camera.y) * u, zoom: c }, this.drawCamera(n);
    }, { passive: !1 }), e.addEventListener("keydown", (o) => {
      if (o.target !== e || !this.camera) return;
      const a = { ArrowLeft: [35, 0], ArrowRight: [-35, 0], ArrowUp: [0, 35], ArrowDown: [0, -35] }[o.key];
      a && (o.preventDefault(), o.stopPropagation(), this.camera.x += a[0], this.camera.y += a[1], this.drawCamera(n));
    });
  }
}
const oe = "holosuite-hacking", Oi = `module.${oe}`, Qe = "networkMapPublication", Gt = "networkMapMoveRequest", be = () => {
  var t, i;
  return ((i = (t = game.scenes) == null ? void 0 : t.active) == null ? void 0 : i.id) ?? null;
}, vt = () => {
  var t, i, e, n;
  return ((i = (t = game.scenes) == null ? void 0 : t.viewed) == null ? void 0 : i.id) ?? ((e = game.user) == null ? void 0 : e.viewedScene) ?? ((n = canvas == null ? void 0 : canvas.scene) == null ? void 0 : n.id) ?? null;
}, Q = (t) => {
  var i, e;
  return (e = (i = ui.notifications) == null ? void 0 : i.warn) == null ? void 0 : e.call(i, t instanceof Error ? t.message : String(t));
};
function J() {
  const t = game.settings.get(oe, Qe);
  return t != null && t.view ? "operator" in t ? t : { ...t, operator: null, view: {
    ...t.view,
    alarmLimit: Nt,
    nodes: t.view.nodes.filter((i) => i.type !== "unknown"),
    routes: t.view.routes.filter((i) => !i.hint)
  } } : null;
}
function Me(t, i) {
  if (!i || i.isGM || (t == null ? void 0 : t.userId) !== i.id) return null;
  const e = se(t.actorId);
  return re(e, i) ? e : null;
}
function Ws() {
  return gt().flatMap((t) => Tt(t).map((i) => ({
    value: `${t.id}:${i.id}`,
    userId: t.id,
    actorId: i.id,
    label: `${i.name} (${t.name})`
  })));
}
let O = null, F = null, W = null, $ = null, xt = !1, Fn = Promise.resolve(), ut = [], D = null;
function Js() {
  game.settings.register(oe, Qe, {
    scope: "world",
    config: !1,
    type: Object,
    default: null,
    onChange: () => {
      var t;
      (t = game.user) != null && t.isGM ? O == null || O.refresh() : Ei();
    }
  });
}
function X(t) {
  const i = Fn.then(t);
  return Fn = i.catch(() => {
  }), i;
}
function Dt(t) {
  var i, e;
  if (!((i = game.user) != null && i.isGM)) throw new Error("Only a GM can edit a Network Map.");
  if (t && !((e = game.scenes) != null && e.get(t))) throw new Error("This scene is unavailable.");
}
function Ai(t) {
  const i = Je(t);
  for (const e of ut) e.scene === t && e.change(i);
  return i;
}
async function Ri(t, i, e) {
  var n, s;
  await Mi(t, i), Ii(t, i), e == null || e(), (s = (n = game.socket) == null ? void 0 : n.emit) == null || s.call(n, Oi, { type: "network-map-saved" });
}
async function Le(t) {
  const i = Je(t);
  await game.settings.set(oe, Qe, {
    scene: t,
    operator: i.operator,
    view: bi(i, (D == null ? void 0 : D.scene) === t ? { node: D.node, user: D.user } : null)
  });
}
function Ys() {
  var i;
  const t = J();
  !t || t.scene === be() || (i = game.users) != null && i.activeGM && game.users.activeGM.id !== game.user.id || X(() => game.settings.set(oe, Qe, null)).catch(Q);
}
function Ei() {
  const t = J(), i = t && t.scene === be() && t.scene === vt() ? t.view : null, e = i && !$;
  $ = i, e ? $i() : i ? W == null || W.refresh() : xi();
}
function xi() {
  const t = W;
  W = null, t == null || t.close();
}
async function zt(t, i, e) {
  var s, r, o;
  await Ot();
  const n = Je(t);
  i(n), await Ri(t, n, e), (D == null ? void 0 : D.scene) === t && (((s = n.operator) == null ? void 0 : s.actorId) !== D.actorId || ((r = n.operator) == null ? void 0 : r.userId) !== D.userId) && (D = null), ((o = J()) == null ? void 0 : o.scene) === t && await Le(t), O == null || O.refresh(), F == null || F.refresh();
}
async function Qs(t) {
  var u, l, d, h, f;
  const i = J(), e = Me(i == null ? void 0 : i.operator, game.user), n = $ == null ? void 0 : $.nodes.find((m) => m.id === t && m.canEnter);
  if (xt || !e || !n || i.scene !== vt()) return;
  if (!((u = game.users) != null && u.activeGM)) {
    Q("A GM has to be connected to hack this network.");
    return;
  }
  if ($ != null && $.active) {
    Q(`${$.active.user} is already hacking.`);
    return;
  }
  const s = $.crew, r = j(n.name), o = n.lock === "closed", a = o ? "Confirm Hack" : "Confirm Move", c = o ? `<p>Attempt the hack to enter <strong>${r}</strong>?</p>` : `<p>Move the crew to <strong>${r}</strong>?</p>`;
  xt = !0;
  try {
    const m = (d = (l = foundry.applications) == null ? void 0 : l.api) == null ? void 0 : d.DialogV2, p = m ? await m.confirm({
      window: { title: a },
      content: c,
      modal: !0,
      rejectClose: !1,
      yes: { label: o ? "Start Hack" : "Move Here" },
      no: { label: "Cancel", default: !0 }
    }) : await Dialog.confirm({ title: a, content: c, defaultYes: !1, rejectClose: !1 }), S = J();
    if (p !== !0 || (S == null ? void 0 : S.scene) !== i.scene || S.scene !== vt() || ($ == null ? void 0 : $.crew) !== s || $ != null && $.active || !($ != null && $.nodes.some((k) => k.id === t && k.canEnter)) || ((h = Me(S.operator, game.user)) == null ? void 0 : h.id) !== e.id || !((f = game.users) != null && f.activeGM)) return;
    const w = { id: foundry.utils.randomID(), scene: i.scene, from: s, node: t, actorId: e.id };
    await game.user.setFlag(oe, Gt, w);
  } catch (m) {
    Q(m);
  } finally {
    xt = !1;
  }
}
async function Xs({ scene: t, from: i, node: e, actorId: n }, s) {
  var f, m, p;
  if (((m = (f = game.users) == null ? void 0 : f.activeGM) == null ? void 0 : m.id) !== game.user.id || ((p = J()) == null ? void 0 : p.scene) !== t || be() !== t || D || s.active === !1) return;
  await Ot();
  const r = Je(t), o = Me(r.operator, s);
  if (!o || o.id !== n || r.crew !== i || !Ut(r, e)) return;
  const { hack: a, breached: c, name: u } = r.nodes.find((S) => S.id === e);
  if (!a || c) {
    await zt(t, (S) => {
      var w;
      S.crew === i && ((w = Me(S.operator, s)) == null ? void 0 : w.id) === n && Ut(S, e) && Si(S, e);
    });
    return;
  }
  const l = { scene: t, node: e, user: s.name, userId: s.id, actorId: n }, d = (S) => void X(async () => {
    D === l && (D = null, S ? await zt(t, (w) => {
      var k;
      ((k = Me(w.operator, Ne(l.userId))) == null ? void 0 : k.id) === l.actorId && S(w);
    }) : await Le(t), O == null || O.refresh());
  }).catch(Q);
  game.holosuiteHacking.sendHackToPlayer({
    ...a,
    skillId: Fe(o, a.skillId),
    actorId: n,
    userId: s.id,
    target: r.target,
    targetName: u,
    skipPrompt: !0,
    onSuccess: () => d((S) => xs(S, e)),
    onFailure: () => d(Ds),
    onCancel: () => d()
  }) && (D = l, await Le(t), O == null || O.refresh());
}
async function Di() {
  var i;
  const t = D == null ? void 0 : D.scene;
  D = null, t && ((i = J()) == null ? void 0 : i.scene) === t && await Le(t), O == null || O.refresh();
}
function Zs() {
  return W ?? (W = new on({
    id: "hacking-network-map-live",
    mode: "live",
    view: () => $,
    enter: Qs,
    canInteract: () => {
      var t;
      return !!($ && Me((t = J()) == null ? void 0 : t.operator, game.user));
    },
    status: () => "No Network Map is shared for this scene."
  })), W.render(!0), W;
}
function er(t) {
  (F == null ? void 0 : F.scene) !== t && (F == null || F.close(), F = new on({
    id: "hacking-network-map-preview",
    mode: "preview",
    scene: t,
    view: () => bi(Ai(t))
  })), F.render(!0);
}
function tr(t) {
  return new on({
    id: "hacking-network-map-editor",
    mode: "edit",
    scene: t,
    graph: () => Ai(t),
    operatorOptions: Ws,
    shared: () => {
      var i;
      return ((i = J()) == null ? void 0 : i.scene) === t;
    },
    canShare: () => be() === t,
    edit: async (i) => {
      Dt(t);
      const e = { scene: t, change: i }, n = () => {
        ut = ut.filter((s) => s !== e);
      };
      ut.push(e), O == null || O.refresh(), F == null || F.refresh();
      try {
        await X(() => zt(t, i, n));
      } finally {
        n(), O == null || O.refresh(), F == null || F.refresh();
      }
    },
    active: () => (D == null ? void 0 : D.scene) === t ? D : null,
    release: () => X(Di),
    configureHack: (i, e) => game.holosuiteHacking.configureHack(i, { title: e, showTarget: !1 }),
    share: () => X(async () => {
      if (Dt(t), be() !== t) throw new Error("Activate this scene before sharing its Network Map.");
      await Ot(), Ci(t) || await Ri(t, Je(t)), await Le(t);
    }),
    stop: () => X(async () => {
      var i;
      Dt(), ((i = J()) == null ? void 0 : i.scene) === t && await game.settings.set(oe, Qe, null);
    }),
    preview: () => er(t)
  });
}
function $i() {
  var i;
  if (!((i = game.user) != null && i.isGM)) return Zs();
  const t = vt() ?? be();
  return t ? ((O == null ? void 0 : O.scene) !== t && (O == null || O.close(), O = tr(t)), O.render(!0), O) : (Q("Open a scene to prepare its Network Map."), null);
}
async function _n() {
  await Ot(), O == null || O.refresh(), F == null || F.refresh();
}
function tt() {
  var t;
  if (!((t = game.user) != null && t.isGM)) {
    Ei();
    return;
  }
  Ys(), O == null || O.refresh();
}
function nr() {
  var i, e, n, s, r, o, a, c, u, l;
  if (!game.scenes) return;
  (i = Hooks.on) == null || i.call(Hooks, "canvasReady", tt), (e = Hooks.on) == null || e.call(Hooks, "canvasTearDown", () => {
    var d;
    (d = game.user) != null && d.isGM || ($ = null, xi());
  }), (n = Hooks.on) == null || n.call(Hooks, "updateScene", (d, h) => {
    "active" in h && tt();
  }), (s = Hooks.on) == null || s.call(Hooks, "deleteScene", tt);
  const t = () => {
    var d;
    return (d = game.user) != null && d.isGM ? O == null ? void 0 : O.refresh() : W == null ? void 0 : W.refresh();
  };
  for (const d of ["updateActor", "deleteActor", "updateUser", "deleteUser"]) (r = Hooks.on) == null || r.call(Hooks, d, t);
  (o = game.user) != null && o.isGM && ((c = (a = game.socket) == null ? void 0 : a.on) == null || c.call(a, Oi, (d) => {
    (d == null ? void 0 : d.type) === "network-map-saved" && X(_n).catch(Q);
  }), (u = Hooks.on) == null || u.call(Hooks, "updateUser", (d, h, f, m) => {
    var S, w, k;
    if (m !== d.id || !((k = (w = (S = h.flags) == null ? void 0 : S[oe]) == null ? void 0 : w[Gt]) != null && k.id)) return;
    const p = { ...d.getFlag(oe, Gt) };
    typeof p.scene != "string" || typeof p.node != "string" || X(() => Xs(p, d)).catch(Q);
  }), (l = Hooks.on) == null || l.call(Hooks, "userConnected", (d, h) => {
    !h && (d == null ? void 0 : d.id) === (D == null ? void 0 : D.userId) && X(Di).catch(Q);
  }), X(async () => {
    var f, m, p, S;
    await _n();
    const d = J();
    d && d.scene === be() && ((m = (f = game.users) == null ? void 0 : f.activeGM) == null ? void 0 : m.id) === game.user.id && await Le(d.scene);
    const h = await _s();
    h && (O == null || O.refresh(), (S = (p = ui.notifications) == null ? void 0 : p.info) == null || S.call(p, `Moved ${h} Network Map${h === 1 ? "" : "s"} from this browser into the world.`));
  }).catch(Q)), tt();
}
function jn(t, i) {
  if (!t || t.dataset.persistentTooltipBound) return;
  t.dataset.persistentTooltipBound = "true";
  let e = null;
  const n = () => {
    var u;
    if (e || !t.isConnected || !t.getClientRects().length) return;
    document.dispatchEvent(new Event("holosuite-close-skill-help")), e = document.createElement("aside"), e.className = "holosuite-skill-help", e.id = `holosuite-skill-help-${crypto.randomUUID()}`, e.setAttribute("role", "note"), e.setAttribute("popover", "manual"), e.tabIndex = 0, e.textContent = i(), Object.assign(e.style, {
      position: "fixed",
      inset: "auto",
      margin: "0",
      padding: "12px",
      width: "min(380px, calc(100vw - 24px))",
      maxHeight: "calc(100vh - 24px)",
      boxSizing: "border-box",
      overflow: "auto",
      overflowWrap: "break-word",
      background: "#10151f",
      color: "#edf2f7",
      border: "1px solid #65788c",
      borderRadius: "6px",
      boxShadow: "0 4px 16px #0008",
      zIndex: "100000",
      fontSize: "14px",
      lineHeight: "1.45",
      fontWeight: "normal",
      textAlign: "left",
      userSelect: "text",
      pointerEvents: "auto"
    }), document.body.appendChild(e), (u = e.showPopover) == null || u.call(e), t.setAttribute("aria-describedby", e.id), t.setAttribute("aria-expanded", "true");
    const s = () => {
      if (!e) return;
      const l = t.getBoundingClientRect(), d = Math.max(12, Math.min(l.left, window.innerWidth - e.offsetWidth - 12)), h = l.bottom + 8, f = h + e.offsetHeight <= window.innerHeight - 12 ? h : Math.max(12, l.top - e.offsetHeight - 8);
      e.style.left = `${d}px`, e.style.top = `${f}px`;
    }, r = () => {
      e == null || e.remove(), e = null, t.removeAttribute("aria-describedby"), t.setAttribute("aria-expanded", "false"), document.removeEventListener("click", o, !0), document.removeEventListener("keydown", a, !0), document.removeEventListener("holosuite-close-skill-help", r), window.removeEventListener("resize", s), document.removeEventListener("scroll", s, !0), c.disconnect();
    }, o = (l) => {
      !(e != null && e.contains(l.target)) && !t.contains(l.target) && r();
    }, a = (l) => {
      l.key === "Escape" && r();
    }, c = new MutationObserver(() => {
      (!t.isConnected || !t.getClientRects().length) && r();
    });
    c.observe(document.body, { childList: !0, subtree: !0, attributes: !0, attributeFilter: ["hidden"] }), document.addEventListener("click", o, !0), document.addEventListener("keydown", a, !0), document.addEventListener("holosuite-close-skill-help", r), window.addEventListener("resize", s), document.addEventListener("scroll", s, !0), s();
  };
  t.addEventListener("pointerenter", n), t.addEventListener("focus", n), t.addEventListener("click", (s) => {
    s.preventDefault(), n();
  }), t.addEventListener("keydown", (s) => {
    (s.key === "Enter" || s.key === " ") && (s.preventDefault(), n());
  });
}
const V = "holosuite-hacking", ir = `modules/${V}/templates/hacking-launcher.html`, sr = he(), rr = {
  "node-intrusion": { icon: "fa-diagram-project", description: "Breach a network of relays." },
  "signal-alignment": { icon: "fa-wave-square", description: "Tune channels to decrypt a signal." },
  "packet-switchboard": { icon: "fa-shuffle", description: "Route packets to matching ports." },
  "prism-lock": { icon: "fa-circle-nodes", description: "Align the rings of an optical lock." }
}, or = {
  minigameType: "Choose the puzzle the player will attempt.",
  userId: "Choose who receives the hacking challenge.",
  actorId: "Choose the character attempting the hack.",
  skillId: "Choose the character skill used for the check.",
  dieSides: "Choose the die used for custom rolls. Your choice is remembered.",
  diceCount: "Roll this many dice, then keep one result.",
  keepResult: "Keep the best or worst die, based on Positive rolls.",
  staticModifier: "Add this number to custom rolls. Negative numbers subtract.",
  rollDirection: "Choose whether high or low rolls are positive. System rolls may use their own rules.",
  dc: "Target number for the check. System rolls may use their own difficulty.",
  target: "Choose the colors, messages and sounds the player sees. The puzzle stays the same.",
  targetName: "What is being hacked. Shown to the player at the top of the puzzle.",
  liveAudience: "Choose who can watch the minigame live.",
  testRollTotal: "Use this pretend roll total when clicking Test Yourself. No dice are rolled."
}, ar = {
  system: "Uses the character's skill check and roll dialog, including system modifiers and dice rules.",
  sheet: "Opens the character sheet. Roll normally, then click Use for hacking on the chat result.",
  custom: "Uses your dice settings, the detected skill modifier, and your static modifier."
};
class qi extends sr {
  constructor(e = {}) {
    var n;
    super(e);
    g(this, "api");
    g(this, "preferenceSave", Promise.resolve());
    g(this, "quickHack");
    g(this, "quickSending", !1);
    g(this, "modeSave", Promise.resolve());
    g(this, "configurationMode");
    g(this, "configuration");
    g(this, "configurationResult");
    g(this, "selectedOutcome", null);
    g(this, "editingConfiguration");
    g(this, "fieldIdPrefix");
    g(this, "showTarget");
    this.api = e.api, this.configurationMode = e.configurationMode === !0, this.fieldIdPrefix = this.configurationMode ? `hh-config-${foundry.utils.randomID()}` : "hh", this.configuration = this.configurationMode ? yt(e.configuration ?? {}) : null, this.configurationResult = e.onConfigured ?? null, this.showTarget = e.showTarget !== !1, this.editingConfiguration = e.editingConfiguration === !0, this.selectedOutcome = ((n = this.configuration) == null ? void 0 : n.quickOutcome) ?? null, this.quickHack = this.configurationMode ? !!this.selectedOutcome : !!game.settings.get(V, "quickHackMode");
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-hacking-launcher",
      title: "HoloSuite Hacking",
      classes: ["holosuite-hacking-launcher-window"],
      popOut: !0,
      resizable: !0,
      width: 560,
      height: 680,
      template: ir
    });
  }
  getData() {
    var f, m, p, S, w, k, L, I;
    if (!((f = game.user) != null && f.isGM)) return { playerMode: !0 };
    const e = ((m = this.configuration) == null ? void 0 : m.dc) ?? Number(game.settings.get(V, "defaultDc") ?? 15), n = (p = this.configuration) == null ? void 0 : p.predeterminedOutcome, s = ((S = this.configuration) == null ? void 0 : S.liveAudience) ?? String(game.settings.get(V, "defaultLiveAudience") ?? "everyone"), r = gt(), o = r[0] ?? null, a = Nn(o == null ? void 0 : o.id), c = a.length ? se(a[0].id) : null, u = ee(this.configuration ?? {}), l = this.api.getMinigames(), d = ((w = this.configuration) == null ? void 0 : w.minigameType) ?? ((k = l[0]) == null ? void 0 : k.id), h = l.map((v) => ({
      ...v,
      ...rr[v.id] ?? {},
      selected: v.id === d
    }));
    return this.configuration && !h.some((v) => v.selected) && h.push({ id: d, title: d, icon: "fa-lock", description: "Unavailable", selected: !0 }), {
      ...u,
      configurationMode: this.configurationMode,
      fieldIdPrefix: this.fieldIdPrefix,
      configurationAction: this.editingConfiguration ? "Save" : "Add",
      quickHack: this.quickHack,
      predetermined: !!n,
      showTarget: this.showTarget,
      targets: oi(((L = this.configuration) == null ? void 0 : L.target) ?? Zt()),
      targetName: ((I = this.configuration) == null ? void 0 : I.targetName) ?? "",
      quickOutcomes: Object.entries(H).map(([v, y]) => ({
        id: v,
        label: v === "failure_but_playable" ? "Failure" : y.label,
        selected: v === (n ?? "success")
      })),
      missingSkillsWarning: ot(),
      systemRollSupported: _e(),
      systemRoll: u.rollSource === "system",
      customRoll: u.rollSource === "custom",
      sheetRoll: u.rollSource === "sheet",
      keepWorst: u.keepResult === "worst",
      diceCounts: Array.from({ length: 10 }, (v, y) => ({ value: y + 1, selected: u.diceCount === y + 1 })),
      dice: ni(u.dieSides),
      lowRollsGood: u.rollDirection === "low",
      defaultDc: e,
      liveAudiences: [
        { value: "everyone", label: "GM and players", selected: s === "everyone" },
        { value: "gm", label: "GM only", selected: s === "gm" },
        { value: "none", label: "Nobody", selected: s === "none" }
      ],
      defaultTestRoll: e,
      minigames: h,
      actors: a.map((v) => ({
        id: v.id,
        name: v.name,
        ownerNames: v.owners.map((y) => y.name).join(", ") || "No active owner"
      })),
      users: r.map((v) => ({
        id: v.id,
        name: v.active === !1 ? `${v.name} (offline)` : v.name
      })),
      skills: this.configurationMode ? jt() : pt(c)
    };
  }
  activateListeners(e) {
    var r;
    if (super.activateListeners(e), e.find("[data-action='network-map']").on("click", () => this.api.openNetworkMap()), !((r = game.user) != null && r.isGM)) return;
    const n = e.is("form") ? e[0] : e.find("form")[0];
    this.quickSending = !1, e.find("[data-action='quick-toggle']").on("click", (o) => {
      const a = o.currentTarget.dataset.mode === "quick";
      if (a === this.quickHack || (this.quickHack = a, this.syncQuickControls(n), this.configurationMode)) return;
      const c = this.quickHack;
      this.modeSave = this.modeSave.catch(() => {
      }).then(() => game.settings.set(V, "quickHackMode", c)), this.modeSave.catch(() => {
        var u, l;
        return (l = (u = ui.notifications) == null ? void 0 : u.warn) == null ? void 0 : l.call(u, "Could not remember the launcher mode.");
      });
    }), e.find("[data-quick-outcome]").on("click", (o) => this.submitQuick(n, o.currentTarget.dataset.quickOutcome)), e.find("[data-action='start'], [data-action='save-quick-configuration']").on("click", (o) => {
      o.preventDefault(), this.submit(n);
    }), e.find("[data-action='test-self']").on("click", (o) => {
      o.preventDefault(), this.testSelf(n);
    });
    const s = e.is("form") ? e : e.find("form");
    jn(n == null ? void 0 : n.querySelector("[data-skill-warning]"), ot);
    for (const o of (n == null ? void 0 : n.querySelectorAll("[data-label-help]")) ?? [])
      jn(o, () => {
        var a;
        return o.dataset.labelHelp === "rollSource" ? ar[((a = n == null ? void 0 : n.querySelector("[name='rollSource']")) == null ? void 0 : a.value) ?? "custom"] : or[o.dataset.labelHelp ?? ""];
      });
    e.find("[name='rollSource'], [name='dieSides'], [name='rollDirection'], [name='diceCount'], [name='keepResult'], [name='staticModifier']").on("change", () => {
      var o, a;
      this.syncRollControls(n), (o = n == null ? void 0 : n.querySelector("[name='dieSides']")) != null && o.checkValidity() && (((a = n.querySelector("[name='staticModifier']")) == null ? void 0 : a.checkValidity()) ?? !0) && this.saveRollPreferences(n).catch(() => {
      });
    }), e.find("[data-action='cancel-configuration']").on("click", () => this.close()), e.find("[name='predetermined']").on("change", (o) => {
      const a = o.currentTarget.checked;
      e.find("[data-predetermined-result]").prop("hidden", !a), e.find("[name='predeterminedOutcome']").prop("disabled", !a);
    }), s.on("submit", (o) => {
      o.preventDefault(), this.submit(o.currentTarget);
    }), e.find("[name='actorId']").on("change", (o) => {
      this.syncUserToActor(e, o.currentTarget.value), this.syncSkillOptions(e, o.currentTarget.value);
    }), e.find("[name='userId']").on("change", (o) => {
      this.syncActorsForUser(e, o.currentTarget.value);
    }), this.syncSkillOptions(e, e.find("[name='actorId']").val()), this.syncRollControls(n), this.syncQuickControls(n);
  }
  syncQuickControls(e) {
    if (!e) return;
    const n = e.querySelector("[data-full-setup]");
    n && (n.hidden = this.quickHack, n.disabled = this.quickHack);
    const s = e.querySelector("[data-quick-setup]");
    s && (s.hidden = !this.quickHack);
    const r = e.querySelector("[data-full-configuration-actions]");
    r && (r.hidden = this.quickHack);
    for (const o of e.querySelectorAll("[data-action='quick-toggle']"))
      o.setAttribute("aria-pressed", String(o.dataset.mode === "quick" === this.quickHack));
    if (this.configurationMode)
      for (const o of e.querySelectorAll("[data-quick-outcome]"))
        o.setAttribute("aria-pressed", String(o.dataset.quickOutcome === this.selectedOutcome));
    document.dispatchEvent(new Event("holosuite-close-skill-help"));
  }
  async submitQuick(e, n) {
    var a, c, u, l, d, h, f;
    if (!((a = game.user) != null && a.isGM) || !this.quickHack || this.quickSending || !e) return;
    const s = Be(n);
    if (!s) return;
    if (this.configurationMode) {
      this.selectedOutcome = s, this.syncQuickControls(e);
      return;
    }
    const r = e.querySelector("[name='userId']");
    if (!(r != null && r.value) || !r.reportValidity()) {
      (u = (c = ui.notifications) == null ? void 0 : c.warn) == null || u.call(c, "Choose a player for Quick Hack.");
      return;
    }
    this.quickSending = !0;
    const o = [...e.querySelectorAll("[data-quick-outcome]")];
    o.forEach((m) => {
      m.disabled = !0;
    });
    try {
      if (this.api.sendHackToPlayer({
        minigameType: String(((l = e.querySelector("[name='minigameType']:checked")) == null ? void 0 : l.value) || "node-intrusion"),
        actorId: String(((d = e.querySelector("[name='actorId']")) == null ? void 0 : d.value) || ""),
        userId: r.value,
        quickOutcome: s,
        ...this.readTarget(e),
        liveAudience: String(game.settings.get(V, "defaultLiveAudience") ?? "everyone")
      })) {
        await this.close();
        return;
      }
    } catch (m) {
      (f = (h = ui.notifications) == null ? void 0 : h.warn) == null || f.call(h, `Could not send Quick Hack: ${m.message}`);
    }
    this.quickSending = !1, o.forEach((m) => {
      m.disabled = !1;
    });
  }
  async submit(e) {
    var I, v, y, b, M, P, N, x, _, z, U, C, R, q;
    if (!((I = game.user) != null && I.isGM)) {
      (y = (v = ui.notifications) == null ? void 0 : v.warn) == null || y.call(v, "Only the GM can open the HoloSuite Hacking launcher.");
      return;
    }
    if (!e) {
      (M = (b = ui.notifications) == null ? void 0 : b.error) == null || M.call(b, "HoloSuite Hacking launcher form was not found."), console.error(`${V} | Launcher form was not found.`);
      return;
    }
    if (this.configurationMode) return this.saveConfiguration(e);
    if (this.quickHack) {
      (N = (P = ui.notifications) == null ? void 0 : P.info) == null || N.call(P, "Choose a Quick Hack outcome to send the minigame.");
      return;
    }
    const n = e.querySelector("[name='minigameType']:checked"), s = e.querySelector("[name='actorId']"), r = e.querySelector("[name='userId']"), o = e.querySelector("[name='skillId']"), a = e.querySelector("[name='dc']"), c = e.querySelector("[name='liveAudience']"), u = ((x = o == null ? void 0 : o.selectedOptions) == null ? void 0 : x[0]) ?? null, l = String((n == null ? void 0 : n.value) || "node-intrusion"), d = String((s == null ? void 0 : s.value) || ""), h = String((r == null ? void 0 : r.value) || ""), f = String((o == null ? void 0 : o.value) || ""), m = f ? String((u == null ? void 0 : u.dataset.skillLabel) || (u == null ? void 0 : u.textContent) || f) : ((_ = e.querySelector("[name='rollSource']")) == null ? void 0 : _.value) === "sheet" ? "the requested skill" : "Custom check", p = Number((u == null ? void 0 : u.dataset.skillModifier) ?? 0), S = Number((a == null ? void 0 : a.value) ?? 15), w = String((c == null ? void 0 : c.value) || "everyone");
    if (!f && ((z = e.querySelector("[name='rollSource']")) == null ? void 0 : z.value) === "system") {
      (C = (U = ui.notifications) == null ? void 0 : U.warn) == null || C.call(U, ot());
      return;
    }
    if (!((R = e.querySelector("[name='dieSides']")) != null && R.reportValidity()) || ((q = e.querySelector("[name='staticModifier']")) == null ? void 0 : q.reportValidity()) === !1) return;
    let k;
    try {
      k = await this.saveRollPreferences(e);
    } catch {
      return;
    }
    this.api.sendHackToPlayer({
      ...k,
      minigameType: l,
      actorId: d,
      userId: h,
      skillId: f,
      skillLabel: m,
      skillModifier: p,
      dc: S,
      predeterminedOutcome: this.readPredeterminedOutcome(e),
      ...this.readTarget(e),
      liveAudience: w,
      onSuccess: () => {
      },
      onFailure: () => {
      }
    }) && this.close();
  }
  async testSelf(e) {
    var u, l, d, h, f, m, p, S, w, k, L, I, v, y, b;
    if (!((u = game.user) != null && u.isGM)) {
      (d = (l = ui.notifications) == null ? void 0 : l.warn) == null || d.call(l, "Only the GM can test HoloSuite Hacking minigames.");
      return;
    }
    if (!e) {
      (f = (h = ui.notifications) == null ? void 0 : h.error) == null || f.call(h, "HoloSuite Hacking launcher form was not found.");
      return;
    }
    const n = String(((m = e.querySelector("[name='minigameType']:checked")) == null ? void 0 : m.value) || "node-intrusion"), s = String(((p = e.querySelector("[name='actorId']")) == null ? void 0 : p.value) || ""), r = Number(((S = e.querySelector("[name='dc']")) == null ? void 0 : S.value) ?? game.settings.get(V, "defaultDc") ?? 15), o = Number(((w = e.querySelector("[name='testRollTotal']")) == null ? void 0 : w.value) ?? r);
    if (!Number.isFinite(o)) {
      (L = (k = ui.notifications) == null ? void 0 : k.warn) == null || L.call(k, "Enter a fake roll result before testing the minigame.");
      return;
    }
    const a = se(s);
    if (!((I = e.querySelector("[name='dieSides']")) != null && I.reportValidity()) || ((v = e.querySelector("[name='staticModifier']")) == null ? void 0 : v.reportValidity()) === !1) return;
    let c;
    try {
      c = await this.saveRollPreferences(e);
    } catch {
      return;
    }
    this.api.startHack({
      ...c,
      type: n,
      ...this.readTarget(e),
      dc: r,
      rollTotal: o,
      predeterminedOutcome: this.readPredeterminedOutcome(e),
      actorName: (a == null ? void 0 : a.name) ?? ((y = game.user) == null ? void 0 : y.name) ?? "GM",
      userId: ((b = game.user) == null ? void 0 : b.id) ?? "",
      onSuccess: () => {
      },
      onFailure: () => {
      }
    }), this.close();
  }
  readTarget(e) {
    var n, s;
    return {
      target: (n = e.querySelector("[name='target']")) == null ? void 0 : n.value,
      targetName: (s = e.querySelector("[name='targetName']")) == null ? void 0 : s.value
    };
  }
  readPredeterminedOutcome(e) {
    var n, s;
    return (n = e.querySelector("[name='predetermined']")) != null && n.checked ? Ve((s = e.querySelector("[name='predeterminedOutcome']")) == null ? void 0 : s.value) : null;
  }
  saveRollPreferences(e) {
    var s, r, o, a, c, u;
    const n = ee({
      rollSource: (s = e.querySelector("[name='rollSource']")) == null ? void 0 : s.value,
      diceCount: (r = e.querySelector("[name='diceCount']")) == null ? void 0 : r.value,
      keepResult: (o = e.querySelector("[name='keepResult']")) == null ? void 0 : o.value,
      staticModifier: (a = e.querySelector("[name='staticModifier']")) == null ? void 0 : a.value,
      dieSides: (c = e.querySelector("[name='dieSides']")) == null ? void 0 : c.value,
      rollDirection: (u = e.querySelector("[name='rollDirection']")) == null ? void 0 : u.value
    });
    return this.configurationMode ? Promise.resolve(n) : (this.preferenceSave = this.preferenceSave.catch(() => {
    }).then(async () => {
      var l, d, h;
      if (!((l = game.user) != null && l.isGM)) return n;
      try {
        return await game.settings.set(V, "defaultDieSides", n.dieSides), await game.settings.set(V, "defaultRollDirection", n.rollDirection), await game.settings.set(V, "defaultDiceCount", n.diceCount), await game.settings.set(V, "defaultKeepResult", n.keepResult), await game.settings.set(V, "defaultStaticModifier", n.staticModifier), await game.settings.set(V, "defaultRollSource", n.rollSource), n;
      } catch (f) {
        throw (h = (d = ui.notifications) == null ? void 0 : d.error) == null || h.call(d, "Could not save the hacking dice preferences."), f;
      }
    }), this.preferenceSave);
  }
  syncRollControls(e) {
    var o, a;
    if (!e) return;
    const n = (o = e.querySelector("[name='rollSource']")) == null ? void 0 : o.value;
    if (this.configurationMode) {
      const c = e.querySelector("[name='skillId'] option[value='']");
      c && (c.textContent = n === "system" ? "Choose a skill" : n === "sheet" ? "Player chooses on sheet" : "No skill modifier");
    }
    for (const c of e.querySelectorAll("[data-custom-roll]")) c.hidden = n !== "custom";
    const s = e.querySelector("[name='staticModifier']");
    s && (s.disabled = n !== "custom");
    const r = e.querySelector("[name='keepResult']");
    r && (r.disabled = ((a = e.querySelector("[name='diceCount']")) == null ? void 0 : a.value) === "1");
  }
  syncUserToActor(e, n) {
    const s = se(n), r = gt().find((o) => s == null ? void 0 : s.testUserPermission(o, "OWNER"));
    r && e.find("[name='userId']").val(r.id);
  }
  syncSkillOptions(e, n) {
    var a;
    if (this.configurationMode) {
      const c = jt(), u = ((a = this.configuration) == null ? void 0 : a.skillId) ?? "";
      let l = c.find((h) => h.id === u || h.name.toLocaleLowerCase() === u.toLocaleLowerCase());
      !l && u && (l = { id: u, name: this.configuration.skillLabel || u, label: `${this.configuration.skillLabel || u} (saved skill)`, modifier: 0 }, c.push(l));
      const d = e.find("[name='skillId']");
      d.html('<option value="">No skill modifier</option>' + c.map((h) => `<option value="${j(h.id)}" data-skill-label="${j(h.name)}">${j(h.label)}</option>`).join("")), d.val((l == null ? void 0 : l.id) ?? "").prop("disabled", !1).prop("required", !1), e.find("[data-skill-warning]").prop("hidden", !!c.length);
      return;
    }
    const s = se(n), r = pt(s), o = e.find("[name='skillId']");
    o.html(r.length ? r.map((c) => `<option value="${j(c.id)}" data-skill-label="${j(c.name ?? c.label)}" data-skill-modifier="${Number(c.modifier ?? 0)}">${j(c.label)}</option>`).join("") : '<option value="">No skills detected</option>'), o.prop("disabled", !r.length).prop("required", !!r.length), e.find("[data-skill-warning]").prop("hidden", !!r.length);
  }
  syncActorsForUser(e, n) {
    const s = Nn(n), r = s.length ? s.map((o) => `<option value="${j(o.id)}">${j(o.name)} (${j(o.owners.map((a) => a.name).join(", ") || "No owner")})</option>`).join("") : '<option value="">Use assigned character</option>';
    e.find("[name='actorId']").html(r), this.syncSkillOptions(e, e.find("[name='actorId']").val());
  }
  async saveConfiguration(e) {
    var o, a, c, u, l, d, h, f, m, p, S, w, k, L, I;
    if (!((o = game.user) != null && o.isGM)) return;
    const n = (a = e.querySelector("[name='minigameType']:checked")) == null ? void 0 : a.value;
    if (!this.api.getMinigames().some((v) => v.id === n)) {
      (u = (c = ui.notifications) == null ? void 0 : c.warn) == null || u.call(c, "Choose an available minigame.");
      return;
    }
    if (this.quickHack && !this.selectedOutcome) {
      (d = (l = ui.notifications) == null ? void 0 : l.warn) == null || d.call(l, "Choose a Quick Hack outcome first.");
      return;
    }
    const s = (h = e.querySelector("[name='rollSource']")) == null ? void 0 : h.value, r = e.querySelector("[name='skillId']");
    if (!this.quickHack && s === "system" && (!_e() || !(r != null && r.value))) {
      (m = (f = ui.notifications) == null ? void 0 : f.warn) == null || m.call(f, "Choose a skill for the system roll, or use another roll source.");
      return;
    }
    if (e.reportValidity())
      try {
        const v = yt({
          ...this.quickHack ? this.configuration : await this.saveRollPreferences(e),
          minigameType: n,
          skillId: (r == null ? void 0 : r.value) ?? "",
          skillLabel: ((p = r == null ? void 0 : r.selectedOptions[0]) == null ? void 0 : p.dataset.skillLabel) ?? "",
          ...this.showTarget ? this.readTarget(e) : {},
          dc: this.quickHack ? (S = this.configuration) == null ? void 0 : S.dc : (w = e.querySelector("[name='dc']")) == null ? void 0 : w.value,
          liveAudience: (k = e.querySelector("[name='liveAudience']")) == null ? void 0 : k.value,
          quickOutcome: this.quickHack ? this.selectedOutcome : null,
          predeterminedOutcome: this.quickHack ? null : this.readPredeterminedOutcome(e)
        }), y = this.configurationResult;
        this.configurationResult = null, y == null || y(v), await this.close();
      } catch (v) {
        (I = (L = ui.notifications) == null ? void 0 : L.warn) == null || I.call(L, v.message);
      }
  }
  async close(e = {}) {
    const n = this.configurationResult;
    return this.configurationResult = null, n == null || n(null), super.close(e);
  }
}
function cr(t, i = null, e = {}) {
  var n;
  return (n = game.user) != null && n.isGM ? new Promise((s, r) => {
    try {
      new qi({
        api: t,
        configurationMode: !0,
        configuration: i,
        editingConfiguration: !!i,
        onConfigured: s,
        showTarget: e.showTarget,
        id: `holosuite-hack-config-${foundry.utils.randomID()}`,
        title: e.title ? `Configure Hack: ${String(e.title)}` : "Configure Hack"
      }).render(!0);
    } catch (o) {
      r(o);
    }
  }) : Promise.reject(new Error("Only the GM can configure attached hacks."));
}
const qe = [
  { name: "Key", path: "M11 12A4 4 0 1 1 3 12A4 4 0 1 1 11 12H21V16M17 12V15" },
  { name: "Eye", path: "M2 12Q12 2 22 12Q12 22 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z" },
  { name: "Bolt", path: "M14 2L5 13H11L10 22L19 10H13Z" },
  { name: "Shield", path: "M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5Z" },
  { name: "Moon", path: "M20 15A9 9 0 1 1 10 3A7 7 0 0 0 20 15Z" },
  { name: "Wave", path: "M2 9Q5 4 8.5 9T15.5 9T22 9M2 17Q5 12 8.5 17T15.5 17T22 17" },
  { name: "Crown", path: "M3 19H21L22 7L16.5 12L12 4L7.5 12L2 7Z" },
  { name: "Star", path: "M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z" },
  { name: "Drop", path: "M12 2Q5 11 5 15A7 7 0 0 0 19 15Q19 11 12 2Z" },
  { name: "Hourglass", path: "M6 3H18M6 21H18M7 3Q7 9 12 12Q17 9 17 3M7 21Q7 15 12 12Q17 15 17 21" }
], Bt = {
  codeLength: { min: 3, max: 5 },
  symbolCount: { min: 4, max: qe.length },
  tries: { min: 3, max: 8 },
  freeSymbols: { min: 0, max: 3 }
}, lr = { codeLength: 4, symbolCount: 7, tries: 6, freeSymbols: 0 };
function dt(t = {}, i = lr) {
  const e = (s, r = Bt[s].min, o = Bt[s].max) => {
    const a = t == null ? void 0 : t[s], c = a == null || a === "" ? NaN : Number(a);
    return Math.max(r, Math.min(o, Math.round(Number.isFinite(c) ? c : i[s])));
  }, n = e("codeLength");
  return {
    codeLength: n,
    symbolCount: e("symbolCount", n + 1),
    tries: e("tries"),
    freeSymbols: e("freeSymbols", 0, n - 2)
  };
}
function ur({ codeLength: t, symbolCount: i }, e = Math.random) {
  const n = Array.from({ length: i }, (s, r) => r);
  for (let s = n.length - 1; s > 0; s -= 1) {
    const r = Math.floor(e() * (s + 1));
    [n[s], n[r]] = [n[r], n[s]];
  }
  return n.slice(0, t);
}
function dr(t, i) {
  return i.map((e, n) => e === t[n] ? "exact" : t.includes(e) ? "misplaced" : "absent");
}
function hr(t) {
  const i = { absent: 0, misplaced: 1, exact: 2 }, e = /* @__PURE__ */ new Map();
  for (const { symbols: n, marks: s } of t)
    n.forEach((r, o) => {
      const a = e.get(r);
      (!a || i[s[o]] > i[a]) && e.set(r, s[o]);
    });
  return e;
}
const Ge = "holosuite-hacking", fr = `modules/${Ge}/templates/difficulty-profiles.html`, mr = Gs(), $t = [
  "critical_success",
  "strong_success",
  "success",
  "failure_but_playable",
  "critical_failure"
];
function ht(t) {
  return !!t && typeof t == "object" && !Array.isArray(t);
}
function Hi(t, i) {
  if (!ht(i)) return t;
  const e = { ...t };
  for (const [n, s] of Object.entries(i))
    e[n] = ht(s) && ht(e[n]) ? Hi(e[n], s) : s;
  return e;
}
function gr() {
  const t = String(game.settings.get(Ge, "difficultyProfileOverrides") ?? "").trim();
  if (!t) return {};
  try {
    const i = JSON.parse(t);
    return ht(i) ? i : {};
  } catch (i) {
    return console.warn(`${Ge} | Difficulty profile overrides must be valid JSON.`, i), {};
  }
}
function A(t, i, e) {
  const n = t.get(i);
  if (n === null || n === "") return e;
  const s = Number(n);
  return Number.isFinite(s) ? s : e;
}
function T(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function ft(t, i) {
  return t.get(i) === "on";
}
function Un(t) {
  if (t.type !== "number" || t.value === "") return;
  const i = Number(t.value);
  if (!Number.isFinite(i)) return;
  const e = t.min === "" ? -1 / 0 : Number(t.min), n = t.max === "" ? 1 / 0 : Number(t.max), s = T(i, e, n);
  s !== i && (t.value = String(s));
}
function wt(t, i, e, n) {
  const s = T(Math.round(t), 6, 40), r = Math.max(0, s - 4), o = T(Math.round(i), 0, r), a = Math.max(0, s - o), c = T(Math.round(a * 0.48), Math.min(6, a), a), u = c >= 5 ? 3 : 1, l = T(Math.round(e), 1, u), d = c + Math.max(0, l - 1), h = n ? Math.max(0, s - o - 2) : Math.max(0, s - o - d);
  return {
    nodeCount: s,
    maxDecoys: r,
    decoyCount: o,
    mainPathLength: c,
    maxRoutes: u,
    routeCount: l,
    protectedNodes: d,
    maxFirewalls: h
  };
}
function pr(t, i, e) {
  const n = A(t, `${i}nodeCount`, e.nodeIntrusion.nodeCount), s = A(t, `${i}decoyCount`, e.nodeIntrusion.decoyCount), r = A(t, `${i}routeCount`, e.nodeIntrusion.routeCount ?? 2), o = ft(t, `${i}allowFirewallOnMainPath`), a = wt(n, s, r, o);
  return {
    traceDurationSeconds: T(Math.round(A(t, `${i}nodeTraceDurationSeconds`, e.nodeIntrusion.traceDurationSeconds ?? e.traceDurationSeconds ?? 60)), 5, 300),
    nodeCount: a.nodeCount,
    firewallCount: T(Math.round(A(t, `${i}firewallCount`, e.nodeIntrusion.firewallCount)), 0, a.maxFirewalls),
    decoyCount: a.decoyCount,
    routeCount: a.routeCount,
    radarEnabled: ft(t, `${i}radarEnabled`),
    claimDurationSeconds: T(A(t, `${i}claimDurationSeconds`, e.nodeIntrusion.claimDurationSeconds ?? 0.5), 0.1, 5),
    firewallClaimMultiplier: T(A(t, `${i}firewallClaimMultiplier`, e.nodeIntrusion.firewallClaimMultiplier ?? 1.75), 1, 5),
    firewallPenaltySeconds: T(Math.round(A(t, `${i}firewallPenaltySeconds`, e.nodeIntrusion.firewallPenaltySeconds ?? 6)), 0, 60),
    decoyPenaltySeconds: T(Math.round(A(t, `${i}decoyPenaltySeconds`, e.nodeIntrusion.decoyPenaltySeconds ?? 4)), 0, 60),
    showTarget: ft(t, `${i}showTarget`),
    allowFirewallOnMainPath: o
  };
}
function yr(t, i, e) {
  return {
    traceDurationSeconds: T(Math.round(A(t, `${i}signalTraceDurationSeconds`, e.signalAlignment.traceDurationSeconds ?? e.traceDurationSeconds ?? 60)), 5, 300),
    channelCount: T(Math.round(A(t, `${i}signalChannelCount`, e.signalAlignment.channelCount ?? 3)), 2, 5),
    tolerance: T(A(t, `${i}signalTolerance`, e.signalAlignment.tolerance ?? 5), 0.5, 20),
    signalDriftSpeed: T(A(t, `${i}signalDriftSpeed`, e.signalAlignment.signalDriftSpeed ?? 0), 0, 5),
    noiseLevel: T(A(t, `${i}signalNoiseLevel`, e.signalAlignment.noiseLevel ?? 0), 0, 1),
    lockHoldSeconds: T(A(t, `${i}signalLockHoldSeconds`, e.signalAlignment.lockHoldSeconds ?? 4), 0.5, 30),
    targetRevealRadius: T(A(t, `${i}signalTargetRevealRadius`, e.signalAlignment.targetRevealRadius ?? 100), 0, 100),
    destabilizationPenaltySeconds: T(A(t, `${i}signalDestabilizationPenaltySeconds`, e.signalAlignment.destabilizationPenaltySeconds ?? 0), 0, 60)
  };
}
function Sr(t, i, e) {
  const n = e.packetSwitchboard ?? {}, s = T(Math.round(A(t, `${i}packetLaneCount`, n.laneCount ?? 4)), 3, 6);
  return {
    traceDurationSeconds: T(Math.round(A(t, `${i}packetTraceDurationSeconds`, n.traceDurationSeconds ?? e.traceDurationSeconds ?? 60)), 5, 300),
    laneCount: s,
    columnCount: T(Math.round(A(t, `${i}packetColumnCount`, n.columnCount ?? 6)), s - 1, 8),
    deliveryGoal: T(Math.round(A(t, `${i}packetDeliveryGoal`, n.deliveryGoal ?? 7)), 3, 20),
    packetIntervalSeconds: T(A(t, `${i}packetIntervalSeconds`, n.packetIntervalSeconds ?? 2), 0.35, 10),
    packetStepSeconds: T(A(t, `${i}packetStepSeconds`, n.packetStepSeconds ?? 0.8), 0.25, 5),
    previewCount: T(Math.round(A(t, `${i}packetPreviewCount`, n.previewCount ?? 2)), 0, 6),
    misroutePenaltySeconds: T(A(t, `${i}packetMisroutePenaltySeconds`, n.misroutePenaltySeconds ?? 5), 0, 60),
    maxActivePackets: T(Math.round(A(t, `${i}packetMaxActivePackets`, n.maxActivePackets ?? 2)), 1, 6),
    entryHoldSeconds: T(A(t, `${i}packetEntryHoldSeconds`, n.entryHoldSeconds ?? 1.5), 0, 10)
  };
}
function br(t, i, e) {
  const n = e.prismLock ?? {}, s = T(Math.round(A(t, `${i}prismRingCount`, n.ringCount ?? 3)), 2, 4), r = T(Math.round(A(t, `${i}prismSlotCount`, n.slotCount ?? 10)), 8, 16), o = T(Math.round(A(t, `${i}prismReceiverCount`, n.receiverCount ?? 4)), 2, Math.min(8, r)), a = T(Math.round(A(t, `${i}prismSwitchableRingCount`, n.switchableRingCount ?? 0)), 0, s - 1), c = Math.min(4, r - o), u = a > 0 && c > 0 ? 1 : 0;
  return {
    traceDurationSeconds: T(Math.round(A(t, `${i}prismTraceDurationSeconds`, n.traceDurationSeconds ?? e.traceDurationSeconds ?? 60)), 5, 300),
    ringCount: s,
    slotCount: r,
    receiverCount: o,
    blockersPerRing: T(Math.round(A(t, `${i}prismBlockersPerRing`, n.blockersPerRing ?? 0)), 0, 3),
    iceReceiverCount: T(Math.round(A(t, `${i}prismIceReceiverCount`, n.iceReceiverCount ?? 0)), u, c),
    switchableRingCount: a,
    scrambleSteps: T(Math.round(A(t, `${i}prismScrambleSteps`, n.scrambleSteps ?? 3)), 1, Math.floor(r / 2)),
    icePenaltySeconds: T(A(t, `${i}prismIcePenaltySeconds`, n.icePenaltySeconds ?? 5), 0, 60)
  };
}
function vr(t) {
  var n, s, r, o, a, c, u, l, d, h, f, m, p, S, w, k, L, I, v;
  const i = H[t], e = wt(
    Number(i.nodeIntrusion.nodeCount),
    Number(i.nodeIntrusion.decoyCount),
    Number(i.nodeIntrusion.routeCount ?? 2),
    !!i.nodeIntrusion.allowFirewallOnMainPath
  );
  return {
    hintsEnabled: !!i.hintsEnabled,
    visualGlitchIntensity: Number(i.visualGlitchIntensity ?? 0.4),
    nodeIntrusion: {
      traceDurationSeconds: Number(i.nodeIntrusion.traceDurationSeconds ?? i.traceDurationSeconds ?? 60),
      nodeCount: e.nodeCount,
      firewallCount: T(Number(i.nodeIntrusion.firewallCount ?? 0), 0, e.maxFirewalls),
      decoyCount: e.decoyCount,
      routeCount: e.routeCount,
      radarEnabled: !!(i.nodeIntrusion.radarEnabled ?? Number(i.nodeIntrusion.radarRange ?? 0) > 0),
      claimDurationSeconds: Number(i.nodeIntrusion.claimDurationSeconds ?? 0.5),
      firewallClaimMultiplier: Number(i.nodeIntrusion.firewallClaimMultiplier ?? 1.75),
      firewallPenaltySeconds: Number(i.nodeIntrusion.firewallPenaltySeconds ?? 6),
      decoyPenaltySeconds: Number(i.nodeIntrusion.decoyPenaltySeconds ?? 4),
      showTarget: !!i.nodeIntrusion.showTarget,
      allowFirewallOnMainPath: !!i.nodeIntrusion.allowFirewallOnMainPath
    },
    signalAlignment: {
      traceDurationSeconds: Number(i.signalAlignment.traceDurationSeconds ?? i.traceDurationSeconds ?? 60),
      channelCount: Number(i.signalAlignment.channelCount ?? 3),
      tolerance: Number(i.signalAlignment.tolerance ?? 5),
      signalDriftSpeed: Number(i.signalAlignment.signalDriftSpeed ?? 0),
      noiseLevel: Number(i.signalAlignment.noiseLevel ?? 0),
      lockHoldSeconds: Number(i.signalAlignment.lockHoldSeconds ?? 4),
      targetRevealRadius: Number(i.signalAlignment.targetRevealRadius ?? 100),
      destabilizationPenaltySeconds: Number(i.signalAlignment.destabilizationPenaltySeconds ?? 0)
    },
    packetSwitchboard: {
      traceDurationSeconds: Number(((n = i.packetSwitchboard) == null ? void 0 : n.traceDurationSeconds) ?? i.traceDurationSeconds ?? 60),
      laneCount: Number(((s = i.packetSwitchboard) == null ? void 0 : s.laneCount) ?? 4),
      columnCount: Number(((r = i.packetSwitchboard) == null ? void 0 : r.columnCount) ?? 6),
      deliveryGoal: Number(((o = i.packetSwitchboard) == null ? void 0 : o.deliveryGoal) ?? 7),
      packetIntervalSeconds: Number(((a = i.packetSwitchboard) == null ? void 0 : a.packetIntervalSeconds) ?? 2),
      packetStepSeconds: Number(((c = i.packetSwitchboard) == null ? void 0 : c.packetStepSeconds) ?? 0.8),
      previewCount: Number(((u = i.packetSwitchboard) == null ? void 0 : u.previewCount) ?? 2),
      misroutePenaltySeconds: Number(((l = i.packetSwitchboard) == null ? void 0 : l.misroutePenaltySeconds) ?? 5),
      maxActivePackets: Number(((d = i.packetSwitchboard) == null ? void 0 : d.maxActivePackets) ?? 2),
      entryHoldSeconds: Number(((h = i.packetSwitchboard) == null ? void 0 : h.entryHoldSeconds) ?? 1.5)
    },
    handshakeSpoof: i.handshakeSpoof,
    prismLock: {
      traceDurationSeconds: Number(((f = i.prismLock) == null ? void 0 : f.traceDurationSeconds) ?? i.traceDurationSeconds ?? 60),
      ringCount: Number(((m = i.prismLock) == null ? void 0 : m.ringCount) ?? 3),
      slotCount: Number(((p = i.prismLock) == null ? void 0 : p.slotCount) ?? 10),
      receiverCount: Number(((S = i.prismLock) == null ? void 0 : S.receiverCount) ?? 4),
      blockersPerRing: Number(((w = i.prismLock) == null ? void 0 : w.blockersPerRing) ?? 0),
      iceReceiverCount: Number(((k = i.prismLock) == null ? void 0 : k.iceReceiverCount) ?? 0),
      switchableRingCount: Number(((L = i.prismLock) == null ? void 0 : L.switchableRingCount) ?? 0),
      scrambleSteps: Number(((I = i.prismLock) == null ? void 0 : I.scrambleSteps) ?? 3),
      icePenaltySeconds: Number(((v = i.prismLock) == null ? void 0 : v.icePenaltySeconds) ?? 5)
    }
  };
}
class wr extends mr {
  constructor() {
    super(...arguments);
    g(this, "activeProfileTab", "general");
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-hacking-difficulty-profiles",
      title: "HoloSuite Hacking Difficulty Profiles",
      classes: ["holosuite-hacking-window", "holosuite-hacking-profile-window"],
      template: fr,
      width: 820,
      height: 780,
      resizable: !0,
      closeOnSubmit: !0,
      submitOnChange: !1,
      submitOnClose: !1
    });
  }
  getData() {
    const e = gr();
    return {
      profiles: $t.map((s) => {
        var h, f, m, p, S, w, k, L, I, v, y, b, M, P, N, x, _, z, U, C, R, q, fe, B, Ae, Ze, cn, ln, un, dn, hn, fn, mn, gn, pn, yn, Sn, bn, vn, wn;
        const r = H[s], o = Hi(r, e[s]), a = Number(((h = o.nodeIntrusion) == null ? void 0 : h.nodeCount) ?? 12), c = Number(((f = o.nodeIntrusion) == null ? void 0 : f.decoyCount) ?? 0), u = Number(((m = o.nodeIntrusion) == null ? void 0 : m.routeCount) ?? 2), l = !!((p = o.nodeIntrusion) != null && p.allowFirewallOnMainPath), d = wt(a, c, u, l);
        return {
          id: s,
          label: o.label,
          hintsEnabled: !!o.hintsEnabled,
          visualGlitchIntensity: Number(o.visualGlitchIntensity ?? 0.4),
          nodeIntrusion: {
            traceDurationSeconds: Number(((S = o.nodeIntrusion) == null ? void 0 : S.traceDurationSeconds) ?? o.traceDurationSeconds ?? 60),
            nodeCount: d.nodeCount,
            firewallCount: T(Number(((w = o.nodeIntrusion) == null ? void 0 : w.firewallCount) ?? 0), 0, d.maxFirewalls),
            decoyCount: d.decoyCount,
            routeCount: d.routeCount,
            radarEnabled: !!(((k = o.nodeIntrusion) == null ? void 0 : k.radarEnabled) ?? Number(((L = o.nodeIntrusion) == null ? void 0 : L.radarRange) ?? 0) > 0),
            claimDurationSeconds: Number(((I = o.nodeIntrusion) == null ? void 0 : I.claimDurationSeconds) ?? 0.5),
            firewallClaimMultiplier: Number(((v = o.nodeIntrusion) == null ? void 0 : v.firewallClaimMultiplier) ?? 1.75),
            firewallPenaltySeconds: Number(((y = o.nodeIntrusion) == null ? void 0 : y.firewallPenaltySeconds) ?? 6),
            decoyPenaltySeconds: Number(((b = o.nodeIntrusion) == null ? void 0 : b.decoyPenaltySeconds) ?? 4),
            showTarget: !!((M = o.nodeIntrusion) != null && M.showTarget),
            allowFirewallOnMainPath: l
          },
          signalAlignment: {
            traceDurationSeconds: Number(((P = o.signalAlignment) == null ? void 0 : P.traceDurationSeconds) ?? o.traceDurationSeconds ?? 60),
            channelCount: Number(((N = o.signalAlignment) == null ? void 0 : N.channelCount) ?? 3),
            tolerance: Number(((x = o.signalAlignment) == null ? void 0 : x.tolerance) ?? 5),
            signalDriftSpeed: Number(((_ = o.signalAlignment) == null ? void 0 : _.signalDriftSpeed) ?? 0),
            noiseLevel: Number(((z = o.signalAlignment) == null ? void 0 : z.noiseLevel) ?? 0),
            lockHoldSeconds: Number(((U = o.signalAlignment) == null ? void 0 : U.lockHoldSeconds) ?? 4),
            targetRevealRadius: Number(((C = o.signalAlignment) == null ? void 0 : C.targetRevealRadius) ?? 100),
            destabilizationPenaltySeconds: Number(((R = o.signalAlignment) == null ? void 0 : R.destabilizationPenaltySeconds) ?? 0)
          },
          packetSwitchboard: {
            traceDurationSeconds: Number(((q = o.packetSwitchboard) == null ? void 0 : q.traceDurationSeconds) ?? o.traceDurationSeconds ?? 60),
            laneCount: Number(((fe = o.packetSwitchboard) == null ? void 0 : fe.laneCount) ?? 4),
            columnCount: Number(((B = o.packetSwitchboard) == null ? void 0 : B.columnCount) ?? 6),
            deliveryGoal: Number(((Ae = o.packetSwitchboard) == null ? void 0 : Ae.deliveryGoal) ?? 7),
            packetIntervalSeconds: Number(((Ze = o.packetSwitchboard) == null ? void 0 : Ze.packetIntervalSeconds) ?? 2),
            packetStepSeconds: Number(((cn = o.packetSwitchboard) == null ? void 0 : cn.packetStepSeconds) ?? 0.8),
            previewCount: Number(((ln = o.packetSwitchboard) == null ? void 0 : ln.previewCount) ?? 2),
            misroutePenaltySeconds: Number(((un = o.packetSwitchboard) == null ? void 0 : un.misroutePenaltySeconds) ?? 5),
            maxActivePackets: Number(((dn = o.packetSwitchboard) == null ? void 0 : dn.maxActivePackets) ?? 2),
            entryHoldSeconds: Number(((hn = o.packetSwitchboard) == null ? void 0 : hn.entryHoldSeconds) ?? 1.5)
          },
          handshakeSpoof: dt(o.handshakeSpoof, r.handshakeSpoof),
          prismLock: {
            traceDurationSeconds: Number(((fn = o.prismLock) == null ? void 0 : fn.traceDurationSeconds) ?? o.traceDurationSeconds ?? 60),
            ringCount: Number(((mn = o.prismLock) == null ? void 0 : mn.ringCount) ?? 3),
            slotCount: Number(((gn = o.prismLock) == null ? void 0 : gn.slotCount) ?? 10),
            receiverCount: Number(((pn = o.prismLock) == null ? void 0 : pn.receiverCount) ?? 4),
            blockersPerRing: Number(((yn = o.prismLock) == null ? void 0 : yn.blockersPerRing) ?? 0),
            iceReceiverCount: Number(((Sn = o.prismLock) == null ? void 0 : Sn.iceReceiverCount) ?? 0),
            switchableRingCount: Number(((bn = o.prismLock) == null ? void 0 : bn.switchableRingCount) ?? 0),
            scrambleSteps: Number(((vn = o.prismLock) == null ? void 0 : vn.scrambleSteps) ?? 3),
            icePenaltySeconds: Number(((wn = o.prismLock) == null ? void 0 : wn.icePenaltySeconds) ?? 5)
          },
          constraints: d
        };
      }),
      badgeLimits: Bt,
      hasOverrides: Object.keys(e).length > 0
    };
  }
  activateListeners(e) {
    super.activateListeners(e);
    const n = e.find(".holosuite-profile-config")[0] ?? e[0];
    n && ve(n, { close: () => this.close(), setPosition: (s) => this.setPosition(s) }), this.setProfileTab(e, this.activeProfileTab, !1), this.syncConstraints(e), e.find("[data-profile-tab]").on("click", (s) => {
      s.preventDefault();
      const r = s.currentTarget, o = (r == null ? void 0 : r.dataset.profileTab) ?? "general";
      this.setProfileTab((r == null ? void 0 : r.closest(".holosuite-profile-config")) ?? e, o, !0);
    }), e.find("[data-action='toggle-profile']").on("click", (s) => {
      s.preventDefault();
      const r = s.currentTarget, o = r == null ? void 0 : r.closest("[data-profile-section]");
      if (!r || !o) return;
      const a = !o.classList.contains("is-open");
      o.classList.toggle("is-open", a), r.setAttribute("aria-expanded", String(a));
    }), e.find("input[type='number']").on("change", (s) => {
      Un(s.currentTarget);
    }), e.find("[data-profile-section] input").on("input change", (s) => {
      var o;
      const r = (o = s.currentTarget) == null ? void 0 : o.closest("[data-profile-section]");
      r && this.syncProfileConstraints(r);
    }), e.find("[data-action='reset-profile']").on("click", (s) => {
      var o;
      s.preventDefault(), s.stopPropagation();
      const r = (o = s.currentTarget) == null ? void 0 : o.closest("[data-profile-section]");
      r && this.resetProfileSection(r);
    }), e.find("[data-action='reset-profiles']").on("click", async (s) => {
      var r, o;
      s.preventDefault(), await game.settings.set(Ge, "difficultyProfileOverrides", ""), (o = (r = ui.notifications) == null ? void 0 : r.info) == null || o.call(r, "HoloSuite Hacking difficulty profiles reset to defaults."), this.render(!1);
    });
  }
  setProfileTab(e, n, s) {
    var l, d;
    const r = e instanceof HTMLElement ? e : e == null ? void 0 : e[0], o = (l = r == null ? void 0 : r.matches) != null && l.call(r, ".holosuite-profile-config") ? r : ((d = r == null ? void 0 : r.querySelector) == null ? void 0 : d.call(r, ".holosuite-profile-config")) ?? this.form;
    if (!o) return;
    const a = Array.from(o.querySelectorAll("[data-profile-tab]")), c = a.some((h) => h.dataset.profileTab === n) ? n : "general", u = c !== this.activeProfileTab;
    this.activeProfileTab = c, o.dataset.activeProfileTab = c, a.forEach((h) => {
      const f = h.dataset.profileTab === c;
      h.classList.toggle("is-active", f), h.setAttribute("aria-selected", String(f)), h.tabIndex = f ? 0 : -1;
    }), o.querySelectorAll("[data-profile-panel]").forEach((h) => {
      const f = h.dataset.profilePanel === c;
      h.classList.toggle("is-active", f);
    }), s && u && o.querySelectorAll("[data-profile-section]").forEach((h) => {
      var f;
      h.classList.remove("is-open"), (f = h.querySelector("[data-action='toggle-profile']")) == null || f.setAttribute("aria-expanded", "false");
    });
  }
  syncConstraints(e) {
    e.find("[data-profile-section]").each((n, s) => this.syncProfileConstraints(s));
  }
  clampNumberInputs(e) {
    var s;
    const n = e ?? ((s = this.element) == null ? void 0 : s[0]);
    n == null || n.querySelectorAll("input[type='number']").forEach((r) => Un(r));
  }
  syncProfileConstraints(e) {
    const n = e.dataset.profileId ?? "", s = (v) => e.querySelector(`[name="${n}.${v}"]`), r = s("nodeCount"), o = s("decoyCount"), a = s("routeCount"), c = s("firewallCount"), u = s("allowFirewallOnMainPath");
    if (r && o && a && c) {
      const v = wt(
        Number(r.value),
        Number(o.value),
        Number(a.value),
        !!(u != null && u.checked)
      );
      r.value = String(v.nodeCount), o.max = String(v.maxDecoys), o.value = String(v.decoyCount), a.max = String(v.maxRoutes), a.value = String(v.routeCount), c.max = String(v.maxFirewalls), c.value = String(T(Math.round(Number(c.value) || 0), 0, v.maxFirewalls)), e.querySelectorAll("[data-constraint]").forEach((y) => {
        const b = y.dataset.constraint;
        b && v[b] !== void 0 && (y.textContent = String(v[b]));
      });
    }
    const l = s("packetLaneCount"), d = s("packetColumnCount");
    if (l && d) {
      const v = T(Math.round(Number(l.value) || 4), 3, 6), y = v - 1;
      l.value = String(v), d.min = String(y), d.value = String(T(Math.round(Number(d.value) || 6), y, 8));
    }
    const h = s("handshakeCodeLength"), f = s("handshakeSymbolCount"), m = s("handshakeFreeSymbols");
    if (h && f && m) {
      const v = dt({ codeLength: h.value, symbolCount: f.value, freeSymbols: m.value });
      h.value = String(v.codeLength), f.min = String(v.codeLength + 1), f.value = String(v.symbolCount), m.max = String(v.codeLength - 2), m.value = String(v.freeSymbols);
    }
    const p = s("prismRingCount"), S = s("prismSlotCount"), w = s("prismReceiverCount"), k = s("prismIceReceiverCount"), L = s("prismSwitchableRingCount"), I = s("prismScrambleSteps");
    if (p && S && w && k && L && I) {
      const v = T(Math.round(Number(p.value) || 3), 2, 4), y = T(Math.round(Number(S.value) || 10), 8, 16), b = T(Math.round(Number(w.value) || 4), 2, Math.min(8, y)), M = T(Math.round(Number(L.value) || 0), 0, v - 1), P = Math.min(4, y - b);
      p.value = String(v), S.value = String(y), w.max = String(Math.min(8, y)), w.value = String(b), L.max = String(v - 1), L.value = String(M), k.max = String(P), k.min = String(M > 0 && P > 0 ? 1 : 0), k.value = String(T(Math.round(Number(k.value) || 0), Number(k.min), P)), I.max = String(Math.floor(y / 2)), I.value = String(T(Math.round(Number(I.value) || 3), 1, Math.floor(y / 2)));
    }
  }
  resetProfileSection(e) {
    const n = e.dataset.profileId ?? "";
    if (!$t.includes(n)) return;
    const s = vr(n), r = {
      visualGlitchIntensity: s.visualGlitchIntensity,
      nodeTraceDurationSeconds: s.nodeIntrusion.traceDurationSeconds,
      nodeCount: s.nodeIntrusion.nodeCount,
      routeCount: s.nodeIntrusion.routeCount,
      firewallCount: s.nodeIntrusion.firewallCount,
      decoyCount: s.nodeIntrusion.decoyCount,
      claimDurationSeconds: s.nodeIntrusion.claimDurationSeconds,
      firewallClaimMultiplier: s.nodeIntrusion.firewallClaimMultiplier,
      firewallPenaltySeconds: s.nodeIntrusion.firewallPenaltySeconds,
      decoyPenaltySeconds: s.nodeIntrusion.decoyPenaltySeconds,
      signalTraceDurationSeconds: s.signalAlignment.traceDurationSeconds,
      signalChannelCount: s.signalAlignment.channelCount,
      signalTolerance: s.signalAlignment.tolerance,
      signalDriftSpeed: s.signalAlignment.signalDriftSpeed,
      signalNoiseLevel: s.signalAlignment.noiseLevel,
      signalLockHoldSeconds: s.signalAlignment.lockHoldSeconds,
      signalTargetRevealRadius: s.signalAlignment.targetRevealRadius,
      signalDestabilizationPenaltySeconds: s.signalAlignment.destabilizationPenaltySeconds,
      packetTraceDurationSeconds: s.packetSwitchboard.traceDurationSeconds,
      packetLaneCount: s.packetSwitchboard.laneCount,
      packetColumnCount: s.packetSwitchboard.columnCount,
      packetDeliveryGoal: s.packetSwitchboard.deliveryGoal,
      packetIntervalSeconds: s.packetSwitchboard.packetIntervalSeconds,
      packetStepSeconds: s.packetSwitchboard.packetStepSeconds,
      packetPreviewCount: s.packetSwitchboard.previewCount,
      packetMisroutePenaltySeconds: s.packetSwitchboard.misroutePenaltySeconds,
      packetMaxActivePackets: s.packetSwitchboard.maxActivePackets,
      packetEntryHoldSeconds: s.packetSwitchboard.entryHoldSeconds,
      handshakeCodeLength: s.handshakeSpoof.codeLength,
      handshakeSymbolCount: s.handshakeSpoof.symbolCount,
      handshakeTries: s.handshakeSpoof.tries,
      handshakeFreeSymbols: s.handshakeSpoof.freeSymbols,
      prismTraceDurationSeconds: s.prismLock.traceDurationSeconds,
      prismRingCount: s.prismLock.ringCount,
      prismSlotCount: s.prismLock.slotCount,
      prismReceiverCount: s.prismLock.receiverCount,
      prismBlockersPerRing: s.prismLock.blockersPerRing,
      prismIceReceiverCount: s.prismLock.iceReceiverCount,
      prismSwitchableRingCount: s.prismLock.switchableRingCount,
      prismScrambleSteps: s.prismLock.scrambleSteps,
      prismIcePenaltySeconds: s.prismLock.icePenaltySeconds
    };
    for (const [a, c] of Object.entries(r)) {
      const u = e.querySelector(`[name="${n}.${a}"]`);
      u && (u.value = String(c));
    }
    const o = {
      hintsEnabled: s.hintsEnabled,
      radarEnabled: s.nodeIntrusion.radarEnabled,
      showTarget: s.nodeIntrusion.showTarget,
      allowFirewallOnMainPath: s.nodeIntrusion.allowFirewallOnMainPath
    };
    for (const [a, c] of Object.entries(o)) {
      const u = e.querySelector(`[name="${n}.${a}"]`);
      u && (u.checked = c);
    }
    this.syncProfileConstraints(e);
  }
  async _updateObject(e, n) {
    var l, d, h, f;
    const s = (e == null ? void 0 : e.currentTarget) instanceof HTMLFormElement ? e.currentTarget : null, r = (l = this.element) == null ? void 0 : l[0], o = r instanceof HTMLFormElement ? r : (d = r == null ? void 0 : r.querySelector) == null ? void 0 : d.call(r, "form"), a = s ?? o ?? this.form;
    this.clampNumberInputs(a);
    const c = a ? new FormData(a) : n instanceof FormData ? n : new FormData(), u = {};
    for (const m of $t) {
      const p = H[m], S = `${m}.`;
      u[m] = {
        traceDurationSeconds: T(Math.round(A(c, `${S}nodeTraceDurationSeconds`, p.traceDurationSeconds)), 5, 300),
        hintsEnabled: ft(c, `${S}hintsEnabled`),
        visualGlitchIntensity: T(A(c, `${S}visualGlitchIntensity`, p.visualGlitchIntensity), 0, 1),
        nodeIntrusion: pr(c, S, p),
        signalAlignment: yr(c, S, p),
        packetSwitchboard: Sr(c, S, p),
        handshakeSpoof: dt({
          codeLength: c.get(`${S}handshakeCodeLength`),
          symbolCount: c.get(`${S}handshakeSymbolCount`),
          tries: c.get(`${S}handshakeTries`),
          freeSymbols: c.get(`${S}handshakeFreeSymbols`)
        }, p.handshakeSpoof),
        prismLock: br(c, S, p)
      };
    }
    await game.settings.set(Ge, "difficultyProfileOverrides", JSON.stringify(u)), (f = (h = ui.notifications) == null ? void 0 : h.info) == null || f.call(h, "HoloSuite Hacking difficulty profiles saved.");
  }
}
async function kr({ title: t, result: i, actorName: e, message: n, rollTotal: s, dc: r, quickOutcome: o }) {
  const a = i === "success", c = a ? "#38f28f" : "#ff477e", u = a ? "HACK SUCCESS" : "HACK FAILED", l = n || (a ? "Objective completed." : "Trace or countermeasure completed."), d = o && Object.hasOwn(H, o) ? `<p style="margin: 4px 0 0; color: #bdeff6;">GM-selected difficulty: ${Ee(H[o].label)}</p>` : s != null && r != null && Number.isFinite(Number(s)) && Number.isFinite(Number(r)) ? `<p style="margin: 4px 0 0; color: #bdeff6;">Roll ${Number(s)} vs DC ${Number(r)}</p>` : "", h = `
    <div class="holosuite-hacking-chat-result" style="border-left: 4px solid ${c}; padding: 8px 10px; background: rgba(5, 8, 14, 0.88); color: ${c};">
      <strong>${Ee(u)} // ${Ee(t)} // ${Ee(e || "Hacker")}</strong>
      <p style="margin: 6px 0 0; color: ${c};">${Ee(l)}</p>
      ${d}
    </div>
  `;
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker(),
    content: h
  });
}
function Ee(t) {
  const i = document.createElement("div");
  return i.textContent = String(t ?? ""), i.innerHTML;
}
function Xe(t, i, e) {
  const n = e.result === "success" ? t.onSuccess : t.onFailure;
  try {
    n == null || n(e);
  } finally {
    t.chatOnResult && kr({ ...e, title: i, actorName: t.actorName }).catch((s) => console.error("holosuite-hacking | Could not post the hack result.", s));
  }
}
function K(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function Cr(t) {
  const i = String(t ?? "node-intrusion");
  let e = 2166136261;
  for (let n = 0; n < i.length; n += 1)
    e ^= i.charCodeAt(n), e = Math.imul(e, 16777619);
  return e >>> 0;
}
function Mr(t) {
  let i = Cr(t);
  return () => {
    i += 1831565813;
    let e = i;
    return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
  };
}
function qt(t, i) {
  return t.length ? t[Math.floor(i() * t.length)] : null;
}
function Ir(t, i) {
  const e = [...t];
  for (let n = e.length - 1; n > 0; n -= 1) {
    const s = Math.floor(i() * (n + 1));
    [e[n], e[s]] = [e[s], e[n]];
  }
  return e;
}
function ye(t, i, e) {
  const n = t.find((r) => r.id === i), s = t.find((r) => r.id === e);
  !n || !s || (n.connected.includes(e) || n.connected.push(e), s.connected.includes(i) || s.connected.push(i));
}
function xe(t, i) {
  return [t, i].sort().join("--");
}
function kt(t, i, e, n) {
  return {
    id: t,
    x: K(Math.round(e), 6, 94),
    y: K(Math.round(n), 10, 90),
    type: i,
    connected: [],
    revealed: i === "start",
    visited: !1
  };
}
function an(t) {
  return t.flatMap((i) => i.connected.filter((e) => i.id < e).map((e) => ({ from: i.id, to: e })));
}
function Z(t, i) {
  return t.find((e) => e.id === i);
}
function nt(t, i, e) {
  return Math.sign((i.y - t.y) * (e.x - i.x) - (i.x - t.x) * (e.y - i.y));
}
function Lr(t, i, e, n) {
  const s = nt(t, i, e), r = nt(t, i, n), o = nt(e, n, t), a = nt(e, n, i);
  return s !== r && o !== a;
}
function Tr(t, i, e) {
  if (i.from === e.from || i.from === e.to || i.to === e.from || i.to === e.to) return !1;
  const n = Z(t, i.from), s = Z(t, i.to), r = Z(t, e.from), o = Z(t, e.to);
  return !n || !s || !r || !o ? !1 : Lr(n, s, r, o);
}
function Nr(t, i, e) {
  const n = e.x - i.x, s = e.y - i.y, r = n * n + s * s;
  if (!r) {
    const l = t.x - i.x, d = t.y - i.y;
    return Math.sqrt(l * l + d * d);
  }
  const o = K(((t.x - i.x) * n + (t.y - i.y) * s) / r, 0, 1), a = {
    x: i.x + o * n,
    y: i.y + o * s
  }, c = t.x - a.x, u = t.y - a.y;
  return Math.sqrt(c * c + u * u);
}
function Pr(t, i = an(t)) {
  let e = 0;
  for (let n = 0; n < i.length; n += 1)
    for (let s = n + 1; s < i.length; s += 1)
      Tr(t, i[n], i[s]) && (e += 1);
  return e;
}
function Fi(t) {
  const i = an(t);
  let e = Pr(t, i) * 900;
  for (let n = 0; n < t.length; n += 1)
    for (let s = n + 1; s < t.length; s += 1) {
      const r = t[n], o = t[s], a = o.x - r.x, c = o.y - r.y, u = Math.sqrt(a * a + c * c) || 1;
      u < 13 && (e += (13 - u) * 30), u < 18 && (e += (18 - u) * 6);
    }
  for (const n of t)
    for (const s of i) {
      if (s.from === n.id || s.to === n.id) continue;
      const r = Z(t, s.from), o = Z(t, s.to);
      if (!r || !o) continue;
      const a = Nr(n, r, o);
      a < 8 && (e += (8 - a) * 18);
    }
  return e;
}
function Or(t, i, e) {
  const n = t.map((s) => ({ ...s, connected: [...s.connected] }));
  n.push({ ...i, connected: [] });
  for (const s of e) ye(n, i.id, s);
  return Fi(n);
}
function Gn(t, i, e, n, s, r, o = {}) {
  const {
    radiusMin: a = 17,
    radiusMax: c = 34,
    biasX: u = 5,
    ySpread: l = 1
  } = o;
  let d = null, h = 1 / 0;
  for (let f = 0; f < 16; f += 1) {
    const m = s() * Math.PI * 2 - Math.PI * 0.2, p = a + s() * (c - a), S = n.x + Math.cos(m) * p + u, w = n.y + Math.sin(m) * p * l, k = kt(i, e, S, w), L = Or(t, k, r);
    L < h && (d = k, h = L);
  }
  return d ?? kt(i, e, n.x + u, n.y);
}
function Ar(t) {
  for (let i = 0; i < 24; i += 1)
    for (let e = 0; e < t.length; e += 1)
      for (let n = e + 1; n < t.length; n += 1) {
        const s = t[e], r = t[n], o = r.x - s.x, a = r.y - s.y, c = Math.sqrt(o * o + a * a) || 1;
        if (c >= 13) continue;
        const u = (13 - c) * 0.35, l = o / c * u, d = a / c * u;
        s.type !== "start" && s.type !== "target" && (s.x = K(s.x - l, 6, 94), s.y = K(s.y - d, 10, 90)), r.type !== "start" && r.type !== "target" && (r.x = K(r.x + l, 6, 94), r.y = K(r.y + d, 10, 90));
      }
}
function it(t) {
  const i = Math.floor(t() * 4);
  return i === 0 ? { x: 8 + t() * 22, y: 12 + t() * 76 } : i === 1 ? { x: 70 + t() * 22, y: 12 + t() * 76 } : i === 2 ? { x: 12 + t() * 76, y: 10 + t() * 20 } : { x: 12 + t() * 76, y: 70 + t() * 20 };
}
function Rr(t) {
  let i = it(t), e = it(t), n = { start: i, target: e, distance: 0 };
  for (let s = 0; s < 24; s += 1) {
    i = it(t), e = it(t);
    const r = e.x - i.x, o = e.y - i.y, a = Math.sqrt(r * r + o * o);
    if (a > n.distance && (n = { start: i, target: e, distance: a }), a >= 58) return { start: i, target: e };
  }
  return { start: n.start, target: n.target };
}
function zn(t, i, e, n = /* @__PURE__ */ new Set()) {
  const s = [i], r = /* @__PURE__ */ new Map([[i, null]]);
  for (let c = 0; c < s.length; c += 1) {
    const u = Z(t, s[c]);
    if (u) {
      if (u.id === e) break;
      for (const l of u.connected) {
        if (r.has(l)) continue;
        const d = Z(t, l);
        !d || n.has(d.type) || (r.set(l, u.id), s.push(l));
      }
    }
  }
  if (!r.has(e)) return [];
  const o = [];
  let a = e;
  for (; a; )
    o.unshift(a), a = r.get(a) ?? null;
  return o;
}
function Er(t, i, e) {
  const n = zn(t, i, e, /* @__PURE__ */ new Set(["firewall", "decoy"]));
  if (!n.length) return 0;
  const s = /* @__PURE__ */ new Set([i, e]), r = t.map((o) => ({
    ...o,
    connected: s.has(o.id) || !n.includes(o.id) ? [...o.connected] : []
  }));
  return 1 + (zn(r, i, e, /* @__PURE__ */ new Set(["firewall", "decoy"])).length ? 1 : 0);
}
function xr(t, i, e, n) {
  let s = t.length + 1;
  const r = [];
  for (let o = 1; o < n && !(i.length < 5); o += 1) {
    const a = 1 + Math.floor(e() * Math.max(1, i.length - 4)), c = K(a + 2 + Math.floor(e() * 3), a + 2, i.length - 2), u = Z(t, i[a]), l = Z(t, i[c]);
    if (!u || !l) continue;
    const d = `node-${s}`;
    s += 1;
    const h = kt(
      d,
      "normal",
      (u.x + l.x) / 2 + (e() - 0.5) * 34,
      (u.y + l.y) / 2 + (e() - 0.5) * 34
    );
    t.push(h), r.push(u.id, h.id, l.id), ye(t, u.id, h.id), ye(t, h.id, l.id);
  }
  return r;
}
function Bn(t, i = Date.now()) {
  var w, k, L, I, v;
  const e = Mr(i), n = Math.max(6, Number(t.nodeCount ?? ((w = t.nodeIntrusion) == null ? void 0 : w.nodeCount)) || 10), s = K(Number(t.decoyCount ?? ((k = t.nodeIntrusion) == null ? void 0 : k.decoyCount)) || 0, 0, n - 4), r = Math.max(0, n - s), o = K(Math.round(r * 0.48), 6, r), a = K(Number(t.routeCount ?? ((L = t.nodeIntrusion) == null ? void 0 : L.routeCount)) || 2, 1, 3), c = Rr(e), u = [], l = [];
  for (let y = 0; y < o; y += 1) {
    const b = y === 0 ? "start" : y === o - 1 ? "target" : `node-${y}`, M = y === 0 ? "start" : y === o - 1 ? "target" : "normal", P = y / Math.max(1, o - 1), N = c.target.x - c.start.x, x = c.target.y - c.start.y, _ = Math.sqrt(N * N + x * x) || 1, z = -x / _, U = N / _, C = Math.sin(P * Math.PI * (1.15 + e() * 0.6)) * (10 + e() * 8), R = y === 0 || y === o - 1 ? 0 : (e() - 0.5) * 5, q = y === 0 || y === o - 1 ? 0 : (e() - 0.5) * 12;
    u.push(kt(
      b,
      M,
      c.start.x + N * P + z * C + R,
      c.start.y + x * P + U * C + q
    )), l.push(b), y > 0 && ye(u, l[y - 1], b);
  }
  const d = /* @__PURE__ */ new Set([...l, ...xr(u, l, e, a)]);
  let h = u.length + 1;
  for (; u.length < n - s; ) {
    const y = qt(u.filter((x) => x.type !== "target"), e) ?? u[0], b = `node-${h}`;
    h += 1;
    const M = e() > 0.45 ? qt(u.filter((x) => x.id !== y.id && x.type !== "start"), e) : null, P = M ? [y.id, M.id] : [y.id], N = Gn(u, b, "normal", y, e, P, {
      radiusMin: 16,
      radiusMax: 31,
      biasX: e() > 0.35 ? 5 : -4,
      ySpread: 1.15
    });
    u.push(N), ye(u, y.id, b), M && ye(u, b, M.id);
  }
  for (let y = 0; y < s; y += 1) {
    const b = qt(u.filter((N) => N.type !== "target" && N.type !== "decoy"), e) ?? u[0], M = `decoy-${y + 1}`, P = Gn(u, M, "decoy", b, e, [b.id], {
      radiusMin: 18,
      radiusMax: 34,
      biasX: e() > 0.5 ? -6 : 6,
      ySpread: 1.25
    });
    u.push(P), ye(u, b.id, M);
  }
  const f = !!(t.allowFirewallOnMainPath ?? t.allowMainPathFirewalls ?? ((I = t.nodeIntrusion) == null ? void 0 : I.allowFirewallOnMainPath)), m = u.filter((y) => y.type === "start" || y.type === "target" || y.type === "decoy" ? !1 : f || !d.has(y.id)), p = K(Number(t.firewallCount ?? ((v = t.nodeIntrusion) == null ? void 0 : v.firewallCount)) || 0, 0, m.length);
  for (const y of Ir(m, e).slice(0, p))
    y.type = "firewall";
  Ar(u);
  const S = Er(u, "start", "target");
  return {
    nodes: u,
    edges: an(u),
    startNodeId: "start",
    targetNodeId: "target",
    mainPathIds: l,
    safeRoutes: S,
    layoutScore: Fi(u)
  };
}
function Dr(t, i = Date.now()) {
  var s;
  const e = K(Math.ceil(Number(t.nodeCount ?? ((s = t.nodeIntrusion) == null ? void 0 : s.nodeCount)) || 10), 7, 14);
  let n = null;
  for (let r = 0; r < e; r += 1) {
    const o = Bn(t, `${i}:${r}`);
    if ((!n || o.layoutScore < n.layoutScore) && (n = o), o.layoutScore < 1 && o.safeRoutes > 1) break;
  }
  return n ?? Bn(t, i);
}
const _i = "holosuite-hacking", $r = `modules/${_i}/templates/node-intrusion.html`, qr = he(), Vn = {
  start: "fa-terminal",
  target: "fa-bullseye",
  normal: "fa-grip",
  firewall: "fa-shield-halved",
  decoy: "fa-diamond"
};
function st(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function Kn(t) {
  return t === "start" ? "entry" : t === "target" ? "target" : t === "firewall" ? "firewall" : t === "decoy" ? "decoy" : "relay";
}
function Hr(t, i, e) {
  const n = globalThis.crypto, s = typeof (n == null ? void 0 : n.randomUUID) == "function" ? n.randomUUID() : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${t}:${i}:${e.profileId ?? e.id}:${s}`;
}
class Fr extends qr {
  constructor(e = {}) {
    super(e);
    g(this, "quickOutcome");
    g(this, "rollTotal");
    g(this, "dc");
    g(this, "profile");
    g(this, "seed");
    g(this, "onSuccess");
    g(this, "onFailure");
    g(this, "actorName");
    g(this, "chatOnResult");
    g(this, "graph");
    g(this, "state");
    g(this, "startedAt");
    g(this, "timer");
    g(this, "claimTimer");
    g(this, "resultMessage");
    g(this, "readOnly");
    g(this, "liveSessionId");
    g(this, "onLiveState");
    g(this, "onLiveEnd");
    g(this, "liveEnded");
    g(this, "feedback", new Ye());
    g(this, "presentation");
    g(this, "recentClaim", null);
    g(this, "focusRouteAfterClaim", !1);
    this.quickOutcome = e.quickOutcome ?? null, this.rollTotal = this.quickOutcome ? null : Number(e.rollTotal ?? 15), this.dc = this.quickOutcome ? null : Number(e.dc ?? 15), this.profile = e.profile ? { ...e.profile } : Y(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome }), this.seed = e.seed ?? Hr(this.rollTotal, this.dc, this.profile), this.onSuccess = typeof e.onSuccess == "function" ? e.onSuccess : null, this.onFailure = typeof e.onFailure == "function" ? e.onFailure : null, this.actorName = String(e.actorName ?? "Hacker"), this.chatOnResult = e.chatOnResult !== !1, this.readOnly = e.readOnly === !0, this.liveSessionId = String(e.liveSessionId ?? ""), this.onLiveState = typeof e.onLiveState == "function" ? e.onLiveState : null, this.onLiveEnd = typeof e.onLiveEnd == "function" ? e.onLiveEnd : null, this.liveEnded = !1, this.graph = Dr(this.profile, this.seed), this.state = {
      currentNodeId: this.graph.startNodeId,
      visitedNodeIds: /* @__PURE__ */ new Set([this.graph.startNodeId]),
      traversedEdgeIds: /* @__PURE__ */ new Set(),
      blockedEdgeIds: /* @__PURE__ */ new Map(),
      deadNodeIds: /* @__PURE__ */ new Set(),
      movement: null,
      claimingNodeId: null,
      mistakes: 0,
      traceProgress: 0,
      tracePenaltyProgress: 0,
      hasStarted: !1,
      isRunning: !1,
      result: null
    }, this.startedAt = null, this.timer = null, this.claimTimer = null;
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-node-intrusion-app",
      title: "Node Intrusion",
      classes: ["node-intrusion-window", "holosuite-hacking-window"],
      popOut: !0,
      resizable: !0,
      width: 980,
      height: 760,
      template: $r
    });
  }
  getData() {
    var o, a;
    const e = this.getCurrentNode(), n = e.connected, s = !!(this.profile.radarEnabled ?? ((o = this.profile.nodeIntrusion) == null ? void 0 : o.radarEnabled) ?? Number(this.profile.radarRange ?? ((a = this.profile.nodeIntrusion) == null ? void 0 : a.radarRange)) > 0), r = this.graph.nodes.map((c, u) => {
      var I;
      const l = c.id === this.state.currentNodeId, d = this.state.visitedNodeIds.has(c.id), h = c.id === this.state.claimingNodeId, f = c.type === "target" && (d || this.profile.showTarget), m = c.type !== "target" && (this.profile.hintsEnabled || c.revealed || d || c.type === "start"), p = f || m ? c.type : "normal", S = f || m ? Kn(c.type) : "unknown", k = s && (l || d || n.includes(c.id)) && c.type !== "start" && c.type !== "target" ? this.countAdjacentBadNodes(c.id) : 0, L = st(k, 0, 2);
      return {
        id: c.id,
        x: c.x,
        y: c.y,
        visualType: p,
        icon: Vn[p] ?? Vn.normal,
        feedback: ((I = this.recentClaim) == null ? void 0 : I.id) === c.id && performance.now() - this.recentClaim.at < 420 ? this.recentClaim.feedback : "",
        isCurrent: l,
        isVisited: d,
        isClaiming: h,
        canMove: n.includes(c.id) && !this.state.claimingNodeId && !this.state.blockedEdgeIds.has(xe(e.id, c.id)) && !this.state.deadNodeIds.has(c.id),
        dangerSignal: L,
        displayType: S,
        displayNumber: u + 1,
        displayCode: (u + 1).toString(16).toUpperCase().padStart(2, "0")
      };
    });
    return {
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      radarEnabled: s,
      nodes: r,
      edges: this.graph.edges.map((c) => {
        const u = r.find((f) => f.id === c.from), l = r.find((f) => f.id === c.to), d = this.state.blockedEdgeIds.get(xe(c.from, c.to)), h = u.isCurrent && l.canMove ? l : l.isCurrent && u.canMove ? u : null;
        return {
          ...c,
          from: u,
          to: l,
          isVisitedPath: this.state.traversedEdgeIds.has(xe(c.from, c.to)),
          isAvailable: !!h,
          openEndpointId: h == null ? void 0 : h.id,
          isFirewallPath: d === "firewall",
          isDecoyPath: d === "decoy"
        };
      }),
      movement: this.state.claimingNodeId ? this.state.movement : null,
      currentNode: {
        id: e.id,
        label: Kn(e.type),
        availableRoutes: r.filter((c) => c.canMove).length
      },
      state: {
        ...this.state,
        visitedNodeIds: [...this.state.visitedNodeIds],
        traversedEdgeIds: [...this.state.traversedEdgeIds],
        blockedEdgeIds: [...this.state.blockedEdgeIds],
        deadNodeIds: [...this.state.deadNodeIds]
      },
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: Oe(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "Target node breached." : "Trace or countermeasures completed.")
    };
  }
  activateListeners(e) {
    var s;
    super.activateListeners(e), this.readOnly || (e.find("[data-node-id]").on("click", (r) => this.handleNodeClick(r.currentTarget.dataset.nodeId)), e.find(".node-intrusion-node.can-move:not(:disabled)").on("pointerenter pointerleave focusin focusout", (r) => {
      const o = r.currentTarget, a = e.find("[data-open-endpoint]").get().find((c) => c.dataset.openEndpoint === o.dataset.nodeId);
      a == null || a.classList.toggle("is-inspected", o.matches(":hover, :focus-visible"));
    }), e.find("[data-action='start']").on("click", () => this.startRun()), e.find("[data-action='abort']").on("click", () => this.abort()));
    const n = e.find(".hh-intrusion")[0] ?? e[0];
    ve(n, this), (s = this.presentation) == null || s.attach(n), this.syncDom(), this.focusRouteAfterClaim && !this.state.claimingNodeId && (this.focusRouteAfterClaim = !1, document.activeElement === document.body && e.find(".node-intrusion-node.can-move:not(:disabled), .hh-result-close").first().trigger("focus"));
  }
  async render(e, n) {
    const s = await super.render(e, n);
    return !this.readOnly && this.state.hasStarted && this.state.isRunning && this.startTimer(), s;
  }
  async close(e = {}) {
    var s;
    !this.readOnly && this.state.isRunning && this.finish("failure", "Connection dropped", { render: !1 });
    const n = this.serializeLiveState();
    return this.stopTimer(), this.claimTimer && window.clearTimeout(this.claimTimer), this.claimTimer = null, !this.readOnly && !this.liveEnded && (this.liveEnded = !0, (s = this.onLiveEnd) == null || s.call(this, n)), super.close(e);
  }
  getCurrentNode() {
    return this.graph.nodes.find((e) => e.id === this.state.currentNodeId) ?? this.graph.nodes[0];
  }
  getTraceDuration() {
    var s;
    const e = Number(game.settings.get(_i, "traceDurationMultiplier") ?? 1) || 1, n = Number(((s = this.profile.nodeIntrusion) == null ? void 0 : s.traceDurationSeconds) ?? this.profile.traceDurationSeconds ?? 60);
    return Math.max(5, n * e);
  }
  countAdjacentBadNodes(e) {
    const n = this.graph.nodes.find((s) => s.id === e);
    return n ? n.connected.reduce((s, r) => {
      const o = this.graph.nodes.find((a) => a.id === r);
      return (o == null ? void 0 : o.type) === "firewall" || (o == null ? void 0 : o.type) === "decoy" ? s + 1 : s;
    }, 0) : 0;
  }
  firewallsArePassable() {
    var e;
    return !!(this.profile.allowFirewallOnMainPath ?? this.profile.allowMainPathFirewalls ?? ((e = this.profile.nodeIntrusion) == null ? void 0 : e.allowFirewallOnMainPath));
  }
  startRun() {
    this.readOnly || this.state.hasStarted || this.state.result || (this.state.hasStarted = !0, this.state.isRunning = !0, this.startedAt = performance.now(), this.startTimer(), this.render(!1), this.publishLiveState(!0));
  }
  handleNodeClick(e) {
    var u, l, d;
    if (!this.state.hasStarted || !this.state.isRunning || this.state.claimingNodeId) return;
    const n = this.getCurrentNode(), s = this.graph.nodes.find((h) => h.id === e);
    if (!s || !n.connected.includes(e)) return;
    const r = xe(n.id, s.id);
    if (this.state.blockedEdgeIds.has(r) || this.state.deadNodeIds.has(e)) return;
    this.focusRouteAfterClaim = ((u = document.activeElement) == null ? void 0 : u.dataset.nodeId) === e, this.state.movement = {
      fromX: n.x,
      fromY: n.y,
      toX: s.x,
      toY: s.y,
      path: `M ${n.x} ${n.y} L ${s.x} ${s.y}`
    }, this.state.claimingNodeId = e, this.render(!1), this.publishLiveState(!0);
    const o = Math.max(0.1, Number(this.profile.claimDurationSeconds ?? ((l = this.profile.nodeIntrusion) == null ? void 0 : l.claimDurationSeconds)) || 0.5), a = Math.max(1, Number(this.profile.firewallClaimMultiplier ?? ((d = this.profile.nodeIntrusion) == null ? void 0 : d.firewallClaimMultiplier)) || 1), c = s.type === "firewall" ? o * a : o;
    this.claimTimer = window.setTimeout(() => {
      this.claimTimer = null, this.completeNodeClaim(n.id, e);
    }, c * 1e3);
  }
  completeNodeClaim(e, n) {
    var a, c, u, l, d, h;
    if (!this.state.hasStarted || !this.state.isRunning) return;
    const s = this.graph.nodes.find((f) => f.id === e), r = this.graph.nodes.find((f) => f.id === n);
    if (!s || !r) return;
    const o = xe(s.id, n);
    if (this.state.claimingNodeId = null, this.state.visitedNodeIds.add(n), this.state.traversedEdgeIds.add(o), r.visited = !0, r.revealed = !0, this.reportClaim(r), r.type === "firewall") {
      this.state.mistakes += 1;
      const f = Number(this.profile.firewallPenaltySeconds ?? ((a = this.profile.nodeIntrusion) == null ? void 0 : a.firewallPenaltySeconds)) || 6;
      if (this.addTracePenalty(f), (u = (c = ui.notifications) == null ? void 0 : c.warn) == null || u.call(c, `Firewall surge: trace accelerated by ${f}s.`), this.state.result) return;
      this.firewallsArePassable() ? this.state.currentNodeId = n : (this.state.blockedEdgeIds.set(o, "firewall"), this.state.deadNodeIds.add(n)), this.render(!1), this.publishLiveState(!0);
      return;
    }
    if (r.type === "decoy") {
      this.state.mistakes += 1, this.state.blockedEdgeIds.set(o, "decoy"), this.state.deadNodeIds.add(n);
      const f = Number(this.profile.decoyPenaltySeconds ?? ((l = this.profile.nodeIntrusion) == null ? void 0 : l.decoyPenaltySeconds)) || 4;
      this.addTracePenalty(f), (h = (d = ui.notifications) == null ? void 0 : d.warn) == null || h.call(d, `Decoy sink: trace accelerated by ${f}s.`), this.render(!1), this.publishLiveState(!0);
      return;
    }
    if (this.state.currentNodeId = n, r.type === "target") {
      this.finish("success", "Target node breached");
      return;
    }
    this.render(!1), this.publishLiveState(!0);
  }
  reportClaim(e) {
    const n = e.type === "firewall" || e.type === "decoy";
    if (this.recentClaim = { id: e.id, feedback: n ? "hazard" : "captured", at: performance.now() }, n)
      this.feedback.report(e.type === "firewall" ? "Firewall contact" : "Decoy triggered", "threat");
    else {
      const s = this.graph.nodes.findIndex((r) => r.id === e.id) + 1;
      this.feedback.report("Node 0x" + s.toString(16).toUpperCase().padStart(2, "0") + " compromised", "success");
    }
  }
  addTracePenalty(e) {
    const n = Math.max(0, e) / this.getTraceDuration() * 100;
    this.state.tracePenaltyProgress = st(this.state.tracePenaltyProgress + n, 0, 100), this.state.traceProgress = st(this.state.traceProgress + n, 0, 100), this.syncDom(), this.state.traceProgress >= 100 && this.finish("failure", "Trace complete");
  }
  startTimer() {
    if (this.timer || !this.state.hasStarted || !this.startedAt) return;
    const e = this.getTraceDuration();
    this.timer = window.setInterval(() => {
      if (!this.state.hasStarted || !this.state.isRunning) return;
      const n = (performance.now() - this.startedAt) / 1e3;
      this.state.traceProgress = st(n / e * 100 + this.state.tracePenaltyProgress, 0, 100), this.syncDom(), this.state.traceProgress >= 100 && this.finish("failure", "Trace complete");
    }, 120);
  }
  stopTimer() {
    this.timer && (window.clearInterval(this.timer), this.timer = null);
  }
  async abort() {
    this.state.result || (this.finish("failure", "Manual disconnect", { render: !1 }), await this.close());
  }
  finish(e, n, { render: s = !0 } = {}) {
    if (this.state.result) return;
    this.state.isRunning = !1, this.state.result = e, this.stopTimer(), this.resultMessage = n, this.syncDom(), this.publishLiveState(!0);
    const r = {
      type: "node-intrusion",
      result: e,
      message: n,
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      mistakes: this.state.mistakes,
      tracePenaltyProgress: this.state.tracePenaltyProgress,
      traceProgress: this.state.traceProgress,
      visitedNodeIds: [...this.state.visitedNodeIds]
    };
    Xe(this, "Node Intrusion", r), s && this.render(!1);
  }
  syncDom() {
    var s;
    const e = (s = this.element) == null ? void 0 : s[0];
    if (!e) return;
    this.feedback.sync(e, this.state, this.state.tracePenaltyProgress, this.resultMessage);
    const n = e.querySelector("[data-penalty-text]");
    n && (n.textContent = `${Math.round(this.state.tracePenaltyProgress)}%`), this.publishLiveState();
  }
  serializeLiveState() {
    return {
      state: {
        ...this.state,
        visitedNodeIds: [...this.state.visitedNodeIds],
        traversedEdgeIds: [...this.state.traversedEdgeIds],
        blockedEdgeIds: [...this.state.blockedEdgeIds],
        deadNodeIds: [...this.state.deadNodeIds]
      },
      nodes: this.graph.nodes.map((e) => ({ id: e.id, visited: !!e.visited, revealed: !!e.revealed })),
      resultMessage: this.resultMessage ?? ""
    };
  }
  getLiveSessionData() {
    return {
      type: "node-intrusion",
      options: {
        quickOutcome: this.quickOutcome,
        rollTotal: this.rollTotal,
        dc: this.dc,
        profile: this.profile,
        seed: this.seed,
        actorName: this.actorName
      },
      state: this.serializeLiveState()
    };
  }
  applyLiveState(e) {
    if (!this.readOnly || !(e != null && e.state)) return;
    const n = this.state.claimingNodeId, s = JSON.stringify({
      hasStarted: this.state.hasStarted,
      currentNodeId: this.state.currentNodeId,
      claimingNodeId: this.state.claimingNodeId,
      visitedNodeIds: [...this.state.visitedNodeIds],
      blockedEdgeIds: [...this.state.blockedEdgeIds],
      result: this.state.result
    });
    this.state = {
      ...e.state,
      visitedNodeIds: new Set(e.state.visitedNodeIds ?? []),
      traversedEdgeIds: new Set(e.state.traversedEdgeIds ?? []),
      blockedEdgeIds: new Map(e.state.blockedEdgeIds ?? []),
      deadNodeIds: new Set(e.state.deadNodeIds ?? [])
    };
    for (const o of e.nodes ?? []) {
      const a = this.graph.nodes.find((c) => c.id === o.id);
      a && Object.assign(a, { visited: !!o.visited, revealed: !!o.revealed });
    }
    if (n && !this.state.claimingNodeId && this.state.visitedNodeIds.has(n)) {
      const o = this.graph.nodes.find((a) => a.id === n && a.revealed);
      o && this.reportClaim(o);
    }
    this.resultMessage = e.resultMessage || void 0;
    const r = JSON.stringify({
      hasStarted: this.state.hasStarted,
      currentNodeId: this.state.currentNodeId,
      claimingNodeId: this.state.claimingNodeId,
      visitedNodeIds: [...this.state.visitedNodeIds],
      blockedEdgeIds: [...this.state.blockedEdgeIds],
      result: this.state.result
    });
    s !== r ? this.render(!1) : this.syncDom();
  }
  markLiveSessionEnded() {
    this.liveEnded = !0, this.render(!1);
  }
  publishLiveState(e = !1) {
    var n;
    this.readOnly || (n = this.onLiveState) == null || n.call(this, this.serializeLiveState(), { immediate: e });
  }
}
function ji(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function _r(t) {
  const i = String(t ?? "signal-alignment");
  let e = 2166136261;
  for (let n = 0; n < i.length; n += 1)
    e ^= i.charCodeAt(n), e = Math.imul(e, 16777619);
  return e >>> 0;
}
function jr(t) {
  let i = _r(t);
  return () => {
    i += 1831565813;
    let e = i;
    return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
  };
}
function Vt(t) {
  return ji(Number(t) || 0, 0, 100);
}
function Ur(t, i = Date.now()) {
  var r, o;
  const e = jr(i), n = ji(Number(t.channelCount ?? ((r = t.signalAlignment) == null ? void 0 : r.channelCount)) || 3, 2, 5), s = Number(t.tolerance ?? ((o = t.signalAlignment) == null ? void 0 : o.tolerance) ?? 5);
  return Array.from({ length: n }, (a, c) => {
    const u = Math.round(18 + e() * 64), l = e() > 0.5 ? 1 : -1, d = s + 8 + Math.round(e() * 18), h = e() > 0.5 ? 1 : -1;
    return {
      id: `channel-${c + 1}`,
      label: `CH-${String(c + 1).padStart(2, "0")}`,
      value: Vt(u + l * d),
      target: u,
      tolerance: s,
      driftDirection: h
    };
  });
}
const Ui = "holosuite-hacking", Gr = `modules/${Ui}/templates/signal-alignment.html`, zr = he();
function rt(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function Br(t, i, e) {
  var s;
  const n = typeof ((s = globalThis.crypto) == null ? void 0 : s.randomUUID) == "function" ? globalThis.crypto.randomUUID() : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${t}:${i}:${e.profileId ?? e.id}:signal:${n}`;
}
class Vr extends zr {
  constructor(e = {}) {
    super(e);
    g(this, "quickOutcome");
    g(this, "rollTotal");
    g(this, "dc");
    g(this, "profile");
    g(this, "seed");
    g(this, "onSuccess");
    g(this, "onFailure");
    g(this, "actorName");
    g(this, "chatOnResult");
    g(this, "channels");
    g(this, "state");
    g(this, "startedAt");
    g(this, "lastTickAt");
    g(this, "timer");
    g(this, "wasAligned");
    g(this, "resultMessage");
    g(this, "readOnly");
    g(this, "liveSessionId");
    g(this, "onLiveState");
    g(this, "onLiveEnd");
    g(this, "liveEnded");
    g(this, "feedback", new Ye());
    g(this, "presentation");
    this.quickOutcome = e.quickOutcome ?? null, this.rollTotal = this.quickOutcome ? null : Number(e.rollTotal ?? 15), this.dc = this.quickOutcome ? null : Number(e.dc ?? 15), this.profile = e.profile ? { ...e.profile } : Y(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome }), this.seed = e.seed ?? Br(this.rollTotal, this.dc, this.profile), this.onSuccess = typeof e.onSuccess == "function" ? e.onSuccess : null, this.onFailure = typeof e.onFailure == "function" ? e.onFailure : null, this.actorName = String(e.actorName ?? "Hacker"), this.chatOnResult = e.chatOnResult !== !1, this.readOnly = e.readOnly === !0, this.liveSessionId = String(e.liveSessionId ?? ""), this.onLiveState = typeof e.onLiveState == "function" ? e.onLiveState : null, this.onLiveEnd = typeof e.onLiveEnd == "function" ? e.onLiveEnd : null, this.liveEnded = !1, this.channels = Ur(this.profile, this.seed), this.state = {
      traceProgress: 0,
      mistakes: 0,
      lockProgress: 0,
      tracePenaltySeconds: 0,
      hasStarted: !1,
      isRunning: !1,
      result: null
    }, this.startedAt = null, this.lastTickAt = null, this.timer = null, this.wasAligned = !1;
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-signal-alignment-app",
      title: "Signal Alignment",
      classes: ["signal-alignment-window", "holosuite-hacking-window"],
      popOut: !0,
      resizable: !0,
      width: 840,
      height: 710,
      template: Gr
    });
  }
  getData() {
    const e = this.channels.map((n) => this.getChannelDisplay(n));
    return {
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      channels: e,
      state: this.state,
      lockPercent: Math.round(this.state.lockProgress * 100),
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: Oe(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "Transmission Decrypted" : "Trace Complete")
    };
  }
  getChannelDisplay(e) {
    const n = Math.abs(e.value - e.target), s = n <= e.tolerance, r = this.isTargetVisible(e), o = rt(e.target - e.tolerance, 0, 100), a = rt(e.target + e.tolerance, 0, 100);
    return {
      id: e.id,
      label: e.label,
      value: e.value,
      valueLabel: e.value.toFixed(1),
      aligned: s,
      targetVisible: r,
      targetLabel: r ? String(e.target) : "",
      deltaRevealLabel: r ? n.toFixed(1) : "",
      targetStateLabel: s ? this.state.lockProgress > 0 ? "Holding" : "Aligned" : r ? "Signal found" : "Searching",
      targetLeft: r ? e.target : 0,
      toleranceLeft: r ? o : 0,
      toleranceWidth: r ? a - o : 0
    };
  }
  activateListeners(e) {
    var s;
    super.activateListeners(e), this.readOnly ? e.find("[data-channel-slider]").prop("disabled", !0) : (e.find("[data-channel-slider]").on("input", (r) => this.handleSlider(r.currentTarget)), e.find("[data-action='start']").on("click", () => this.startRun()), e.find("[data-action='abort']").on("click", () => this.abort()));
    const n = e.find(".hh-intrusion")[0] ?? e[0];
    ve(n, this), (s = this.presentation) == null || s.attach(n), this.syncDom();
  }
  async render(e, n) {
    const s = await super.render(e, n);
    return !this.readOnly && this.state.hasStarted && this.state.isRunning && this.startTimer(), s;
  }
  async close(e = {}) {
    var s;
    !this.readOnly && this.state.isRunning && this.finish("failure", "Connection dropped", { render: !1 });
    const n = this.serializeLiveState();
    return this.stopTimer(), !this.readOnly && !this.liveEnded && (this.liveEnded = !0, (s = this.onLiveEnd) == null || s.call(this, n)), super.close(e);
  }
  startRun() {
    this.readOnly || this.state.hasStarted || this.state.result || (this.state.hasStarted = !0, this.state.isRunning = !0, this.startedAt = performance.now(), this.lastTickAt = this.startedAt, this.startTimer(), this.render(!1), this.publishLiveState(!0));
  }
  handleSlider(e) {
    if (!this.state.hasStarted || !this.state.isRunning) return;
    const n = this.channels.find((s) => s.id === e.dataset.channelSlider);
    n && (n.value = Vt(e.value), this.checkDestabilization(), this.syncDom());
  }
  areAllChannelsAligned() {
    return this.channels.every((e) => Math.abs(e.value - e.target) <= e.tolerance);
  }
  isTargetVisible(e) {
    var r;
    const n = Math.abs(e.value - e.target), s = Number(this.profile.targetRevealRadius ?? ((r = this.profile.signalAlignment) == null ? void 0 : r.targetRevealRadius) ?? 100);
    return s >= 100 || n <= e.tolerance ? !0 : n <= s;
  }
  updateAlignmentState(e = this.areAllChannelsAligned()) {
    this.wasAligned && !e && this.recordTraceSpike(), this.wasAligned = e;
  }
  checkDestabilization() {
    this.updateAlignmentState();
  }
  recordTraceSpike() {
    var n, s;
    const e = Math.max(0, Number(this.profile.destabilizationPenaltySeconds ?? 0));
    this.state.mistakes += 1, this.state.tracePenaltySeconds += e, e > 0 && ((s = (n = ui.notifications) == null ? void 0 : n.warn) == null || s.call(n, `Signal destabilized. Trace jumped by ${e}s.`));
  }
  startTimer() {
    var r;
    if (this.timer || !this.state.hasStarted || !this.startedAt || !this.lastTickAt) return;
    const e = Number(game.settings.get(Ui, "traceDurationMultiplier") ?? 1) || 1, n = Number(((r = this.profile.signalAlignment) == null ? void 0 : r.traceDurationSeconds) ?? this.profile.traceDurationSeconds ?? 60), s = Math.max(5, n * e);
    this.timer = window.setInterval(() => {
      if (!this.state.hasStarted || !this.state.isRunning) return;
      const o = performance.now(), a = Math.min(0.5, (o - this.lastTickAt) / 1e3);
      this.lastTickAt = o, this.applyDrift(a);
      const c = this.areAllChannelsAligned();
      this.state.lockProgress = c ? rt(this.state.lockProgress + a / this.profile.lockHoldSeconds, 0, 1) : 0, this.updateAlignmentState(c);
      const u = (o - this.startedAt) / 1e3 + this.state.tracePenaltySeconds;
      this.state.traceProgress = rt(u / s * 100, 0, 100), this.syncDom(), this.state.lockProgress >= 1 ? this.finish("success", "Transmission Decrypted") : this.state.traceProgress >= 100 && this.finish("failure", "Trace Complete");
    }, 120);
  }
  applyDrift(e) {
    const n = Number(this.profile.signalDriftSpeed ?? 0);
    if (!(n <= 0))
      for (const s of this.channels)
        s.value = Vt(s.value + s.driftDirection * n * e), (s.value <= 0 || s.value >= 100) && (s.driftDirection *= -1);
  }
  stopTimer() {
    this.timer && (window.clearInterval(this.timer), this.timer = null);
  }
  async abort() {
    this.state.result || (this.finish("failure", "Manual disconnect", { render: !1 }), await this.close());
  }
  finish(e, n, { render: s = !0 } = {}) {
    if (this.state.result) return;
    this.state.isRunning = !1, this.state.result = e, this.stopTimer(), this.resultMessage = n, this.syncDom(), this.publishLiveState(!0);
    const r = {
      type: "signal-alignment",
      result: e,
      message: n,
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      mistakes: this.state.mistakes,
      tracePenaltySeconds: this.state.tracePenaltySeconds,
      traceProgress: this.state.traceProgress,
      lockProgress: this.state.lockProgress,
      channels: this.channels.map((o) => ({ ...o }))
    };
    Xe(this, "Signal Alignment", r), s && this.render(!1);
  }
  syncDom() {
    var o;
    const e = (o = this.element) == null ? void 0 : o[0];
    if (!e) return;
    const n = e.querySelector("[data-mistake-text]"), s = e.querySelector("[data-lock-fill]"), r = e.querySelector("[data-lock-text]");
    n && (n.textContent = `${this.state.tracePenaltySeconds.toFixed(0)}s`), s && (s.style.width = `${Math.round(this.state.lockProgress * 100)}%`), r && (r.textContent = `${Math.round(this.state.lockProgress * 100)}%`);
    for (const a of this.channels) {
      const c = e.querySelector(`[data-channel-row="${a.id}"]`);
      if (!c) continue;
      const u = this.getChannelDisplay(a), l = c.classList.contains("is-aligned"), d = c.classList.contains("is-target-visible");
      this.state.isRunning && u.aligned && !l ? (this.feedback.report(u.label + " synchronized", "success"), He(c.querySelector(".signal-sync-sweep"), [
        { opacity: 0, transform: "translateX(-100%)" },
        { opacity: 0.8, offset: 0.35 },
        { opacity: 0, transform: "translateX(100%)" }
      ], 480)) : this.state.isRunning && l && !u.aligned ? this.feedback.report(u.label + " lost alignment", "warning") : this.state.isRunning && u.targetVisible && !d && this.feedback.report(u.label + " carrier detected"), c.classList.toggle("is-aligned", u.aligned), c.classList.toggle("is-target-visible", u.targetVisible), c.querySelector("[data-channel-value]").textContent = u.valueLabel, c.querySelector("[data-channel-target]").textContent = u.targetLabel, c.querySelector("[data-channel-delta]").textContent = u.deltaRevealLabel, c.querySelector("[data-channel-details]").hidden = !u.targetVisible, c.querySelector("[data-channel-state]").textContent = u.targetStateLabel;
      const h = c.querySelector("[data-channel-slider]");
      h && document.activeElement !== h && (h.value = a.value), c.querySelector("[data-wave-fill]").style.left = u.value + "%";
      const f = c.querySelector("[data-channel-band]");
      f.style.left = u.toleranceLeft + "%", f.style.width = u.toleranceWidth + "%", c.querySelector("[data-channel-marker]").style.left = u.targetLeft + "%";
    }
    this.feedback.sync(e, this.state, this.state.tracePenaltySeconds, this.resultMessage), this.publishLiveState();
  }
  serializeLiveState() {
    return {
      state: { ...this.state },
      channels: this.channels.map((e) => ({ ...e })),
      wasAligned: this.wasAligned,
      resultMessage: this.resultMessage ?? ""
    };
  }
  getLiveSessionData() {
    return {
      type: "signal-alignment",
      options: {
        quickOutcome: this.quickOutcome,
        rollTotal: this.rollTotal,
        dc: this.dc,
        profile: this.profile,
        seed: this.seed,
        actorName: this.actorName
      },
      state: this.serializeLiveState()
    };
  }
  applyLiveState(e) {
    if (!this.readOnly || !(e != null && e.state)) return;
    const n = this.state.hasStarted !== e.state.hasStarted || this.state.result !== e.state.result;
    this.state = { ...e.state }, this.channels = (e.channels ?? []).map((s) => ({ ...s })), this.wasAligned = !!e.wasAligned, this.resultMessage = e.resultMessage || void 0, n ? this.render(!1) : this.syncDom();
  }
  markLiveSessionEnded() {
    this.liveEnded = !0, this.render(!1);
  }
  publishLiveState(e = !1) {
    var n;
    this.readOnly || (n = this.onLiveState) == null || n.call(this, this.serializeLiveState(), { immediate: e });
  }
}
const Wn = [
  { id: "cyan", label: "CYAN", color: "#4df6ff" },
  { id: "magenta", label: "MAGENTA", color: "#ff4fd8" },
  { id: "amber", label: "AMBER", color: "#ffc857" },
  { id: "lime", label: "LIME", color: "#8dff69" },
  { id: "violet", label: "VIOLET", color: "#a98cff" },
  { id: "red", label: "RED", color: "#ff6577" }
];
function Ce(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function Kr(t) {
  const i = String(t ?? "packet-switchboard");
  let e = 2166136261;
  for (let n = 0; n < i.length; n += 1)
    e ^= i.charCodeAt(n), e = Math.imul(e, 16777619);
  return e >>> 0;
}
function Wr(t) {
  let i = Kr(t);
  return () => {
    i += 1831565813;
    let e = i;
    return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
  };
}
function Gi(t) {
  return t < 0 ? "up" : t > 0 ? "down" : "straight";
}
function zi(t, i) {
  const e = [0];
  return t > 0 && e.unshift(-1), t < i - 1 && e.push(1), e;
}
function Jr(t, i, e) {
  const n = zi(i, e), s = n.indexOf(Number(t));
  return n[(s + 1) % n.length];
}
function Kt(t, i, e) {
  const n = Math.sign(Number(t) || 0);
  return zi(i, e).includes(n) ? n : 0;
}
function Yr(t, i, e, n, s) {
  return t < i ? { shouldSpawn: !1, nextSpawnAt: i } : {
    shouldSpawn: n < s,
    nextSpawnAt: t + Math.max(350, e)
  };
}
function Qr(t, i, e = 0, n = (i == null ? void 0 : i.sourceRow) ?? 0) {
  let s = Ce(Math.round(Number(n) || 0), 0, t.laneCount - 1);
  const r = [];
  for (let o = Math.max(0, Math.round(Number(e) || 0)); o < t.columnCount; o += 1) {
    const a = t.junctions.find((c) => c.row === s && c.column === o);
    a && (r.push(a.id), s = Ce(s + Kt(a.direction, s, t.laneCount), 0, t.laneCount - 1));
  }
  return {
    junctionIds: r,
    finalRow: s,
    targetRow: Number((i == null ? void 0 : i.targetRow) ?? s),
    reachesTarget: s === Number((i == null ? void 0 : i.targetRow) ?? s)
  };
}
function Xr(t, i = Date.now()) {
  const e = t.packetSwitchboard ?? t, n = Ce(Math.round(Number(e.laneCount) || 4), 3, Wn.length), s = Ce(Math.round(Number(e.columnCount) || 6), n - 1, 8), r = Ce(Math.round(Number(e.deliveryGoal) || 7), 3, 20), o = Ce(Math.round(Number(e.previewCount) || 2), 0, 6), a = Wr(i), c = Wn.slice(0, n).map((f, m) => ({
    ...f,
    row: m,
    inputPort: `IN-${String(m + 1).padStart(2, "0")}`,
    port: `OUT-${String(m + 1).padStart(2, "0")}`
  })), u = [];
  for (let f = 0; f < n; f += 1)
    for (let m = 0; m < s; m += 1)
      u.push({
        id: `junction-${f}-${m}`,
        row: f,
        column: m,
        gridRow: f + 1,
        gridColumn: m + 1,
        direction: 0,
        directionLabel: Gi(0)
      });
  const l = [], d = Math.max(r * 4, r + 12);
  let h = -1;
  for (let f = 0; f < d; f += 1) {
    let m = Math.floor(a() * n);
    m === h && n > 1 && (m = (m + 1 + Math.floor(a() * (n - 1))) % n), h = m;
    let p = Math.floor(a() * n);
    p === m && a() > 0.2 && (p = (p + 1 + Math.floor(a() * (n - 1))) % n);
    const S = c[m], w = c[p];
    l.push({
      id: `packet-${f + 1}`,
      sequence: f + 1,
      sourceRow: p,
      sourcePort: w.inputPort,
      targetRow: m,
      colorId: S.id,
      color: S.color,
      label: S.label,
      port: S.port
    });
  }
  return {
    laneCount: n,
    columnCount: s,
    deliveryGoal: r,
    previewCount: o,
    lanes: c,
    junctions: u,
    packetPlan: l
  };
}
function Zr(t) {
  return Gi(t);
}
const Bi = "holosuite-hacking", eo = `modules/${Bi}/templates/packet-switchboard.html`, to = he();
function De(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function Jn(t, i) {
  const e = i - t;
  return [t + e * 0.28, t + e * 0.72];
}
function no(t, i, e) {
  var s;
  const n = typeof ((s = globalThis.crypto) == null ? void 0 : s.randomUUID) == "function" ? globalThis.crypto.randomUUID() : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${t}:${i}:${e.profileId ?? e.id}:switchboard:${n}`;
}
class io extends to {
  constructor(e = {}) {
    super(e);
    g(this, "quickOutcome");
    g(this, "rollTotal");
    g(this, "dc");
    g(this, "profile");
    g(this, "tuning");
    g(this, "seed");
    g(this, "actorName");
    g(this, "onSuccess");
    g(this, "onFailure");
    g(this, "chatOnResult");
    g(this, "board");
    g(this, "state");
    g(this, "startedAt");
    g(this, "nextSpawnAt");
    g(this, "timer");
    g(this, "hoveredJunctionId");
    g(this, "boundHoveredKeydown");
    g(this, "resultMessage");
    g(this, "readOnly");
    g(this, "liveSessionId");
    g(this, "onLiveState");
    g(this, "onLiveEnd");
    g(this, "liveEnded");
    g(this, "feedback", new Ye());
    g(this, "presentation");
    this.quickOutcome = e.quickOutcome ?? null, this.rollTotal = this.quickOutcome ? null : Number(e.rollTotal ?? 15), this.dc = this.quickOutcome ? null : Number(e.dc ?? 15), this.profile = e.profile ? { ...e.profile } : Y(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome }), this.tuning = this.profile.packetSwitchboard ?? {}, this.seed = e.seed ?? no(this.rollTotal, this.dc, this.profile), this.actorName = String(e.actorName ?? "Hacker"), this.onSuccess = typeof e.onSuccess == "function" ? e.onSuccess : null, this.onFailure = typeof e.onFailure == "function" ? e.onFailure : null, this.chatOnResult = e.chatOnResult !== !1, this.readOnly = e.readOnly === !0, this.liveSessionId = String(e.liveSessionId ?? ""), this.onLiveState = typeof e.onLiveState == "function" ? e.onLiveState : null, this.onLiveEnd = typeof e.onLiveEnd == "function" ? e.onLiveEnd : null, this.liveEnded = !1, this.board = Xr(this.profile, this.seed), this.state = {
      hasStarted: !1,
      isRunning: !1,
      result: null,
      traceProgress: 0,
      tracePenaltySeconds: 0,
      delivered: 0,
      corrupted: 0,
      nextPacketIndex: 0,
      activePackets: []
    }, this.startedAt = null, this.nextSpawnAt = null, this.timer = null, this.hoveredJunctionId = null, this.boundHoveredKeydown = (n) => this.handleHoveredJunctionKeydown(n);
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-packet-switchboard-app",
      title: "Packet Switchboard",
      classes: ["packet-switchboard-window", "holosuite-hacking-window"],
      popOut: !0,
      resizable: !0,
      width: 980,
      height: 760,
      template: eo
    });
  }
  getData() {
    return {
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      tuning: this.tuning,
      board: this.board,
      state: this.state,
      maxActivePackets: this.getMaxActivePackets(),
      resultSummary: this.state.delivered + " delivered · " + this.state.corrupted + " corrupted",
      deliveryPercent: Math.round(this.state.delivered / this.board.deliveryGoal * 100),
      nextPackets: this.getUpcomingPackets(),
      gridStyle: `--lane-count: ${this.board.laneCount}; --column-count: ${this.board.columnCount};`,
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: Oe(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "All priority packets reached their ports." : "Trace completed before delivery.")
    };
  }
  activateListeners(e) {
    var s;
    super.activateListeners(e), this.hoveredJunctionId = null, this.readOnly || (e.find("[data-junction-id]").on("click", (r) => this.cycleJunction(r.currentTarget.dataset.junctionId)), e.find("[data-junction-id]").on("mouseenter", (r) => this.setHoveredJunction(r.currentTarget.dataset.junctionId, r.currentTarget)), e.find("[data-junction-id]").on("mouseleave", (r) => this.clearHoveredJunction(r.currentTarget.dataset.junctionId, r.currentTarget)), e.find("[data-action='start']").on("click", () => this.startRun()), e.find("[data-action='abort']").on("click", () => this.abort()));
    const n = e.find(".hh-intrusion")[0] ?? e[0];
    ve(n, this), (s = this.presentation) == null || s.attach(n), window.removeEventListener("keydown", this.boundHoveredKeydown, !0), this.readOnly || window.addEventListener("keydown", this.boundHoveredKeydown, !0), this.syncDom();
  }
  async render(e, n) {
    const s = await super.render(e, n);
    return !this.readOnly && this.state.hasStarted && this.state.isRunning && this.startTimer(), s;
  }
  async close(e = {}) {
    var s;
    !this.readOnly && this.state.isRunning && this.finish("failure", "Connection dropped", { render: !1 });
    const n = this.serializeLiveState();
    return this.stopTimer(), window.removeEventListener("keydown", this.boundHoveredKeydown, !0), !this.readOnly && !this.liveEnded && (this.liveEnded = !0, (s = this.onLiveEnd) == null || s.call(this, n)), super.close(e);
  }
  getTraceDuration() {
    const e = Number(game.settings.get(Bi, "traceDurationMultiplier") ?? 1) || 1;
    return Math.max(5, Number(this.tuning.traceDurationSeconds ?? this.profile.traceDurationSeconds ?? 60) * e);
  }
  getUpcomingPackets() {
    const e = Math.max(0, Number(this.tuning.previewCount ?? this.board.previewCount) || 0);
    return this.board.packetPlan.slice(this.state.nextPacketIndex, this.state.nextPacketIndex + e);
  }
  getMaxActivePackets() {
    return De(Math.round(Number(this.tuning.maxActivePackets) || 2), 1, 6);
  }
  startRun() {
    this.readOnly || this.state.hasStarted || this.state.result || (this.state.hasStarted = !0, this.state.isRunning = !0, this.startedAt = performance.now(), this.nextSpawnAt = this.startedAt, this.render(!1), this.publishLiveState(!0));
  }
  setHoveredJunction(e, n) {
    this.hoveredJunctionId = e, n == null || n.classList.add("is-keyboard-target");
  }
  clearHoveredJunction(e, n) {
    n == null || n.classList.remove("is-keyboard-target"), this.hoveredJunctionId === e && (this.hoveredJunctionId = null);
  }
  handleHoveredJunctionKeydown(e) {
    var a, c;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = e.target instanceof HTMLElement ? e.target : null, s = n == null ? void 0 : n.closest("[data-junction-id]");
    if (s && !((c = (a = this.element) == null ? void 0 : a[0]) != null && c.contains(s)) || n != null && n.closest("input, textarea, select, [contenteditable=true]")) return;
    const r = this.hoveredJunctionId ?? (s == null ? void 0 : s.dataset.junctionId);
    if (!r) return;
    const o = {
      ArrowUp: -1,
      ArrowRight: 0,
      ArrowDown: 1
    };
    e.key in o && (e.preventDefault(), e.stopPropagation(), this.setJunctionDirection(r, o[e.key]));
  }
  cycleJunction(e) {
    if (this.state.result) return;
    const n = this.board.junctions.find((s) => s.id === e);
    n && this.setJunctionDirection(e, Jr(n.direction, n.row, this.board.laneCount));
  }
  setJunctionDirection(e, n) {
    var o, a;
    if (this.state.result) return;
    const s = this.board.junctions.find((c) => c.id === e);
    if (!s) return;
    s.direction = Kt(n, s.row, this.board.laneCount), s.directionLabel = Zr(s.direction);
    const r = (a = (o = this.element) == null ? void 0 : o[0]) == null ? void 0 : a.querySelector(`[data-junction-id="${s.id}"]`);
    r && (r.dataset.direction = s.directionLabel, r.setAttribute("aria-label", `Junction lane ${s.row + 1}, column ${s.column + 1}: ${s.directionLabel}`), r.setAttribute("title", `Route ${s.directionLabel}. Click to change direction.`)), this.syncRoutePreview(!0), this.publishLiveState(!0);
  }
  startTimer() {
    this.timer || !this.state.hasStarted || !this.startedAt || (this.timer = window.setInterval(() => this.tick(performance.now()), 80));
  }
  stopTimer() {
    this.timer && (window.clearInterval(this.timer), this.timer = null);
  }
  tick(e) {
    if (!this.state.isRunning || !this.startedAt || this.nextSpawnAt === null) return;
    const n = Math.max(350, Number(this.tuning.packetIntervalSeconds ?? 2) * 1e3), s = Yr(
      e,
      this.nextSpawnAt,
      n,
      this.state.activePackets.length,
      this.getMaxActivePackets()
    );
    this.nextSpawnAt = s.nextSpawnAt, s.shouldSpawn && this.state.isRunning && this.spawnPacket(e);
    const r = Math.max(250, Number(this.tuning.packetStepSeconds ?? 0.8) * 1e3);
    for (const a of [...this.state.activePackets])
      for (; this.state.isRunning && e >= a.nextMoveAt && (this.advancePacket(a), a.nextMoveAt += r, !!this.state.activePackets.includes(a)); )
        ;
    const o = (e - this.startedAt) / 1e3 + this.state.tracePenaltySeconds;
    this.state.traceProgress = De(o / this.getTraceDuration() * 100, 0, 100), this.syncDom(), this.state.traceProgress >= 100 && this.finish("failure", "Trace complete");
  }
  spawnPacket(e) {
    const n = this.board.packetPlan[this.state.nextPacketIndex % this.board.packetPlan.length];
    this.state.nextPacketIndex += 1, this.state.activePackets.push({
      ...n,
      runtimeId: `${n.id}-${this.state.nextPacketIndex}`,
      row: n.sourceRow,
      column: -1,
      nextMoveAt: e + Math.max(0, Number(this.tuning.entryHoldSeconds ?? 1.5) * 1e3)
    }), this.syncPreview();
  }
  advancePacket(e) {
    if (e.column < 0) {
      e.column = 0;
      return;
    }
    const n = this.board.junctions.find((s) => s.row === e.row && s.column === e.column);
    e.row = De(e.row + Number((n == null ? void 0 : n.direction) ?? 0), 0, this.board.laneCount - 1), e.column += 1, e.column >= this.board.columnCount && this.resolvePacket(e);
  }
  resolvePacket(e) {
    var s, r;
    if (this.state.activePackets = this.state.activePackets.filter((o) => o.runtimeId !== e.runtimeId), e.row === e.targetRow) {
      this.state.delivered += 1, this.feedback.report("Packet delivered · " + e.port, "success"), this.pulseReceiver(e.row, !0), this.state.delivered >= this.board.deliveryGoal && this.finish("success", "Priority payload delivered");
      return;
    }
    this.state.corrupted += 1;
    const n = Math.max(0, Number(this.tuning.misroutePenaltySeconds ?? 5));
    this.state.tracePenaltySeconds += n, this.feedback.report("Packet corrupted · wrong output", "threat"), this.pulseReceiver(e.row, !1), n > 0 && ((r = (s = ui.notifications) == null ? void 0 : s.warn) == null || r.call(s, `Packet misrouted. Trace jumped by ${n}s.`));
  }
  pulseReceiver(e, n) {
    var a;
    const s = (a = this.element) == null ? void 0 : a[0], r = s == null ? void 0 : s.querySelector('[data-output-row="' + e + '"]'), o = n ? "var(--hh-success)" : "var(--hh-threat)";
    He(r, [
      { boxShadow: "inset 0 0 0 2px " + o, transform: n ? "scale(1.05)" : "translateX(2px)" },
      { boxShadow: "inset 0 0 0 0 transparent", transform: "none" }
    ], 360), He(s == null ? void 0 : s.querySelector(n ? "[data-delivery-text]" : "[data-corrupted-text]"), [
      { color: o, opacity: 0.55 },
      { opacity: 1 }
    ], 300);
  }
  syncPreview() {
    var n, s;
    const e = (s = (n = this.element) == null ? void 0 : n[0]) == null ? void 0 : s.querySelector("[data-packet-preview]");
    if (e) {
      if (e.replaceChildren(...this.getUpcomingPackets().map((r) => {
        const o = document.createElement("span");
        o.className = "packet-preview-chip", o.style.setProperty("--packet-color", r.color);
        const a = document.createElement("i");
        a.className = "packet-symbol", a.dataset.packetKind = r.colorId, a.setAttribute("aria-hidden", "true");
        const c = document.createElement("small");
        return c.textContent = r.label, o.append(a, r.sourcePort + " → " + r.port, c), o;
      })), !e.childElementCount) {
        const r = document.createElement("span");
        r.className = "packet-preview-hidden", r.textContent = "Encrypted", e.appendChild(r);
      }
      this.syncRoutePreview();
    }
  }
  syncRoutePreview(e = !1) {
    var d, h, f;
    const n = (d = this.element) == null ? void 0 : d[0];
    if (!n) return;
    const s = n.querySelector(".packet-switchboard-matrix");
    if (!s) return;
    const r = this.state.activePackets[0] ?? null, o = r ?? this.getUpcomingPackets()[0] ?? null, a = o ? [o.id, o.runtimeId, o.row, o.column].join(":") : "empty";
    if (!e && s.dataset.route === a) return;
    if (s.dataset.route = a, n.querySelectorAll(".packet-junction.is-route-preview, .packet-junction.is-route-danger").forEach((m) => {
      m.classList.remove("is-route-preview", "is-route-danger");
    }), n.querySelectorAll(".packet-switchboard-inputs .is-preview-source, .packet-switchboard-outputs .is-preview-target").forEach((m) => {
      m.classList.remove("is-preview-source", "is-preview-target");
    }), !o) {
      this.syncConnectionLines();
      return;
    }
    const c = r ? Math.max(0, Number(r.column) || 0) : 0, u = r ? r.row : o.sourceRow, l = Qr(this.board, o, c, u);
    for (const m of l.junctionIds) {
      const p = n.querySelector(`[data-junction-id="${m}"]`);
      p == null || p.classList.add("is-route-preview"), l.reachesTarget || p == null || p.classList.add("is-route-danger");
    }
    (h = n.querySelector(`[data-input-row="${o.sourceRow}"]`)) == null || h.classList.add("is-preview-source"), (f = n.querySelector(`[data-output-row="${o.targetRow}"]`)) == null || f.classList.add("is-preview-target"), this.syncConnectionLines();
  }
  syncConnectionLines() {
    var s;
    const e = (s = this.element) == null ? void 0 : s[0];
    if (!e) return;
    const n = 0.5 / this.board.columnCount * 100;
    for (const r of this.board.lanes) {
      const o = e.querySelector(`[data-input-connection-row="${r.row}"]`);
      if (!o) continue;
      const a = (r.row + 0.5) / this.board.laneCount * 100;
      o.setAttribute("x1", "0"), o.setAttribute("y1", String(a)), o.setAttribute("x2", String(n)), o.setAttribute("y2", String(a));
      const c = e.querySelector(`[data-input-row="${r.row}"]`), u = e.querySelector(".packet-junction.is-route-preview"), l = !!(c != null && c.classList.contains("is-preview-source"));
      o.classList.toggle("is-route-preview", l), o.classList.toggle("is-route-danger", l && !!(u != null && u.classList.contains("is-route-danger")));
    }
    for (const r of this.board.junctions) {
      const o = e.querySelector(`[data-connection-id="${r.id}"]`);
      if (!o) continue;
      const a = Kt(r.direction, r.row, this.board.laneCount), c = De(r.row + a, 0, this.board.laneCount - 1), u = (r.column + 0.5) / this.board.columnCount * 100, l = r.column >= this.board.columnCount - 1 ? 100 : (r.column + 1.5) / this.board.columnCount * 100, d = (r.row + 0.5) / this.board.laneCount * 100, h = (c + 0.5) / this.board.laneCount * 100, [f, m] = Jn(u, l);
      o.setAttribute("d", "M" + u + " " + d + "H" + f + "L" + m + " " + h + "H" + l);
      const p = e.querySelector(`[data-junction-id="${r.id}"]`);
      o.classList.toggle("is-route-preview", !!(p != null && p.classList.contains("is-route-preview"))), o.classList.toggle("is-route-danger", !!(p != null && p.classList.contains("is-route-danger")));
    }
  }
  syncPackets() {
    var s, r;
    const e = (r = (s = this.element) == null ? void 0 : s[0]) == null ? void 0 : r.querySelector("[data-packet-layer]");
    if (!e) return;
    const n = new Set(this.state.activePackets.map((o) => o.runtimeId));
    e.querySelectorAll("[data-runtime-packet]").forEach((o) => {
      const a = o;
      n.has(a.dataset.runtimePacket) || a.remove();
    });
    for (const o of this.state.activePackets) {
      let a = e.querySelector(`[data-runtime-packet="${o.runtimeId}"]`);
      if (!a) {
        a = document.createElement("div"), a.className = "switchboard-packet", a.dataset.runtimePacket = o.runtimeId, a.dataset.packetKind = o.colorId, a.style.setProperty("--packet-color", o.color);
        const I = document.createElement("i");
        I.className = "packet-symbol", I.dataset.packetKind = o.colorId, I.setAttribute("aria-hidden", "true"), a.append(I, String(o.targetRow + 1)), a.setAttribute("aria-label", o.label + " packet to " + o.port), a.title = `${o.label} packet to ${o.port}`, e.appendChild(a);
      }
      const c = o.column < 0 ? 0 : (o.column + 0.5) / this.board.columnCount * 100, u = (o.row + 0.5) / this.board.laneCount * 100, l = o.row + ":" + o.column;
      if (a.dataset.position === l) continue;
      const [d, h] = (a.dataset.position ?? "").split(":").map(Number), f = De(c, 0, 100) + "%", m = u + "%", p = parseFloat(a.style.left), S = parseFloat(a.style.top);
      if (a.dataset.position = l, a.style.left = f, a.style.top = m, o.column !== h + 1 || Math.abs(d - o.row) > 1) continue;
      const [w, k] = Jn(p, c), L = (I, v, y) => ({
        translate: I - c + "cqw " + (v - u) + "cqh",
        offset: y
      });
      He(a, [
        L(p, S, 0),
        L(w, S, 0.28),
        L(k, u, 0.72),
        L(c, u, 1)
      ], 165 * this.profile.visualGlitchIntensity);
    }
  }
  syncDom() {
    var r;
    const e = (r = this.element) == null ? void 0 : r[0];
    if (!e) return;
    this.feedback.sync(e, this.state, this.state.tracePenaltySeconds, this.resultMessage);
    const n = e.querySelector("[data-delivery-fill]");
    n && (n.style.width = `${Math.min(100, this.state.delivered / this.board.deliveryGoal * 100)}%`);
    const s = {
      "[data-delivery-text]": `${this.state.delivered} / ${this.board.deliveryGoal}`,
      "[data-corrupted-text]": String(this.state.corrupted),
      "[data-packet-penalty]": this.state.tracePenaltySeconds + "s",
      "[data-active-text]": `${this.state.activePackets.length} / ${this.getMaxActivePackets()}`
    };
    for (const [o, a] of Object.entries(s)) {
      const c = e.querySelector(o);
      c && (c.textContent = a);
    }
    this.syncPackets(), this.syncRoutePreview(), this.publishLiveState();
  }
  async abort() {
    this.state.result || (this.finish("failure", "Manual disconnect", { render: !1 }), await this.close());
  }
  finish(e, n, { render: s = !0 } = {}) {
    if (this.state.result) return;
    this.state.isRunning = !1, this.state.result = e, this.stopTimer(), this.resultMessage = n, this.publishLiveState(!0);
    const r = {
      type: "packet-switchboard",
      result: e,
      message: n,
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      delivered: this.state.delivered,
      corrupted: this.state.corrupted,
      tracePenaltySeconds: this.state.tracePenaltySeconds,
      traceProgress: this.state.traceProgress
    };
    Xe(this, "Packet Switchboard", r), s && this.render(!1);
  }
  serializeLiveState() {
    return {
      state: {
        ...this.state,
        activePackets: this.state.activePackets.map((e) => ({ ...e }))
      },
      junctions: this.board.junctions.map((e) => ({
        id: e.id,
        direction: e.direction,
        directionLabel: e.directionLabel
      })),
      resultMessage: this.resultMessage ?? ""
    };
  }
  getLiveSessionData() {
    return {
      type: "packet-switchboard",
      options: {
        quickOutcome: this.quickOutcome,
        rollTotal: this.rollTotal,
        dc: this.dc,
        profile: this.profile,
        seed: this.seed,
        actorName: this.actorName
      },
      state: this.serializeLiveState()
    };
  }
  applyLiveState(e) {
    if (!this.readOnly || !(e != null && e.state)) return;
    this.state.hasStarted && (e.state.corrupted > this.state.corrupted ? this.feedback.report("Packet corrupted · wrong output", "threat") : e.state.delivered > this.state.delivered && this.feedback.report("Packet delivered", "success"));
    const n = JSON.stringify({
      hasStarted: this.state.hasStarted,
      junctions: this.board.junctions.map((r) => [r.id, r.direction]),
      result: this.state.result
    });
    this.state = {
      ...e.state,
      activePackets: (e.state.activePackets ?? []).map((r) => ({ ...r }))
    };
    for (const r of e.junctions ?? []) {
      const o = this.board.junctions.find((a) => a.id === r.id);
      o && Object.assign(o, r);
    }
    this.resultMessage = e.resultMessage || void 0;
    const s = JSON.stringify({
      hasStarted: this.state.hasStarted,
      junctions: this.board.junctions.map((r) => [r.id, r.direction]),
      result: this.state.result
    });
    n !== s ? this.render(!1) : (this.syncPreview(), this.syncDom());
  }
  markLiveSessionEnded() {
    this.liveEnded = !0, this.render(!1);
  }
  publishLiveState(e = !1) {
    var n;
    this.readOnly || (n = this.onLiveState) == null || n.call(this, this.serializeLiveState(), { immediate: e });
  }
}
const so = ["#57f3ff", "#b779ff", "#ffcd57", "#66ffad"];
function ge(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function ae(t, i) {
  return (Math.round(t) % i + i) % i;
}
function ro(t) {
  const i = String(t ?? "prism-lock");
  let e = 2166136261;
  for (let n = 0; n < i.length; n += 1)
    e ^= i.charCodeAt(n), e = Math.imul(e, 16777619);
  return e >>> 0;
}
function oo(t) {
  let i = ro(t);
  return () => {
    i += 1831565813;
    let e = i;
    return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
  };
}
function Yn(t, i) {
  const e = [...t];
  for (let n = e.length - 1; n > 0; n -= 1) {
    const s = Math.floor(i() * (n + 1));
    [e[n], e[s]] = [e[s], e[n]];
  }
  return e;
}
function we(t, i, e) {
  const n = ae(t, e) / e * Math.PI * 2 - Math.PI / 2;
  return {
    x: 50 + Math.cos(n) * i,
    y: 50 + Math.sin(n) * i
  };
}
function Qn(t, i) {
  return t.find((e) => e.id === i.id) ?? {
    id: i.id,
    rotation: i.initialRotation ?? 0,
    enabled: i.initialEnabled !== !1
  };
}
function ie(t, i) {
  const e = /* @__PURE__ */ new Set(), n = [], s = [], r = [];
  for (const c of t.rings) {
    const u = Qn(i, c);
    if (u.enabled)
      for (const l of c.blockers) {
        const d = ae(l.baseSlot + u.rotation, t.slotCount);
        r.push({
          id: l.id,
          ringId: c.id,
          ringIndex: c.index,
          slot: d,
          color: c.color,
          ...we(d, c.radius, t.slotCount)
        });
      }
  }
  for (const c of t.rings) {
    const u = Qn(i, c);
    if (u.enabled)
      for (const l of c.emitters) {
        const d = ae(l.baseSlot + u.rotation, t.slotCount), h = we(d, c.radius, t.slotCount), f = r.filter((S) => S.ringIndex > c.index && S.slot === d).sort((S, w) => S.ringIndex - w.ringIndex)[0] ?? null, m = f ? Math.max(c.radius + 1, t.rings[f.ringIndex].radius - 2.2) : t.receiverRadius, p = we(d, m, t.slotCount);
        f || e.add(d), s.push({
          id: l.id,
          ringId: c.id,
          slot: d,
          color: c.color,
          x: h.x,
          y: h.y
        }), n.push({
          id: `${l.id}-beam`,
          ringId: c.id,
          slot: d,
          color: c.color,
          x1: h.x,
          y1: h.y,
          x2: p.x,
          y2: p.y,
          blocked: !!f
        });
      }
  }
  const o = t.receivers.map((c) => ({
    ...c,
    lit: e.has(c.slot),
    ...we(c.slot, t.receiverRadius, t.slotCount)
  })), a = t.iceReceivers.map((c) => {
    const u = we(c.slot, t.receiverRadius, t.slotCount);
    return {
      ...c,
      lit: e.has(c.slot),
      ...u,
      rectX: u.x - 2.2,
      rectY: u.y - 2.2
    };
  });
  return {
    beams: n,
    emitters: s,
    blockers: r,
    receivers: o,
    iceReceivers: a,
    litSlots: [...e],
    activeIceSlots: a.filter((c) => c.lit).map((c) => c.slot),
    litReceiverCount: o.filter((c) => c.lit).length,
    solved: o.every((c) => c.lit) && a.every((c) => !c.lit)
  };
}
function ao(t, i, e, n) {
  return t.map((s) => s.id === i ? { ...s, rotation: ae(s.rotation + Math.sign(e), n) } : { ...s });
}
function co(t, i = Date.now()) {
  var v;
  const e = t.prismLock ?? t, n = oo(i), s = ge(Math.round(Number(e.ringCount) || 3), 2, 4), r = ge(Math.round(Number(e.slotCount) || 10), 8, 16), o = ge(Math.round(Number(e.receiverCount) || 4), 2, Math.min(8, r - 2)), a = ge(Math.round(Number(e.switchableRingCount) || 0), 0, s - 1), c = Math.min(4, r - o), u = a > 0 && c > 0 ? 1 : 0, l = ge(Math.round(Number(e.iceReceiverCount) || 0), u, c), d = s - a, h = ge(Math.round(Number(e.blockersPerRing) || 0), 0, 3), f = ge(Math.round(Number(e.scrambleSteps) || 3), 1, Math.floor(r / 2)), m = Yn(Array.from({ length: r }, (y, b) => b), n), p = m.slice(0, o), S = m.slice(o, o + l), w = Array.from({ length: s }, () => Math.floor(n() * r)), k = p.map((y, b) => ({
    slot: y,
    ringIndex: b % d
  })), L = Array.from({ length: s }, (y, b) => {
    const M = w[b], P = b >= d, N = k.filter((C) => C.ringIndex === b).map((C) => C.slot), x = P ? [S[(b - d) % Math.max(1, S.length)] ?? m.at(-1) ?? 0] : N, _ = /* @__PURE__ */ new Set([...p, ...S]), z = Yn(
      Array.from({ length: r }, (C, R) => R).filter((C) => !_.has(C)),
      n
    ).slice(0, h), U = 1 + Math.floor(n() * f);
    return {
      id: `ring-${b + 1}`,
      index: b,
      label: `RING ${String(b + 1).padStart(2, "0")}`,
      color: so[b],
      radius: 14 + b * 8,
      switchable: P,
      solvedRotation: M,
      solvedEnabled: !P,
      initialRotation: ae(M + U, r),
      initialEnabled: !0,
      emitters: x.map((C, R) => ({
        id: `ring-${b + 1}-emitter-${R + 1}`,
        baseSlot: ae(C - M, r)
      })),
      blockers: z.map((C, R) => ({
        id: `ring-${b + 1}-blocker-${R + 1}`,
        baseSlot: ae(C - M, r)
      }))
    };
  }), I = {
    ringCount: s,
    slotCount: r,
    receiverCount: o,
    receiverRadius: 46,
    rings: L,
    receivers: p.map((y, b) => ({ id: `receiver-${b + 1}`, slot: y })),
    iceReceivers: S.map((y, b) => ({ id: `ice-${b + 1}`, slot: y })),
    ticks: Array.from({ length: r }, (y, b) => ({
      slot: b,
      ...we(b, 42.5, r)
    })),
    solutionStates: L.map((y) => ({ id: y.id, rotation: y.solvedRotation, enabled: y.solvedEnabled })),
    initialStates: L.map((y) => ({ id: y.id, rotation: y.initialRotation, enabled: y.initialEnabled }))
  };
  if (ie(I, I.initialStates).solved) {
    let y = I.initialStates;
    e: for (const b of L)
      for (let M = 1; M < r; M += 1) {
        const P = I.initialStates.map((N) => N.id === b.id ? { ...N, rotation: ae(N.rotation + M, r) } : { ...N });
        if (!ie(I, P).solved) {
          y = P;
          break e;
        }
      }
    I.initialStates = y;
    for (const b of L)
      b.initialRotation = ((v = I.initialStates.find((M) => M.id === b.id)) == null ? void 0 : v.rotation) ?? b.initialRotation;
  }
  return I;
}
const Vi = "holosuite-hacking", lo = `modules/${Vi}/templates/prism-lock.html`, uo = he();
function ho(t, i, e) {
  return Math.min(e, Math.max(i, t));
}
function fo(t, i, e) {
  var s;
  const n = typeof ((s = globalThis.crypto) == null ? void 0 : s.randomUUID) == "function" ? globalThis.crypto.randomUUID() : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${t}:${i}:${e.profileId ?? e.id}:prism:${n}`;
}
class mo extends uo {
  constructor(e = {}) {
    super(e);
    g(this, "quickOutcome");
    g(this, "rollTotal");
    g(this, "dc");
    g(this, "profile");
    g(this, "tuning");
    g(this, "seed");
    g(this, "actorName");
    g(this, "onSuccess");
    g(this, "onFailure");
    g(this, "chatOnResult");
    g(this, "board");
    g(this, "state");
    g(this, "startedAt");
    g(this, "timer");
    g(this, "previousIceSlots");
    g(this, "resultMessage");
    g(this, "readOnly");
    g(this, "liveSessionId");
    g(this, "onLiveState");
    g(this, "onLiveEnd");
    g(this, "liveEnded");
    g(this, "feedback", new Ye());
    g(this, "presentation");
    g(this, "ringMotion", null);
    g(this, "receptorFeedback", { ids: /* @__PURE__ */ new Set(), at: 0 });
    g(this, "focusedRingAction", null);
    this.quickOutcome = e.quickOutcome ?? null, this.rollTotal = this.quickOutcome ? null : Number(e.rollTotal ?? 15), this.dc = this.quickOutcome ? null : Number(e.dc ?? 15), this.profile = e.profile ? { ...e.profile } : Y(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome }), this.tuning = this.profile.prismLock ?? {}, this.seed = e.seed ?? fo(this.rollTotal, this.dc, this.profile), this.actorName = String(e.actorName ?? "Hacker"), this.onSuccess = typeof e.onSuccess == "function" ? e.onSuccess : null, this.onFailure = typeof e.onFailure == "function" ? e.onFailure : null, this.chatOnResult = e.chatOnResult !== !1, this.readOnly = e.readOnly === !0, this.liveSessionId = String(e.liveSessionId ?? ""), this.onLiveState = typeof e.onLiveState == "function" ? e.onLiveState : null, this.onLiveEnd = typeof e.onLiveEnd == "function" ? e.onLiveEnd : null, this.liveEnded = !1, this.board = co(this.profile, this.seed), this.state = {
      rings: this.board.initialStates.map((n) => ({ ...n })),
      hasStarted: !1,
      isRunning: !1,
      result: null,
      traceProgress: 0,
      tracePenaltySeconds: 0,
      moves: 0
    }, this.startedAt = null, this.timer = null, this.previousIceSlots = new Set(ie(this.board, this.state.rings).activeIceSlots);
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-prism-lock-app",
      title: "Prism Lock",
      classes: ["prism-lock-window", "holosuite-hacking-window"],
      popOut: !0,
      resizable: !0,
      width: 940,
      height: 760,
      template: lo
    });
  }
  getData() {
    const e = ie(this.board, this.state.rings), n = performance.now() - this.receptorFeedback.at < 500;
    for (const r of [...e.receivers, ...e.iceReceivers])
      r.justLit = n && this.receptorFeedback.ids.has(r.id);
    const s = this.board.rings.map((r) => {
      var a;
      const o = this.state.rings.find((c) => c.id === r.id) ?? {};
      return {
        ...r,
        angle: (o.rotation ?? 0) * 360 / this.board.slotCount,
        motion: ((a = this.ringMotion) == null ? void 0 : a.id) === r.id ? this.ringMotion.direction : 0,
        enabled: o.enabled !== !1,
        statusLabel: o.enabled === !1 ? "phased out" : "active"
      };
    });
    return {
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      tuning: this.tuning,
      board: this.board,
      rings: s,
      evaluation: e,
      state: this.state,
      canOperate: !this.readOnly && this.state.isRunning,
      resultSummary: this.state.moves + " ring operations · " + e.litReceiverCount + " receptors illuminated",
      receiverPercent: Math.round(e.litReceiverCount / this.board.receiverCount * 100),
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: Oe(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "All authorization receptors illuminated." : "Trace completed before alignment.")
    };
  }
  activateListeners(e) {
    var o, a, c, u;
    super.activateListeners(e), this.readOnly || (e.find("[data-action='rotate-ring']").on("click", (l) => {
      this.rememberRingFocus(l.currentTarget), this.rotateRing(l.currentTarget.dataset.ringId, Number(l.currentTarget.dataset.direction));
    }), e.find("[data-action='toggle-ring']").on("click", (l) => {
      this.rememberRingFocus(l.currentTarget), this.toggleRing(l.currentTarget.dataset.ringId);
    }), e.find("[data-action='start']").on("click", () => this.startRun()), e.find("[data-action='abort']").on("click", () => this.abort()));
    const n = e.find(".hh-intrusion")[0] ?? e[0];
    ve(n, this), (o = this.presentation) == null || o.attach(n), this.syncDom(), this.ringMotion = null;
    const s = this.focusedRingAction;
    this.focusedRingAction = null;
    const r = document.activeElement;
    s && (r === document.body || (c = (a = this.element) == null ? void 0 : a[0]) != null && c.contains(r)) && ((u = [...e.find("[data-ring-id]")].find((d) => d.dataset.ringId === s.id && d.dataset.action === s.action && d.dataset.direction === s.direction) ?? e.find(".hh-result-close")[0]) == null || u.focus({ preventScroll: !0 }));
  }
  rememberRingFocus(e) {
    document.activeElement === e && (this.focusedRingAction = { id: e.dataset.ringId, action: e.dataset.action, direction: e.dataset.direction });
  }
  async render(e, n) {
    const s = await super.render(e, n);
    return !this.readOnly && this.state.hasStarted && this.state.isRunning && this.startTimer(), s;
  }
  async close(e = {}) {
    var s;
    !this.readOnly && this.state.isRunning && this.finish("failure", "Connection dropped", { render: !1 });
    const n = this.serializeLiveState();
    return this.stopTimer(), !this.readOnly && !this.liveEnded && (this.liveEnded = !0, (s = this.onLiveEnd) == null || s.call(this, n)), super.close(e);
  }
  getTraceDuration() {
    const e = Number(game.settings.get(Vi, "traceDurationMultiplier") ?? 1) || 1;
    return Math.max(5, Number(this.tuning.traceDurationSeconds ?? this.profile.traceDurationSeconds ?? 60) * e);
  }
  startRun() {
    this.readOnly || this.state.hasStarted || this.state.result || (this.state.hasStarted = !0, this.state.isRunning = !0, this.startedAt = performance.now(), this.previousIceSlots = new Set(ie(this.board, this.state.rings).activeIceSlots), this.render(!1), this.publishLiveState(!0));
  }
  rotateRing(e, n) {
    if (!this.state.isRunning || !n) return;
    this.ringMotion = { id: e, direction: Math.sign(n) };
    const s = this.state.rings;
    this.state.rings = ao(this.state.rings, e, n, this.board.slotCount), this.state.moves += 1, this.evaluateMove(s);
  }
  toggleRing(e) {
    if (!this.state.isRunning) return;
    const n = this.board.rings.find((r) => r.id === e);
    if (!(n != null && n.switchable)) return;
    const s = this.state.rings;
    this.state.rings = this.state.rings.map((r) => r.id === e ? { ...r, enabled: !r.enabled } : { ...r }), this.state.moves += 1, this.evaluateMove(s);
  }
  evaluateMove(e) {
    var r, o;
    const n = ie(this.board, this.state.rings);
    this.reportReceptorChanges(e, n);
    const s = n.activeIceSlots.filter((a) => !this.previousIceSlots.has(a));
    if (this.previousIceSlots = new Set(n.activeIceSlots), s.length) {
      const a = Math.max(0, Number(this.tuning.icePenaltySeconds ?? 5)) * s.length;
      this.state.tracePenaltySeconds += a, a > 0 && ((o = (r = ui.notifications) == null ? void 0 : r.warn) == null || o.call(r, `ICE receptor energized. Trace jumped by ${a}s.`));
    }
    if (n.solved) {
      this.finish("success", "Authorization lattice resolved");
      return;
    }
    this.render(!1), this.publishLiveState(!0);
  }
  reportReceptorChanges(e, n) {
    const s = ie(this.board, e), r = new Set([...s.receivers, ...s.iceReceivers].filter((c) => c.lit).map((c) => c.id)), o = n.iceReceivers.filter((c) => c.lit && !r.has(c.id)), a = n.receivers.filter((c) => c.lit && !r.has(c.id));
    this.receptorFeedback = { ids: new Set([...o, ...a].map((c) => c.id)), at: performance.now() }, o.length ? this.feedback.report("Hostile ICE receptor energized", "threat") : a.length && this.feedback.report("Authorization receptor energized", "success");
  }
  startTimer() {
    this.timer || !this.state.hasStarted || !this.startedAt || (this.timer = window.setInterval(() => {
      if (!this.state.isRunning || !this.startedAt) return;
      const e = (performance.now() - this.startedAt) / 1e3 + this.state.tracePenaltySeconds;
      this.state.traceProgress = ho(e / this.getTraceDuration() * 100, 0, 100), this.syncDom(), this.state.traceProgress >= 100 && this.finish("failure", "Trace complete");
    }, 120));
  }
  stopTimer() {
    this.timer && (window.clearInterval(this.timer), this.timer = null);
  }
  syncDom() {
    var n;
    const e = (n = this.element) == null ? void 0 : n[0];
    e && (this.feedback.sync(e, this.state, this.state.tracePenaltySeconds, this.resultMessage), this.publishLiveState());
  }
  async abort() {
    this.state.result || (this.finish("failure", "Manual disconnect", { render: !1 }), await this.close());
  }
  finish(e, n, { render: s = !0 } = {}) {
    if (this.state.result) return;
    this.state.isRunning = !1, this.state.result = e, this.stopTimer(), this.resultMessage = n, this.publishLiveState(!0);
    const r = ie(this.board, this.state.rings), o = {
      type: "prism-lock",
      result: e,
      message: n,
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      moves: this.state.moves,
      litReceiverCount: r.litReceiverCount,
      activeIceSlots: r.activeIceSlots,
      tracePenaltySeconds: this.state.tracePenaltySeconds,
      traceProgress: this.state.traceProgress
    };
    Xe(this, "Prism Lock", o), s && this.render(!1);
  }
  serializeLiveState() {
    return {
      state: {
        ...this.state,
        rings: this.state.rings.map((e) => ({ ...e }))
      },
      previousIceSlots: [...this.previousIceSlots],
      resultMessage: this.resultMessage ?? ""
    };
  }
  getLiveSessionData() {
    return {
      type: "prism-lock",
      options: {
        quickOutcome: this.quickOutcome,
        rollTotal: this.rollTotal,
        dc: this.dc,
        profile: this.profile,
        seed: this.seed,
        actorName: this.actorName
      },
      state: this.serializeLiveState()
    };
  }
  applyLiveState(e) {
    if (!this.readOnly || !(e != null && e.state)) return;
    const n = JSON.stringify({ rings: this.state.rings, hasStarted: this.state.hasStarted, result: this.state.result }), s = this.state.rings, r = this.state.hasStarted && e.state.moves > this.state.moves;
    this.state = {
      ...e.state,
      rings: (e.state.rings ?? []).map((a) => ({ ...a }))
    }, r && this.reportReceptorChanges(s, ie(this.board, this.state.rings)), this.previousIceSlots = new Set(e.previousIceSlots ?? []), this.resultMessage = e.resultMessage || void 0;
    const o = JSON.stringify({ rings: this.state.rings, hasStarted: this.state.hasStarted, result: this.state.result });
    n !== o ? this.render(!1) : this.syncDom();
  }
  markLiveSessionEnded() {
    this.liveEnded = !0, this.render(!1);
  }
  publishLiveState(e = !1) {
    var n;
    this.readOnly || (n = this.onLiveState) == null || n.call(this, this.serializeLiveState(), { immediate: e });
  }
}
const go = he(), Xn = "Handshake Spoof", Zn = "handshake-spoof", po = 1300, ei = {
  exact: { icon: "fa-check", label: "right spot" },
  misplaced: { icon: "fa-arrows-left-right", label: "wrong spot" },
  absent: { icon: "fa-xmark", label: "not in the code" }
};
class yo extends go {
  constructor(e = {}) {
    var n;
    super(e);
    g(this, "quickOutcome");
    g(this, "rollTotal");
    g(this, "dc");
    g(this, "profile");
    g(this, "tuning");
    g(this, "readOnly");
    g(this, "actorName");
    g(this, "chatOnResult");
    g(this, "onSuccess");
    g(this, "onFailure");
    g(this, "state");
    g(this, "resultMessage");
    g(this, "onLiveState");
    g(this, "onLiveEnd");
    g(this, "code");
    g(this, "liveEnded", !1);
    g(this, "feedback", new Ye());
    g(this, "presentation");
    g(this, "scanning", !1);
    g(this, "resultTimer", null);
    g(this, "focusAfterRender", null);
    this.quickOutcome = e.quickOutcome ?? null, this.rollTotal = this.quickOutcome ? null : Number(e.rollTotal ?? 15), this.dc = this.quickOutcome ? null : Number(e.dc ?? 15), this.profile = e.profile ? { ...e.profile } : Y(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome }), this.tuning = dt(this.profile.handshakeSpoof, (n = H[this.profile.profileId]) == null ? void 0 : n.handshakeSpoof), this.readOnly = e.readOnly === !0, this.actorName = String(e.actorName ?? "Hacker"), this.chatOnResult = e.chatOnResult !== !1, this.onSuccess = typeof e.onSuccess == "function" ? e.onSuccess : null, this.onFailure = typeof e.onFailure == "function" ? e.onFailure : null, this.onLiveState = typeof e.onLiveState == "function" ? e.onLiveState : null, this.onLiveEnd = typeof e.onLiveEnd == "function" ? e.onLiveEnd : null, this.code = ur(this.tuning), this.state = {
      hasStarted: !1,
      isRunning: !1,
      result: null,
      traceProgress: 0,
      guesses: [],
      draft: [],
      code: null
    }, this.state.draft = this.nextDraft();
  }
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-handshake-spoof-app",
      title: Xn,
      classes: ["handshake-spoof-window", "holosuite-hacking-window"],
      popOut: !0,
      resizable: !0,
      width: 820,
      height: 740,
      template: "modules/holosuite-hacking/templates/handshake-spoof.html"
    });
  }
  getData() {
    const { guesses: e, draft: n, hasStarted: s, result: r, code: o } = this.state, { codeLength: a, symbolCount: c, tries: u } = this.tuning, l = { ...this.state, result: this.scanning ? null : r }, d = hr(e), h = !this.readOnly && this.state.isRunning, f = e[e.length - 1];
    return {
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      state: l,
      codeLength: a,
      triesLeft: u - e.length,
      hasFreeSymbols: this.tuning.freeSymbols > 0,
      answers: Array.from({ length: u }, (m, p) => {
        const S = e[p];
        return {
          number: p + 1,
          isLatest: this.scanning && S === f && !!S,
          cells: Array.from({ length: a }, (w, k) => S ? { ...qe[S.symbols[k]], mark: S.marks[k], slot: k, ...ei[S.marks[k]] } : { mark: "empty", slot: k })
        };
      }),
      badge: n.map((m, p) => ({
        slot: p,
        number: p + 1,
        isFree: p < this.tuning.freeSymbols,
        canClear: h && m !== null && p >= this.tuning.freeSymbols,
        isNext: h && p === n.indexOf(null),
        ...m === null ? { name: "Empty", path: "" } : qe[m]
      })),
      isScanning: this.scanning,
      reader: this.scanning ? f != null && f.marks.every((m) => m === "exact") ? "accepted" : "rejected" : "idle",
      keys: qe.slice(0, c).map((m, p) => {
        const S = d.get(p);
        return {
          ...m,
          id: p,
          mark: S ?? "unknown",
          markLabel: S ? ei[S].label : "",
          disabled: !h || n.includes(p)
        };
      }),
      canPlay: h,
      badgeReady: h && !n.includes(null),
      showControls: !this.readOnly,
      isStandby: !s,
      diagnostic: this.feedback.readout(l, this.resultMessage),
      hud: Oe(l, this.resultMessage),
      resultDetail: r === "success" ? `The reader accepted your badge on try ${e.length}.` : o ? `The code was ${o.map((m) => qe[m].name).join(", ")}.` : "The reader locked you out."
    };
  }
  activateListeners(e) {
    var r;
    super.activateListeners(e);
    const n = e.find(".hh-intrusion")[0] ?? e[0];
    this.readOnly || (n.addEventListener("click", (o) => {
      const a = o.target.closest("button[data-action]");
      a && !a.disabled && this.handleAction(a.dataset);
    }), n.addEventListener("keydown", (o) => this.handleKey(o))), ve(n, this), (r = this.presentation) == null || r.attach(n), this.feedback.sync(n, this.state, 0, this.scanning ? void 0 : this.resultMessage);
    const s = this.focusAfterRender;
    if (this.focusAfterRender = null, s && [document.body, null].includes(document.activeElement)) {
      const o = n.querySelector(`${s}:not(:disabled)`) ?? n.querySelector(".handshake-key:not(:disabled), .hh-result-close");
      o == null || o.focus({ preventScroll: !0 });
    }
  }
  handleAction({ action: e, symbol: n, slot: s }) {
    e === "start" ? this.startRun() : e === "abort" ? this.abort() : e === "pick" ? this.pickSymbol(Number(n)) : e === "clear" ? this.clearSlot(Number(s)) : e === "present" && this.presentBadge();
  }
  /** Number keys pick a symbol, Backspace takes one back. Enter works on the focused button. */
  handleKey(e) {
    if (!this.state.isRunning || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = /^[0-9]$/.test(e.key) ? (Number(e.key) + 9) % 10 : -1;
    if (!(n < 0 && e.key !== "Backspace"))
      if (e.preventDefault(), e.stopPropagation(), n >= 0) this.pickSymbol(n);
      else {
        const s = this.state.draft.map((r, o) => r === null ? -1 : o);
        this.clearSlot(Math.max(...s));
      }
  }
  startRun() {
    this.readOnly || this.state.hasStarted || (this.state.hasStarted = this.state.isRunning = !0, this.update(".handshake-key"));
  }
  pickSymbol(e) {
    const { draft: n, isRunning: s } = this.state, r = n.indexOf(null);
    this.readOnly || !s || r < 0 || n.includes(e) || !Number.isInteger(e) || e < 0 || e >= this.tuning.symbolCount || (n[r] = e, this.scanning = !1, this.update(n.includes(null) ? ".handshake-key" : "[data-action=present]"));
  }
  clearSlot(e) {
    const { draft: n, isRunning: s } = this.state;
    this.readOnly || !s || !(e >= this.tuning.freeSymbols) || (n[e] ?? null) === null || (n[e] = null, this.scanning = !1, this.update(".handshake-key"));
  }
  presentBadge() {
    const { draft: e, guesses: n, isRunning: s } = this.state;
    if (this.readOnly || !s || e.includes(null)) return;
    const r = e, o = dr(this.code, r);
    n.push({ symbols: [...r], marks: o });
    const a = o.every((u) => u === "exact"), c = n.length - (a ? 1 : 0);
    this.state.traceProgress = c / this.tuning.tries * 100, this.reportScan(o), this.scanning = !0, a ? this.finish("success", "Badge accepted") : n.length >= this.tuning.tries ? this.finish("failure", "Trace complete") : (this.state.draft = this.nextDraft(), this.update(".handshake-key"));
  }
  /** Free symbols and everything already in the right spot stay on the badge. */
  nextDraft() {
    const e = this.state.guesses[this.state.guesses.length - 1];
    return Array.from({ length: this.tuning.codeLength }, (n, s) => s < this.tuning.freeSymbols ? this.code[s] : (e == null ? void 0 : e.marks[s]) === "exact" ? e.symbols[s] : null);
  }
  reportScan(e) {
    const n = (s) => e.filter((r) => r === s).length;
    this.feedback.clear(), n("exact") === e.length ? this.feedback.report("Badge accepted", "success") : this.feedback.report(`Badge rejected: ${n("exact")} right spot, ${n("misplaced")} wrong spot`, "warning");
  }
  async abort() {
    this.state.result || (this.finish("failure", "Manual disconnect", { render: !1 }), await this.close());
  }
  finish(e, n, { render: s = !0 } = {}) {
    this.readOnly || this.state.result || (Object.assign(this.state, { isRunning: !1, result: e, code: [...this.code] }), this.resultMessage = n, this.publishLiveState(), Xe(this, Xn, {
      type: Zn,
      result: e,
      message: n,
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      attempts: this.state.guesses.length,
      traceProgress: this.state.traceProgress
    }), s && this.showResult());
  }
  showResult() {
    this.focusAfterRender = ".hh-result-close", this.render(!1), this.scanning && (this.resultTimer = window.setTimeout(() => {
      this.resultTimer = null, this.scanning = !1, this.focusAfterRender = ".hh-result-close", this.render(!1);
    }, po));
  }
  async close(e = {}) {
    var n;
    return !this.readOnly && this.state.isRunning && this.finish("failure", "Connection dropped", { render: !1 }), this.resultTimer && window.clearTimeout(this.resultTimer), this.resultTimer = null, !this.readOnly && !this.liveEnded && (this.liveEnded = !0, (n = this.onLiveEnd) == null || n.call(this, this.serializeLiveState())), super.close(e);
  }
  update(e) {
    this.focusAfterRender = e, this.render(!1), this.publishLiveState();
  }
  serializeLiveState() {
    return {
      state: {
        ...this.state,
        draft: [...this.state.draft],
        guesses: this.state.guesses.map(({ symbols: e, marks: n }) => ({ symbols: [...e], marks: [...n] }))
      },
      resultMessage: this.resultMessage ?? ""
    };
  }
  getLiveSessionData() {
    return {
      type: Zn,
      options: {
        quickOutcome: this.quickOutcome,
        rollTotal: this.rollTotal,
        dc: this.dc,
        profile: this.profile,
        actorName: this.actorName
      },
      state: this.serializeLiveState()
    };
  }
  applyLiveState(e) {
    var a;
    if (!this.readOnly || !Array.isArray((a = e == null ? void 0 : e.state) == null ? void 0 : a.guesses)) return;
    const n = this.serializeLiveState();
    if (JSON.stringify(n) === JSON.stringify({ state: e.state, resultMessage: e.resultMessage ?? "" })) return;
    const s = e.state.guesses[e.state.guesses.length - 1], r = this.state.hasStarted && e.state.guesses.length > this.state.guesses.length, o = this.resultTimer !== null;
    this.state = structuredClone(e.state), this.resultMessage = e.resultMessage || void 0, r && this.reportScan(s.marks), o || (this.scanning = r), r && this.state.result ? this.showResult() : this.render(!1);
  }
  markLiveSessionEnded() {
    this.liveEnded = !0, this.render(!1);
  }
  publishLiveState() {
    var e;
    this.readOnly || (e = this.onLiveState) == null || e.call(this, this.serializeLiveState(), { immediate: !0 });
  }
}
const E = "holosuite-hacking", le = `module.${E}`, So = 4 * 60 * 60 * 1e3, bo = 200, vo = 6e3;
let G = null, Ht = null;
const Ct = /* @__PURE__ */ new Map(), mt = /* @__PURE__ */ new Map(), ce = /* @__PURE__ */ new Map();
function wo() {
  game.settings.register(E, "quickHackMode", {
    name: "Quick Hack launcher mode",
    scope: "client",
    config: !1,
    type: Boolean,
    default: !1
  }), game.settings.register(E, "showSkillModifiers", {
    name: "Show Skill Modifiers",
    hint: "Show modifiers and skill percentages when choosing a character's skill. Display only; does not change rolls.",
    scope: "world",
    config: !0,
    type: Boolean,
    default: !1
  }), game.settings.register(E, "defaultRollSource", {
    name: "Hacking Roll Source",
    hint: "System skill roll uses the system's dialog. Roll from character sheet uses a chat result. Custom dice roll uses your dice and modifiers. Used as the initial choice for new attached hacks.",
    scope: "world",
    config: !0,
    type: String,
    default: li(),
    choices: { custom: "Custom dice roll", system: "System skill roll", sheet: "Roll from character sheet" }
  }), game.settings.register(E, "defaultStaticModifier", {
    name: "Hacking Custom Static Modifier",
    hint: "Extra adjustment for custom checks. Negative numbers subtract. Used as the initial choice for new attached hacks; existing hacks keep their own settings.",
    scope: "world",
    config: !0,
    type: Number,
    default: 0
  }), game.settings.register(E, "defaultDiceCount", {
    name: "Hacking Custom Dice Count",
    hint: "Roll this many dice and keep one result in Custom dice roll mode.",
    scope: "world",
    config: !0,
    type: Number,
    default: 1,
    choices: Object.fromEntries(Array.from({ length: 10 }, (t, i) => [i + 1, String(i + 1)]))
  }), game.settings.register(E, "defaultKeepResult", {
    name: "Hacking Custom Result",
    hint: "Keep the best or worst die. Best means highest when high rolls are positive, and lowest when low rolls are positive.",
    scope: "world",
    config: !0,
    type: String,
    default: "best",
    choices: { best: "Keep best", worst: "Keep worst" }
  }), game.settings.register(E, "defaultDieSides", {
    name: "Hacking Check Die",
    hint: "Choose a standard or system-registered numbered die. The last launcher choice is saved here and used initially for new attached hacks.",
    scope: "world",
    config: !0,
    type: Number,
    default: te() ? 100 : 20,
    choices: () => Object.fromEntries(ni(game.settings.get(E, "defaultDieSides")).map(({ value: t, label: i }) => [t, i]))
  }), game.settings.register(E, "defaultRollDirection", {
    name: "Hacking Positive Rolls",
    hint: "High: meet or exceed the DC. Low: meet or roll under the DC. Natural best/worst faces also follow this choice. Skill modifiers are still added as shown.",
    scope: "world",
    config: !0,
    type: String,
    default: te() ? "low" : "high",
    choices: { high: "High rolls are positive", low: "Low rolls are positive" }
  }), game.settings.register(E, "defaultDc", {
    name: "Default Hacking DC",
    hint: "Used by the GM launcher and API calls that omit a DC.",
    scope: "world",
    config: !0,
    type: Number,
    default: 15
  }), game.settings.register(E, "traceDurationMultiplier", {
    name: "Default Trace Duration Multiplier",
    hint: "Multiplies trace timers for all HoloSuite hacking minigames.",
    scope: "world",
    config: !0,
    type: Number,
    default: 1
  }), game.settings.register(E, "nodeTakeoverDurationSeconds", {
    name: "Node Takeover Duration Override",
    hint: "Optional fixed seconds for claiming a Node Intrusion node. Set to 0 to use the selected difficulty profile.",
    scope: "world",
    config: !0,
    type: Number,
    default: 0
  }), game.settings.registerMenu(E, "difficultyProfilesMenu", {
    name: "Difficulty Profiles",
    label: "Configure Profiles",
    hint: "Tune Node Intrusion, Signal Alignment, Packet Switchboard, Prism Lock, and Handshake Spoof difficulty settings.",
    icon: "fas fa-sliders",
    type: wr,
    restricted: !0
  }), game.settings.register(E, "difficultyProfileOverrides", {
    name: "Difficulty Profile Data",
    hint: "Internal storage for the Difficulty Profiles configuration menu.",
    scope: "world",
    config: !1,
    type: String,
    default: ""
  }), game.settings.register(E, "defaultLiveAudience", {
    name: "Default Live Hacking Audience",
    hint: "Choose who receives a read-only live view when a player begins a hacking challenge.",
    scope: "world",
    config: !0,
    type: String,
    choices: {
      none: "Nobody",
      gm: "GM only",
      everyone: "GM and players"
    },
    default: "everyone"
  }), game.settings.register(E, "watchOtherHacks", {
    name: "Watch Other Players' Hacks",
    hint: "Automatically open read-only live views for hacks included in the GM's selected audience. This preference only affects your client.",
    scope: "client",
    config: !0,
    type: Boolean,
    default: !0,
    onChange: (t) => {
      t ? Yi() : No();
    }
  }), game.settings.register(E, "defaultTarget", {
    name: "Default Target Look",
    hint: "The look and sound used for new hacks. The GM can pick another one for each hack.",
    scope: "world",
    config: !0,
    type: String,
    choices: Object.fromEntries(Object.entries(Te).map(([t, { label: i }]) => [t, i])),
    default: It
  }), game.settings.register(E, "soundVolume", {
    name: "Hacking Sound Volume",
    hint: "Volume of the hacking sounds on your own computer. Set to 0 to turn them off.",
    scope: "client",
    config: !0,
    type: Number,
    range: { min: 0, max: 1, step: 0.05 },
    default: 0.5
  }), ss(), game.settings.register(E, "visualGlitchIntensity", {
    name: "Visual Glitch Intensity",
    hint: "Global visual preference. Difficulty profiles still apply their own gameplay tuning.",
    scope: "client",
    config: !0,
    type: String,
    choices: {
      low: "Low",
      medium: "Medium",
      high: "High"
    },
    default: "medium"
  });
}
function ko() {
  Re({
    id: "node-intrusion",
    title: "Node Intrusion",
    icon: "fa-solid fa-network-wired",
    create: (t) => new Fr(t)
  }), Re({
    id: "signal-alignment",
    title: "Signal Alignment",
    icon: "fa-solid fa-wave-square",
    create: (t) => new Vr(t)
  }), Re({
    id: "packet-switchboard",
    title: "Packet Switchboard",
    icon: "fa-solid fa-shuffle",
    create: (t) => new io(t)
  }), Re({
    id: "prism-lock",
    title: "Prism Lock",
    icon: "fa-solid fa-bullseye",
    create: (t) => new mo(t)
  }), Re({
    id: "handshake-spoof",
    title: "Handshake Spoof",
    icon: "fa-solid fa-id-card",
    description: "Work out a badge reader’s secret code.",
    create: (t) => new yo(t)
  });
}
function Ki() {
  var t;
  return Ht ?? (Ht = new qi((t = game.user) != null && t.isGM ? { api: G } : { api: G, width: 360, height: "auto" })), Ht.render(!0), Ht;
}
function Wi() {
  G = G ?? Ps({ moduleId: E, openLauncher: Ki, openConfiguration: cr, createLiveController: Ji }), G.sendHackToPlayer = Co, G.openNetworkMap = $i, G.registerWithHoloSuite = Jt;
  const t = game.modules.get(E);
  return t && (t.api = G), game.holosuiteHacking = G, G;
}
function Co(t = {}) {
  var a, c, u, l, d, h, f, m, p, S, w;
  if (!((a = game.user) != null && a.isGM))
    return (u = (c = ui.notifications) == null ? void 0 : c.warn) == null || u.call(c, "Only the GM can send HoloSuite hacking challenges."), !1;
  if (!game.socket)
    return (d = (l = ui.notifications) == null ? void 0 : l.error) == null || d.call(l, "Foundry sockets are not available."), !1;
  const i = Xi(t), e = Ne(i.userId);
  if (i.quickOutcome && (!e || e.isGM))
    return (f = (h = ui.notifications) == null ? void 0 : h.warn) == null || f.call(h, "Choose a connected player for Quick Hack."), !1;
  if (i.userId && (!e || e.active === !1))
    return (p = (m = ui.notifications) == null ? void 0 : m.warn) == null || p.call(m, `${(e == null ? void 0 : e.name) ?? "That player"} is not connected, so the hack was not sent.`), !1;
  const n = Zi(i.actorId, e);
  n ? e && !re(n, e) && console.warn(`${E} | ${e.name} does not appear to own ${n.name}; sending fallback roll data anyway.`) : console.warn(`${E} | Could not resolve hacker actor.`, {
    actorId: i.actorId,
    userId: i.userId,
    availableUsers: tn().map((k) => ({ id: k.id, name: k.name, isGM: k.isGM })),
    userCharacter: Ie(e),
    ownedActors: Tt(e).map((k) => ({ id: k.id, name: k.name }))
  });
  const s = i.quickOutcome ? null : de(n, i.skillId), r = i.quickOutcome ? "GM-selected outcome" : i.skillLabel || Ke(i.skillId, s), o = s != null ? We(s) : i.skillModifier;
  return Ct.set(i.requestId, {
    userId: i.userId,
    title: Mt(i.minigameType),
    onSuccess: typeof t.onSuccess == "function" ? t.onSuccess : null,
    onFailure: typeof t.onFailure == "function" ? t.onFailure : null,
    onCancel: typeof t.onCancel == "function" ? t.onCancel : null,
    timeoutId: window.setTimeout(() => Ct.delete(i.requestId), So)
  }), game.socket.emit(le, {
    type: "launch-request",
    payload: {
      ...i,
      actorId: (n == null ? void 0 : n.id) ?? "",
      actorName: (n == null ? void 0 : n.name) ?? (e == null ? void 0 : e.name) ?? "Hacker",
      skillLabel: r,
      skillModifier: o,
      gmUserId: game.user.id
    }
  }), (w = (S = ui.notifications) == null ? void 0 : S.info) == null || w.call(S, `${Mt(i.minigameType)} sent${e ? ` to ${e.name}` : " to players"}.`), !0;
}
function Mo(t, i) {
  var n;
  if (typeof i != "string" || !i) return !0;
  const e = (t == null ? void 0 : t.payload) ?? {};
  switch (t == null ? void 0 : t.type) {
    case "launch-request":
      return !!((n = Ne(i)) != null && n.isGM);
    case "live-sync-request":
      return e.observerUserId === i;
    case "live-start":
    case "live-state":
    case "live-end":
      return e.hackerUserId === i;
    default:
      return !0;
  }
}
function Io(t, i) {
  var e, n, s, r, o;
  try {
    if (!Mo(t, i)) return;
    if (String((t == null ? void 0 : t.type) ?? "").startsWith("live-")) {
      Lo(t);
      return;
    }
    if ((t == null ? void 0 : t.type) === "result-report") {
      Ao(t.payload ?? {}, i);
      return;
    }
    if ((t == null ? void 0 : t.type) !== "launch-request") return;
    const a = Xi(t.payload ?? {});
    if (a.userId && a.userId !== ((e = game.user) == null ? void 0 : e.id) || !a.userId && ((n = game.user) != null && n.isGM) || (a.quickOutcome || a.predeterminedOutcome) && !((s = Ne(a.gmUserId)) != null && s.isGM)) return;
    if (a.skipPrompt) {
      ti(a);
      return;
    }
    let c = !1;
    new Dialog({
      title: "HoloSuite Hacking",
      content: Ro(a),
      buttons: {
        start: {
          icon: '<i class="fa-solid fa-terminal"></i>',
          label: a.quickOutcome ? "Accept hack" : "Accept and roll",
          callback: async () => (c = !0, ti(a))
        },
        decline: {
          icon: '<i class="fa-solid fa-xmark"></i>',
          label: "Decline"
        }
      },
      default: "start",
      close: () => {
        c || Wt(a, "declined");
      }
    }, {
      classes: ["holosuite-hacking-start-dialog"],
      width: 520,
      height: "auto",
      resizable: !0
    }).render(!0);
  } catch (a) {
    console.error(`${E} | Failed to handle hacking launch request.`, a), (o = (r = ui.notifications) == null ? void 0 : r.error) == null || o.call(r, "HoloSuite Hacking launch failed. See console for details.");
  }
}
function Ji(t) {
  var u;
  const i = String(t.requestId ?? foundry.utils.randomID()), e = ze(t.liveAudience) !== "none";
  if (!e)
    return {
      start: () => {
      },
      publish: null,
      end: () => {
      },
      cancel: () => {
      }
    };
  const n = {
    sessionId: i,
    audience: ze(t.liveAudience),
    hackerUserId: String(((u = game.user) == null ? void 0 : u.id) ?? t.userId ?? ""),
    gmUserId: String(t.gmUserId ?? ""),
    startPayload: null,
    latestState: null,
    lastSentAt: 0,
    timeoutId: null,
    started: !1
  }, s = () => {
    var l, d;
    n.timeoutId = null, !(!e || !n.started || !n.latestState) && (n.lastSentAt = Date.now(), (d = (l = game.socket) == null ? void 0 : l.emit) == null || d.call(l, le, {
      type: "live-state",
      payload: {
        sessionId: i,
        hackerUserId: n.hackerUserId,
        audience: n.audience,
        state: n.latestState
      }
    }));
  }, r = (l, { immediate: d = !1 } = {}) => {
    if (!e || !l || (n.latestState = l, !n.started)) return;
    const h = bo - (Date.now() - n.lastSentAt);
    d || h <= 0 ? (n.timeoutId && window.clearTimeout(n.timeoutId), s()) : n.timeoutId || (n.timeoutId = window.setTimeout(s, h));
  };
  return { start: (l) => {
    var d, h;
    !e || !l || (n.started = !0, n.startPayload = {
      sessionId: i,
      audience: n.audience,
      hackerUserId: n.hackerUserId,
      gmUserId: n.gmUserId,
      minigameType: String(l.type ?? t.minigameType),
      options: { ...l.options ?? {}, target: t.target, targetName: t.targetName },
      state: l.state ?? null
    }, n.latestState = l.state ?? n.latestState, mt.set(i, n), (h = (d = game.socket) == null ? void 0 : d.emit) == null || h.call(d, le, { type: "live-start", payload: n.startPayload }), n.latestState && r(n.latestState, { immediate: !0 }));
  }, publish: r, end: (l = null) => {
    var d, h;
    n.timeoutId && window.clearTimeout(n.timeoutId), l && (n.latestState = l), mt.delete(i), !(!e || !n.started) && ((h = (d = game.socket) == null ? void 0 : d.emit) == null || h.call(d, le, {
      type: "live-end",
      payload: {
        sessionId: i,
        hackerUserId: n.hackerUserId,
        audience: n.audience,
        state: n.latestState
      }
    }), n.started = !1);
  }, cancel: () => {
    n.timeoutId && window.clearTimeout(n.timeoutId), mt.delete(i), n.started = !1;
  } };
}
function Lo(t) {
  var r, o, a, c, u, l, d, h;
  const i = (t == null ? void 0 : t.payload) ?? {};
  if (t.type === "live-sync-request") {
    const f = String(i.observerUserId ?? "");
    if (!f || f === ((r = game.user) == null ? void 0 : r.id)) return;
    for (const m of mt.values())
      !m.started || !m.startPayload || (a = (o = game.socket) == null ? void 0 : o.emit) == null || a.call(o, le, {
        type: "live-start",
        payload: { ...m.startPayload, state: m.latestState, observerUserId: f }
      });
    return;
  }
  const e = String(i.observerUserId ?? "");
  if (e && e !== ((c = game.user) == null ? void 0 : c.id) || !To(i)) return;
  const n = String(i.sessionId ?? "");
  if (!n) return;
  if (t.type === "live-start") {
    Po(i);
    return;
  }
  const s = ce.get(n);
  s && (i.state && ((u = s.applyLiveState) == null || u.call(s, i.state)), t.type === "live-end" && (ce.delete(n), (l = s.markLiveSessionEnded) == null || l.call(s), window.setTimeout(() => {
    var f;
    return (f = s.close) == null ? void 0 : f.call(s);
  }, (h = (d = i.state) == null ? void 0 : d.state) != null && h.result ? vo : 0)));
}
function To(t) {
  if (!game.user || String(t.hackerUserId ?? "") === game.user.id || !game.settings.get(E, "watchOtherHacks")) return !1;
  const i = ze(t.audience);
  return i === "none" ? !1 : i === "gm" ? !!game.user.isGM : !0;
}
function No() {
  var i;
  const t = [...ce.values()];
  ce.clear();
  for (const e of t) (i = e.close) == null || i.call(e);
}
function Po(t) {
  var a, c, u;
  const i = String(t.sessionId ?? "");
  if (ce.has(i)) {
    t.state && ((c = (a = ce.get(i)) == null ? void 0 : a.applyLiveState) == null || c.call(a, t.state));
    return;
  }
  const e = t.options ?? {}, n = String(t.minigameType ?? e.type ?? "node-intrusion"), s = i.replace(/[^A-Za-z0-9_-]/g, ""), r = G.startHack({
    ...e,
    id: `holosuite-${n}-spectator-${s}`,
    type: n,
    liveSessionId: i,
    readOnly: !0,
    chatOnResult: !1,
    onSuccess: null,
    onFailure: null
  });
  if (!r) return;
  const o = r.close.bind(r);
  r.close = async (...l) => (ce.delete(i), o(...l)), ce.set(i, r), t.state && ((u = r.applyLiveState) == null || u.call(r, t.state));
}
function Yi() {
  var t, i, e;
  (t = game.user) != null && t.id && ((e = (i = game.socket) == null ? void 0 : i.emit) == null || e.call(i, le, {
    type: "live-sync-request",
    payload: { observerUserId: game.user.id }
  }));
}
async function ti(t) {
  var u, l;
  const i = Zi(t.actorId, Ne(t.userId) ?? game.user), e = t.quickOutcome ? { total: null, naturalRoll: null, rollSource: "gm" } : await Oo(t, i);
  if (!t.quickOutcome && !Number.isFinite(e == null ? void 0 : e.total))
    return Wt(t, "cancelled the roll for"), null;
  const n = Ji(t);
  let s = !1;
  const r = (d) => {
    s = !0, Qi(t, d);
  }, o = {
    quickOutcome: t.quickOutcome,
    predeterminedOutcome: t.predeterminedOutcome,
    rollTotal: e.total,
    naturalRoll: e.naturalRoll,
    dieSides: e.dieSides,
    rollDirection: e.rollDirection,
    rollSource: e.rollSource,
    diceCount: e.diceCount,
    keepResult: e.keepResult,
    staticModifier: e.staticModifier,
    systemOutcome: e.systemOutcome,
    dc: t.quickOutcome ? null : t.dc,
    actorId: t.actorId,
    actorName: (i == null ? void 0 : i.name) ?? t.actorName ?? "Hacker",
    userId: t.userId,
    skillId: t.skillId,
    target: t.target,
    targetName: t.targetName,
    liveSessionId: t.requestId,
    onLiveState: n.publish,
    onLiveEnd: n.end,
    onSuccess: r,
    onFailure: r
  }, a = G.startHack({ ...o, type: t.minigameType });
  if (!a)
    return n.cancel(), null;
  const c = (u = a.close) == null ? void 0 : u.bind(a);
  return a.close = async (...d) => {
    const h = await (c == null ? void 0 : c(...d));
    return s || (s = !0, Wt(t, "closed")), h;
  }, n.start((l = a.getLiveSessionData) == null ? void 0 : l.call(a)), a;
}
async function Oo(t, i) {
  return _t({
    ...t,
    actor: i,
    flavor: `${j(Mt(t.minigameType))}: ${j(t.skillLabel || t.skillId || "Skill")} vs DC ${Number(t.dc)} (${ee(t).rollDirection === "low" ? "low" : "high"} rolls are positive)`
  });
}
function Qi(t, i) {
  var e, n;
  (n = (e = game.socket) == null ? void 0 : e.emit) == null || n.call(e, le, {
    type: "result-report",
    payload: {
      requestId: t.requestId,
      gmUserId: t.gmUserId,
      result: i
    }
  });
}
function Wt(t, i) {
  Qi(t, { type: t.minigameType, result: "cancelled", message: i });
}
function Ao(t = {}, i) {
  var r, o, a, c, u, l, d;
  if (!((r = game.user) != null && r.isGM) || t.gmUserId !== game.user.id) return;
  const e = Ct.get(t.requestId);
  if (!e || i && e.userId && e.userId !== i) return;
  const n = t.result ?? {}, s = n.result === "cancelled";
  if ((!s || e.userId) && (window.clearTimeout(e.timeoutId), Ct.delete(t.requestId)), s) {
    const h = ["declined", "closed", "cancelled the roll for"].includes(n.message) ? n.message : "closed", f = ((o = Ne(i ?? e.userId)) == null ? void 0 : o.name) ?? "A player";
    (c = (a = ui.notifications) == null ? void 0 : a.warn) == null || c.call(a, `${f} ${h} ${e.title}.`), (u = e.onCancel) == null || u.call(e, n);
  } else n.result === "success" ? (l = e.onSuccess) == null || l.call(e, n) : (d = e.onFailure) == null || d.call(e, n);
}
function Ro(t) {
  const i = !!t.quickOutcome, e = t.rollSource === "system" && te(), n = i ? t.quickOutcome === "failure_but_playable" ? "Failure" : H[t.quickOutcome].label : e ? "Set when rolling" : String(Number(t.dc)), s = t.targetName || Te[t.target].name;
  return `<section class="holosuite-hacking-start-prompt" data-holosuite-branding="holosuite-hacking">
    <span class="hh-start-icon" data-holosuite-brand-icon aria-hidden="true"><span class="hh-module-icon"></span></span>
    <div>
      <p><span data-holosuite-brand-name>HoloSuite Hacking</span> · ${i ? "Incoming quick hack" : "Incoming hacking challenge"}</p>
      <h2>${j(Mt(t.minigameType))}</h2>
      <dl>${s ? `<div><dt>Target</dt><dd>${j(s)}</dd></div>` : ""}<div><dt>${i || e ? "Difficulty" : "DC"}</dt><dd>${j(n)}</dd></div></dl>
    </div>
  </section>`;
}
function Xi(t = {}) {
  const i = Be(t.quickOutcome), e = Number(game.settings.get(E, "defaultDc") ?? 15), n = ze(game.settings.get(E, "defaultLiveAudience"));
  return {
    ...i ? { rollSource: "gm" } : ee(t),
    quickOutcome: i,
    predeterminedOutcome: i ? null : Ve(t.predeterminedOutcome),
    skipPrompt: t.skipPrompt === !0,
    requestId: String(t.requestId ?? foundry.utils.randomID()),
    minigameType: String(t.minigameType ?? t.type ?? "node-intrusion"),
    userId: String(t.userId ?? ""),
    actorId: String(t.actorId ?? ""),
    actorName: String(t.actorName ?? ""),
    skillId: String(t.skillId ?? ""),
    skillLabel: String(t.skillLabel ?? ""),
    skillModifier: Number(t.skillModifier ?? 0),
    dc: Number(t.dc ?? e),
    gmUserId: String(t.gmUserId ?? ""),
    target: t.target === void 0 ? Zt() : Se(t.target),
    targetName: Xt(t.targetName),
    liveAudience: ze(t.liveAudience ?? n)
  };
}
function ze(t) {
  const i = String(t ?? "everyone");
  return ["none", "gm", "everyone"].includes(i) ? i : "everyone";
}
function Zi(t, i) {
  const e = se(t);
  if (e) return e;
  const n = Ie(i);
  if (n) return n;
  const s = Tt(i);
  if (s.length === 1) return s[0];
  const r = ds();
  return r && re(r, i) ? r : null;
}
function Mt(t) {
  var i, e;
  return ((e = (i = G == null ? void 0 : G.getMinigames) == null ? void 0 : i.call(G).find((n) => n.id === t)) == null ? void 0 : e.title) ?? String(t ?? "Hacking");
}
function Jt() {
  var i, e;
  const t = ((i = game.modules.get("holosuite-core")) == null ? void 0 : i.api) ?? game.holosuite;
  return typeof (t == null ? void 0 : t.registerApp) != "function" ? !1 : ((e = t.unregisterApp) == null || e.call(t, "node-intrusion"), t.registerApp({
    brandingInApp: !0,
    id: E,
    title: "HoloSuite Hacking",
    icon: "fa-solid fa-terminal",
    premium: !1,
    featureId: E,
    playerVisible: !0,
    description: "Reusable hacking minigames for terminals, traces, and signal puzzles.",
    open: () => Ki()
  }), !0);
}
Hooks.once("init", () => {
  Handlebars.registerPartial("holosuite-hacking-hud", ns), wo(), Js(), ko(), Wi();
});
Hooks.once("ready", () => {
  var t, i;
  Wi(), (i = (t = game.socket) == null ? void 0 : t.on) == null || i.call(t, le, Io), nr(), window.setTimeout(Yi, 250), Jt(), window.setTimeout(() => Jt(), 500), console.log(`${E} | Ready. API available at game.modules.get("${E}").api`);
});
