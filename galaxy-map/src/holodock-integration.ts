import type { TravelQuote } from "./travel-calculator";

declare const game: any;

export interface TravelShip {
  id: string;
  name: string;
  miniature: string;
  miniatureRotation: number;
  fuel: { value: number; max: number } | null;
}

type Cost = Pick<TravelQuote, "fuel" | "fuelLabel">;

// Legs of a trip are rounded when HoloDock stores them. This keeps the last one payable.
const ROUNDING = 0.01;

function getHoloDockApi() {
  try {
    const module = game.modules?.get?.("holodock");
    return module?.active && typeof module.api?.getTravelShip === "function" ? module.api : null;
  } catch {
    return null;
  }
}

/** HoloDock's active ship. Without one, travel looks and costs the same as it does without HoloDock. */
export function getTravelShip(): TravelShip | null {
  try {
    return getHoloDockApi()?.getTravelShip() ?? null;
  } catch (error) {
    console.warn("Galaxy Map | HoloDock's active ship could not be read", error);
    return null;
  }
}

export async function spendTravelFuel(amount: number) {
  return amount > 0 && await getHoloDockApi()?.spendTravelFuel?.(amount) === true;
}

const format = (value: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);

export function lacksFuel(ship: TravelShip | null, cost: number) {
  return !!ship?.fuel && cost > ship.fuel.value + ROUNDING;
}

/** Returns why the ship cannot make the trip, or an empty string. */
export function fuelShortage(ship: TravelShip | null, { fuel, fuelLabel }: Cost) {
  return lacksFuel(ship, fuel)
    ? `${ship!.name} needs ${format(fuel)} ${fuelLabel} for this trip but has ${format(ship!.fuel!.value)}.` : "";
}

export function fuelStatus(ship: TravelShip | null, cost: Cost) {
  if (!ship?.fuel) return "";
  return fuelShortage(ship, cost)
    || `${ship.name} has ${format(ship.fuel.value)} of ${format(ship.fuel.max)} ${cost.fuelLabel}. This trip uses ${format(cost.fuel)}.`;
}
