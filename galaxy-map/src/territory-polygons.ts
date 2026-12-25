export type TerritoryPoint = [number, number];
type Polygon = TerritoryPoint[];
type Edge = [TerritoryPoint, TerritoryPoint];

const EPSILON = 1e-8;

export function boundsOf(polygon: Polygon) {
  return polygon.reduce(({ left, right, top, bottom }, [x, y]) => ({
    left: Math.min(left, x), right: Math.max(right, x),
    top: Math.min(top, y), bottom: Math.max(bottom, y)
  }), { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
}

export function boundsOverlap(a: ReturnType<typeof boundsOf>, b: ReturnType<typeof boundsOf>) {
  return a.left < b.right - EPSILON && b.left < a.right - EPSILON
    && a.top < b.bottom - EPSILON && b.top < a.bottom - EPSILON;
}

function edgesOf(polygon: Polygon): Edge[] {
  return polygon.map((point, i) => [point, polygon[(i + 1) % polygon.length]]);
}

function cross([ax, ay]: TerritoryPoint, [bx, by]: TerritoryPoint, [x, y]: TerritoryPoint) {
  return (bx - ax) * (y - ay) - (by - ay) * (x - ax);
}

function key([x, y]: TerritoryPoint) {
  return `${Math.round(x * 1e7)},${Math.round(y * 1e7)}`;
}

export function clipPolygon(polygon: Polygon, distance: (point: TerritoryPoint) => number): Polygon {
  if (!polygon.length) return polygon;
  const distances = polygon.map(distance);
  if (distances.every(value => value >= -EPSILON)) return polygon;
  if (distances.every(value => value <= EPSILON)) return [];
  const clipped: Polygon = [];
  let previous = polygon.at(-1)!;
  let previousDistance = distances.at(-1)!;
  for (let i = 0; i < polygon.length; i++) {
    const point = polygon[i], currentDistance = distances[i];
    if ((currentDistance < -EPSILON && previousDistance > EPSILON)
      || (currentDistance > EPSILON && previousDistance < -EPSILON)) {
      const t = previousDistance / (previousDistance - currentDistance);
      clipped.push([previous[0] + (point[0] - previous[0]) * t, previous[1] + (point[1] - previous[1]) * t]);
    }
    if (currentDistance >= -EPSILON && (!clipped.length || key(clipped.at(-1)!) !== key(point))) clipped.push(point);
    previous = point;
    previousDistance = currentDistance;
  }
  if (clipped.length > 1 && key(clipped[0]) === key(clipped.at(-1)!)) clipped.pop();
  return clipped.length > 2 && edgesOf(clipped).reduce((area, [[ax, ay], [bx, by]]) =>
    area + ax * by - bx * ay, 0) > EPSILON ? clipped : [];
}

export function nearerTo(a: TerritoryPoint, b: TerritoryPoint) {
  const dx = a[0] - b[0], dy = a[1] - b[1];
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  return ([x, y]: TerritoryPoint) => (x - mx) * dx + (y - my) * dy;
}

// Split the subject into its intersection with a convex mask and the
// disjoint outside pieces needed to keep that area drawn.
export function partitionPolygon(subject: Polygon, mask: Polygon) {
  const outside: Polygon[] = [];
  let inside = subject;
  for (const [a, b] of edgesOf(mask)) {
    const exterior = clipPolygon(inside, point => -cross(a, b, point));
    inside = clipPolygon(inside, point => cross(a, b, point));
    if (!inside.length) return { outside: [subject], inside };
    if (exterior.length) outside.push(exterior);
  }
  return { outside, inside };
}

// The convex fill pieces may touch along parts of an edge. Split at every
// vertex on that edge before removing paired segments from the outline.
export function outlineOf(polygons: Polygon[]): Edge[] {
  if (polygons.length < 2) return polygons.flatMap(edgesOf);
  const vertices = [...new Map(polygons.flat().map(point => [key(point), point])).values()];
  const segments = new Map<string, Edge>();
  for (const [a, b] of polygons.flatMap(edgesOf)) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    if (length <= EPSILON) continue;
    const points = vertices.flatMap(p => {
      const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (length * length);
      return t > EPSILON && t < 1 - EPSILON && Math.abs(cross(a, b, p)) / length < EPSILON
        ? [{ p, t }] : [];
    }).sort((a, b) => a.t - b.t);
    const edge = [a, ...points.map(({ p }) => p), b];
    for (let i = 1; i < edge.length; i++) {
      const id = [key(edge[i - 1]), key(edge[i])].sort().join("/");
      if (!segments.delete(id)) segments.set(id, [edge[i - 1], edge[i]]);
    }
  }
  return [...segments.values()];
}
