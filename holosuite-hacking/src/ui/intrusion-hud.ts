function traceDisplay(progress: number) {
  const value = Math.max(0, Math.min(100, progress));
  const percent = value >= 100 ? 100 : Math.min(99, Math.round(value));
  if (value >= 90) return { percent, fraction: value / 100, level: "critical", warning: "Critical trace" };
  if (value >= 75) return { percent, fraction: value / 100, level: "high", warning: "Trace rising" };
  return { percent, fraction: value / 100, level: value >= 50 ? "elevated" : "stable", warning: "" };
}

export function intrusionHud(state: { traceProgress: number; result: string | null }, message?: string) {
  const trace = traceDisplay(state.traceProgress);
  const success = state.result === "success";
  const traced = state.result === "failure" && /^trace complete$/i.test(message ?? "");
  return {
    ...trace,
    success,
    resultTitle: success ? "Access Granted" : traced ? "Trace Complete" : "Access Denied"
  };
}

export function syncTraceHud(root: HTMLElement, progress: number) {
  const trace = root.querySelector<HTMLElement>("[data-trace]");
  if (!trace) return;
  const { level, warning, percent, fraction } = traceDisplay(progress);
  const meter = trace.querySelector<HTMLElement>("[data-trace-meter]");
  const fill = trace.querySelector<HTMLElement>("[data-trace-fill]");
  if (fill) fill.style.transform = `scaleX(${fraction})`;
  if (meter && meter.getAttribute("aria-valuenow") !== String(percent)) {
    meter.style.setProperty("--trace-position", percent + "%");
    meter.setAttribute("aria-valuenow", String(percent));
    trace.querySelector("[data-trace-text]").textContent = `${percent}%`;
  }
  if (trace.dataset.level !== level) {
    trace.dataset.level = level;
    trace.querySelector("[data-trace-warning]").textContent = warning;
  }
}

export function bindIntrusionWindow(root: HTMLElement, app: {
  close(): void;
  setPosition?(position: { left: number; top: number }): void;
}) {
  root.querySelectorAll<HTMLButtonElement>("[data-action=close]").forEach((button) => {
    button.addEventListener("click", () => app.close());
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) button.click();
    });
  });

  const handle = root.querySelector<HTMLElement>("[data-window-drag]");
  const windowElement = root.closest(":is(.app, .application, .window-app).holosuite-hacking-window");
  if (!handle || !windowElement || typeof app.setPosition !== "function") return;

  let drag: { pointerId: number; x: number; y: number; left: number; top: number } | null = null;
  handle.addEventListener("pointerdown", (event) => {
    if (drag || !event.isPrimary || event.button !== 0 || (event.target as Element).closest("button")) return;
    const { left, top } = windowElement.getBoundingClientRect();
    drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left, top };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    app.setPosition({ left: drag.left + event.clientX - drag.x, top: drag.top + event.clientY - drag.y });
  });
  handle.addEventListener("lostpointercapture", () => { drag = null; });
}

type DiagnosticTone = "neutral" | "success" | "warning" | "threat";
type FeedbackState = { hasStarted: boolean; result: string | null; traceProgress: number };

/** Hears every reported event and trace change, for sound. */
export interface FeedbackListener {
  report(tone: DiagnosticTone): void;
  sync(state: FeedbackState): void;
}

export class IntrusionFeedback {
  private entry: { message: string; tone: DiagnosticTone; time: number } | null = null;
  private penalty: number | null = null;
  listener: FeedbackListener | null = null;

  /** Lets the next report through even if one was shown a moment ago. */
  clear() { this.entry = null; }

  report(message: string, tone: DiagnosticTone = "neutral", now = performance.now()) {
    if (this.entry && now - this.entry.time < 650) {
      const urgent = tone === "threat" || tone === "warning";
      const sameSeverity = this.entry.tone === "threat" || this.entry.tone === "warning";
      if (!urgent || sameSeverity) return;
    }
    this.entry = { message, tone, time: now };
    this.listener?.report(tone);
  }

  readout(state: { hasStarted: boolean; result: string | null }, resultMessage?: string) {
    if (state.result) {
      return { message: intrusionHud({ ...state, traceProgress: 0 }, resultMessage).resultTitle, tone: state.result === "success" ? "success" : "threat" };
    }
    if (!state.hasStarted) return { message: "Awaiting connection", tone: "neutral" };
    return this.entry ?? { message: "Unauthorized session established", tone: "neutral" };
  }

  sync(root: HTMLElement, state: FeedbackState,
    penalty: number, resultMessage?: string) {
    syncTraceHud(root, state.traceProgress);
    this.listener?.sync(state);
    if (this.penalty !== null && penalty > this.penalty) {
      if (!this.entry || performance.now() - this.entry.time > 650) this.report("Trace penalty applied", "warning");
      pulseIntrusionPart(root.querySelector(".hh-trace-sweep"), [
        { opacity: 0, transform: "translateX(-105%)" },
        { opacity: .8, offset: .24 },
        { opacity: 0, transform: "translateX(105%)" }
      ], 460);
    }
    this.penalty = penalty;
    const display = root.querySelector<HTMLElement>("[data-diagnostic]");
    const { message, tone } = this.readout(state, resultMessage);
    if (display && display.textContent !== message) {
      display.dataset.tone = tone;
      display.textContent = message;
    }
  }
}

export function pulseIntrusionPart(element: Element | null | undefined, keyframes: Keyframe[], duration: number) {
  if (!element || element.closest(".has-reduced-effects") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.getAnimations().forEach((animation) => animation.cancel());
  element.animate(keyframes, { duration, easing: "ease-out" });
}
