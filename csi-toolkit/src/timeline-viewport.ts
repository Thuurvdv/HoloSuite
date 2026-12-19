import { filterTimelineEvents, nearestTimelineIndex, TimelineEvent } from "./timeline-layout";
import { timelineNotes } from "./timeline-notes";
import { timingLabel } from "./timeline-time";

type Selection = "scroll" | "inspect" | "locate";
type Options = {
  root: HTMLElement;
  events: TimelineEvent[];
  selectedId: string | null;
  render: (data: { events: TimelineEvent[] }) => string;
  select: (id: string, selection: Selection) => void;
  notes: ReturnType<typeof timelineNotes>;
};

export class TimelineViewport {
  private query = "";
  private reliability = "";
  private options: Options | null = null;
  private listeners: AbortController | null = null;
  private resize: ResizeObserver | null = null;
  private viewport!: HTMLElement;
  private world!: HTMLElement;
  private note!: HTMLTextAreaElement;
  private events: TimelineEvent[] = [];
  private slots: HTMLElement[] = [];
  private buttons: HTMLButtonElement[] = [];
  private active = -1;

  mount(options: Options) {
    this.unmount();
    this.options = options;
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const { root } = options;
    this.viewport = root.querySelector<HTMLElement>("[data-timeline-viewport]")!;
    this.world = root.querySelector<HTMLElement>("[data-timeline-world]")!;
    this.note = root.querySelector<HTMLTextAreaElement>("[data-timeline-note]")!;
    this.text("[data-timeline-note-visibility]", options.notes.visibility);

    this.bindFilters(signal);
    this.viewport.addEventListener("scroll", () => this.updateFromScroll(), { passive: true, signal });
    this.viewport.addEventListener("wheel", event => {
      if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.viewport.clientWidth : 1;
      this.viewport.scrollLeft += event.deltaY * unit;
      event.preventDefault();
    }, { passive: false, signal });
    this.viewport.addEventListener("keydown", event => {
      const focusedCard = (event.target as Element).closest("[data-timeline-event-id]");
      if (event.target !== this.viewport && !focusedCard) return;
      const destinations: Record<string, number> = {
        ArrowLeft: this.active - 1, ArrowRight: this.active + 1, Home: 0, End: this.events.length - 1
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      this.goTo(destinations[event.key], "scroll");
      if (focusedCard) this.buttons[this.active]?.focus({ preventScroll: true });
    }, { signal });
    this.world.addEventListener("click", event => {
      const button = (event.target as Element).closest<HTMLButtonElement>("[data-timeline-event-id]");
      if (button) this.goTo(this.buttons.indexOf(button), "inspect");
    }, { signal });
    root.querySelector("[data-timeline-previous]")?.addEventListener("click", () => this.goTo(this.active - 1, "scroll"), { signal });
    root.querySelector("[data-timeline-next]")?.addEventListener("click", () => this.goTo(this.active + 1, "scroll"), { signal });
    this.note.addEventListener("input", () => {
      const event = this.events[this.active];
      if (!event) return;
      const saved = options.notes.write(event.id, this.note.value);
      this.text("[data-timeline-note-status]", saved ? "Saved" : "Could not save your note on this browser.");
    }, { signal });

    this.bindDrag(signal);
    this.rebuild(options.selectedId);
    this.resize = new ResizeObserver(() => {
      this.syncDrawerTop();
      this.centerActive();
    });
    this.resize.observe(this.viewport);
    this.syncDrawerTop();
  }

  unmount() {
    this.listeners?.abort();
    this.resize?.disconnect();
    this.options = null;
  }

  locate(id: string) {
    if (!this.options?.events.some(event => event.id === id)) return;
    if (!this.events.some(event => event.id === id)) this.clearFilters(id);
    this.goTo(this.events.findIndex(event => event.id === id), "locate");
    this.buttons[this.active]?.focus({ preventScroll: true });
  }

  private bindFilters(signal: AbortSignal) {
    const { root } = this.options!;
    const query = root.querySelector<HTMLInputElement>("[data-timeline-search]");
    const reliability = root.querySelector<HTMLSelectElement>("[data-timeline-reliability]");
    if (!query || !reliability) {
      this.query = this.reliability = "";
      return;
    }
    query.value = this.query;
    reliability.value = this.reliability;
    query.addEventListener("input", () => { this.query = query.value; this.rebuild(); }, { signal });
    reliability.addEventListener("change", () => { this.reliability = reliability.value; this.rebuild(); }, { signal });
    root.querySelector("[data-timeline-clear]")?.addEventListener("click", () => {
      this.clearFilters();
      query.focus();
    }, { signal });
  }

  private clearFilters(selectedId?: string) {
    const { root } = this.options!;
    const query = root.querySelector<HTMLInputElement>("[data-timeline-search]");
    const reliability = root.querySelector<HTMLSelectElement>("[data-timeline-reliability]");
    if (query) query.value = "";
    if (reliability) reliability.value = "";
    this.query = this.reliability = "";
    this.rebuild(selectedId);
  }

  private bindDrag(signal: AbortSignal) {
    let drag: { pointerId: number; x: number; start: number } | null = null;
    this.viewport.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse" || event.button !== 0 || !event.isPrimary) return;
      if ((event.target as Element).closest("button, .csi-timeline-empty")) return;
      if (event.clientY >= this.viewport.getBoundingClientRect().top + this.viewport.clientHeight) return;
      drag = { pointerId: event.pointerId, x: event.clientX, start: this.viewport.scrollLeft };
      this.viewport.setPointerCapture(event.pointerId);
      this.viewport.classList.add("is-panning");
    }, { signal });
    this.viewport.addEventListener("pointermove", event => {
      if (drag?.pointerId === event.pointerId) this.viewport.scrollLeft = drag.start + drag.x - event.clientX;
    }, { signal });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      this.viewport.addEventListener(type, () => {
        drag = null;
        this.viewport.classList.remove("is-panning");
      }, { signal });
    }
    signal.addEventListener("abort", () => {
      if (drag && this.viewport.hasPointerCapture(drag.pointerId)) this.viewport.releasePointerCapture(drag.pointerId);
    }, { once: true });
  }

  private rebuild(selectedId = this.events[this.active]?.id ?? null) {
    const { root, events, render } = this.options!;
    this.events = filterTimelineEvents(events, this.query, this.reliability);
    this.world.innerHTML = render({ events: this.events });
    this.world.hidden = this.events.length === 0;
    this.slots = Array.from(this.world.querySelectorAll<HTMLElement>(".csi-timeline-slot"));
    this.buttons = Array.from(this.world.querySelectorAll<HTMLButtonElement>("[data-timeline-event-id]"));

    const clear = root.querySelector<HTMLElement>("[data-timeline-clear]");
    if (clear) clear.hidden = !this.query && !this.reliability;
    root.querySelector<HTMLElement>("[data-timeline-empty]")!.hidden = this.events.length > 0;
    this.text("[data-timeline-empty-text]", events.length ? "No events match these filters." : "No timeline events have been recorded.");
    root.closest(".csi-board-shell")?.querySelector("[data-timeline-count]")?.replaceChildren(
      this.events.length + (this.events.length === 1 ? " event" : " events")
    );
    this.active = -1;
    this.goTo(this.events.findIndex(event => event.id === selectedId), "scroll", true);
  }

  private goTo(index: number, selection: Selection, force = false) {
    index = this.events.length ? Math.max(0, Math.min(this.events.length - 1, index)) : -1;
    this.setActive(index, selection, force);
    this.centerActive();
  }

  private setActive(index: number, selection: Selection, force = false) {
    const previous = this.active;
    if (previous !== index || force) {
      this.active = index;
      for (const i of [previous, index]) {
        const button = this.buttons[i];
        if (!button) continue;
        button.setAttribute("aria-pressed", String(i === index));
        button.tabIndex = i === index ? 0 : -1;
      }
      this.showNote();
    }
    const event = this.events[index];
    if (event && (previous !== index || force || selection !== "scroll")) this.options?.select(event.id, selection);
  }

  private showNote() {
    const event = this.events[this.active];
    this.text("[data-timeline-note-title]", event?.title ?? "No event selected");
    this.text("[data-timeline-note-time]", event?.time ?? "");
    const description = this.options!.root.querySelector<HTMLElement>("[data-timeline-note-description]")!;
    description.textContent = event?.description ?? "";
    description.hidden = !event?.description;
    this.text("[data-timeline-position]", event ? (this.active + 1) + " / " + this.events.length : "0 / 0");
    const note = event ? this.options!.notes.read(event.id) : null;
    this.text("[data-timeline-note-status]", note?.saved === false ? "Note storage is unavailable on this browser." : "");
    this.note.disabled = !event;
    this.note.value = note?.value ?? "";
    this.note.setAttribute("aria-label", event ? "Notes for " + event.title : "Event notes");
    this.options!.root.querySelector<HTMLButtonElement>("[data-timeline-previous]")!.disabled = this.active <= 0;
    this.options!.root.querySelector<HTMLButtonElement>("[data-timeline-next]")!.disabled = this.active >= this.events.length - 1;
  }

  private centerActive() {
    const slot = this.slots[this.active];
    if (slot) this.viewport.scrollLeft = this.slotCenter(slot) - this.viewport.clientWidth / 2;
  }

  private updateFromScroll() {
    const [first, second] = this.slots;
    if (!first) return;
    const firstCenter = this.slotCenter(first);
    const spacing = second ? this.slotCenter(second) - firstCenter : 1;
    const center = this.viewport.scrollLeft + this.viewport.clientWidth / 2;
    this.setActive(nearestTimelineIndex(center, firstCenter, spacing, this.slots.length), "scroll");
  }

  private slotCenter(slot: HTMLElement) {
    return slot.offsetLeft + slot.offsetWidth / 2;
  }

  private syncDrawerTop() {
    const layout = this.options?.root.closest<HTMLElement>(".csi-board-layout");
    if (!layout) return;
    const inset = this.viewport.getBoundingClientRect().top - layout.getBoundingClientRect().top;
    layout.style.setProperty("--csi-timeline-drawer-top", Math.ceil(inset) + "px");
  }

  private text(selector: string, value: string) {
    this.options!.root.querySelector(selector)!.textContent = value;
  }
}

export function withTimingLabel<Event extends TimelineEvent>(event: Event): Event {
  return { ...event, time: event.time || (event.timing ? timingLabel(event.timing) : "") };
}
