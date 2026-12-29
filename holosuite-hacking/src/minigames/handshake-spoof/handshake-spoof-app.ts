import { DIFFICULTY_PROFILES, getDifficultyProfile } from "../../core/difficulty";
import { reportHackResult } from "../../core/hack-result";
import type { HackPresentation } from "../../ui/hack-presentation";
import { bindIntrusionWindow, IntrusionFeedback, intrusionHud } from "../../ui/intrusion-hud";
import { getLegacyApplicationBase } from "../../../../shared/src/application-base";
import {
  createCode, knownMarks, markGuess, normalizeBadgeTuning, SYMBOLS,
  type BadgeTuning, type Guess, type Mark
} from "./badge-code";

declare const foundry: any;

const LegacyApplication = getLegacyApplicationBase();
const TITLE = "Handshake Spoof";
const ID = "handshake-spoof";
/** How long the last answer stays on screen before the result covers it. */
const LAST_SCAN_MS = 1300;
const MARKS: Record<Mark, { icon: string; label: string }> = {
  exact: { icon: "fa-check", label: "right spot" },
  misplaced: { icon: "fa-arrows-left-right", label: "wrong spot" },
  absent: { icon: "fa-xmark", label: "not in the code" }
};

interface BadgeState {
  hasStarted: boolean;
  isRunning: boolean;
  result: "success" | "failure" | null;
  traceProgress: number;
  guesses: Guess[];
  draft: (number | null)[];
  /** Kept out of the live view until the hack is over. */
  code: number[] | null;
}

export class HandshakeSpoofApp extends LegacyApplication {
  readonly quickOutcome: string | null;
  readonly rollTotal: number | null;
  readonly dc: number | null;
  readonly profile: any;
  readonly tuning: BadgeTuning;
  readonly readOnly: boolean;
  readonly actorName: string;
  readonly chatOnResult: boolean;
  onSuccess: any;
  onFailure: any;
  state: BadgeState;
  resultMessage?: string;
  private readonly onLiveState: any;
  private readonly onLiveEnd: any;
  private readonly code: number[];
  liveEnded = false;
  readonly feedback = new IntrusionFeedback();
  presentation?: HackPresentation;
  private scanning = false;
  private resultTimer: ReturnType<typeof window.setTimeout> | null = null;
  private focusAfterRender: string | null = null;

  constructor(options: any = {}) {
    super(options);
    this.quickOutcome = options.quickOutcome ?? null;
    this.rollTotal = this.quickOutcome ? null : Number(options.rollTotal ?? 15);
    this.dc = this.quickOutcome ? null : Number(options.dc ?? 15);
    this.profile = options.profile ? { ...options.profile } : getDifficultyProfile(this.rollTotal, this.dc, null, { quickOutcome: this.quickOutcome });
    this.tuning = normalizeBadgeTuning(this.profile.handshakeSpoof, DIFFICULTY_PROFILES[this.profile.profileId]?.handshakeSpoof);
    this.readOnly = options.readOnly === true;
    this.actorName = String(options.actorName ?? "Hacker");
    this.chatOnResult = options.chatOnResult !== false;
    this.onSuccess = typeof options.onSuccess === "function" ? options.onSuccess : null;
    this.onFailure = typeof options.onFailure === "function" ? options.onFailure : null;
    this.onLiveState = typeof options.onLiveState === "function" ? options.onLiveState : null;
    this.onLiveEnd = typeof options.onLiveEnd === "function" ? options.onLiveEnd : null;
    this.code = createCode(this.tuning);
    this.state = {
      hasStarted: false, isRunning: false, result: null, traceProgress: 0,
      guesses: [], draft: [], code: null
    };
    this.state.draft = this.nextDraft();
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-handshake-spoof-app",
      title: TITLE,
      classes: ["handshake-spoof-window", "holosuite-hacking-window"],
      popOut: true,
      resizable: true,
      width: 820,
      height: 740,
      template: "modules/holosuite-hacking/templates/handshake-spoof.html"
    });
  }

  getData() {
    const { guesses, draft, hasStarted, result, code } = this.state;
    const { codeLength, symbolCount, tries } = this.tuning;
    // The window shows the last scan first, then the result.
    const visible = { ...this.state, result: this.scanning ? null : result };
    const known = knownMarks(guesses);
    const canPlay = !this.readOnly && this.state.isRunning;
    const latest = guesses[guesses.length - 1];
    return {
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      state: visible,
      codeLength,
      triesLeft: tries - guesses.length,
      hasFreeSymbols: this.tuning.freeSymbols > 0,
      answers: Array.from({ length: tries }, (_, index) => {
        const guess = guesses[index];
        return {
          number: index + 1,
          isLatest: this.scanning && guess === latest && Boolean(guess),
          cells: Array.from({ length: codeLength }, (_cell, slot) => guess
            ? { ...SYMBOLS[guess.symbols[slot]], mark: guess.marks[slot], slot, ...MARKS[guess.marks[slot]] }
            : { mark: "empty", slot })
        };
      }),
      badge: draft.map((symbol, slot) => ({
        slot, number: slot + 1, isFree: slot < this.tuning.freeSymbols,
        canClear: canPlay && symbol !== null && slot >= this.tuning.freeSymbols,
        isNext: canPlay && slot === draft.indexOf(null),
        ...(symbol === null ? { name: "Empty", path: "" } : SYMBOLS[symbol])
      })),
      isScanning: this.scanning,
      reader: !this.scanning ? "idle" : latest?.marks.every((mark) => mark === "exact") ? "accepted" : "rejected",
      keys: SYMBOLS.slice(0, symbolCount).map((symbol, id) => {
        const mark = known.get(id);
        return { ...symbol, id, mark: mark ?? "unknown", markLabel: mark ? MARKS[mark].label : "",
          disabled: !canPlay || draft.includes(id) };
      }),
      canPlay,
      badgeReady: canPlay && !draft.includes(null),
      showControls: !this.readOnly,
      isStandby: !hasStarted,
      diagnostic: this.feedback.readout(visible, this.resultMessage),
      hud: intrusionHud(visible, this.resultMessage),
      resultDetail: result === "success"
        ? `The reader accepted your badge on try ${guesses.length}.`
        : code ? `The code was ${code.map((symbol) => SYMBOLS[symbol].name).join(", ")}.` : "The reader locked you out."
    };
  }

  activateListeners(html: any) {
    super.activateListeners(html);
    const root = (html.find(".hh-intrusion")[0] ?? html[0]) as HTMLElement;
    if (!this.readOnly) {
      root.addEventListener("click", (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>("button[data-action]");
        if (button && !button.disabled) this.handleAction(button.dataset);
      });
      root.addEventListener("keydown", (event) => this.handleKey(event));
    }
    bindIntrusionWindow(root, this);
    this.presentation?.attach(root);
    this.feedback.sync(root, this.state, 0, this.scanning ? undefined : this.resultMessage);
    const focus = this.focusAfterRender;
    this.focusAfterRender = null;
    if (focus && [document.body, null].includes(document.activeElement as any)) {
      const target = root.querySelector<HTMLElement>(`${focus}:not(:disabled)`)
        ?? root.querySelector<HTMLElement>(".handshake-key:not(:disabled), .hh-result-close");
      target?.focus({ preventScroll: true });
    }
  }

  private handleAction({ action, symbol, slot }: DOMStringMap) {
    if (action === "start") this.startRun();
    else if (action === "abort") void this.abort();
    else if (action === "pick") this.pickSymbol(Number(symbol));
    else if (action === "clear") this.clearSlot(Number(slot));
    else if (action === "present") this.presentBadge();
  }

  /** Number keys pick a symbol, Backspace takes one back. Enter works on the focused button. */
  private handleKey(event: KeyboardEvent) {
    if (!this.state.isRunning || event.altKey || event.ctrlKey || event.metaKey) return;
    const digit = /^[0-9]$/.test(event.key) ? (Number(event.key) + 9) % 10 : -1;
    if (digit < 0 && event.key !== "Backspace") return;
    // Foundry would otherwise run the macro on that hotbar key.
    event.preventDefault();
    event.stopPropagation();
    if (digit >= 0) this.pickSymbol(digit);
    else {
      const filled = this.state.draft.map((entry, slot) => entry === null ? -1 : slot);
      this.clearSlot(Math.max(...filled));
    }
  }

  startRun() {
    if (this.readOnly || this.state.hasStarted) return;
    this.state.hasStarted = this.state.isRunning = true;
    this.update(".handshake-key");
  }

  pickSymbol(symbol: number) {
    const { draft, isRunning } = this.state;
    const slot = draft.indexOf(null);
    if (this.readOnly || !isRunning || slot < 0 || draft.includes(symbol)) return;
    if (!Number.isInteger(symbol) || symbol < 0 || symbol >= this.tuning.symbolCount) return;
    draft[slot] = symbol;
    this.scanning = false;
    this.update(draft.includes(null) ? ".handshake-key" : "[data-action=present]");
  }

  clearSlot(slot: number) {
    const { draft, isRunning } = this.state;
    if (this.readOnly || !isRunning || !(slot >= this.tuning.freeSymbols) || (draft[slot] ?? null) === null) return;
    draft[slot] = null;
    this.scanning = false;
    this.update(".handshake-key");
  }

  presentBadge() {
    const { draft, guesses, isRunning } = this.state;
    if (this.readOnly || !isRunning || draft.includes(null)) return;
    const symbols = draft as number[];
    const marks = markGuess(this.code, symbols);
    guesses.push({ symbols: [...symbols], marks });
    const accepted = marks.every((mark) => mark === "exact");
    const wrong = guesses.length - (accepted ? 1 : 0);
    this.state.traceProgress = (wrong / this.tuning.tries) * 100;
    this.reportScan(marks);
    this.scanning = true;
    if (accepted) this.finish("success", "Badge accepted");
    else if (guesses.length >= this.tuning.tries) this.finish("failure", "Trace complete");
    else {
      this.state.draft = this.nextDraft();
      this.update(".handshake-key");
    }
  }

  /** Free symbols and everything already in the right spot stay on the badge. */
  private nextDraft() {
    const latest = this.state.guesses[this.state.guesses.length - 1];
    return Array.from({ length: this.tuning.codeLength }, (_, slot) => {
      if (slot < this.tuning.freeSymbols) return this.code[slot];
      return latest?.marks[slot] === "exact" ? latest.symbols[slot] : null;
    });
  }

  private reportScan(marks: Mark[]) {
    const count = (mark: Mark) => marks.filter((entry) => entry === mark).length;
    this.feedback.clear();
    if (count("exact") === marks.length) this.feedback.report("Badge accepted", "success");
    else this.feedback.report(`Badge rejected: ${count("exact")} right spot, ${count("misplaced")} wrong spot`, "warning");
  }

  async abort() {
    if (this.state.result) return;
    this.finish("failure", "Manual disconnect", { render: false });
    await this.close();
  }

  finish(result: "success" | "failure", message: string, { render = true } = {}) {
    if (this.readOnly || this.state.result) return;
    Object.assign(this.state, { isRunning: false, result, code: [...this.code] });
    this.resultMessage = message;
    this.publishLiveState();
    reportHackResult(this, TITLE, {
      type: ID,
      result,
      message,
      quickOutcome: this.quickOutcome,
      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      attempts: this.state.guesses.length,
      traceProgress: this.state.traceProgress
    });
    if (render) this.showResult();
  }

  private showResult() {
    this.focusAfterRender = ".hh-result-close";
    void this.render(false);
    if (!this.scanning) return;
    this.resultTimer = window.setTimeout(() => {
      this.resultTimer = null;
      this.scanning = false;
      this.focusAfterRender = ".hh-result-close";
      void this.render(false);
    }, LAST_SCAN_MS);
  }

  async close(options: any = {}) {
    if (!this.readOnly && this.state.isRunning) this.finish("failure", "Connection dropped", { render: false });
    if (this.resultTimer) window.clearTimeout(this.resultTimer);
    this.resultTimer = null;
    if (!this.readOnly && !this.liveEnded) {
      this.liveEnded = true;
      this.onLiveEnd?.(this.serializeLiveState());
    }
    return super.close(options);
  }

  private update(focus: string) {
    this.focusAfterRender = focus;
    void this.render(false);
    this.publishLiveState();
  }

  serializeLiveState() {
    return {
      state: {
        ...this.state,
        draft: [...this.state.draft],
        guesses: this.state.guesses.map(({ symbols, marks }) => ({ symbols: [...symbols], marks: [...marks] }))
      },
      resultMessage: this.resultMessage ?? ""
    };
  }

  getLiveSessionData() {
    return {
      type: ID,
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

  applyLiveState(snapshot: any) {
    if (!this.readOnly || !Array.isArray(snapshot?.state?.guesses)) return;
    const next = this.serializeLiveState();
    if (JSON.stringify(next) === JSON.stringify({ state: snapshot.state, resultMessage: snapshot.resultMessage ?? "" })) return;
    const latest = snapshot.state.guesses[snapshot.state.guesses.length - 1];
    const scanned = this.state.hasStarted && snapshot.state.guesses.length > this.state.guesses.length;
    const finishing = this.resultTimer !== null;
    this.state = structuredClone(snapshot.state);
    this.resultMessage = snapshot.resultMessage || undefined;
    if (scanned) this.reportScan(latest.marks);
    if (!finishing) this.scanning = scanned;
    if (scanned && this.state.result) this.showResult();
    else void this.render(false);
  }

  markLiveSessionEnded() {
    this.liveEnded = true;
    void this.render(false);
  }

  private publishLiveState() {
    if (!this.readOnly) this.onLiveState?.(this.serializeLiveState(), { immediate: true });
  }
}
