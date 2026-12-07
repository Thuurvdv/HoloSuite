export function createCSIWorkstationWindowClass(LegacyApplication: any) {
  return class CSIWorkstationWindow extends LegacyApplication {
    _windowDragListeners: AbortController | null = null;

    activateListeners(html: { [index: number]: HTMLElement }) {
      super.activateListeners(html);
      this._windowDragListeners?.abort();

      const grip = html[0].querySelector<HTMLElement>("[data-csi-window-grip]");
      if (grip) grip.onpointerdown = event => this._startWindowDrag(event);
      const close = html[0].querySelector<HTMLButtonElement>("[data-csi-window-close]");
      if (close) close.onclick = () => this.close();
    }

    _startWindowDrag(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary) return;
      if ((event.target as Element).closest("button, a, input, select, textarea, label, details, [contenteditable=true]")) return;
      event.preventDefault();
      this.bringToTop?.();

      const { left, top } = this.position;
      const { clientX: startX, clientY: startY, pointerId } = event;
      this._windowDragListeners?.abort();
      const drag = this._windowDragListeners = new AbortController();
      const { signal } = drag;

      document.addEventListener("pointermove", move => {
        if (move.pointerId !== pointerId) return;
        this.setPosition({ left: left + move.clientX - startX, top: top + move.clientY - startY });
      }, { signal, capture: true });

      const stop = (end: PointerEvent) => {
        if (end.pointerId === pointerId) drag.abort();
      };
      document.addEventListener("pointerup", stop, { signal, capture: true });
      document.addEventListener("pointercancel", stop, { signal, capture: true });
      window.addEventListener("blur", () => drag.abort(), { signal, once: true });
    }

    async close(options: any = {}) {
      this._windowDragListeners?.abort();
      return super.close(options);
    }
  };
}
