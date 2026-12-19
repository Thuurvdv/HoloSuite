import {
  BOARD_ADD_COLLECTIONS,
  BOARD_MAX_ZOOM,
  BOARD_MIN_ZOOM,
  CARD_HEIGHT,
  CARD_WIDTH,
  COLLECTIONS,
  clamp,
  defaultLinkColor,
  normalizeBoardLayout,
  normalizeConnection,
  randomId
} from "./case-model";
import { INSPECTOR_TEMPLATE, TIMELINE_CONTENT_TEMPLATE } from "./constants";
import { isTimelineVisible, reorderTimeline } from "./timeline-access";
import { timingLabel } from "./timeline-time";
import { timelineNotes } from "./timeline-notes";
import { TimelineViewport, withTimingLabel } from "./timeline-viewport";
import { ENABLE_TIMELINE_VIEW, TOGGLE_TIMELINE_FILTER_BAR } from "./settings";

declare const foundry: any;
declare const Dialog: any;
declare const game: any;
declare const globalThis: any;
declare const Handlebars: any;
declare const ImagePopout: any;
declare const ui: any;

export function createCSICaseBoardClass(deps: any) {
  const {
    WorkstationWindow,
    moduleId,
    CSIBoardItemEditor,
    getCase,
    prepareBoardData,
    openCaseManager,
    canUserEditBoard,
    publishSharedLayout,
    requestLayoutPublish,
    deleteBoardItem,
    saveCase,
    defaultBoardPosition,
    getRectEdgeAnchor,
    isFinitePoint,
    clearBoardApp
  } = deps;

  return class CSICaseBoard extends WorkstationWindow {
    caseId: string;
    playerMode: boolean;
    _drag: any;
    _pan: any;
    _localLayout: any;
    _layoutDraft: any;
    _pendingConnection: any;
    _contextBoardPosition: any;
    _boundContextClose: any;
    _dimmedKinds: Set<string>;
    _boundDragMove: any;
    _boundDragEnd: any;
    _boundPanMove: any;
    _boundPanEnd: any;
    _boardData: any;
    _selectedCardId: string | null = null;
    _selectedConnectionId: string | null = null;
    _dossierOpen: boolean | null = null;
    _inspectorOpen = false;
    _preferredPanel = "dossier";
    _panelScroll: Record<string, number> = {};
    _closing: Promise<void> | null = null;
    _reopenAfterClose = false;
    _panelObserver: ResizeObserver | null = null;
    _boardToolsListeners: AbortController | null = null;
    _connectionFrame: number | null = null;
    _dragMoved = false;
    _caseView: "board" | "timeline" = "board";
    _timeline = new TimelineViewport();
    _focusAfterView: string | null = null;
    _locateAfterView: string | null = null;

    constructor(caseId: string, options: any = {}) {
      super(options);
      this.caseId = caseId;
      this.playerMode = Boolean(options.playerMode);
      this._drag = null;
      this._pan = null;
      this._localLayout = null;
      this._layoutDraft = null;
      this._pendingConnection = null;
      this._contextBoardPosition = null;
      this._boundContextClose = null;
      this._dimmedKinds = new Set();
    }

    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        title: "CSI Toolkit Case Board",
        template: `modules/${moduleId}/templates/case-board.hbs`,
        classes: ["csi-toolkit", "csi-case-board-window"],
        width: 1220,
        height: 840,
        resizable: true
      });
    }

    get id() {
      return `csi-case-board-${this.caseId}-${this.playerMode ? "player" : "gm"}`;
    }

    async getData() {
      const timelineEnabled = game.settings.get(moduleId, ENABLE_TIMELINE_VIEW);
      if (!timelineEnabled && this._caseView === "timeline") this._caseView = "board";
      const isTimelineView = this._caseView === "timeline";
      const data = prepareBoardData(this.caseId, { playerMode: this.playerMode, layoutOverride: this._localLayout, timelineView: isTimelineView });
      this._boardData = data;
      const inspector = this._getInspectorData();
      if (this._selectedCardId && !inspector.card) {
        this._selectedCardId = null;
        this._inspectorOpen = false;
      }
      if (this._pendingConnection && !data.cards?.some((card: any) => card.id === this._pendingConnection.fromId)) {
        this._pendingConnection = null;
      }
      if (this._selectedConnectionId && !data.connections?.some((link: any) => link.id === this._selectedConnectionId)) {
        this._selectedConnectionId = null;
      }
      return {
        ...data, inspector, isTimelineView, timelineEnabled,
        showTimelineFilterBar: isTimelineView && game.settings.get(moduleId, TOGGLE_TIMELINE_FILTER_BAR),
        dossierId: `${this.id}-dossier`,
        inspectorId: `${this.id}-inspector`,
        anchorId: `${this.id}-anchor`
      };
    }

    activateListeners(html: any) {
      super.activateListeners(html);
      // The legacy compatibility wrapper can reuse the same content element on render.
      html.off(".csiBoard");
      this._timeline.unmount();
      this._bindBoardTools(html[0]);
      html.find("[data-action='open-manager']").on("click", () => openCaseManager());
      html.find("[data-action='refresh-board']").on("click", () => this._caseView === "timeline" ? this.render(true) : this._reloadSharedBoard());
      html.find("[data-action='publish-layout']").on("click", () => this._publishLayout());
      html.find("[data-action='zoom-in']").on("click", () => this._zoomBy(0.1));
      html.find("[data-action='zoom-out']").on("click", () => this._zoomBy(-0.1));
      html.find("[data-action='fit-board']").on("click", () => this._fitBoard());
      html.find("[data-csi-case-view]").on("click", (event: any) => this._switchCaseView(event.currentTarget.dataset.csiCaseView));
      html.find("[data-action='cancel-connection']").on("click", () => this._cancelConnection(html[0]));
      html.on("click.csiBoard", "[data-action='locate-card']", (event: any) => this._locateCard(event.currentTarget.dataset.itemId));
      html.on("click.csiBoard", "[data-action='locate-on-board']", (event: any) => {
        this._switchCaseView("board", event.currentTarget.dataset.itemId);
      });
      html.on("click.csiBoard", "[data-action='view-scene']", (event: any) => this._getViewableScene(event.currentTarget.dataset.sceneId)?.view());
      html.find("[data-action='context-add-board-item']").on("click", (event: any) => this._addBoardItemFromContext(event));
      html.on("click.csiBoard", "[data-action='edit-card']", (event: any) => this._editCard(event.currentTarget.dataset.collection, event.currentTarget.dataset.itemId));
      html.on("click.csiBoard", "[data-action='delete-board-item']", (event: any) => this._deleteBoardItem(event.currentTarget.dataset.collection, event.currentTarget.dataset.itemId));
      html.on("click.csiBoard", "[data-action='move-timeline-item']", (event: any) => this._moveTimelineItem(event.currentTarget.dataset.itemId, event.currentTarget.dataset.direction));
      html.find("[data-csi-connection-hit]").on("dblclick", (event: any) => this._editCard("connections", event.currentTarget.dataset.connectionId));
      html.find("[data-csi-connection-hit]").on("click", (event: any) => this._selectConnection(event.currentTarget.dataset.connectionId));
      html.find("[data-csi-connection-hit][tabindex]").on("keydown", (event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        const id = (event.currentTarget as SVGElement).dataset.connectionId!;
        this._selectConnection(id);
        this._editCard("connections", id);
      });
      html.on("click.csiBoard", "[data-action='start-connection']", (event: any) => this._startConnection(event));
      html.find("[data-csi-dim-kind]").on("change", (event: any) => this._toggleDimKind(event.currentTarget));
      html.on("click.csiBoard", "[data-csi-card-art]", (event: any) => this._viewCardArt(event));
      html.find("[data-action='toggle-dossier'], [data-action='toggle-inspector']").on("click", (event: any) => {
        const button = event.currentTarget;
        const panel = button.dataset.action === "toggle-dossier" ? "dossier" : "inspector";
        const state = panel === "dossier" ? "_dossierOpen" : "_inspectorOpen";
        this[state] = html[0].querySelector(`[data-csi-${panel}]`).hidden;
        this._preferredPanel = panel;
        this._syncPanels(html[0]);
        if (!this[state] && button.closest("aside")) {
          const toggle = html.find(`.csi-board-actions [data-action='toggle-${panel}']`)[0];
          const summary = toggle?.closest("[data-csi-board-tools]:not([open])")?.querySelector("summary");
          (summary ?? toggle)?.focus();
        }
      });
      html.find("[data-action='open-add-menu']").on("click", (event: any) => this._caseView === "timeline" ? this._addBoardItem("timeline") : this._openAddMenu(event));
      html.on("keydown.csiBoard", (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        const tools = html[0].querySelector("[data-csi-board-tools][open]");
        if (tools) {
          event.preventDefault();
          event.stopPropagation();
          tools.open = false;
          tools.querySelector("summary")?.focus();
          return;
        }
        const menu = html[0].querySelector("[data-csi-context-menu]:not([hidden])");
        if (!menu && !this._pendingConnection && !this._selectedConnectionId) return;
        event.preventDefault();
        event.stopPropagation();
        if (menu?.contains(document.activeElement)) html.find("[data-action='open-add-menu']")[0]?.focus();
        this._hideContextMenu();
        if (this._pendingConnection) this._cancelConnection(html[0]);
        this._selectConnection(null);
      });

      const viewport = html[0].querySelector("[data-csi-board-viewport]");
      const timeline = html[0].querySelector("[data-csi-timeline-workspace]");
      const layout = html[0].querySelector(".csi-board-layout");
      this._panelObserver?.disconnect();
      if (layout) {
        this._dossierOpen ??= layout.clientWidth > 860;
        this._syncPanels(html[0]);
        this._panelObserver = new ResizeObserver(() => {
          this._syncPanels(html[0]);
          if (viewport) this._queueConnectionLineUpdate();
        });
        this._panelObserver.observe(layout);
        for (const panel of html[0].querySelectorAll("[data-csi-dossier], [data-csi-inspector]")) {
          const key = panel.id;
          panel.scrollTop = this._panelScroll[key] ?? 0;
          panel.addEventListener("scroll", () => { if (!panel.hidden) this._panelScroll[key] = panel.scrollTop; });
        }
        this._syncCardSelection(html[0]);
        this._selectConnection(this._selectedConnectionId, html[0]);
      }
      if (viewport) {
        for (const card of viewport.querySelectorAll("[data-csi-board-card]")) this._panelObserver?.observe(card);
        viewport.addEventListener("wheel", (event: any) => this._onWheel(event), { passive: false });
        viewport.addEventListener("mousedown", (event: any) => this._onViewportMouseDown(event));
        viewport.addEventListener("contextmenu", (event: any) => this._openContextMenu(event));
      }
      if (timeline) {
        const { cards = [] } = this._boardData;
        this._timeline.mount({
          root: timeline,
          selectedId: this._selectedCardId,
          events: cards.filter((card: any) => card.collection === "timeline").map(withTimingLabel),
          render: data => Handlebars.partials[TIMELINE_CONTENT_TEMPLATE](data),
          select: (id, method) => this._activateRecord(id, html[0], method === "inspect", method !== "scroll" && layout.clientWidth > 860),
          notes: timelineNotes(game.world.id, game.user.id, this.caseId)
        });
      }

      html.find("[data-csi-board-card]").on("mousedown", (event: any) => this._onCardMouseDown(event));
      html.find("[data-csi-board-card]").on("click", (event: any) => {
        if (!this._dragMoved && !event.target.closest("button:not([data-action='inspect-card'])")) {
          this._activateCard(event.currentTarget);
        }
        this._dragMoved = false;
      });
      html.find("[data-action='inspect-card']").on("focus", (event: any) => {
        if (event.currentTarget.matches(":focus-visible")) this._revealCard(event.currentTarget.closest("[data-csi-board-card]"));
      });
      html.find(".csi-card-image").on("load", () => this._queueConnectionLineUpdate());
      const shell = html[0].matches(".csi-board-shell") ? html[0] : html[0].querySelector(".csi-board-shell");
      shell?.addEventListener("error", (event: Event) => {
        if (event.target instanceof HTMLImageElement) this._showImageFallback(event.target);
      }, true);
      for (const image of html[0].querySelectorAll(":is([data-csi-card-art], .csi-inspector-art) img")) {
        if (image.complete && !image.naturalWidth) this._showImageFallback(image);
      }
      this._syncDimControls();
      this._applyDimmedKinds();
      if (viewport) this._queueConnectionLineUpdate();
      if (this._locateAfterView) {
        const id = this._locateAfterView;
        this._locateAfterView = null;
        this._locateCard(id);
      } else if (this._focusAfterView) {
        html[0].querySelector(`[data-csi-case-view="${this._focusAfterView}"]`)?.focus({ preventScroll: true });
      }
      this._focusAfterView = null;
    }

    _bindBoardTools(root: HTMLElement) {
      this._boardToolsListeners?.abort();
      const tools = root.querySelector<HTMLDetailsElement>("[data-csi-board-tools]");
      if (!tools) return;
      const controller = this._boardToolsListeners = new AbortController();
      const { signal } = controller;
      const summary = tools.querySelector("summary")!;
      const panel = tools.querySelector<HTMLElement>(".csi-noir-board-tools-panel")!;
      const shell = tools.closest(".csi-board-shell")!;
      const fitPanel = () => {
        const space = shell.getBoundingClientRect().bottom - summary.getBoundingClientRect().bottom - 12;
        panel.style.maxHeight = `${Math.max(0, space)}px`;
      };
      const observer = new ResizeObserver(fitPanel);
      observer.observe(shell);
      signal.addEventListener("abort", () => observer.disconnect(), { once: true });

      summary.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat) return;
        tools.open = !tools.open;
        if (tools.open) {
          fitPanel();
          panel.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
        }
      }, { signal });
      tools.addEventListener("toggle", () => { if (tools.open) fitPanel(); }, { signal });
      tools.addEventListener("focusout", event => {
        if (event.relatedTarget instanceof Node && !tools.contains(event.relatedTarget)) tools.open = false;
      }, { signal });
      panel.addEventListener("click", event => {
        if (!(event.target instanceof Element) || !event.target.closest("button")) return;
        if (tools.contains(document.activeElement)) summary.focus();
        tools.open = false;
      }, { signal });
      document.addEventListener("pointerdown", event => {
        if (event.target instanceof Node && !tools.contains(event.target)) tools.open = false;
      }, { signal, capture: true });
    }

    _switchCaseView(view: string, locate?: string) {
      if (view !== "board" && view !== "timeline") return;
      if (view === "timeline" && !game.settings.get(moduleId, ENABLE_TIMELINE_VIEW)) return;
      if (view === this._caseView) {
        if (locate) this._locateCard(locate);
        return;
      }
      this._endDrag();
      this._endPan();
      this._hideContextMenu();
      this._timeline.unmount();
      this._caseView = view;
      this._locateAfterView = locate ?? null;
      this._focusAfterView = view;
      this.render(true);
    }

    _selectConnection(id: string | null, root = this.element[0]) {
      this._selectedConnectionId = id;
      for (const hit of root?.querySelectorAll("[data-csi-connection-hit]") ?? []) {
        hit.parentElement.classList.toggle("is-selected-link", hit.dataset.connectionId === id);
      }
    }

    _showImageFallback(image: HTMLImageElement) {
      const art = image.closest<HTMLElement>("[data-csi-card-art], .csi-inspector-art");
      if (!art) return;
      art.hidden = true;
      const placeholder = art.parentElement?.querySelector<HTMLElement>(".csi-card-image--placeholder");
      if (placeholder) placeholder.hidden = false;
      const zoom = art.closest(".csi-inspector-record")?.querySelector<HTMLButtonElement>("[data-csi-card-art]");
      if (zoom) zoom.hidden = true;
    }

    _getInspectorData() {
      const { cards = [], connections = [], isGM, canEditBoard } = this._boardData;
      const card = cards.find((item: any) => item.id === this._selectedCardId);
      if (!card) return {};
      const links = connections
        .filter((link: any) => link.fromId === card.id || link.toId === card.id)
        .map((link: any) => ({
          ...link,
          otherId: link.fromId === card.id ? link.toId : link.fromId,
          otherLabel: link.fromId === card.id ? link.toLabel : link.fromLabel
        }));
      const linkedRecords = card.linkedItemIds?.map((id: string) => cards.find((item: any) => item.id === id)).filter(Boolean);
      const timelineView = this._caseView === "timeline";
      const canShowTiming = isGM || isTimelineVisible(card);
      return {
        card, links, isGM, canEditBoard, timelineView,
        linkedRecords: timelineView ? linkedRecords : [],
        linkedLabels: timelineView ? [] : linkedRecords?.map((item: any) => item.label),
        timingSummary: canShowTiming && card.timing ? timingLabel(card.timing) : "",
        timingPrecision: canShowTiming ? card.timing?.precision : "",
        reliability: canShowTiming ? card.reliability : "",
        canReorder: canEditBoard && timelineView && card.collection === "timeline",
        canViewScene: Boolean(this._getViewableScene(card.sceneId))
      };
    }

    _getViewableScene(id: string) {
      const scene = id ? game.scenes?.get(id) : null;
      return scene?.visible ? scene : null;
    }

    _syncPanels(root: HTMLElement) {
      const layout = root.querySelector<HTMLElement>(".csi-board-layout");
      const overlay = layout && layout.clientWidth <= 860 && this._dossierOpen && this._inspectorOpen;
      for (const [panel, open] of [["dossier", this._dossierOpen], ["inspector", this._inspectorOpen]]) {
        const shown = Boolean(open && (!overlay || panel === this._preferredPanel));
        const aside = root.querySelector<HTMLElement>(`[data-csi-${panel}]`);
        if (aside && aside.hidden === shown) {
          aside.hidden = !shown;
          if (shown) aside.scrollTop = this._panelScroll[aside.id] ?? 0;
        }
        root.querySelector(`.csi-board-actions [data-action="toggle-${panel}"]`)?.setAttribute("aria-expanded", String(shown));
      }
    }

    _syncCardSelection(root: HTMLElement) {
      for (const card of root.querySelectorAll<HTMLElement>("[data-csi-board-card]")) {
        const selected = card.dataset.itemId === this._selectedCardId;
        card.classList.toggle("is-selected", selected);
        card.classList.toggle("is-link-source", card.dataset.itemId === this._pendingConnection?.fromId);
        card.querySelector("[data-action='inspect-card']")?.setAttribute("aria-pressed", String(selected));
      }
      const instruction = root.querySelector<HTMLElement>("[data-csi-link-instruction]");
      if (instruction) instruction.hidden = !this._pendingConnection;
      root.querySelector(".csi-matrix")?.classList.toggle("is-linking", Boolean(this._pendingConnection));
    }

    _activateCard(card: HTMLElement, { completeLink = true } = {}) {
      const root = card.closest<HTMLElement>(".csi-board-shell");
      if (card.dataset.itemId && root) this._activateRecord(card.dataset.itemId, root, completeLink);
    }

    _activateRecord(itemId: string, root: HTMLElement, completeLink = true, showInspector = true) {
      if (!this._boardData.cards?.some((item: any) => item.id === itemId)) return;
      if (completeLink && this._pendingConnection) return this._completeConnection(itemId);

      const changed = this._selectedCardId !== itemId;
      this._selectedCardId = itemId;
      if (showInspector) {
        this._inspectorOpen = true;
        this._preferredPanel = "inspector";
      }
      const content = root.querySelector("[data-csi-inspector-content]");
      if (!content) return;
      this._syncPanels(root);
      this._syncCardSelection(root);
      if (changed) {
        content.innerHTML = Handlebars.partials[INSPECTOR_TEMPLATE](this._getInspectorData());
        const aside = content.closest<HTMLElement>("aside")!;
        this._panelScroll[aside.id] = aside.scrollTop = 0;
        for (const image of content.querySelectorAll<HTMLImageElement>("img")) {
          if (image.complete && !image.naturalWidth) this._showImageFallback(image);
        }
      }
    }

    _locateCard(id: string) {
      if (this._caseView === "timeline") {
        if (!this._boardData.cards?.some((record: any) => record.id === id && record.collection === "timeline")) return;
        this._timeline.locate(id);
        return;
      }
      const card = this._getBoardCardMap().get(id);
      if (!card) return;
      this._activateCard(card, { completeLink: false });
      this._revealCard(card);
      card.querySelector("[data-action='inspect-card']")?.focus({ preventScroll: true });
    }

    _revealCard(card: HTMLElement) {
      const viewport = card.closest<HTMLElement>("[data-csi-board-viewport]");
      if (!viewport) return;
      const { x, y, width, height, centerX, centerY } = this._getCardBoardRect(card);
      const layout = this._getLayout();
      const view = layout.view;
      const bounds = this._getVisibleViewport(viewport);
      const left = view.x + x * view.scale;
      const top = view.y + y * view.scale;
      if (left >= bounds.left && top >= 0 && left + width * view.scale <= bounds.left + bounds.width &&
          top + height * view.scale <= viewport.clientHeight) return;
      view.x = Math.round(bounds.left + bounds.width / 2 - centerX * view.scale);
      view.y = Math.round(viewport.clientHeight / 2 - centerY * view.scale);
      this._applyView(view);
      this._saveLayout(layout);
    }

    _getVisibleViewport(viewport: HTMLElement) {
      const root = viewport.closest(".csi-board-layout");
      const drawer = root?.querySelector<HTMLElement>("aside:not([hidden])");
      const overlay = drawer && getComputedStyle(drawer).position === "absolute" ? drawer : null;
      return {
        left: overlay?.hasAttribute("data-csi-dossier") ? overlay.offsetWidth : 0,
        width: viewport.clientWidth - (overlay?.offsetWidth ?? 0)
      };
    }

    _onCardMouseDown(event: any) {
      this._dragMoved = false;
      if (!canUserEditBoard(this.caseId) || event.button !== 0 || event.target.closest("button, .csi-theme-noir .csi-card-excerpt")) return;
      const card = event.currentTarget;
      const view = this._getView();
      const layout = this._getLayout();
      const itemId = card.dataset.itemId;
      const current = layout.cards[itemId] ?? { x: Number(card.dataset.x) || 0, y: Number(card.dataset.y) || 0 };

      event.preventDefault();
      this._drag = {
        itemId,
        card,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startX: current.x,
        startY: current.y,
        scale: view.scale,
        x: current.x,
        y: current.y,
        frame: null,
        cards: this._getBoardCardMap(),
        connectionGroups: this._getConnectionGroupsForItem(itemId)
      };
      card.classList.add("is-dragging");

      document.addEventListener("mousemove", this._boundDragMove = (moveEvent: any) => this._onCardDrag(moveEvent));
      document.addEventListener("mouseup", this._boundDragEnd = () => this._endDrag());
    }

    _onCardDrag(event: any) {
      if (!this._drag) return;
      const x = Math.round(this._drag.startX + (event.clientX - this._drag.startClientX) / this._drag.scale);
      const y = Math.round(this._drag.startY + (event.clientY - this._drag.startClientY) / this._drag.scale);
      this._drag.x = x;
      this._drag.y = y;

      if (this._drag.frame) return;
      this._drag.frame = globalThis.requestAnimationFrame
        ? globalThis.requestAnimationFrame(() => this._flushCardDrag())
        : globalThis.setTimeout(() => this._flushCardDrag(), 0);
    }

    _flushCardDrag() {
      if (!this._drag) return;
      this._drag.frame = null;
      this._applyCardDragPosition(this._drag.x, this._drag.y);
      this._updateConnectionLines(this._drag.connectionGroups, this._drag.cards);
    }

    _applyCardDragPosition(x: number, y: number) {
      if (!this._drag) return;
      this._drag.card.style.left = `${x}px`;
      this._drag.card.style.top = `${y}px`;
      this._drag.card.dataset.x = x;
      this._drag.card.dataset.y = y;
    }

    _endDrag() {
      if (!this._drag) return;
      document.removeEventListener("mousemove", this._boundDragMove);
      document.removeEventListener("mouseup", this._boundDragEnd);
      this._drag.card.classList.remove("is-dragging");
      if (this._drag.frame) {
        if (globalThis.cancelAnimationFrame) globalThis.cancelAnimationFrame(this._drag.frame);
        else globalThis.clearTimeout?.(this._drag.frame);
        this._drag.frame = null;
      }
      this._applyCardDragPosition(this._drag.x, this._drag.y);
      this._updateConnectionLines(this._drag.connectionGroups, this._drag.cards);
      this._dragMoved = this._drag.x !== this._drag.startX || this._drag.y !== this._drag.startY;
      if (!this._dragMoved) {
        this._drag = null;
        return;
      }
      const layout = this._getLayout();
      layout.cards[this._drag.itemId] = {
        ...(layout.cards[this._drag.itemId] ?? {}),
        x: Number(this._drag.card.dataset.x),
        y: Number(this._drag.card.dataset.y)
      };
      this._drag = null;
      this._saveLayout(layout);
    }

    _onViewportMouseDown(event: any) {
      if (event.button !== 0 || event.target.closest("[data-csi-board-card], [data-csi-context-menu], [data-csi-connection-hit], button")) return;
      this._hideContextMenu();
      const view = this._getView();
      event.preventDefault();
      this._pan = {
        startClientX: event.clientX,
        startClientY: event.clientY,
        startX: view.x,
        startY: view.y
      };
      this._layoutDraft = this._getLayout();
      document.addEventListener("mousemove", this._boundPanMove = (moveEvent: any) => this._onPan(moveEvent));
      document.addEventListener("mouseup", this._boundPanEnd = () => this._endPan());
    }

    _onPan(event: any) {
      if (!this._pan) return;
      const layout = this._layoutDraft;
      layout.view.x = Math.round(this._pan.startX + event.clientX - this._pan.startClientX);
      layout.view.y = Math.round(this._pan.startY + event.clientY - this._pan.startClientY);
      this._applyView(layout.view);
    }

    _endPan() {
      if (!this._pan) return;
      document.removeEventListener("mousemove", this._boundPanMove);
      document.removeEventListener("mouseup", this._boundPanEnd);
      const layout = this._layoutDraft ?? this._getLayout();
      this._pan = null;
      this._saveLayout(layout);
      this._layoutDraft = null;
    }

    _onWheel(event: any) {
      event.preventDefault();
      this._hideContextMenu();
      const rect = event.currentTarget.getBoundingClientRect();
      this._zoomBy(event.deltaY > 0 ? -0.08 : 0.08, event.clientX - rect.left, event.clientY - rect.top);
    }

    _zoomBy(delta: number, x?: number, y?: number) {
      const layout = this._getLayout();
      const viewport = this.element[0]?.querySelector("[data-csi-board-viewport]");
      if (!viewport || this._drag || this._pan) return;
      const bounds = this._getVisibleViewport(viewport);
      x ??= bounds.left + bounds.width / 2;
      y ??= viewport.clientHeight / 2;
      const { view } = layout;
      const scale = clamp(view.scale + delta, BOARD_MIN_ZOOM, BOARD_MAX_ZOOM);
      view.x = Math.round(x - (x - view.x) * scale / view.scale);
      view.y = Math.round(y - (y - view.y) * scale / view.scale);
      view.scale = scale;
      this._applyView(layout.view);
      this._saveLayout(layout);
    }

    _fitBoard() {
      const viewport = this.element[0]?.querySelector("[data-csi-board-viewport]");
      if (!viewport || this._drag || this._pan) return;
      const cards = Array.from(this._getBoardCardMap().values(), card => this._getCardBoardRect(card));
      const layout = this._getLayout();
      if (cards.length) {
        const bounds = this._getVisibleViewport(viewport);
        const left = Math.min(...cards.map(card => card.x));
        const top = Math.min(...cards.map(card => card.y));
        const width = Math.max(...cards.map(card => card.x + card.width)) - left;
        const height = Math.max(...cards.map(card => card.y + card.height)) - top;
        const scale = clamp(Math.min((bounds.width - 40) / width, (viewport.clientHeight - 40) / height), BOARD_MIN_ZOOM, BOARD_MAX_ZOOM);
        layout.view = {
          x: Math.round(bounds.left + bounds.width / 2 - (left + width / 2) * scale),
          y: Math.round(viewport.clientHeight / 2 - (top + height / 2) * scale),
          scale
        };
      } else {
        layout.view = { x: 0, y: 0, scale: 1 };
      }
      this._applyView(layout.view);
      this._saveLayout(layout);
    }

    _applyView(view: any) {
      const canvas = this.element[0]?.querySelector("[data-csi-board-canvas]");
      if (!canvas) return;
      canvas.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
      const zoom = this.element[0]?.querySelector("[data-csi-zoom]");
      if (zoom) zoom.textContent = `${Math.round(view.scale * 100)}%`;
    }

    _getView() {
      return this._getLayout().view;
    }

    _getLayout() {
      const csiCase = getCase(this.caseId);
      return normalizeBoardLayout(this._layoutDraft ?? this._localLayout ?? csiCase?.boardLayout);
    }

    async _saveLayout(layout: any) {
      this._localLayout = normalizeBoardLayout(layout);
    }

    async _publishLayout() {
      if (!canUserEditBoard(this.caseId)) return;
      const layout = this._getLayout();
      if (game.user?.isGM) {
        await publishSharedLayout(this.caseId, layout);
        return;
      }
      await requestLayoutPublish(this.caseId, layout);
    }

    _reloadSharedBoard() {
      this._localLayout = null;
      this._layoutDraft = null;
      this.render(true);
    }

    _getBoardCardMap() {
      const root = this.element[0];
      if (!root) return new Map();
      return new Map(Array.from(root.querySelectorAll("[data-csi-board-card]")).map((card: any) => [card.dataset.itemId, card]));
    }

    _getConnectionGroupsForItem(itemId: string) {
      const root = this.element[0];
      if (!root || !itemId) return [];
      return Array.from(root.querySelectorAll("[data-csi-connection-group]"))
        .filter((group: any) => group.dataset.fromId === itemId || group.dataset.toId === itemId);
    }

    _updateConnectionLines(groups: any[] | null = null, cards: Map<string, any> | null = null) {
      const root = this.element[0];
      if (!root) return;
      const straight = this._boardData?.case?.boardLayout.connectorShape === "straight";
      const cardMap = cards ?? this._getBoardCardMap();
      const connectionGroups = groups ?? Array.from(root.querySelectorAll("[data-csi-connection-group]"));
      const rects = new Map<string, ReturnType<typeof this._getCardBoardRect>>();
      for (const { dataset: { fromId, toId } } of connectionGroups) {
        for (const id of [fromId, toId]) {
          if (!rects.has(id) && cardMap.has(id)) rects.set(id, this._getCardBoardRect(cardMap.get(id)));
        }
      }
      for (const group of connectionGroups) {
        const fromRect = rects.get(group.dataset.fromId);
        const toRect = rects.get(group.dataset.toId);
        if (!fromRect || !toRect) continue;
        const start = getRectEdgeAnchor(fromRect, toRect);
        const end = getRectEdgeAnchor(toRect, fromRect);
        if (!isFinitePoint(start) || !isFinitePoint(end)) continue;
        let path = `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
        let labelX = (start.x + end.x) / 2;
        let labelY = (start.y + end.y) / 2;
        if (!straight) {
          const reach = Math.min(110, Math.hypot(end.x - start.x, end.y - start.y) * 0.42);
          const control = (anchor: typeof start, rect: typeof fromRect) => {
            const dx = anchor.x - rect.centerX;
            const dy = anchor.y - rect.centerY;
            return Math.abs(dx / rect.width) >= Math.abs(dy / rect.height)
              ? { x: anchor.x + Math.sign(dx) * reach, y: anchor.y }
              : { x: anchor.x, y: anchor.y + Math.sign(dy) * reach };
          };
          const a = control(start, fromRect);
          const b = control(end, toRect);
          path = `M ${start.x} ${start.y} C ${a.x} ${a.y}, ${b.x} ${b.y}, ${end.x} ${end.y}`;
          // Evaluate the cubic at t = 0.5 so the label follows the visible curve.
          labelX = (start.x + 3 * a.x + 3 * b.x + end.x) / 8;
          labelY = (start.y + 3 * a.y + 3 * b.y + end.y) / 8;
        }
        for (const line of group.querySelectorAll("[data-csi-connection-line], [data-csi-connection-hit]")) {
          line.setAttribute("d", path);
        }
        const label = group.querySelector("[data-csi-connection-label]");
        if (label) {
          label.setAttribute("x", Math.round(labelX));
          label.setAttribute("y", Math.round(labelY - 7));
        }
      }
    }

    _queueConnectionLineUpdate() {
      if (this._connectionFrame !== null) return;
      this._connectionFrame = requestAnimationFrame(() => {
        this._connectionFrame = null;
        this._updateConnectionLines();
      });
    }

    _getCardBoardRect(card: any) {
      const x = Number(card.dataset.x) || Number.parseFloat(card.style.left) || 0;
      const y = Number(card.dataset.y) || Number.parseFloat(card.style.top) || 0;
      const width = card.offsetWidth || CARD_WIDTH;
      const height = card.offsetHeight || CARD_HEIGHT;
      return {
        x,
        y,
        width,
        height,
        centerX: x + width / 2,
        centerY: y + height / 2
      };
    }

    _editCard(collection: string, itemId: string) {
      if (!canUserEditBoard(this.caseId)) return;
      new CSIBoardItemEditor(this.caseId, collection, itemId).render(true);
    }

    _viewCardArt(event: any) {
      event.preventDefault();
      event.stopPropagation();
      const image = event.currentTarget?.dataset?.imageSrc;
      if (!image) return;
      const card = event.currentTarget.closest("[data-csi-board-card]");
      if (card && this._pendingConnection) return this._activateCard(card);
      const title = event.currentTarget.dataset.imageTitle || card?.querySelector(".csi-card-body h3")?.textContent?.trim() || "CSI Card Art";
      const Popout = this.getImagePopoutClass();
      if (Popout) {
        new Popout(image, { title }).render(true);
        return;
      }

      const DialogClass = this.getDialogClass();
      if (!DialogClass) return;
      const safeImage = String(image)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
      new DialogClass({
        title,
        content: `<img class="csi-image-dialog" src="${safeImage}" alt="" />`,
        buttons: {
          close: { label: "Close" }
        }
      }, { classes: ["dialog", "csi-toolkit", "csi-native-dialog"], width: 720 }).render(true);
    }

    _getFoundryGlobal() {
      return globalThis.foundry ?? foundry;
    }

    getImagePopoutClass() {
      const foundryGlobal = this._getFoundryGlobal();
      return (typeof ImagePopout !== "undefined" ? ImagePopout : null)
        ?? globalThis.ImagePopout
        ?? foundryGlobal?.applications?.apps?.ImagePopout
        ?? foundryGlobal?.applications?.api?.ImagePopout
        ?? foundryGlobal?.appv1?.api?.ImagePopout;
    }

    getDialogClass() {
      const foundryGlobal = this._getFoundryGlobal();
      return (typeof Dialog !== "undefined" ? Dialog : null)
        ?? globalThis.Dialog
        ?? foundryGlobal?.applications?.apps?.Dialog
        ?? foundryGlobal?.applications?.api?.Dialog
        ?? foundryGlobal?.appv1?.api?.Dialog;
    }

    async _deleteBoardItem(collection: string, itemId: string) {
      if (!canUserEditBoard(this.caseId) || !COLLECTIONS.includes(collection) || !itemId) return;
      await deleteBoardItem(this.caseId, collection, itemId);
    }

    async _moveTimelineItem(itemId: string, direction: string) {
      if (!canUserEditBoard(this.caseId) || !itemId) return;
      const csiCase = getCase(this.caseId);
      if (!csiCase || !reorderTimeline(csiCase.timeline, itemId, direction, Boolean(game.user?.isGM))) return;
      await saveCase(csiCase);
    }

    _toggleDimKind(input: any) {
      const kind = input?.value;
      if (!["evidence", "suspects", "locations", "timeline"].includes(kind)) return;
      if (input.checked) this._dimmedKinds.add(kind);
      else this._dimmedKinds.delete(kind);
      this._applyDimmedKinds();
    }

    _syncDimControls() {
      for (const input of this.element[0]?.querySelectorAll("[data-csi-dim-kind]") ?? []) {
        input.checked = this._dimmedKinds.has(input.value);
      }
    }

    _applyDimmedKinds() {
      const root = this.element[0];
      if (!root) return;
      for (const card of root.querySelectorAll("[data-csi-board-card]")) {
        card.classList.toggle("is-type-dimmed", this._dimmedKinds.has(card.dataset.collection));
      }
      for (const row of root.querySelectorAll("[data-csi-timeline-row]")) {
        row.classList.toggle("is-type-dimmed", this._dimmedKinds.has(row.dataset.collection));
      }
    }

    _addBoardItemFromContext(event: any) {
      event.preventDefault();
      event.stopPropagation();
      const collection = event.currentTarget.dataset.collection;
      this._addBoardItem(collection, this._contextBoardPosition);
      this._hideContextMenu();
    }

    _addBoardItem(collection = "evidence", boardPosition: any = null) {
      if (!canUserEditBoard(this.caseId)) return;
      if (!BOARD_ADD_COLLECTIONS.includes(collection)) return;
      new CSIBoardItemEditor(this.caseId, collection, null, { boardPosition }).render(true);
    }

    _openContextMenu(event: any) {
      if (!canUserEditBoard(this.caseId)) return;
      if (event.target.closest("[data-csi-board-card], button, input, select, textarea")) return;

      const viewport = this.element[0]?.querySelector("[data-csi-board-viewport]");
      if (!viewport) return;
      event.preventDefault();
      event.stopPropagation();
      this._showContextMenu(viewport, event.clientX, event.clientY);
    }

    _openAddMenu(event: any) {
      if (!canUserEditBoard(this.caseId)) return;
      const viewport = this.element[0]?.querySelector("[data-csi-board-viewport]");
      const rect = viewport?.getBoundingClientRect();
      if (!rect) return;
      if (event.currentTarget.getAttribute("aria-expanded") === "true") return this._hideContextMenu();
      this._showContextMenu(viewport, rect.left + rect.width / 2, rect.top + rect.height / 2);
      viewport.querySelector("[data-csi-context-menu] button")?.focus();
    }

    _showContextMenu(viewport: HTMLElement, clientX: number, clientY: number) {
      const menu = viewport.querySelector<HTMLElement>("[data-csi-context-menu]");
      if (!menu) return;
      const rect = viewport.getBoundingClientRect();
      this._contextBoardPosition = this._clientToBoardPosition(clientX, clientY);
      menu.hidden = false;
      const menuWidth = menu.offsetWidth || 156;
      const menuHeight = menu.offsetHeight || 180;
      const maxLeft = Math.max(4, viewport.clientWidth - menuWidth - 4);
      const maxTop = Math.max(4, viewport.clientHeight - menuHeight - 4);
      menu.style.left = `${clamp(clientX - rect.left, 4, maxLeft)}px`;
      menu.style.top = `${clamp(clientY - rect.top, 4, maxTop)}px`;
      this.element[0]?.querySelector("[data-action='open-add-menu']")?.setAttribute("aria-expanded", "true");

      if (this._boundContextClose) document.removeEventListener("click", this._boundContextClose);
      const close = this._boundContextClose = () => this._hideContextMenu();
      globalThis.setTimeout(() => {
        if (this._boundContextClose === close) document.addEventListener("click", close, { once: true });
      }, 0);
    }

    _hideContextMenu() {
      const menu = this.element[0]?.querySelector("[data-csi-context-menu]");
      if (menu) menu.hidden = true;
      this.element[0]?.querySelector("[data-action='open-add-menu']")?.setAttribute("aria-expanded", "false");
      if (this._boundContextClose) document.removeEventListener("click", this._boundContextClose);
      this._boundContextClose = null;
    }

    _clientToBoardPosition(clientX: number, clientY: number) {
      const viewport = this.element[0]?.querySelector("[data-csi-board-viewport]");
      const rect = viewport?.getBoundingClientRect();
      const view = this._getView();
      if (!rect) return null;
      return {
        x: Math.round((clientX - rect.left - view.x) / view.scale - CARD_WIDTH / 2),
        y: Math.round((clientY - rect.top - view.y) / view.scale - 32)
      };
    }

    _startConnection(event: any) {
      event.preventDefault();
      event.stopPropagation();
      if (!canUserEditBoard(this.caseId)) return;

      const button = event.currentTarget;
      const itemId = button.dataset.itemId;
      if (!itemId) return;

      this._pendingConnection = { fromId: itemId, fromTimeline: this._caseView === "timeline" };
      this._syncCardSelection(this.element[0]);
    }

    _cancelConnection(root: HTMLElement) {
      const from = this._getBoardCardMap().get(this._pendingConnection?.fromId);
      this._pendingConnection = null;
      this._syncCardSelection(root);
      if (document.activeElement?.matches("[data-action='cancel-connection']")) {
        from?.querySelector("[data-action='inspect-card']")?.focus({ preventScroll: true });
      }
    }

    async _completeConnection(toId: string) {
      if (!this._pendingConnection || !canUserEditBoard(this.caseId)) return;
      const { fromId, fromTimeline } = this._pendingConnection;
      this._pendingConnection = null;
      this._syncCardSelection(this.element[0]);
      if (!toId || toId === fromId) return;

      const csiCase = getCase(this.caseId);
      if (!csiCase) return;
      if (fromTimeline && !game.user?.isGM) {
        const records = ["evidence", "suspects", "locations", "timeline"].flatMap(collection => csiCase[collection]);
        if (![fromId, toId].every(id => records.some((record: any) => record.id === id && isTimelineVisible(record)))) return;
      }

      const connection = normalizeConnection({
        id: randomId(),
        fromId,
        toId,
        label: "linked to",
        type: "link",
        style: "solid",
        color: defaultLinkColor(csiCase.boardLayout.theme),
        visibility: "players"
      });
      csiCase.connections.push(connection);
      await saveCase(csiCase);
      new CSIBoardItemEditor(this.caseId, "connections", connection.id).render(true);
    }

    open() {
      if (this._closing) this._reopenAfterClose = true;
      else this.render(true);
    }

    async close(options: any = {}) {
      this._reopenAfterClose = false;
      if (this._closing) return this._closing;
      this._timeline.unmount();
      this._boardToolsListeners?.abort();
      this._panelObserver?.disconnect();
      if (this._connectionFrame !== null) cancelAnimationFrame(this._connectionFrame);
      this._connectionFrame = null;
      this._endDrag();
      this._endPan();
      this._hideContextMenu();
      this._closing = Promise.resolve(super.close(options)).finally(() => {
        this._closing = null;
        if (this._reopenAfterClose && getCase(this.caseId)) this.render(true);
        else clearBoardApp(this);
      });
      return this._closing;
    }
  };
}
