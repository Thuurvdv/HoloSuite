import {
  CONNECTION_COLORS,
  CONNECTION_STYLES,
  CONNECTION_TYPES,
  EVIDENCE_STATUSES,
  EVIDENCE_TYPES,
  SUSPECT_STATUSES,
  VISIBILITIES,
  defaultItem,
  randomId
} from "./case-model";
import { isTimelineVisible } from "./timeline-access";
import { EVENT_RELIABILITIES, TIME_PRECISIONS } from "./timeline-time";

declare const foundry: any;
declare const FilePicker: any;
declare const game: any;
declare const globalThis: any;
declare const ui: any;

export function createCSIBoardItemEditorClass(deps: any) {
  const {
    LegacyApplication,
    moduleId,
    moduleTitle,
    singularLabel,
    getItemTitle,
    getCase,
    buildItemChoices,
    parseItemElement,
    saveCase,
    deleteBoardItem,
    defaultBoardPosition
  } = deps;

  return class CSIBoardItemEditor extends LegacyApplication {
    caseId: string;
    collection: string;
    itemId: string;
    isNew: boolean;
    boardPosition: any;
    private sizeFrame: number | null = null;
    private sizedToContents = false;

    constructor(caseId: string, collection: string, itemId: string | null, options: any = {}) {
      super(options);
      this.caseId = caseId;
      this.collection = collection;
      this.itemId = itemId || randomId();
      this.isNew = !itemId;
      this.boardPosition = options.boardPosition ? {
        x: Number(options.boardPosition.x) || 0,
        y: Number(options.boardPosition.y) || 0
      } : null;
    }

    static get defaultOptions() {
      return foundry.utils.mergeObject(super.defaultOptions, {
        title: "Edit CSI Board Card",
        template: `modules/${moduleId}/templates/board-item-editor.hbs`,
        classes: ["csi-toolkit", "csi-board-item-editor"],
        width: 560,
        height: 520,
        resizable: true
      });
    }

    get title() {
      const item = this._getItem();
      return this.isNew ? `Add ${singularLabel(this.collection)}` : item ? `Edit ${getItemTitle(item, this.collection)}` : "Edit CSI Board Card";
    }

    async getData() {
      const csiCase = getCase(this.caseId);
      const isTimeline = this.collection === "timeline";
      const filterChoices = isTimeline && !game.user?.isGM;
      const itemChoices = csiCase ? buildItemChoices(csiCase, filterChoices) : [];
      let item = this._getItem();
      if (item && filterChoices) {
        const allowed = new Set(itemChoices.map((choice: any) => choice.id));
        item = { ...item, linkedItemIds: item.linkedItemIds.filter((id: string) => allowed.has(id)) };
      }
      return {
        caseId: this.caseId,
        collection: this.collection,
        item,
        isGM: game.user?.isGM,
        isCorkboard: csiCase?.boardLayout.theme === "noir",
        isFantasy: csiCase?.boardLayout.theme === "fantasy",
        isNew: this.isNew,
        itemChoices,
        isEvidence: this.collection === "evidence",
        isSuspect: this.collection === "suspects",
        isLocation: this.collection === "locations",
        isTimeline,
        isConnection: this.collection === "connections",
        options: {
          evidenceTypes: EVIDENCE_TYPES,
          evidenceStatuses: EVIDENCE_STATUSES,
          suspectStatuses: SUSPECT_STATUSES,
          connectionTypes: CONNECTION_TYPES,
          connectionStyles: CONNECTION_STYLES,
          connectionColors: CONNECTION_COLORS,
          timePrecisions: TIME_PRECISIONS,
          eventReliabilities: EVENT_RELIABILITIES
        }
      };
    }

    activateListeners(html: any) {
      super.activateListeners(html);
      const root = html[0];
      const form = root?.matches?.("[data-csi-board-item-form]") ? root : root?.querySelector?.("[data-csi-board-item-form]");
      if (form) form.addEventListener("submit", (event: any) => this._save(event));
      if (form && !this.sizedToContents && this.sizeFrame === null) {
        this.sizeFrame = requestAnimationFrame(() => {
          this.sizeFrame = null;
          this._fitToContents(form);
        });
      }
      form?.querySelector("[name=timeEntry]")?.addEventListener("change", (event: Event) => {
        const clock = (event.currentTarget as HTMLSelectElement).value === "clock";
        form.querySelector("[data-csi-relative-fields]").hidden = clock;
        form.querySelector("[data-csi-clock-fields]").hidden = !clock;
      });
      form?.querySelector("[data-csi-add-linked-record]")?.addEventListener("change", (event: Event) => {
        const select = event.currentTarget as HTMLSelectElement;
        if (!select.value) return;
        const field = form.querySelector("[name=linkedItemIds]");
        const ids = new Set<string>(field.value.split(",").map((id: string) => id.trim()).filter(Boolean));
        ids.add(select.value);
        field.value = [...ids].join(", ");
        select.value = "";
      });
      html.find("[data-action='pick-image']").on("click", (event: any) => this._pickImage(event.currentTarget));
      html.find("[data-action='delete-board-item']").on("click", (event: any) => this._delete(event));
    }

    private _fitToContents(form: HTMLElement) {
      const content = form.closest<HTMLElement>(".window-content");
      const popup = form.closest<HTMLElement>(".window-app, .application");
      if (!content || !popup?.isConnected) return;
      const chromeHeight = popup.offsetHeight - content.offsetHeight;
      form.classList.add("csi-measure-editor");
      const formHeight = form.offsetHeight;
      form.classList.remove("csi-measure-editor");
      const scale = this.position.scale || 1;
      const availableHeight = (document.documentElement.clientHeight - 12) / scale;
      this.setPosition({ height: Math.min(formHeight + chromeHeight + 1, availableHeight) });
      this.sizedToContents = true;
    }

    async close(options: any = {}) {
      if (this.sizeFrame !== null) cancelAnimationFrame(this.sizeFrame);
      this.sizeFrame = null;
      return super.close(options);
    }

    _getItem() {
      const csiCase = getCase(this.caseId);
      const item = csiCase?.[this.collection]?.find((candidate: any) => candidate.id === this.itemId);
      if (item) return this.collection === "timeline" && !game.user?.isGM && !isTimelineVisible(item) ? null : item;
      if (!this.isNew) return null;
      return defaultItem(this.collection, "players", this.itemId, csiCase?.boardLayout.theme);
    }

    async _save(event: any) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();

      const form = event.currentTarget;
      const csiCase = getCase(this.caseId);
      if (!csiCase) {
        ui.notifications?.warn(`${moduleTitle}: The case could not be found.`);
        return false;
      }

      const index = csiCase[this.collection].findIndex((item: any) => item.id === this.itemId);
      if (index < 0 && !this.isNew) {
        ui.notifications?.warn(`${moduleTitle}: The item could not be found.`);
        return false;
      }

      const existing = csiCase[this.collection][index];
      if (this.collection === "timeline" && existing && !game.user?.isGM && !isTimelineVisible(existing)) return false;
      const updated = parseItemElement(this.collection, form);
      if (!updated) return false;
      updated.id = this.itemId;
      const visibility = game.user?.isGM ? form.elements.namedItem("visibility")?.value : undefined;
      updated.visibility = VISIBILITIES.includes(visibility) ? visibility : existing?.visibility ?? "players";
      updated.hidden = Boolean(existing?.hidden);
      if (index >= 0) csiCase[this.collection][index] = updated;
      else csiCase[this.collection].push(updated);
      if (this.isNew && this.collection !== "connections") {
        csiCase.boardLayout.cards[this.itemId] = this.boardPosition ?? defaultBoardPosition(csiCase.evidence.length + csiCase.suspects.length + csiCase.locations.length + csiCase.timeline.length);
      }
      await saveCase(csiCase);
      this.close();
      return false;
    }

    async _delete(event: any) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation?.();
      if (this.isNew) return false;
      const deleted = await deleteBoardItem(this.caseId, this.collection, this.itemId, { confirm: true });
      if (deleted) this.close();
      return false;
    }

    _pickImage(button: any) {
      const field = button.closest(".csi-image-field")?.querySelector("input");
      if (!field) return;

      const Picker =
        (typeof FilePicker !== "undefined" ? FilePicker : null)
        ?? globalThis.FilePicker
        ?? globalThis.foundry?.applications?.apps?.FilePicker
        ?? globalThis.foundry?.applications?.api?.FilePicker
        ?? globalThis.foundry?.appv1?.api?.FilePicker;
      if (!Picker) {
        ui.notifications?.warn?.(`${moduleTitle}: Foundry FilePicker is unavailable.`);
        return;
      }

      const picker = new Picker({
        type: "image",
        current: field.value,
        callback: (path: string) => {
          field.value = path;
          field.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
      if (typeof picker.browse === "function") picker.browse();
      else picker.render?.(true);
    }
  };
}
