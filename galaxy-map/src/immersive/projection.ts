import type { Point } from "../hex-grid";
import { GRID_ASPECT } from "../hex-grid";

export type SpatialPoint = Point & { elevation?: number };

export function plane(aspect = GRID_ASPECT) {
  return {
    aspect,
    world: ({ x, y, elevation = 0 }: SpatialPoint) => ({ x: (x - 50) * aspect, y: elevation, z: y - 50 }),
    chart: ({ x, z }: { x: number; z: number }) => ({ x: x / aspect + 50, y: z + 50 })
  };
}
