import { hexKey, hexNeighbours, isMapHex, type Hex, type HexGrid } from "./hex-grid";

const MAX_SEARCH = 80000;
export const MAX_TRAVEL_STEPS = 30000;

type Candidate = { hex: Hex; key: string; cost: number };
class MinQueue {
  items: Candidate[] = [];

  push(item: Candidate) {
    let index = this.items.length;
    this.items.push(item);
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.items[parent].cost <= item.cost) break;
      this.items[index] = this.items[parent];
      index = parent;
    }
    this.items[index] = item;
  }

  pop() {
    const first = this.items[0];
    const last = this.items.pop()!;
    if (!this.items.length) return first;
    let index = 0;
    while (2 * index + 1 < this.items.length) {
      let child = 2 * index + 1;
      if (child + 1 < this.items.length && this.items[child + 1].cost < this.items[child].cost) child++;
      if (last.cost <= this.items[child].cost) break;
      this.items[index] = this.items[child];
      index = child;
    }
    this.items[index] = last;
    return first;
  }
}

export function findHexPath(from: Hex, to: Hex, grid: HexGrid, enterCost: (key: string) => number): Hex[] | null {
  if (!isMapHex(from, grid) || !isMapHex(to, grid)) return null;
  const start = hexKey(from), goal = hexKey(to);
  const costs = new Map([[start, 0]]);
  const parents = new Map<string, Candidate>();
  const queue = new MinQueue();
  queue.push({ hex: from, key: start, cost: 0 });
  for (let visited = 0; queue.items.length && visited < MAX_SEARCH; visited++) {
    const node = queue.pop();
    if (node.cost !== costs.get(node.key)) continue;
    if (node.key === goal) {
      const path = [node.hex];
      let previous = parents.get(node.key);
      while (previous) {
        path.push(previous.hex);
        previous = parents.get(previous.key);
      }
      return path.reverse();
    }
    for (const hex of hexNeighbours(node.hex)) {
      if (!isMapHex(hex, grid)) continue;
      const key = hexKey(hex);
      const cost = node.cost + enterCost(key);
      if (!Number.isFinite(cost) || cost >= (costs.get(key) ?? Infinity)) continue;
      costs.set(key, cost);
      parents.set(key, node);
      queue.push({ hex, key, cost });
    }
  }
  return null;
}
