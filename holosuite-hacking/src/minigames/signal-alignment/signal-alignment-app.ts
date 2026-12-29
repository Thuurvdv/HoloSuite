import { getDifficultyProfile } from "../../core/difficulty";
import { reportHackResult } from "../../core/hack-result";
import type { HackPresentation } from "../../ui/hack-presentation";
import { bindIntrusionWindow, IntrusionFeedback, intrusionHud, pulseIntrusionPart } from "../../ui/intrusion-hud";
import { clampFrequency, generateSignalChannels } from "./signal-alignment-generator";
import { getLegacyApplicationBase } from "../../../../shared/src/application-base";

declare const foundry: any;
declare const game: any;
declare const ui: any;

const MODULE_ID = "holosuite-hacking";
const TEMPLATE_PATH = `modules/${MODULE_ID}/templates/signal-alignment.html`;
const LegacyApplication = getLegacyApplicationBase();

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function createRunSeed(rollTotal: number, dc: number, profile: any) {
  const entropy = typeof globalThis.crypto?.randomUUID === "function"
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${rollTotal}:${dc}:${profile.profileId ?? profile.id}:signal:${entropy}`;
}

export class SignalAlignmentApp extends LegacyApplication {
  quickOutcome: string | null;
  rollTotal: number | null;
  dc: number | null;
  profile: any;
  seed: string;
  onSuccess: any;
  onFailure: any;
  actorName: string;
  chatOnResult: boolean;
  channels: any[];
  state: any;
  startedAt: number | null;
  lastTickAt: number | null;
  timer: ReturnType<typeof window.setInterval> | null;
  wasAligned: boolean;
  resultMessage?: string;
  readOnly: boolean;
  liveSessionId: string;
  onLiveState: any;
  onLiveEnd: any;
  liveEnded: boolean;
  feedback = new IntrusionFeedback();
  presentation?: HackPresentation;

  constructor(options: any = {}) {
    super(options);
    this.quickOutcome = options.quickOutcome ?? null;
    this.rollTotal = this.quickOutcome ? null : Number(options.rollTotal ?? 15);
    this.dc = this.quickOutcome ? null : Number(options.dc ?? 15);
    this.profile = options.profile ? { ...options.profile } : getDifficultyProfile(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome });
    this.seed = options.seed ?? createRunSeed(this.rollTotal, this.dc, this.profile);
    this.onSuccess = typeof options.onSuccess === "function" ? options.onSuccess : null;
    this.onFailure = typeof options.onFailure === "function" ? options.onFailure : null;
    this.actorName = String(options.actorName ?? "Hacker");
    this.chatOnResult = options.chatOnResult !== false;
    this.readOnly = options.readOnly === true;
    this.liveSessionId = String(options.liveSessionId ?? "");
    this.onLiveState = typeof options.onLiveState === "function" ? options.onLiveState : null;
    this.onLiveEnd = typeof options.onLiveEnd === "function" ? options.onLiveEnd : null;
    this.liveEnded = false;
    this.channels = generateSignalChannels(this.profile, this.seed);
    this.state = {
      traceProgress: 0,
      mistakes: 0,
      lockProgress: 0,
      tracePenaltySeconds: 0,
      hasStarted: false,
      isRunning: false,
      result: null
    };
    this.startedAt = null;
    this.lastTickAt = null;
    this.timer = null;
    this.wasAligned = false;
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-signal-alignment-app",
      title: "Signal Alignment",
      classes: ["signal-alignment-window", "holosuite-hacking-window"],
      popOut: true,
      resizable: true,
      width: 840,
      height: 710,
      template: TEMPLATE_PATH
    });
  }

  getData() {
    const channels = this.channels.map((channel) => this.getChannelDisplay(channel));

    return {
      quickOutcome: this.quickOutcome,

      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      channels,
      state: this.state,
      lockPercent: Math.round(this.state.lockProgress * 100),
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: intrusionHud(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "Transmission Decrypted" : "Trace Complete")
    };
  }

  getChannelDisplay(channel: any) {
    const delta = Math.abs(channel.value - channel.target);
    const aligned = delta <= channel.tolerance;
    const targetVisible = this.isTargetVisible(channel);
    const bandStart = clamp(channel.target - channel.tolerance, 0, 100);
    const bandEnd = clamp(channel.target + channel.tolerance, 0, 100);
    return {
      id: channel.id,
      label: channel.label,
      value: channel.value,
      valueLabel: channel.value.toFixed(1),
      aligned,
      targetVisible,
      targetLabel: targetVisible ? String(channel.target) : "",
      deltaRevealLabel: targetVisible ? delta.toFixed(1) : "",
      targetStateLabel: aligned
        ? (this.state.lockProgress > 0 ? "Holding" : "Aligned")
        : (targetVisible ? "Signal found" : "Searching"),
      targetLeft: targetVisible ? channel.target : 0,
      toleranceLeft: targetVisible ? bandStart : 0,
      toleranceWidth: targetVisible ? bandEnd - bandStart : 0
    };
  }

  activateListeners(html: any) {
    super.activateListeners(html);
    if (!this.readOnly) {
      html.find("[data-channel-slider]").on("input", (event) => this.handleSlider(event.currentTarget));
      html.find("[data-action='start']").on("click", () => this.startRun());
      html.find("[data-action='abort']").on("click", () => this.abort());
    } else {
      html.find("[data-channel-slider]").prop("disabled", true);
    }
    const root = html.find(".hh-intrusion")[0] ?? html[0];
    bindIntrusionWindow(root, this);
    this.presentation?.attach(root);
    this.syncDom();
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

  startRun() {
    if (this.readOnly) return;
    if (this.state.hasStarted || this.state.result) return;
    this.state.hasStarted = true;
    this.state.isRunning = true;
    this.startedAt = performance.now();
    this.lastTickAt = this.startedAt;
    this.startTimer();
    this.render(false);
    this.publishLiveState(true);
  }

  handleSlider(slider: HTMLInputElement) {
    if (!this.state.hasStarted || !this.state.isRunning) return;
    const channel = this.channels.find((candidate) => candidate.id === slider.dataset.channelSlider);
    if (!channel) return;
    channel.value = clampFrequency(slider.value);
    this.checkDestabilization();
    this.syncDom();
  }

  areAllChannelsAligned() {
    return this.channels.every((channel) => Math.abs(channel.value - channel.target) <= channel.tolerance);
  }

  isTargetVisible(channel: any) {
    const delta = Math.abs(channel.value - channel.target);
    const revealRadius = Number(this.profile.targetRevealRadius ?? this.profile.signalAlignment?.targetRevealRadius ?? 100);
    if (revealRadius >= 100) return true;
    if (delta <= channel.tolerance) return true;
    return delta <= revealRadius;
  }

  updateAlignmentState(aligned = this.areAllChannelsAligned()) {
    if (this.wasAligned && !aligned) {
      this.recordTraceSpike();
    }
    this.wasAligned = aligned;
  }

  checkDestabilization() {
    this.updateAlignmentState();
  }

  recordTraceSpike() {
    const penalty = Math.max(0, Number(this.profile.destabilizationPenaltySeconds ?? 0));
    this.state.mistakes += 1;
    this.state.tracePenaltySeconds += penalty;
    if (penalty > 0) ui.notifications?.warn?.(`Signal destabilized. Trace jumped by ${penalty}s.`);
  }

  startTimer() {
    if (this.timer) return;
    if (!this.state.hasStarted || !this.startedAt || !this.lastTickAt) return;
    const multiplier = Number(game.settings.get(MODULE_ID, "traceDurationMultiplier") ?? 1) || 1;
    const traceDurationSeconds = Number(this.profile.signalAlignment?.traceDurationSeconds ?? this.profile.traceDurationSeconds ?? 60);
    const duration = Math.max(5, traceDurationSeconds * multiplier);
    this.timer = window.setInterval(() => {
      if (!this.state.hasStarted || !this.state.isRunning) return;
      const now = performance.now();
      const deltaSeconds = Math.min(0.5, (now - this.lastTickAt) / 1000);
      this.lastTickAt = now;

      this.applyDrift(deltaSeconds);
      const aligned = this.areAllChannelsAligned();
      this.state.lockProgress = aligned
        ? clamp(this.state.lockProgress + (deltaSeconds / this.profile.lockHoldSeconds), 0, 1)
        : 0;

      this.updateAlignmentState(aligned);

      const elapsedSeconds = ((now - this.startedAt) / 1000) + this.state.tracePenaltySeconds;
      this.state.traceProgress = clamp((elapsedSeconds / duration) * 100, 0, 100);
      this.syncDom();

      if (this.state.lockProgress >= 1) this.finish("success", "Transmission Decrypted");
      else if (this.state.traceProgress >= 100) this.finish("failure", "Trace Complete");
    }, 120);
  }

  applyDrift(deltaSeconds: number) {
    const driftSpeed = Number(this.profile.signalDriftSpeed ?? 0);
    if (driftSpeed <= 0) return;
    for (const channel of this.channels) {
      channel.value = clampFrequency(channel.value + channel.driftDirection * driftSpeed * deltaSeconds);
      if (channel.value <= 0 || channel.value >= 100) channel.driftDirection *= -1;
    }
  }

  stopTimer() {
    if (!this.timer) return;
    window.clearInterval(this.timer);
    this.timer = null;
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
    this.syncDom();
    this.publishLiveState(true);

    const payload = {
      type: "signal-alignment",
      result,
      message,
      quickOutcome: this.quickOutcome,

      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      mistakes: this.state.mistakes,
      tracePenaltySeconds: this.state.tracePenaltySeconds,
      traceProgress: this.state.traceProgress,
      lockProgress: this.state.lockProgress,
      channels: this.channels.map((channel) => ({ ...channel }))
    };
    reportHackResult(this, "Signal Alignment", payload);
    // A window that is closing must not render again.
    if (render) void this.render(false);
  }

  syncDom() {
    const element = this.element?.[0];
    if (!element) return;
    const mistakeText = element.querySelector("[data-mistake-text]");
    const lock = element.querySelector("[data-lock-fill]");
    const lockText = element.querySelector("[data-lock-text]");
    if (mistakeText) mistakeText.textContent = `${this.state.tracePenaltySeconds.toFixed(0)}s`;
    if (lock) lock.style.width = `${Math.round(this.state.lockProgress * 100)}%`;
    if (lockText) lockText.textContent = `${Math.round(this.state.lockProgress * 100)}%`;

    for (const channel of this.channels) {
      const row = element.querySelector(`[data-channel-row="${channel.id}"]`);
      if (!row) continue;
      const display = this.getChannelDisplay(channel);
      const wasAligned = row.classList.contains("is-aligned");
      const wasVisible = row.classList.contains("is-target-visible");
      if (this.state.isRunning && display.aligned && !wasAligned) {
        this.feedback.report(display.label + " synchronized", "success");
        pulseIntrusionPart(row.querySelector(".signal-sync-sweep"), [
          { opacity: 0, transform: "translateX(-100%)" },
          { opacity: .8, offset: .35 },
          { opacity: 0, transform: "translateX(100%)" }
        ], 480);
      } else if (this.state.isRunning && wasAligned && !display.aligned) {
        this.feedback.report(display.label + " lost alignment", "warning");
      } else if (this.state.isRunning && display.targetVisible && !wasVisible) {
        this.feedback.report(display.label + " carrier detected");
      }
      row.classList.toggle("is-aligned", display.aligned);
      row.classList.toggle("is-target-visible", display.targetVisible);
      row.querySelector("[data-channel-value]").textContent = display.valueLabel;
      row.querySelector("[data-channel-target]").textContent = display.targetLabel;
      row.querySelector("[data-channel-delta]").textContent = display.deltaRevealLabel;
      row.querySelector("[data-channel-details]").hidden = !display.targetVisible;
      row.querySelector("[data-channel-state]").textContent = display.targetStateLabel;
      const slider = row.querySelector("[data-channel-slider]");
      if (slider && document.activeElement !== slider) slider.value = channel.value;
      row.querySelector("[data-wave-fill]").style.left = display.value + "%";
      const band = row.querySelector("[data-channel-band]");
      band.style.left = display.toleranceLeft + "%";
      band.style.width = display.toleranceWidth + "%";
      row.querySelector("[data-channel-marker]").style.left = display.targetLeft + "%";
    }
    this.feedback.sync(element, this.state, this.state.tracePenaltySeconds, this.resultMessage);
    this.publishLiveState();
  }

  serializeLiveState() {
    return {
      state: { ...this.state },
      channels: this.channels.map((channel) => ({ ...channel })),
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

  applyLiveState(snapshot: any) {
    if (!this.readOnly || !snapshot?.state) return;
    const layoutChanged = this.state.hasStarted !== snapshot.state.hasStarted || this.state.result !== snapshot.state.result;
    this.state = { ...snapshot.state };
    this.channels = (snapshot.channels ?? []).map((channel) => ({ ...channel }));
    this.wasAligned = Boolean(snapshot.wasAligned);
    this.resultMessage = snapshot.resultMessage || undefined;
    if (layoutChanged) this.render(false);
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
