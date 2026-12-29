import { getDifficultyProfile } from "../../core/difficulty";
import { reportHackResult } from "../../core/hack-result";
import type { HackPresentation } from "../../ui/hack-presentation";
import { bindIntrusionWindow, IntrusionFeedback, intrusionHud } from "../../ui/intrusion-hud";
import { edgeKey, generateIntrusionGraph } from "./node-intrusion-generator";
import { getLegacyApplicationBase } from "../../../../shared/src/application-base";

declare const foundry: any;
declare const game: any;
declare const ui: any;

const MODULE_ID = "holosuite-hacking";
const TEMPLATE_PATH = `modules/${MODULE_ID}/templates/node-intrusion.html`;
const LegacyApplication = getLegacyApplicationBase();
const NODE_ICONS = {
  start: "fa-terminal", target: "fa-bullseye", normal: "fa-grip", firewall: "fa-shield-halved", decoy: "fa-diamond"
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function nodeTypeLabel(type: string) {
  if (type === "start") return "entry";
  if (type === "target") return "target";
  if (type === "firewall") return "firewall";
  if (type === "decoy") return "decoy";
  return "relay";
}

function createRunSeed(rollTotal: number, dc: number, profile: any) {
  const cryptoApi = globalThis.crypto;
  const entropy = typeof cryptoApi?.randomUUID === "function"
    ? cryptoApi.randomUUID()
    : `${Date.now()}:${performance.now()}:${Math.random()}`;
  return `${rollTotal}:${dc}:${profile.profileId ?? profile.id}:${entropy}`;
}

export class NodeIntrusionApp extends LegacyApplication {
  quickOutcome: string | null;
  rollTotal: number | null;
  dc: number | null;
  profile: any;
  seed: string;
  onSuccess: any;
  onFailure: any;
  actorName: string;
  chatOnResult: boolean;
  graph: any;
  state: any;
  startedAt: number | null;
  timer: ReturnType<typeof window.setInterval> | null;
  claimTimer: ReturnType<typeof window.setTimeout> | null;
  resultMessage?: string;
  readOnly: boolean;
  liveSessionId: string;
  onLiveState: any;
  onLiveEnd: any;
  liveEnded: boolean;
  feedback = new IntrusionFeedback();
  presentation?: HackPresentation;
  recentClaim: { id: string; feedback: "captured" | "hazard"; at: number } | null = null;
  focusRouteAfterClaim = false;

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
    this.graph = generateIntrusionGraph(this.profile, this.seed);
    this.state = {
      currentNodeId: this.graph.startNodeId,
      visitedNodeIds: new Set([this.graph.startNodeId]),
      traversedEdgeIds: new Set(),
      blockedEdgeIds: new Map(),
      deadNodeIds: new Set(),
      movement: null,
      claimingNodeId: null,
      mistakes: 0,
      traceProgress: 0,
      tracePenaltyProgress: 0,
      hasStarted: false,
      isRunning: false,
      result: null
    };
    this.startedAt = null;
    this.timer = null;
    this.claimTimer = null;
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "holosuite-node-intrusion-app",
      title: "Node Intrusion",
      classes: ["node-intrusion-window", "holosuite-hacking-window"],
      popOut: true,
      resizable: true,
      width: 980,
      height: 760,
      template: TEMPLATE_PATH
    });
  }

  getData() {
    const currentNode = this.getCurrentNode();
    const currentConnections = currentNode.connected;
    const radarEnabled = Boolean(this.profile.radarEnabled ?? this.profile.nodeIntrusion?.radarEnabled ?? Number(this.profile.radarRange ?? this.profile.nodeIntrusion?.radarRange) > 0);
    const nodes = this.graph.nodes.map((node, index) => {
      const isCurrent = node.id === this.state.currentNodeId;
      const isVisited = this.state.visitedNodeIds.has(node.id);
      const isClaiming = node.id === this.state.claimingNodeId;
      const isTargetVisible = node.type === "target" && (isVisited || this.profile.showTarget);
      const isTypeVisible = node.type !== "target" && (this.profile.hintsEnabled || node.revealed || isVisited || node.type === "start");
      const visualType = isTargetVisible || isTypeVisible ? node.type : "normal";
      const displayType = isTargetVisible || isTypeVisible ? nodeTypeLabel(node.type) : "unknown";
      const radarVisible = radarEnabled && (isCurrent || isVisited || currentConnections.includes(node.id));
      const adjacentDanger = radarVisible && node.type !== "start" && node.type !== "target"
        ? this.countAdjacentBadNodes(node.id)
        : 0;
      const dangerSignal = clamp(adjacentDanger, 0, 2);

      return {
        id: node.id,
        x: node.x,
        y: node.y,
        visualType,
        icon: NODE_ICONS[visualType] ?? NODE_ICONS.normal,
        feedback: this.recentClaim?.id === node.id && performance.now() - this.recentClaim.at < 420 ? this.recentClaim.feedback : "",
        isCurrent,
        isVisited,
        isClaiming,
        canMove: currentConnections.includes(node.id)
          && !this.state.claimingNodeId
          && !this.state.blockedEdgeIds.has(edgeKey(currentNode.id, node.id))
          && !this.state.deadNodeIds.has(node.id),
        dangerSignal,
        displayType,
        displayNumber: index + 1,
        displayCode: (index + 1).toString(16).toUpperCase().padStart(2, "0")
      };
    });

    return {
      quickOutcome: this.quickOutcome,

      rollTotal: this.rollTotal,
      dc: this.dc,
      isReadOnly: this.readOnly,
      isLiveEnded: this.liveEnded,
      profile: this.profile,
      radarEnabled,
      nodes,
      edges: this.graph.edges.map((edge) => {
        const from = nodes.find((node) => node.id === edge.from);
        const to = nodes.find((node) => node.id === edge.to);
        const blockedType = this.state.blockedEdgeIds.get(edgeKey(edge.from, edge.to));
        const openEndpoint = from.isCurrent && to.canMove ? to : to.isCurrent && from.canMove ? from : null;
        return {
          ...edge,
          from,
          to,
          isVisitedPath: this.state.traversedEdgeIds.has(edgeKey(edge.from, edge.to)),
          isAvailable: Boolean(openEndpoint),
          openEndpointId: openEndpoint?.id,
          isFirewallPath: blockedType === "firewall",
          isDecoyPath: blockedType === "decoy"
        };
      }),
      movement: this.state.claimingNodeId ? this.state.movement : null,
      currentNode: {
        id: currentNode.id,
        label: nodeTypeLabel(currentNode.type),
        availableRoutes: nodes.filter((node) => node.canMove).length
      },
      state: {
        ...this.state,
        visitedNodeIds: [...this.state.visitedNodeIds],
        traversedEdgeIds: [...this.state.traversedEdgeIds],
        blockedEdgeIds: [...this.state.blockedEdgeIds],
        deadNodeIds: [...this.state.deadNodeIds]
      },
      diagnostic: this.feedback.readout(this.state, this.resultMessage),
      hud: intrusionHud(this.state, this.resultMessage),
      resultDetail: this.resultMessage ?? (this.state.result === "success" ? "Target node breached." : "Trace or countermeasures completed.")
    };
  }

  activateListeners(html: any) {
    super.activateListeners(html);
    if (!this.readOnly) {
      html.find("[data-node-id]").on("click", (event) => this.handleNodeClick(event.currentTarget.dataset.nodeId));
      html.find(".node-intrusion-node.can-move:not(:disabled)").on("pointerenter pointerleave focusin focusout", (event) => {
        const node = event.currentTarget as HTMLElement;
        const route = html.find("[data-open-endpoint]").get().find((line: SVGElement) => line.dataset.openEndpoint === node.dataset.nodeId);
        route?.classList.toggle("is-inspected", node.matches(":hover, :focus-visible"));
      });
      html.find("[data-action='start']").on("click", () => this.startRun());
      html.find("[data-action='abort']").on("click", () => this.abort());
    }
    const root = html.find(".hh-intrusion")[0] ?? html[0];
    bindIntrusionWindow(root, this);
    this.presentation?.attach(root);
    this.syncDom();
    if (this.focusRouteAfterClaim && !this.state.claimingNodeId) {
      this.focusRouteAfterClaim = false;
      if (document.activeElement === document.body) {
        html.find(".node-intrusion-node.can-move:not(:disabled), .hh-result-close").first().trigger("focus");
      }
    }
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
    if (this.claimTimer) window.clearTimeout(this.claimTimer);
    this.claimTimer = null;
    if (!this.readOnly && !this.liveEnded) {
      this.liveEnded = true;
      this.onLiveEnd?.(finalState);
    }
    return super.close(options);
  }

  getCurrentNode() {
    return this.graph.nodes.find((node) => node.id === this.state.currentNodeId) ?? this.graph.nodes[0];
  }

  getTraceDuration() {
    const multiplier = Number(game.settings.get(MODULE_ID, "traceDurationMultiplier") ?? 1) || 1;
    const traceDurationSeconds = Number(this.profile.nodeIntrusion?.traceDurationSeconds ?? this.profile.traceDurationSeconds ?? 60);
    return Math.max(5, traceDurationSeconds * multiplier);
  }

  countAdjacentBadNodes(nodeId: string) {
    const node = this.graph.nodes.find((candidate) => candidate.id === nodeId);
    if (!node) return 0;
    return node.connected.reduce((danger, connectedId) => {
      const connected = this.graph.nodes.find((candidate) => candidate.id === connectedId);
      return connected?.type === "firewall" || connected?.type === "decoy" ? danger + 1 : danger;
    }, 0);
  }

  firewallsArePassable() {
    return Boolean(this.profile.allowFirewallOnMainPath ?? this.profile.allowMainPathFirewalls ?? this.profile.nodeIntrusion?.allowFirewallOnMainPath);
  }

  startRun() {
    if (this.readOnly) return;
    if (this.state.hasStarted || this.state.result) return;
    this.state.hasStarted = true;
    this.state.isRunning = true;
    this.startedAt = performance.now();
    this.startTimer();
    this.render(false);
    this.publishLiveState(true);
  }

  handleNodeClick(nodeId: string) {
    if (!this.state.hasStarted || !this.state.isRunning) return;
    if (this.state.claimingNodeId) return;
    const current = this.getCurrentNode();
    const node = this.graph.nodes.find((candidate) => candidate.id === nodeId);
    if (!node) return;

    if (!current.connected.includes(nodeId)) return;

    const routeKey = edgeKey(current.id, node.id);
    if (this.state.blockedEdgeIds.has(routeKey) || this.state.deadNodeIds.has(nodeId)) return;

    this.focusRouteAfterClaim = (document.activeElement as HTMLElement)?.dataset.nodeId === nodeId;
    this.state.movement = {
      fromX: current.x,
      fromY: current.y,
      toX: node.x,
      toY: node.y,
      path: `M ${current.x} ${current.y} L ${node.x} ${node.y}`
    };
    this.state.claimingNodeId = nodeId;
    this.render(false);
    this.publishLiveState(true);

    const baseClaimSeconds = Math.max(0.1, Number(this.profile.claimDurationSeconds ?? this.profile.nodeIntrusion?.claimDurationSeconds) || 0.5);
    const firewallMultiplier = Math.max(1, Number(this.profile.firewallClaimMultiplier ?? this.profile.nodeIntrusion?.firewallClaimMultiplier) || 1);
    const claimSeconds = node.type === "firewall" ? baseClaimSeconds * firewallMultiplier : baseClaimSeconds;
    this.claimTimer = window.setTimeout(() => {
      this.claimTimer = null;
      this.completeNodeClaim(current.id, nodeId);
    }, claimSeconds * 1000);
  }

  completeNodeClaim(fromNodeId: string, nodeId: string) {
    if (!this.state.hasStarted || !this.state.isRunning) return;
    const current = this.graph.nodes.find((candidate) => candidate.id === fromNodeId);
    const node = this.graph.nodes.find((candidate) => candidate.id === nodeId);
    if (!current || !node) return;

    const routeKey = edgeKey(current.id, nodeId);
    this.state.claimingNodeId = null;
    this.state.visitedNodeIds.add(nodeId);
    this.state.traversedEdgeIds.add(routeKey);
    node.visited = true;
    node.revealed = true;
    this.reportClaim(node);

    if (node.type === "firewall") {
      this.state.mistakes += 1;
      const penalty = Number(this.profile.firewallPenaltySeconds ?? this.profile.nodeIntrusion?.firewallPenaltySeconds) || 6;
      this.addTracePenalty(penalty);
      ui.notifications?.warn?.(`Firewall surge: trace accelerated by ${penalty}s.`);
      if (this.state.result) return;
      if (this.firewallsArePassable()) {
        this.state.currentNodeId = nodeId;
      } else {
        this.state.blockedEdgeIds.set(routeKey, "firewall");
        this.state.deadNodeIds.add(nodeId);
      }
      this.render(false);
      this.publishLiveState(true);
      return;
    }

    if (node.type === "decoy") {
      this.state.mistakes += 1;
      this.state.blockedEdgeIds.set(routeKey, "decoy");
      this.state.deadNodeIds.add(nodeId);
      const penalty = Number(this.profile.decoyPenaltySeconds ?? this.profile.nodeIntrusion?.decoyPenaltySeconds) || 4;
      this.addTracePenalty(penalty);
      ui.notifications?.warn?.(`Decoy sink: trace accelerated by ${penalty}s.`);
      this.render(false);
      this.publishLiveState(true);
      return;
    }

    this.state.currentNodeId = nodeId;

    if (node.type === "target") {
      this.finish("success", "Target node breached");
      return;
    }

    this.render(false);
    this.publishLiveState(true);
  }

  reportClaim(node: { id: string; type: string }) {
    const hazard = node.type === "firewall" || node.type === "decoy";
    this.recentClaim = { id: node.id, feedback: hazard ? "hazard" : "captured", at: performance.now() };
    if (hazard) {
      this.feedback.report(node.type === "firewall" ? "Firewall contact" : "Decoy triggered", "threat");
    } else {
      const index = this.graph.nodes.findIndex((candidate) => candidate.id === node.id) + 1;
      this.feedback.report("Node 0x" + index.toString(16).toUpperCase().padStart(2, "0") + " compromised", "success");
    }
  }

  addTracePenalty(seconds: number) {
    const penaltyProgress = (Math.max(0, seconds) / this.getTraceDuration()) * 100;
    this.state.tracePenaltyProgress = clamp(this.state.tracePenaltyProgress + penaltyProgress, 0, 100);
    this.state.traceProgress = clamp(this.state.traceProgress + penaltyProgress, 0, 100);
    this.syncDom();
    if (this.state.traceProgress >= 100) this.finish("failure", "Trace complete");
  }

  startTimer() {
    if (this.timer) return;
    if (!this.state.hasStarted || !this.startedAt) return;
    const duration = this.getTraceDuration();
    this.timer = window.setInterval(() => {
      if (!this.state.hasStarted || !this.state.isRunning) return;
      const elapsedSeconds = (performance.now() - this.startedAt) / 1000;
      this.state.traceProgress = clamp(((elapsedSeconds / duration) * 100) + this.state.tracePenaltyProgress, 0, 100);
      this.syncDom();
      if (this.state.traceProgress >= 100) this.finish("failure", "Trace complete");
    }, 120);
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
      type: "node-intrusion",
      result,
      message,
      quickOutcome: this.quickOutcome,

      rollTotal: this.rollTotal,
      dc: this.dc,
      profile: this.profile,
      mistakes: this.state.mistakes,
      tracePenaltyProgress: this.state.tracePenaltyProgress,
      traceProgress: this.state.traceProgress,
      visitedNodeIds: [...this.state.visitedNodeIds]
    };
    reportHackResult(this, "Node Intrusion", payload);
    // A window that is closing must not render again.
    if (render) void this.render(false);
  }

  syncDom() {
    const element = this.element?.[0];
    if (!element) return;
    this.feedback.sync(element, this.state, this.state.tracePenaltyProgress, this.resultMessage);
    const penaltyText = element.querySelector("[data-penalty-text]");
    if (penaltyText) penaltyText.textContent = `${Math.round(this.state.tracePenaltyProgress)}%`;
    this.publishLiveState();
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
      nodes: this.graph.nodes.map((node) => ({ id: node.id, visited: Boolean(node.visited), revealed: Boolean(node.revealed) })),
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

  applyLiveState(snapshot: any) {
    if (!this.readOnly || !snapshot?.state) return;
    const previousClaim = this.state.claimingNodeId;
    const previousSignature = JSON.stringify({
      hasStarted: this.state.hasStarted,
      currentNodeId: this.state.currentNodeId,
      claimingNodeId: this.state.claimingNodeId,
      visitedNodeIds: [...this.state.visitedNodeIds],
      blockedEdgeIds: [...this.state.blockedEdgeIds],
      result: this.state.result
    });
    this.state = {
      ...snapshot.state,
      visitedNodeIds: new Set(snapshot.state.visitedNodeIds ?? []),
      traversedEdgeIds: new Set(snapshot.state.traversedEdgeIds ?? []),
      blockedEdgeIds: new Map(snapshot.state.blockedEdgeIds ?? []),
      deadNodeIds: new Set(snapshot.state.deadNodeIds ?? [])
    };
    for (const nodeState of snapshot.nodes ?? []) {
      const node = this.graph.nodes.find((candidate) => candidate.id === nodeState.id);
      if (node) Object.assign(node, { visited: Boolean(nodeState.visited), revealed: Boolean(nodeState.revealed) });
    }
    if (previousClaim && !this.state.claimingNodeId && this.state.visitedNodeIds.has(previousClaim)) {
      const contactedNode = this.graph.nodes.find((node) => node.id === previousClaim && node.revealed);
      if (contactedNode) this.reportClaim(contactedNode);
    }
    this.resultMessage = snapshot.resultMessage || undefined;
    const nextSignature = JSON.stringify({
      hasStarted: this.state.hasStarted,
      currentNodeId: this.state.currentNodeId,
      claimingNodeId: this.state.claimingNodeId,
      visitedNodeIds: [...this.state.visitedNodeIds],
      blockedEdgeIds: [...this.state.blockedEdgeIds],
      result: this.state.result
    });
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
