import { TRAVEL_ANIMATION_MS } from "./galaxy-model";
import type { Point } from "./hex-grid";

export function animateShipTravel(from: any, to: any, html: HTMLElement, path?: Point[]) {
  const layer = html.querySelector("[data-ship-layer]");
  const stage = html.querySelector(".gmf-map-stage");
  if (!layer || !stage) return Promise.resolve();

  const rect = (layer.parentElement ?? stage).getBoundingClientRect();
  const dx = (to.x - from.x) * rect.width / 100;
  const dy = (to.y - from.y) * rect.height / 100;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const ship = document.createElement("div");
  ship.className = "gmf-travel-ship";
  ship.innerHTML = '<i class="fa-solid fa-rocket"></i>';
  ship.style.left = `${from.x}%`;
  ship.style.top = `${from.y}%`;
  ship.style.setProperty("--gmf-ship-angle", `${angle}deg`);
  layer.replaceChildren(ship);

  if (path && path.length > 2 && typeof ship.animate === "function" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const points = [from, ...path.slice(1, -1), to];
    const distances = [0];
    points.slice(1).forEach((point, index) => {
      const previous = points[index];
      distances.push(distances[index] + Math.hypot((point.x - previous.x) * rect.width, (point.y - previous.y) * rect.height));
    });
    const total = distances.at(-1)!;
    if (total > 0) {
      // The store controls arrival independently of animation completion.
      const animation = ship.animate(points.map((point, index) => ({
        left: `${point.x}%`, top: `${point.y}%`, offset: distances[index] / total
      })), { duration: TRAVEL_ANIMATION_MS, fill: "forwards", easing: "linear" });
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
