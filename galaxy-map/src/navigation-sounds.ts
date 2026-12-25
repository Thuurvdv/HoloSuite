import { MODULE_ID } from "./constants";

const SETTING_NAVIGATION_SOUNDS = "playNavigationSounds";
const SETTING_WORLD_SOUNDS = "navigationSounds";

export const MAP_SOUND_CUES = [
  { key: "select", label: "Select a map item" },
  { key: "enterSystem", label: "Enter a system" },
  { key: "returnGalaxy", label: "Return to the galaxy" },
  { key: "plotRoute", label: "Plot a route" },
  { key: "depart", label: "Depart" },
  { key: "arrive", label: "Arrive" },
  { key: "encounter", label: "Encounter interrupts travel" },
  { key: "revealSystem", label: "Reveal a system" },
  { key: "planetDetails", label: "Open planet details" }
] as const;

type Cue = typeof MAP_SOUND_CUES[number]["key"];
type MapSounds = Partial<Record<Cue, string | null>>;

declare const game: any;
declare const foundry: any;
declare const AudioHelper: any;

export function registerNavigationSoundSettings() {
  game.settings.register(MODULE_ID, SETTING_WORLD_SOUNDS, {
    scope: "world",
    config: false,
    type: Object,
    default: {}
  });
  game.settings.register(MODULE_ID, SETTING_NAVIGATION_SOUNDS, {
    name: "Play Map Navigation Sounds",
    hint: "Play the sounds the GM has chosen for Galaxy Map on this client.",
    scope: "client",
    config: true,
    type: Boolean,
    default: true
  });
}

export function normalizeMapSounds(value: unknown): MapSounds {
  const sounds: MapSounds = {};
  if (!value || typeof value !== "object") return sounds;
  for (const { key } of MAP_SOUND_CUES) {
    const path = (value as Record<string, unknown>)[key];
    if (path === null) sounds[key] = null;
    else if (typeof path === "string" && path.trim()) sounds[key] = path.trim();
  }
  return sounds;
}

export function getWorldNavigationSounds() {
  return normalizeMapSounds(game.settings.get(MODULE_ID, SETTING_WORLD_SOUNDS)?.cues);
}

export async function saveWorldNavigationSounds(cues: unknown) {
  if (!game.user?.isGM) return false;
  await game.settings.set(MODULE_ID, SETTING_WORLD_SOUNDS, { cues: normalizeMapSounds(cues) });
  return true;
}

export async function migrateNavigationSounds(maps: { sounds?: unknown }[]) {
  if (game.settings.get(MODULE_ID, SETTING_WORLD_SOUNDS)?.cues) return;
  const previous = maps.map(map => normalizeMapSounds(map.sounds));
  const inherited: MapSounds = {};
  for (const { key } of MAP_SOUND_CUES) {
    const choices = new Set(previous.map(sounds => sounds[key]).filter(value => value !== undefined));
    if (choices.size === 1) inherited[key] = choices.values().next().value;
  }
  await saveWorldNavigationSounds(inherited);
}

export async function playMapSound(cue: Cue) {
  const src = getWorldNavigationSounds()[cue];
  if (!src || game.settings.get(MODULE_ID, SETTING_NAVIGATION_SOUNDS) === false) return;
  const helper = (typeof foundry !== "undefined" ? foundry.audio?.AudioHelper : undefined)
    ?? (typeof AudioHelper !== "undefined" ? AudioHelper : undefined);
  try {
    await helper?.play({ src, volume: 0.45, autoplay: true, loop: false }, false);
  } catch (error) {
    console.warn("Galaxy Map | Navigation sound could not play", error);
  }
}
