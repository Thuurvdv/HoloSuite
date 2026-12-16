export interface Point { x: number; y: number }
export interface Hex { q: number; r: number }
export interface HexGrid {
  enabled: boolean;
  orientation: "flat" | "point";
  size: number;
  columns?: number;
  rows?: number;
  originX: number;
  originY: number;
  aspect: number;
  reference: boolean;
  color: string;
  opacity: number;
  distance: number;
  unit: string;
  snap: boolean;
  playersShow: boolean;
}

export const GRID_ASPECT = 16 / 9;
export const HEX_DIRECTIONS: readonly Hex[] = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 }
];

export function boundedNumber(value: unknown, fallback: number, min: number, max: number) {
  const number = typeof value === "number" || (typeof value === "string" && value.trim()) ? Number(value) : NaN;
  return Number.isFinite(number) && number >= min && number <= max ? number : fallback;
}

export function hexKey(hex: Hex) { return `${hex.q},${hex.r}`; }

export function parseHex(key: string): Hex | null {
  if (!/^-?\d{1,4},-?\d{1,4}$/.test(key)) return null;
  const [q, r] = key.split(",").map(Number);
  return { q, r };
}

export function hexDistance(a: Hex, b: Hex) {
  const q = a.q - b.q, r = a.r - b.r;
  return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
}

export function roundHex(q: number, r: number): Hex {
  const s = -q - r;
  let roundedQ = Math.round(q), roundedR = Math.round(r);
  const dq = Math.abs(roundedQ - q), dr = Math.abs(roundedR - r), ds = Math.abs(Math.round(s) - s);
  if (dq > dr && dq > ds) roundedQ = -roundedR - Math.round(s);
  else if (dr > ds) roundedR = -roundedQ - Math.round(s);
  return { q: roundedQ || 0, r: roundedR || 0 };
}

// Centre a staggered rectangle of complete regular hexes. The surrounding
// lattice uses the same transform for snapping and travel.
export function fitHexGrid(grid: HexGrid, columns: number, rows: number) {
  const flat = grid.orientation === "flat";
  const width = flat ? 2 + 1.5 * (columns - 1) : Math.sqrt(3) * (columns + (rows > 1 ? .5 : 0));
  const height = flat ? Math.sqrt(3) * (rows + (columns > 1 ? .5 : 0)) : 2 + 1.5 * (rows - 1);
  const size = Math.min(100 * grid.aspect / width, 100 / height);
  return {
    ...grid, columns, rows, size,
    originX: 50 - (width / 2 - (flat ? 1 : Math.sqrt(3) / 2)) * size / grid.aspect,
    originY: 50 - (height / 2 - (flat ? Math.sqrt(3) / 2 : 1)) * size
  };
}

export function offsetHex(column: number, row: number, grid: HexGrid): Hex {
  return grid.orientation === "flat"
    ? { q: column, r: row - Math.floor(column / 2) }
    : { q: column - Math.floor(row / 2), r: row };
}

export function toHex(point: Point, grid: HexGrid): Hex {
  const x = (point.x - grid.originX) * grid.aspect / grid.size;
  const y = (point.y - grid.originY) / grid.size;
  return grid.orientation === "flat"
    ? roundHex(2 * x / 3, y / Math.sqrt(3) - x / 3)
    : roundHex(x / Math.sqrt(3) - y / 3, 2 * y / 3);
}

export function hexCenter(hex: Hex, grid: HexGrid): Point {
  const { q, r } = hex;
  const flat = grid.orientation === "flat";
  return {
    x: grid.originX + grid.size / grid.aspect * (flat ? 1.5 * q : Math.sqrt(3) * (q + r / 2)),
    y: grid.originY + grid.size * (flat ? Math.sqrt(3) * (r + q / 2) : 1.5 * r)
  };
}

export function hexCorners(hex: Hex, grid: HexGrid): Point[] {
  const center = hexCenter(hex, grid);
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (index + (grid.orientation === "point" ? 0.5 : 0)) * Math.PI / 3;
    return { x: center.x + grid.size * Math.cos(angle) / grid.aspect, y: center.y + grid.size * Math.sin(angle) };
  });
}

export function isMapPoint(point: Point) {
  return point.x >= 0 && point.x <= 100 && point.y >= 0 && point.y <= 100;
}

export function isMapHex(hex: Hex, grid: HexGrid) {
  const center = hexCenter(hex, grid);
  if (isMapPoint(center)) return true;
  const flat = grid.orientation === "flat";
  const x = Math.abs(center.x - 50) * grid.aspect;
  const y = Math.abs(center.y - 50);
  const halfWidth = 50 * grid.aspect;
  const halfHeight = 50;
  const apothem = Math.sqrt(3) * grid.size / 2;
  if (x > halfWidth + (flat ? grid.size : apothem) || y > halfHeight + (flat ? apothem : grid.size)) return false;
  // Separating-axis test on the slanted hex edges. The horizontal and vertical
  // axes are covered by the chart bounds above.
  const nx = flat ? Math.sqrt(3) / 2 : 0.5;
  const ny = flat ? 0.5 : Math.sqrt(3) / 2;
  return nx * x + ny * y <= nx * halfWidth + ny * halfHeight + apothem + 1e-8;
}

export function hexLine(from: Hex, to: Hex): Hex[] {
  const count = hexDistance(from, to);
  if (!count) return [from];
  // Use the same tie-break in both directions along cell boundaries.
  return Array.from({ length: count + 1 }, (_, step) => roundHex(
    (from.q * (count - step) + to.q * step) / count + 1e-7,
    (from.r * (count - step) + to.r * step) / count + 1e-7
  ));
}

export function hexPath(points: readonly Hex[]): Hex[] {
  const path = points.slice(0, 1);
  for (let i = 1; i < points.length; i++) path.push(...hexLine(points[i - 1], points[i]).slice(1));
  return path;
}

export function hexNeighbours(hex: Hex) {
  return HEX_DIRECTIONS.map(({ q, r }) => ({ q: hex.q + q, r: hex.r + r }));
}

export function gridGeometry(grid: HexGrid) {
  return [grid.orientation, grid.size, grid.originX, grid.originY, grid.aspect].join("/");
}

export function snapPoint(point: Point, grid: HexGrid): Point {
  if (!grid.enabled || !grid.snap) return point;
  const center = hexCenter(toHex(point, grid), grid);
  return isMapPoint(center) ? center : point;
}
