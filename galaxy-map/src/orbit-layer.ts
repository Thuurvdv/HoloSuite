import { beltColor, beltParticles } from "./orbit-belts";
import { createOrbitClock, createOrbitLayout, DEFAULT_ORBIT_ASPECT, orbitAngle, orbitAngleAt, orbitRadii, orbitTime } from "./orbits";
import type { OrbitDrag } from "./orbits";
import { buildTerritories, territoryPositionsChanged } from "./territories";

type OrbitLayout = ReturnType<typeof createOrbitLayout>;
type Point = { x: number; y: number };

export function mountOrbitLayer(viewport: HTMLElement, layout: OrbitLayout, territories?: {
  members: (Parameters<typeof buildTerritories>[0][number] & { id: string })[];
  factions: Parameters<typeof buildTerritories>[1];
}, clock = createOrbitClock()) {
  const svg = viewport.querySelector(".gmf-orbits");
  const rings = svg ? layout.rings.map(ring => {
    const ellipse = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    ellipse.setAttribute("vector-effect", "non-scaling-stroke");
    svg.append(ellipse);
    let beltPath: SVGPathElement | undefined;
    if (ring.belt) {
      beltPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      beltPath.setAttribute("class", "gmf-orbit-belt");
      beltPath.setAttribute("fill", beltColor(ring.belt.kind));
      beltPath.setAttribute("d", beltParticles(ring).map(({ x, y, size }) =>
        `M${x - size},${y}a${size},${size} 0 1 0 ${2 * size},0a${size},${size} 0 1 0 ${-2 * size},0Z`
      ).join(""));
      svg.append(beltPath);
    }
    return { ...ring, ellipse, beltPath };
  }) : [];
  const markers = Array.from(viewport.querySelectorAll<HTMLElement>(".gmf-system[data-system-id]"));
  const routes = Array.from(viewport.querySelectorAll<SVGLineElement | SVGPolylineElement>("[data-route-from][data-route-to]"));
  const routeBends = new Map(routes.filter(line => line.tagName.toLowerCase() === "polyline")
    .map(line => [line, (line.getAttribute("points") ?? "").trim().split(/\s+/).slice(1, -1).join(" ")]));
  const preview = viewport.querySelector<SVGPolylineElement>("[data-route-preview]");
  const outlines = Array.from(viewport.querySelectorAll<SVGGElement>("[data-territory-faction]"));
  const labels = Array.from(viewport.querySelectorAll<HTMLElement>("[data-territory-label]"));
  const reducedMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  let aspect = DEFAULT_ORBIT_ASPECT;
  let frame: number | null = null;
  let drag: OrbitDrag | undefined;
  let territoryPositions = new Map<string, Point>();

  const positionsAt = (time = orbitTime()) => layout.positions(aspect, clock.time(time), !reducedMotion.matches, drag);
  function draw() {
    const time = orbitTime();
    const phase = clock.time(time);
    const motion = !reducedMotion.matches;
    const positions = positionsAt(time);
    const axes = orbitRadii(1, aspect);
    for (const marker of markers) {
      const point = positions.get(marker.dataset.systemId!);
      if (!point) continue;
      const left = `${Number(point.x.toFixed(5))}%`;
      const top = `${Number(point.y.toFixed(5))}%`;
      if (marker.style.left !== left) marker.style.left = left;
      if (marker.style.top !== top) marker.style.top = top;
    }
    if (preview && preview.dataset.start && preview.dataset.end) {
      const start = positions.get(preview.dataset.start), end = positions.get(preview.dataset.end);
      if (start && end) {
        const points = `${start.x},${start.y} ${preview.dataset.bends} ${end.x},${end.y}`;
        if (preview.getAttribute("points") !== points) preview.setAttribute("points", points);
      }
    }
    for (const line of routes) {
      const from = positions.get(line.dataset.routeFrom!);
      const to = positions.get(line.dataset.routeTo!);
      if (from && to && routeBends.has(line)) {
        const points = `${from.x},${from.y} ${routeBends.get(line)} ${to.x},${to.y}`;
        if (line.getAttribute("points") !== points) line.setAttribute("points", points);
      } else if (from && to) {
        setNumber(line, "x1", from.x);
        setNumber(line, "y1", from.y);
        setNumber(line, "x2", to.x);
        setNumber(line, "y2", to.y);
      }
    }
    for (const { centerId, radius, ellipse, belt, beltPath } of rings) {
      const center = positions.get(centerId)!;
      const radii = orbitRadii(radius, aspect);
      setNumber(ellipse, "cx", center.x);
      setNumber(ellipse, "cy", center.y);
      setNumber(ellipse, "rx", radii.x);
      setNumber(ellipse, "ry", radii.y);
      if (belt && beltPath) {
        const angle = orbitAngle(belt, phase, motion);
        const transform = `translate(${center.x} ${center.y}) scale(${axes.x} ${axes.y}) rotate(${angle})`;
        if (beltPath.getAttribute("transform") !== transform) beltPath.setAttribute("transform", transform);
      }
    }
    if (territories && outlines.length && territoryPositionsChanged(territories.members, territoryPositions, positions)) {
      territoryPositions = positions;
      const regions = buildTerritories(territories.members.map(member => ({
        ...member, ...positions.get(member.id)
      })), territories.factions, { cluster: false });
      for (const region of regions) {
        const outline = outlines.find(element => element.dataset.territoryFaction === region.id);
        const fill = outline?.querySelector("[data-territory-fill]");
        const edge = outline?.querySelector("[data-territory-edge]");
        const { fillPath, edgePath } = region;
        if (fill?.getAttribute("d") !== fillPath) fill?.setAttribute("d", fillPath);
        if (edge?.getAttribute("d") !== edgePath) edge?.setAttribute("d", edgePath);
        const label = labels.find(element => element.dataset.territoryLabel === region.id);
        if (label) {
          label.hidden = !region.visible;
          label.style.left = `${region.labelX}%`;
          label.style.top = `${region.labelY}%`;
        }
      }
    }
  }

  function refresh() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (!viewport.isConnected) return;
    draw();
    if ((layout.animated || (svg && layout.spinningBelts)) && !reducedMotion.matches && !clock.paused) {
      frame = requestAnimationFrame(refresh);
    }
  }

  reducedMotion.addEventListener("change", refresh);
  return {
    get aspect() { return aspect; },
    get motion() { return !reducedMotion.matches; },
    refresh,
    setAspect(value: number) {
      if (Number.isFinite(value) && value > 0) aspect = value;
      refresh();
    },
    previewDrag(id: string, point: Point) {
      drag = { id, point };
      draw();
    },
    finishDrag(id: string, point: Point) {
      const link = layout.attachments.get(id)?.attachment;
      const center = link && positionsAt().get(link.centerId);
      if (!link || !center) return;
      const angle = orbitAngleAt(point, center, aspect);
      drag = { id, point, angle };
      return { centerId: link.centerId, orbitId: link.orbitId, angle };
    },
    cancelDrag() {
      drag = undefined;
      draw();
    },
    position(id: string, time?: number) {
      return layout.attachments.has(id) ? positionsAt(time).get(id) : undefined;
    },
    dispose() {
      if (frame !== null) cancelAnimationFrame(frame);
      reducedMotion.removeEventListener("change", refresh);
    }
  };
}

function setNumber(element: SVGElement, name: string, value: number) {
  const text = String(value);
  if (element.getAttribute(name) !== text) element.setAttribute(name, text);
}
