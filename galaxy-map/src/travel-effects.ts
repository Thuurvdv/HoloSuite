import { hexCenter, hexKey, toHex, type Point } from "./hex-grid";
import type { Navigation } from "./navigation-model";
import { formatEstimate, type TravelQuote } from "./travel-calculator";

export function journeyEffects(navigation: Navigation, quote: TravelQuote) {
  return quote.path.slice(1).map(cell => {
    const sector = navigation.sectors[hexKey(cell)];
    return [sector?.encounterChance ?? 0, sector?.pauseOnEncounter ?? false, sector?.tableUuid ?? "", sector?.macroEnabled ?? false, sector?.macroUuid ?? ""];
  });
}

// Roll only as far as the first stop. Later entries are rolled on continuation.
export function nextEncounter(nav: Navigation, quote: TravelQuote, after: number) {
  for (let i = after + 1; i < quote.path.length; i++) {
    const sector = nav.sectors[hexKey(quote.path[i])];
    if (sector?.pauseOnEncounter && sector.encounterChance > 0 && Math.random() * 100 < sector.encounterChance) return i;
  }
  return 0;
}

export function travelLeg(nav: Navigation, quote: TravelQuote, after: number, stop: number) {
  if (!after && !stop) return quote.points;
  const centre = (step: number) => hexCenter(quote.path[step], nav.grid);
  const points: Point[] = [after ? centre(after) : quote.points[0]];
  let step = 0;
  for (const point of quote.points.slice(1, -1)) {
    const key = hexKey(toHex(point, nav.grid));
    while (step < quote.path.length && hexKey(quote.path[step]) !== key) step++;
    if (stop && step >= stop) break;
    if (!after || step >= after) points.push(point);
  }
  points.push(stop ? centre(stop) : quote.points.at(-1)!);
  return points;
}

export async function runJourneyEffects(navigation: Navigation, quote: TravelQuote, journey: {
  mapId: string; systemId: string; requestId: string; origin: string; destination: string;
}, notifyInfo: (message: string) => void, notifyError: (message: string) => void, after = 0, stop = 0) {
  const fromUuid = (globalThis as any).fromUuid;
  for (let step = after + 1; step <= (stop || quote.path.length - 1); step++) {
    const cell = quote.path[step];
    const key = hexKey(cell);
    const sector = navigation.sectors[key];
    if (!sector) continue;
    if (sector.tableUuid && sector.encounterChance > 0 && (sector.pauseOnEncounter ? step === stop : Math.random() * 100 < sector.encounterChance)) {
      try {
        const table = await fromUuid?.(sector.tableUuid);
        if (table?.documentName !== "RollTable") throw new Error("Missing RollTable");
        const draw = await table.draw({ displayChat: false });
        const results = draw?.results?.map((result: any) => result.name || result.text || "Unnamed result").join(", ");
        notifyInfo(`Sector ${key}: ${results || "No encounter result"}`);
      } catch (error) {
        console.warn("Galaxy Map | RollTable failed", error);
        notifyError(`The encounter table for sector ${key} could not be rolled.`);
      }
    }
    if (sector.macroEnabled && sector.macroUuid) {
      try {
        const macro = await fromUuid?.(sector.macroUuid);
        if (macro?.documentName !== "Macro") throw new Error("Missing Macro");
        await macro.execute({ galaxyNavigation: { ...journey, q: cell.q, r: cell.r, stepIndex: step,
          travel: { distance: quote.distance, distanceUnit: quote.distanceUnit, fuel: quote.fuel,
            fuelLabel: quote.fuelLabel, hours: quote.hours, travelTime: quote.travelTime, steps: quote.steps } } });
      } catch (error) {
        console.warn("Galaxy Map | Sector macro failed", error);
        notifyError(`The macro for sector ${key} could not run.`);
      }
    }
  }
  if (quote.hex && !stop) notifyInfo(`Journey complete · ${formatEstimate(quote)}`);
}
