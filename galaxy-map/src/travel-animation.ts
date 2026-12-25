import { TRAVEL_ANIMATION_MS } from "./galaxy-model";
import type { Point } from "./hex-grid";
import { escapeHtml } from "./dom-utils";
import { getTravelShip } from "./holodock-integration";

export function animateShipTravel(from: any, to: any, html: HTMLElement, path?: Point[]) {
  const layer = html.querySelector("[data-ship-layer]");
  const stage = html.querySelector(".gmf-map-stage");
  if (!layer || !stage) return Promise.resolve();

  const rect = (layer.parentElement ?? stage).getBoundingClientRect();
  const dx = (to.x - from.x) * rect.width / 100;
  const dy = (to.y - from.y) * rect.height / 100;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const ship = document.createElement("div");
  const active = getTravelShip();
  ship.className = active?.miniature ? "gmf-travel-ship has-miniature" : "gmf-travel-ship";
  ship.innerHTML = active?.miniature
    ? `<img class="gmf-ship-miniature" src="${escapeHtml(active.miniature)}" alt="" draggable="false">`
    : '<i class="fa-solid fa-rocket"></i>';
  ship.style.setProperty("--gmf-miniature-rotation", `${active?.miniatureRotation ?? 0}deg`);
  ship.style.left = `${from.x}%`;
  ship.style.top = `${from.y}%`;
  ship.style.setProperty("--gmf-ship-angle", `${angle}deg`);
  layer.replaceChildren(ship);

  if (path && path.length > 2 && typeof ship.animate === "function" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const points = [from, ...path.slice(1, -1), to];
    const frames: { left: string; top: string; transform: string; offset: number }[] = [];
    let distance = 0;
    for (let i = 1; i < points.length; i++) {
      const start = points[i - 1], end = points[i];
      const dx = (end.x - start.x) * rect.width;
      const dy = (end.y - start.y) * rect.height;
      const length = Math.hypot(dx, dy);
      if (!length) continue;
      const heading = Math.atan2(dy, dx) * 180 / Math.PI;
      const transform = `translate(-50%, -50%) rotate(${heading}deg)`;
      // The incoming and outgoing legs share a waypoint but have separate headings.
      frames.push({ left: `${start.x}%`, top: `${start.y}%`, transform, offset: distance });
      distance += length;
      frames.push({ left: `${end.x}%`, top: `${end.y}%`, transform, offset: distance });
    }
    if (distance > 0) {
      for (const frame of frames) frame.offset /= distance;
      // The store controls arrival independently of animation completion.
      const animation = ship.animate(frames, { duration: TRAVEL_ANIMATION_MS, fill: "forwards", easing: "linear" });
      return animation.finished.then(() => ship.remove(), () => ship.remove());
    }
  }

  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      ship.removeEventListener("transitionend", finish);
      ship.classList.add("is-arrived");
      globalThis.setTimeout(() => {
        ship.remove();
        resolve();
      }, 260);
    };
    ship.addEventListener("transitionend", finish, { once: true });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ship.style.left = `${to.x}%`;
        ship.style.top = `${to.y}%`;
      });
    });
    globalThis.setTimeout(finish, TRAVEL_ANIMATION_MS);
  });
}
