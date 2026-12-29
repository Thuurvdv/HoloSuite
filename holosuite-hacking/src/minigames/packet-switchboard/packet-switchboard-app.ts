import { getDifficultyProfile } from "../../core/difficulty";
import { reportHackResult } from "../../core/hack-result";
import type { HackPresentation } from "../../ui/hack-presentation";
import { bindIntrusionWindow, IntrusionFeedback, intrusionHud, pulseIntrusionPart } from "../../ui/intrusion-hud";
import {
  cycleJunctionDirection,
  describeDirection,
  generatePacketSwitchboard,
  normalizeJunctionDirection,
  planPacketSpawn,
  tracePacketRoute
} from "./packet-switchboard-generator";
import { getLegacyApplicationBase } from "../../../../shared/src/application-base";

declare const foundry: any;
declare const game: any;
declare const ui: any;

const MODULE_ID = "holosuite-hacking";
const TEMPLATE_PATH = `modules/${MODULE_ID}/templates/packet-switchboard.html`;
const LegacyApplication = getLegacyApplicationBase();

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function traceBends(x1: number, x2: number) {
  const span = x2 - x1;
  return [x1 + span * .28, x1 + span * .72];
}

function createRunSeed(rollTotal: number, dc: number, profile: any) {
  const entropy = typeof globalThis.crypto?.randomUUID === "function"
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${rollTotal}:${dc}:${profile.profileId ?? profile.id}:switchboard:${entropy}`;
}

export class PacketSwitchboardApp extends LegacyApplication {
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
  nextSpawnAt: number | null;
  timer: ReturnType<typeof window.setInterval> | null;
  hoveredJunctionId: string | null;
  boundHoveredKeydown: (event: KeyboardEvent) => void;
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
    this.tuning = this.profile.packetSwitchboard ?? {};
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
    this.board = generatePacketSwitchboard(this.profile, this.seed);
    this.state = {
      hasStarted: false,
      isRunning: false,
      result: null,
      traceProgress: 0,
      tracePenaltySeconds: 0,
      delivered: 0,
      corrupted: 0,
      nextPacketIndex: 0,
      activePackets: []
    };
    this.startedAt = null;
    this.nextSpawnAt = null;
    this.timer = null;
    this.hoveredJunctionId = null;
    this.boundHoveredKeydown = (event) => this.handleHoveredJunctionKeydown(event);
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-packet-switchboard-app",
      title: "Packet Switchboard",
      classes: ["packet-switchboard-window", "holosuite-hacking-window"],
      popOut: true,
      resizable: true,
      width: 980,
      height: 760,
      template: TEMPLATE_PATH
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
      deliveryPercent: Math.round((this.state.delivered / this.board.deliveryGoal) * 100),
      nextPackets: this.getUpcomingPackets(),
      gridStyle: `--lane-count: ${this.board.laneCount}; --column-count: ${this.board.columnCount};`,
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: intrusionHud(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "All priority packets reached their ports." : "Trace completed before delivery.")
    };
  }

  activateListeners(html: any) {
    super.activateListeners(html);
    this.hoveredJunctionId = null;
    if (!this.readOnly) {
      html.find("[data-junction-id]").on("click", (event) => this.cycleJunction(event.currentTarget.dataset.junctionId));
      html.find("[data-junction-id]").on("mouseenter", (event) => this.setHoveredJunction(event.currentTarget.dataset.junctionId, event.currentTarget));
      html.find("[data-junction-id]").on("mouseleave", (event) => this.clearHoveredJunction(event.currentTarget.dataset.junctionId, event.currentTarget));
      html.find("[data-action='start']").on("click", () => this.startRun());
      html.find("[data-action='abort']").on("click", () => this.abort());
    }
    const root = html.find(".hh-intrusion")[0] ?? html[0];
    bindIntrusionWindow(root, this);
    this.presentation?.attach(root);
    window.removeEventListener("keydown", this.boundHoveredKeydown, true);
    // Capture valid junction shortcuts before Foundry handles the same arrows.
    if (!this.readOnly) window.addEventListener("keydown", this.boundHoveredKeydown, true);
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
    window.removeEventListener("keydown", this.boundHoveredKeydown, true);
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

  getUpcomingPackets() {
    const count = Math.max(0, Number(this.tuning.previewCount ?? this.board.previewCount) || 0);
    return this.board.packetPlan.slice(this.state.nextPacketIndex, this.state.nextPacketIndex + count);
  }

  getMaxActivePackets() {
    return clamp(Math.round(Number(this.tuning.maxActivePackets) || 2), 1, 6);
  }

  startRun() {
    if (this.readOnly) return;
    if (this.state.hasStarted || this.state.result) return;
    this.state.hasStarted = true;
    this.state.isRunning = true;
    this.startedAt = performance.now();
    this.nextSpawnAt = this.startedAt;
    this.render(false);
    this.publishLiveState(true);
  }

  setHoveredJunction(junctionId: string, element?: HTMLElement) {
    this.hoveredJunctionId = junctionId;
    element?.classList.add("is-keyboard-target");
  }

  clearHoveredJunction(junctionId: string, element?: HTMLElement) {
    element?.classList.remove("is-keyboard-target");
    if (this.hoveredJunctionId === junctionId) this.hoveredJunctionId = null;
  }

  handleHoveredJunctionKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    const focused = target?.closest<HTMLElement>("[data-junction-id]");
    if (focused && !this.element?.[0]?.contains(focused)) return;
    if (target?.closest("input, textarea, select, [contenteditable=true]")) return;
    const junctionId = this.hoveredJunctionId ?? focused?.dataset.junctionId;
    if (!junctionId) return;
    const directions: Record<string, number> = {
      ArrowUp: -1,
      ArrowRight: 0,
      ArrowDown: 1
    };
    if (!(event.key in directions)) return;
    event.preventDefault();
    event.stopPropagation();
    this.setJunctionDirection(junctionId, directions[event.key]);
  }

  cycleJunction(junctionId: string) {
    if (this.state.result) return;
    const junction = this.board.junctions.find((candidate) => candidate.id === junctionId);
    if (!junction) return;
    this.setJunctionDirection(junctionId, cycleJunctionDirection(junction.direction, junction.row, this.board.laneCount));
  }

  setJunctionDirection(junctionId: string, direction: number) {
    if (this.state.result) return;
    const junction = this.board.junctions.find((candidate) => candidate.id === junctionId);
    if (!junction) return;
    junction.direction = normalizeJunctionDirection(direction, junction.row, this.board.laneCount);
    junction.directionLabel = describeDirection(junction.direction);
    const element = this.element?.[0]?.querySelector(`[data-junction-id="${junction.id}"]`) as HTMLElement | null;
    if (element) {
      element.dataset.direction = junction.directionLabel;
      element.setAttribute("aria-label", `Junction lane ${junction.row + 1}, column ${junction.column + 1}: ${junction.directionLabel}`);
      element.setAttribute("title", `Route ${junction.directionLabel}. Click to change direction.`);
    }
    this.syncRoutePreview(true);
    this.publishLiveState(true);
  }

  startTimer() {
    if (this.timer || !this.state.hasStarted || !this.startedAt) return;
    this.timer = window.setInterval(() => this.tick(performance.now()), 80);
  }

  stopTimer() {
    if (!this.timer) return;
    window.clearInterval(this.timer);
    this.timer = null;
  }

  tick(now: number) {
    if (!this.state.isRunning || !this.startedAt || this.nextSpawnAt === null) return;
    const spawnIntervalMs = Math.max(350, Number(this.tuning.packetIntervalSeconds ?? 2) * 1000);
    const spawnPlan = planPacketSpawn(
      now,
      this.nextSpawnAt,
      spawnIntervalMs,
      this.state.activePackets.length,
      this.getMaxActivePackets()
    );
    this.nextSpawnAt = spawnPlan.nextSpawnAt;
    if (spawnPlan.shouldSpawn && this.state.isRunning) this.spawnPacket(now);

    const stepMs = Math.max(250, Number(this.tuning.packetStepSeconds ?? 0.8) * 1000);
    for (const packet of [...this.state.activePackets]) {
      while (this.state.isRunning && now >= packet.nextMoveAt) {
        this.advancePacket(packet);
        packet.nextMoveAt += stepMs;
        if (!this.state.activePackets.includes(packet)) break;
      }
    }

    const elapsedSeconds = ((now - this.startedAt) / 1000) + this.state.tracePenaltySeconds;
    this.state.traceProgress = clamp((elapsedSeconds / this.getTraceDuration()) * 100, 0, 100);
    this.syncDom();
    if (this.state.traceProgress >= 100) this.finish("failure", "Trace complete");
  }

  spawnPacket(now: number) {
    const source = this.board.packetPlan[this.state.nextPacketIndex % this.board.packetPlan.length];
    this.state.nextPacketIndex += 1;
    this.state.activePackets.push({
      ...source,
      runtimeId: `${source.id}-${this.state.nextPacketIndex}`,
      row: source.sourceRow,
      column: -1,
      nextMoveAt: now + Math.max(0, Number(this.tuning.entryHoldSeconds ?? 1.5) * 1000)
    });
    this.syncPreview();
  }

  advancePacket(packet: any) {
    if (packet.column < 0) {
      packet.column = 0;
      return;
    }

    const junction = this.board.junctions.find((candidate) => candidate.row === packet.row && candidate.column === packet.column);
    packet.row = clamp(packet.row + Number(junction?.direction ?? 0), 0, this.board.laneCount - 1);
    packet.column += 1;
    if (packet.column >= this.board.columnCount) this.resolvePacket(packet);
  }

  resolvePacket(packet: any) {
    this.state.activePackets = this.state.activePackets.filter((candidate) => candidate.runtimeId !== packet.runtimeId);
    if (packet.row === packet.targetRow) {
      this.state.delivered += 1;
      this.feedback.report("Packet delivered · " + packet.port, "success");
      this.pulseReceiver(packet.row, true);
      if (this.state.delivered >= this.board.deliveryGoal) this.finish("success", "Priority payload delivered");
      return;
    }

    this.state.corrupted += 1;
    const penalty = Math.max(0, Number(this.tuning.misroutePenaltySeconds ?? 5));
    this.state.tracePenaltySeconds += penalty;
    this.feedback.report("Packet corrupted · wrong output", "threat");
    this.pulseReceiver(packet.row, false);
    if (penalty > 0) ui.notifications?.warn?.(`Packet misrouted. Trace jumped by ${penalty}s.`);
  }

  pulseReceiver(row: number, delivered: boolean) {
    const root = this.element?.[0] as HTMLElement | undefined;
    const port = root?.querySelector("[data-output-row=\"" + row + "\"]");
    const color = delivered ? "var(--hh-success)" : "var(--hh-threat)";
    pulseIntrusionPart(port, [
      { boxShadow: "inset 0 0 0 2px " + color, transform: delivered ? "scale(1.05)" : "translateX(2px)" },
      { boxShadow: "inset 0 0 0 0 transparent", transform: "none" }
    ], 360);
    pulseIntrusionPart(root?.querySelector(delivered ? "[data-delivery-text]" : "[data-corrupted-text]"), [
      { color, opacity: .55 }, { opacity: 1 }
    ], 300);
  }

  syncPreview() {
    const preview = this.element?.[0]?.querySelector("[data-packet-preview]");
    if (!preview) return;
    preview.replaceChildren(...this.getUpcomingPackets().map((packet: any) => {
      const item = document.createElement("span");
      item.className = "packet-preview-chip";
      item.style.setProperty("--packet-color", packet.color);
      const symbol = document.createElement("i");
      symbol.className = "packet-symbol";
      symbol.dataset.packetKind = packet.colorId;
      symbol.setAttribute("aria-hidden", "true");
      const label = document.createElement("small");
      label.textContent = packet.label;
      item.append(symbol, packet.sourcePort + " → " + packet.port, label);
      return item;
    }));
    if (!preview.childElementCount) {
      const hidden = document.createElement("span");
      hidden.className = "packet-preview-hidden";
      hidden.textContent = "Encrypted";
      preview.appendChild(hidden);
    }
    this.syncRoutePreview();
  }

  syncRoutePreview(force = false) {
    const root = this.element?.[0] as HTMLElement | undefined;
    if (!root) return;
    const matrix = root.querySelector<HTMLElement>(".packet-switchboard-matrix");
    if (!matrix) return;
    const activePacket = this.state.activePackets[0] ?? null;
    const packet = activePacket ?? this.getUpcomingPackets()[0] ?? null;
    const signature = packet ? [packet.id, packet.runtimeId, packet.row, packet.column].join(":") : "empty";
    if (!force && matrix.dataset.route === signature) return;
    matrix.dataset.route = signature;
    root.querySelectorAll(".packet-junction.is-route-preview, .packet-junction.is-route-danger").forEach((element) => {
      element.classList.remove("is-route-preview", "is-route-danger");
    });
    root.querySelectorAll(".packet-switchboard-inputs .is-preview-source, .packet-switchboard-outputs .is-preview-target").forEach((element) => {
      element.classList.remove("is-preview-source", "is-preview-target");
    });

    if (!packet) {
      this.syncConnectionLines();
      return;
    }
    const startColumn = activePacket ? Math.max(0, Number(activePacket.column) || 0) : 0;
    const startRow = activePacket ? activePacket.row : packet.sourceRow;
    const route = tracePacketRoute(this.board, packet, startColumn, startRow);
    for (const junctionId of route.junctionIds) {
      const junction = root.querySelector(`[data-junction-id="${junctionId}"]`);
      junction?.classList.add("is-route-preview");
      if (!route.reachesTarget) junction?.classList.add("is-route-danger");
    }
    root.querySelector(`[data-input-row="${packet.sourceRow}"]`)?.classList.add("is-preview-source");
    root.querySelector(`[data-output-row="${packet.targetRow}"]`)?.classList.add("is-preview-target");
    this.syncConnectionLines();
  }

  syncConnectionLines() {
    const root = this.element?.[0] as HTMLElement | undefined;
    if (!root) return;
    const firstJunctionX = (0.5 / this.board.columnCount) * 100;
    for (const lane of this.board.lanes) {
      const inputLine = root.querySelector<SVGLineElement>(`[data-input-connection-row="${lane.row}"]`);
      if (!inputLine) continue;
      const y = ((lane.row + 0.5) / this.board.laneCount) * 100;
      inputLine.setAttribute("x1", "0");
      inputLine.setAttribute("y1", String(y));
      inputLine.setAttribute("x2", String(firstJunctionX));
      inputLine.setAttribute("y2", String(y));
      const sourceElement = root.querySelector(`[data-input-row="${lane.row}"]`);
      const firstRouteJunction = root.querySelector(".packet-junction.is-route-preview");
      const isFocusedSource = Boolean(sourceElement?.classList.contains("is-preview-source"));
      inputLine.classList.toggle("is-route-preview", isFocusedSource);
      inputLine.classList.toggle("is-route-danger", isFocusedSource && Boolean(firstRouteJunction?.classList.contains("is-route-danger")));
    }

    for (const junction of this.board.junctions) {
      const line = root.querySelector<SVGPathElement>(`[data-connection-id="${junction.id}"]`);
      if (!line) continue;
      const direction = normalizeJunctionDirection(junction.direction, junction.row, this.board.laneCount);
      const nextRow = clamp(junction.row + direction, 0, this.board.laneCount - 1);
      const x1 = ((junction.column + 0.5) / this.board.columnCount) * 100;
      const x2 = junction.column >= this.board.columnCount - 1
        ? 100
        : ((junction.column + 1.5) / this.board.columnCount) * 100;
      const y1 = ((junction.row + 0.5) / this.board.laneCount) * 100;
      const y2 = ((nextRow + 0.5) / this.board.laneCount) * 100;
      const [bendStart, bendEnd] = traceBends(x1, x2);
      line.setAttribute("d", "M" + x1 + " " + y1 + "H" + bendStart + "L" + bendEnd + " " + y2 + "H" + x2);
      const junctionElement = root.querySelector(`[data-junction-id="${junction.id}"]`);
      line.classList.toggle("is-route-preview", Boolean(junctionElement?.classList.contains("is-route-preview")));
      line.classList.toggle("is-route-danger", Boolean(junctionElement?.classList.contains("is-route-danger")));
    }
  }

  syncPackets() {
    const layer = this.element?.[0]?.querySelector("[data-packet-layer]") as HTMLElement | null;
    if (!layer) return;
    const liveIds = new Set(this.state.activePackets.map((packet) => packet.runtimeId));
    layer.querySelectorAll("[data-runtime-packet]").forEach((element) => {
      const packetElement = element as HTMLElement;
      if (!liveIds.has(packetElement.dataset.runtimePacket)) packetElement.remove();
    });

    for (const packet of this.state.activePackets) {
      let element = layer.querySelector(`[data-runtime-packet="${packet.runtimeId}"]`) as HTMLElement | null;
      if (!element) {
        element = document.createElement("div");
        element.className = "switchboard-packet";
        element.dataset.runtimePacket = packet.runtimeId;
        element.dataset.packetKind = packet.colorId;
        element.style.setProperty("--packet-color", packet.color);
        const symbol = document.createElement("i");
        symbol.className = "packet-symbol";
        symbol.dataset.packetKind = packet.colorId;
        symbol.setAttribute("aria-hidden", "true");
        element.append(symbol, String(packet.targetRow + 1));
        element.setAttribute("aria-label", packet.label + " packet to " + packet.port);
        element.title = `${packet.label} packet to ${packet.port}`;
        layer.appendChild(element);
      }
      const x = packet.column < 0 ? 0 : ((packet.column + 0.5) / this.board.columnCount) * 100;
      const y = ((packet.row + 0.5) / this.board.laneCount) * 100;
      const position = packet.row + ":" + packet.column;
      if (element.dataset.position === position) continue;
      const [previousRow, previousColumn] = (element.dataset.position ?? "").split(":").map(Number);
      const endX = clamp(x, 0, 100) + "%";
      const endY = y + "%";
      const startX = parseFloat(element.style.left);
      const startY = parseFloat(element.style.top);
      element.dataset.position = position;
      element.style.left = endX;
      element.style.top = endY;
      // Snap to the snapshot when an observer skipped a step.
      if (packet.column !== previousColumn + 1 || Math.abs(previousRow - packet.row) > 1) continue;
      const [bendStart, bendEnd] = traceBends(startX, x);
      const at = (routeX: number, routeY: number, offset: number) => ({
        translate: (routeX - x) + "cqw " + (routeY - y) + "cqh",
        offset
      });
      pulseIntrusionPart(element, [at(startX, startY, 0), at(bendStart, startY, .28),
        at(bendEnd, y, .72), at(x, y, 1)], 165 * this.profile.visualGlitchIntensity);
    }
  }

  syncDom() {
    const element = this.element?.[0] as HTMLElement | undefined;
    if (!element) return;
    this.feedback.sync(element, this.state, this.state.tracePenaltySeconds, this.resultMessage);
    const delivery = element.querySelector<HTMLElement>("[data-delivery-fill]");
    if (delivery) delivery.style.width = `${Math.min(100, (this.state.delivered / this.board.deliveryGoal) * 100)}%`;
    const values: Record<string, string> = {
      "[data-delivery-text]": `${this.state.delivered} / ${this.board.deliveryGoal}`,
      "[data-corrupted-text]": String(this.state.corrupted),
      "[data-packet-penalty]": this.state.tracePenaltySeconds + "s",
      "[data-active-text]": `${this.state.activePackets.length} / ${this.getMaxActivePackets()}`
    };
    for (const [selector, value] of Object.entries(values)) {
      const target = element.querySelector(selector);
      if (target) target.textContent = value;
    }
    this.syncPackets();
    this.syncRoutePreview();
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

    const payload = {
      type: "packet-switchboard",
      result,
      message,
      quickOutcome: this.quickOutcome,

      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      delivered: this.state.delivered,
      corrupted: this.state.corrupted,
      tracePenaltySeconds: this.state.tracePenaltySeconds,
      traceProgress: this.state.traceProgress
    };
    reportHackResult(this, "Packet Switchboard", payload);
    // A window that is closing must not render again.
    if (render) void this.render(false);
  }

  serializeLiveState() {
    return {
      state: {
        ...this.state,
        activePackets: this.state.activePackets.map((packet) => ({ ...packet }))
      },
      junctions: this.board.junctions.map((junction) => ({
        id: junction.id,
        direction: junction.direction,
        directionLabel: junction.directionLabel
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

  applyLiveState(snapshot: any) {
    if (!this.readOnly || !snapshot?.state) return;
    if (this.state.hasStarted) {
      if (snapshot.state.corrupted > this.state.corrupted) this.feedback.report("Packet corrupted · wrong output", "threat");
      else if (snapshot.state.delivered > this.state.delivered) this.feedback.report("Packet delivered", "success");
    }
    const previousSignature = JSON.stringify({
      hasStarted: this.state.hasStarted,
      junctions: this.board.junctions.map((junction) => [junction.id, junction.direction]),
      result: this.state.result
    });
    this.state = {
      ...snapshot.state,
      activePackets: (snapshot.state.activePackets ?? []).map((packet) => ({ ...packet }))
    };
    for (const junctionState of snapshot.junctions ?? []) {
      const junction = this.board.junctions.find((candidate) => candidate.id === junctionState.id);
      if (junction) Object.assign(junction, junctionState);
    }
    this.resultMessage = snapshot.resultMessage || undefined;
    const nextSignature = JSON.stringify({
      hasStarted: this.state.hasStarted,
      junctions: this.board.junctions.map((junction) => [junction.id, junction.direction]),
      result: this.state.result
    });
    if (previousSignature !== nextSignature) this.render(false);
    else {
      this.syncPreview();
      this.syncDom();
    }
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
