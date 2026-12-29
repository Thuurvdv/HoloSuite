import { getDifficultyProfile } from "../../core/difficulty";
import { reportHackResult } from "../../core/hack-result";
import type { HackPresentation } from "../../ui/hack-presentation";
import { bindIntrusionWindow, IntrusionFeedback, intrusionHud } from "../../ui/intrusion-hud";
import { evaluatePrismBoard, generatePrismLock, rotateRingState } from "./prism-lock-generator";
import { getLegacyApplicationBase } from "../../../../shared/src/application-base";

declare const foundry: any;
declare const game: any;
declare const ui: any;

const MODULE_ID = "holosuite-hacking";
const TEMPLATE_PATH = `modules/${MODULE_ID}/templates/prism-lock.html`;
const LegacyApplication = getLegacyApplicationBase();

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function createRunSeed(rollTotal: number, dc: number, profile: any) {
  const entropy = typeof globalThis.crypto?.randomUUID === "function"
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${rollTotal}:${dc}:${profile.profileId ?? profile.id}:prism:${entropy}`;
}

export class PrismLockApp extends LegacyApplication {
  quickOutcome: string | null;
  rollTotal: number | null;
  dc: number | null;
  profile: any;
  tuning: any;
  seed: string;
  actorName: string;
  onSuccess: any;
  onFailure: any;
  chatOnResult: boolean;
  board: any;
  state: any;
  startedAt: number | null;
  timer: ReturnType<typeof window.setInterval> | null;
  previousIceSlots: Set<number>;
  resultMessage?: string;
  readOnly: boolean;
  liveSessionId: string;
  onLiveState: any;
  onLiveEnd: any;
  liveEnded: boolean;
  feedback = new IntrusionFeedback();
  presentation?: HackPresentation;
  ringMotion: { id: string; direction: number } | null = null;
  private receptorFeedback = { ids: new Set<string>(), at: 0 };
  focusedRingAction: { id: string; action: string; direction: string } | null = null;

  constructor(options: any = {}) {
    super(options);
    this.quickOutcome = options.quickOutcome ?? null;
    this.rollTotal = this.quickOutcome ? null : Number(options.rollTotal ?? 15);
    this.dc = this.quickOutcome ? null : Number(options.dc ?? 15);
    this.profile = options.profile ? { ...options.profile } : getDifficultyProfile(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome });
    this.tuning = this.profile.prismLock ?? {};
    this.seed = options.seed ?? createRunSeed(this.rollTotal, this.dc, this.profile);
    this.actorName = String(options.actorName ?? "Hacker");
    this.onSuccess = typeof options.onSuccess === "function" ? options.onSuccess : null;
    this.onFailure = typeof options.onFailure === "function" ? options.onFailure : null;
    this.chatOnResult = options.chatOnResult !== false;
    this.readOnly = options.readOnly === true;
    this.liveSessionId = String(options.liveSessionId ?? "");
    this.onLiveState = typeof options.onLiveState === "function" ? options.onLiveState : null;
    this.onLiveEnd = typeof options.onLiveEnd === "function" ? options.onLiveEnd : null;
    this.liveEnded = false;
    this.board = generatePrismLock(this.profile, this.seed);
    this.state = {
      rings: this.board.initialStates.map((state) => ({ ...state })),
      hasStarted: false,
      isRunning: false,
      result: null,
      traceProgress: 0,
      tracePenaltySeconds: 0,
      moves: 0
    };
    this.startedAt = null;
    this.timer = null;
    this.previousIceSlots = new Set(evaluatePrismBoard(this.board, this.state.rings).activeIceSlots);
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-prism-lock-app",
      title: "Prism Lock",
      classes: ["prism-lock-window", "holosuite-hacking-window"],
      popOut: true,
      resizable: true,
      width: 940,
      height: 760,
      template: TEMPLATE_PATH
    });
  }

  getData() {
    const evaluation = evaluatePrismBoard(this.board, this.state.rings);
    const animateReceptors = performance.now() - this.receptorFeedback.at < 500;
    for (const receiver of [...evaluation.receivers, ...evaluation.iceReceivers]) {
      receiver.justLit = animateReceptors && this.receptorFeedback.ids.has(receiver.id);
    }
    const rings = this.board.rings.map((ring) => {
      const state = this.state.rings.find((candidate) => candidate.id === ring.id) ?? {};
      return {
        ...ring,
        angle: (state.rotation ?? 0) * 360 / this.board.slotCount,
        motion: this.ringMotion?.id === ring.id ? this.ringMotion.direction : 0,
        enabled: state.enabled !== false,
        statusLabel: state.enabled === false ? "phased out" : "active"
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
      rings,
      evaluation,
      state: this.state,
      canOperate: !this.readOnly && this.state.isRunning,
      resultSummary: this.state.moves + " ring operations · " + evaluation.litReceiverCount + " receptors illuminated",
      receiverPercent: Math.round((evaluation.litReceiverCount / this.board.receiverCount) * 100),
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: intrusionHud(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "All authorization receptors illuminated." : "Trace completed before alignment.")
    };
  }

  activateListeners(html: any) {
    super.activateListeners(html);
    if (!this.readOnly) {
      html.find("[data-action='rotate-ring']").on("click", (event) => {
        this.rememberRingFocus(event.currentTarget);
        this.rotateRing(event.currentTarget.dataset.ringId, Number(event.currentTarget.dataset.direction));
      });
      html.find("[data-action='toggle-ring']").on("click", (event) => {
        this.rememberRingFocus(event.currentTarget);
        this.toggleRing(event.currentTarget.dataset.ringId);
      });
      html.find("[data-action='start']").on("click", () => this.startRun());
      html.find("[data-action='abort']").on("click", () => this.abort());
    }
    const root = html.find(".hh-intrusion")[0] ?? html[0];
    bindIntrusionWindow(root, this);
    this.presentation?.attach(root);
    this.syncDom();
    this.ringMotion = null;
    const focus = this.focusedRingAction;
    this.focusedRingAction = null;
    const active = document.activeElement;
    if (focus && (active === document.body || this.element?.[0]?.contains(active))) {
      const matched = [...html.find("[data-ring-id]")].find((button: HTMLButtonElement) =>
        button.dataset.ringId === focus.id && button.dataset.action === focus.action && button.dataset.direction === focus.direction);
      (matched ?? html.find(".hh-result-close")[0])?.focus({ preventScroll: true });
    }
  }

  rememberRingFocus(button: HTMLButtonElement) {
    if (document.activeElement !== button) return;
    this.focusedRingAction = { id: button.dataset.ringId, action: button.dataset.action, direction: button.dataset.direction };
  }

  async render(force?: any, options?: any) {
    const rendered = await super.render(force, options);
    if (!this.readOnly && this.state.hasStarted && this.state.isRunning) this.startTimer();
    return rendered;
  }

  async close(options: any = {}) {
    if (!this.readOnly && this.state.isRunning) this.finish("failure", "Connection dropped", { render: false });
    const finalState = this.serializeLiveState();
    this.stopTimer();
    if (!this.readOnly && !this.liveEnded) {
      this.liveEnded = true;
      this.onLiveEnd?.(finalState);
    }
    return super.close(options);
  }

  getTraceDuration() {
    const multiplier = Number(game.settings.get(MODULE_ID, "traceDurationMultiplier") ?? 1) || 1;
    return Math.max(5, Number(this.tuning.traceDurationSeconds ?? this.profile.traceDurationSeconds ?? 60) * multiplier);
  }

  startRun() {
    if (this.readOnly) return;
    if (this.state.hasStarted || this.state.result) return;
    this.state.hasStarted = true;
    this.state.isRunning = true;
    this.startedAt = performance.now();
    this.previousIceSlots = new Set(evaluatePrismBoard(this.board, this.state.rings).activeIceSlots);
    this.render(false);
    this.publishLiveState(true);
  }

  rotateRing(ringId: string, direction: number) {
    if (!this.state.isRunning || !direction) return;
    this.ringMotion = { id: ringId, direction: Math.sign(direction) };
    const previousRings = this.state.rings;
    this.state.rings = rotateRingState(this.state.rings, ringId, direction, this.board.slotCount);
    this.state.moves += 1;
    this.evaluateMove(previousRings);
  }

  toggleRing(ringId: string) {
    if (!this.state.isRunning) return;
    const ring = this.board.rings.find((candidate) => candidate.id === ringId);
    if (!ring?.switchable) return;
    const previousRings = this.state.rings;
    this.state.rings = this.state.rings.map((state) => state.id === ringId
      ? { ...state, enabled: !state.enabled }
      : { ...state });
    this.state.moves += 1;
    this.evaluateMove(previousRings);
  }

  evaluateMove(previousRings: any[]) {
    const evaluation = evaluatePrismBoard(this.board, this.state.rings);
    this.reportReceptorChanges(previousRings, evaluation);
    const newIceContacts = evaluation.activeIceSlots.filter((slot) => !this.previousIceSlots.has(slot));
    this.previousIceSlots = new Set(evaluation.activeIceSlots);
    if (newIceContacts.length) {
      const penalty = Math.max(0, Number(this.tuning.icePenaltySeconds ?? 5)) * newIceContacts.length;
      this.state.tracePenaltySeconds += penalty;
      if (penalty > 0) ui.notifications?.warn?.(`ICE receptor energized. Trace jumped by ${penalty}s.`);
    }
    if (evaluation.solved) {
      this.finish("success", "Authorization lattice resolved");
      return;
    }
    this.render(false);
    this.publishLiveState(true);
  }

  reportReceptorChanges(previousRings: any[], evaluation: ReturnType<typeof evaluatePrismBoard>) {
    const before = evaluatePrismBoard(this.board, previousRings);
    const previouslyLit = new Set([...before.receivers, ...before.iceReceivers].filter((receiver) => receiver.lit).map((receiver) => receiver.id));
    const newIce = evaluation.iceReceivers.filter((receiver) => receiver.lit && !previouslyLit.has(receiver.id));
    const newAuthorizations = evaluation.receivers.filter((receiver) => receiver.lit && !previouslyLit.has(receiver.id));
    this.receptorFeedback = { ids: new Set([...newIce, ...newAuthorizations].map((receiver) => receiver.id)), at: performance.now() };
    if (newIce.length) this.feedback.report("Hostile ICE receptor energized", "threat");
    else if (newAuthorizations.length) this.feedback.report("Authorization receptor energized", "success");
  }

  startTimer() {
    if (this.timer || !this.state.hasStarted || !this.startedAt) return;
    this.timer = window.setInterval(() => {
      if (!this.state.isRunning || !this.startedAt) return;
      const elapsedSeconds = ((performance.now() - this.startedAt) / 1000) + this.state.tracePenaltySeconds;
      this.state.traceProgress = clamp((elapsedSeconds / this.getTraceDuration()) * 100, 0, 100);
      this.syncDom();
      if (this.state.traceProgress >= 100) this.finish("failure", "Trace complete");
    }, 120);
  }

  stopTimer() {
    if (!this.timer) return;
    window.clearInterval(this.timer);
    this.timer = null;
  }

  syncDom() {
    const element = this.element?.[0] as HTMLElement | undefined;
    if (!element) return;
    this.feedback.sync(element, this.state, this.state.tracePenaltySeconds, this.resultMessage);
    this.publishLiveState();
  }

  async abort() {
    if (this.state.result) return;
    this.finish("failure", "Manual disconnect", { render: false });
    await this.close();
  }

  finish(result: "success" | "failure", message: string, { render = true } = {}) {
    if (this.state.result) return;
    this.state.isRunning = false;
    this.state.result = result;
    this.stopTimer();
    this.resultMessage = message;
    this.publishLiveState(true);
    const evaluation = evaluatePrismBoard(this.board, this.state.rings);
    const payload = {
      type: "prism-lock",
      result,
      message,
      quickOutcome: this.quickOutcome,

      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      moves: this.state.moves,
      litReceiverCount: evaluation.litReceiverCount,
      activeIceSlots: evaluation.activeIceSlots,
      tracePenaltySeconds: this.state.tracePenaltySeconds,
      traceProgress: this.state.traceProgress
    };
    reportHackResult(this, "Prism Lock", payload);
    // A window that is closing must not render again.
    if (render) void this.render(false);
  }

  serializeLiveState() {
    return {
      state: {
        ...this.state,
        rings: this.state.rings.map((ring) => ({ ...ring }))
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

  applyLiveState(snapshot: any) {
    if (!this.readOnly || !snapshot?.state) return;
    const previousSignature = JSON.stringify({ rings: this.state.rings, hasStarted: this.state.hasStarted, result: this.state.result });
    const previousRings = this.state.rings;
    const observedMove = this.state.hasStarted && snapshot.state.moves > this.state.moves;
    this.state = {
      ...snapshot.state,
      rings: (snapshot.state.rings ?? []).map((ring) => ({ ...ring }))
    };
    if (observedMove) this.reportReceptorChanges(previousRings, evaluatePrismBoard(this.board, this.state.rings));
    this.previousIceSlots = new Set(snapshot.previousIceSlots ?? []);
    this.resultMessage = snapshot.resultMessage || undefined;
    const nextSignature = JSON.stringify({ rings: this.state.rings, hasStarted: this.state.hasStarted, result: this.state.result });
    if (previousSignature !== nextSignature) this.render(false);
    else this.syncDom();
  }

  markLiveSessionEnded() {
    this.liveEnded = true;
    this.render(false);
  }

  publishLiveState(immediate = false) {
    if (this.readOnly) return;
    this.onLiveState?.(this.serializeLiveState(), { immediate });
  }
}
